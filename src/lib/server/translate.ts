import type { Lang } from "@/types/studio";

export interface TranslateFieldsParams {
  sourceLang: Lang;
  targetLang: Lang;
  fields: Record<string, string>;
  context?: string;
}

export interface TranslateFieldsResult {
  ok: boolean;
  provider: "gemini" | "groq" | "none";
  translations: Record<string, string>;
  warning?: string;
}

function extractJsonObject(rawText: string): Record<string, string> | null {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const tryParse = (str: string): Record<string, string> | null => {
    try {
      const parsed = JSON.parse(str) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const out: Record<string, string> = {};
        for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
          if (typeof v === "string") out[k] = v;
        }
        return out;
      }
      return null;
    } catch {
      return null;
    }
  };

  const direct = tryParse(cleaned);
  if (direct) return direct;

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return tryParse(cleaned.slice(firstBrace, lastBrace + 1));
  }
  return null;
}

function buildPrompt(params: TranslateFieldsParams): string {
  const fromName = params.sourceLang === "ru" ? "Russian" : "Uzbek (Latin script)";
  const toName =
    params.targetLang === "ru" ? "Russian" : "Uzbek (strictly Latin script, O'zbek lotin alifbosi)";
  const ctxLine = params.context ? `Context: ${params.context}\n` : "";
  return [
    `You are a professional website localization editor.`,
    `Translate every string value in the JSON object below from ${fromName} to ${toName}.`,
    `Preserve exact JSON keys, brand names, numbers, UZS currency, URLs, and HTML-free plain tone.`,
    `Use natural, crisp business tone without fluff.`,
    `Return ONLY a valid JSON object with identical keys.`,
    ctxLine,
    JSON.stringify(params.fields, null, 2),
  ].join("\n");
}

async function callGemini(prompt: string): Promise<Record<string, string> | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  return extractJsonObject(text);
}

async function callGroq(prompt: string): Promise<Record<string, string> | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You translate JSON string maps and output strictly valid JSON." },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq API HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;
  return extractJsonObject(text);
}

export async function translateFields(
  params: TranslateFieldsParams
): Promise<TranslateFieldsResult> {
  const nonEmptyEntries = Object.entries(params.fields).filter(
    ([, v]) => typeof v === "string" && v.trim().length > 0
  );
  if (nonEmptyEntries.length === 0) {
    return { ok: true, provider: "none", translations: {} };
  }

  const payloadFields = Object.fromEntries(nonEmptyEntries);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if (!hasGemini && !hasGroq) {
    return {
      ok: false,
      provider: "none",
      translations: {},
      warning: "GEMINI_API_KEY и GROQ_API_KEY не заданы в .env — автоперевод пропущен.",
    };
  }

  const prompt = buildPrompt({ ...params, fields: payloadFields });
  const errors: string[] = [];

  if (hasGemini) {
    try {
      const parsed = await callGemini(prompt);
      if (parsed) {
        return { ok: true, provider: "gemini", translations: parsed };
      }
      errors.push("Gemini вернул пустой ответ");
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "Ошибка Gemini API");
    }
  }

  if (hasGroq) {
    try {
      const parsed = await callGroq(prompt);
      if (parsed) {
        return { ok: true, provider: "groq", translations: parsed };
      }
      errors.push("Groq вернул пустой ответ");
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "Ошибка Groq API");
    }
  }

  return {
    ok: false,
    provider: "none",
    translations: {},
    warning: errors.join("; ") || "Не удалось выполнить ИИ-перевод",
  };
}
