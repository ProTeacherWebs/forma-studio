export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

export function sanitizeHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  let clean = rawHtml
    // Удаляем потенциально опасные или внешние исполняемые теги
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object\b[\s\S]*?<\/object>/gi, "")
    .replace(/<embed\b[^>]*\/?>/gi, "")
    .replace(/<link\b[^>]*\/?>/gi, "")
    .replace(/<meta\b[^>]*\/?>/gi, "");

  // Удаляем inline-обработчики событий (onclick, onload, onerror и т.п.)
  clean = clean.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ""
  );

  // Обезвреживаем javascript:, vbscript:, data:text/html в href и src
  clean = clean.replace(
    /\b(href|src)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[^"']*\2/gi,
    '$1="#"'
  );
  clean = clean.replace(
    /\b(href|src)\s*=\s*(?:javascript:|vbscript:|data:text\/html)[^\s>]+/gi,
    '$1="#"'
  );

  return clean.trim();
}

function isSafeImageUrl(val: string): boolean {
  const trimmed = val.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function findMatchingCloseTag(
  html: string,
  tagName: string,
  searchStart: number
): { start: number; end: number } | null {
  const lowerTag = tagName.toLowerCase();
  const tagRegex = new RegExp(`<(\\/)?${lowerTag}(?:\\s[^>]*)?(\\/)?>`, "gi");
  tagRegex.lastIndex = searchStart;
  let depth = 1;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(html)) !== null) {
    const isClosing = Boolean(match[1]);
    const isSelfClosing = Boolean(match[2]);
    if (isSelfClosing) continue;
    if (isClosing) {
      depth -= 1;
      if (depth === 0) {
        return { start: match.index, end: tagRegex.lastIndex };
      }
    } else {
      depth += 1;
    }
  }
  return null;
}

export function extractDataFieldsFromHtml(html: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!html) return result;

  const openTagRegex =
    /<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*\bdata-field\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*)(\/?)>/g;

  let match: RegExpExecArray | null;
  while ((match = openTagRegex.exec(html)) !== null) {
    const tagName = match[1].toLowerCase();
    const attrs = match[2];
    const key = (match[3] || match[4] || "").trim();
    const selfClosing = Boolean(match[5]) || VOID_TAGS.has(tagName);
    if (!key) continue;

    if (tagName === "img") {
      const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const srcVal = srcMatch ? (srcMatch[1] ?? srcMatch[2] ?? "") : "";
      if (srcVal && !(key in result)) {
        result[key] = srcVal;
      }
      continue;
    }

    if (selfClosing) continue;

    const innerStart = openTagRegex.lastIndex;
    const closePos = findMatchingCloseTag(html, tagName, innerStart);
    if (!closePos) continue;

    const innerHtml = html.slice(innerStart, closePos.start);
    const plainText = decodeBasicEntities(
      innerHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    );
    if (plainText && !(key in result)) {
      result[key] = plainText;
    }
  }

  return result;
}

export function applyDataFieldsToHtml(
  html: string,
  fields: Record<string, string>,
  fallbackFields?: Record<string, string>
): string {
  if (!html) return "";

  const openTagRegex =
    /<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*\bdata-field\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*)(\/?)>/g;

  let out = "";
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = openTagRegex.exec(html)) !== null) {
    const fullOpen = match[0];
    const tagName = match[1].toLowerCase();
    const attrs = match[2];
    const key = (match[3] || match[4] || "").trim();
    const selfClosing = Boolean(match[5]) || VOID_TAGS.has(tagName);

    const rawValue = fields[key] || fallbackFields?.[key] || "";
    if (!key || !rawValue) {
      continue;
    }

    if (tagName === "img") {
      if (!isSafeImageUrl(rawValue)) continue;
      out += html.slice(cursor, match.index);
      const safeSrc = escapeHtml(rawValue);
      const nextAttrs = /\bsrc\s*=/i.test(attrs)
        ? attrs.replace(/\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `src="${safeSrc}"`)
        : `${attrs} src="${safeSrc}"`;
      out += `<${match[1]}${nextAttrs}${match[5] ? " /" : ""}>`;
      cursor = openTagRegex.lastIndex;
      continue;
    }

    if (selfClosing) continue;

    const innerStart = openTagRegex.lastIndex;
    const closePos = findMatchingCloseTag(html, tagName, innerStart);
    if (!closePos) continue;

    out += html.slice(cursor, match.index);
    out += fullOpen;
    out += escapeHtml(rawValue);
    out += html.slice(closePos.start, closePos.end);

    cursor = closePos.end;
    openTagRegex.lastIndex = closePos.end;
  }

  out += html.slice(cursor);
  return out;
}
