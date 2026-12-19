"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Lang } from "@/types/studio";

export type GradientType = "none" | "linear" | "radial";
export type RadialShape = "circle" | "ellipse";

export interface GradientStop {
  id: string;
  color: string;
  pos: number; // 0..100
}

export interface GradientState {
  type: GradientType;
  angle: number; // 0..360 (linear)
  shape: RadialShape; // (radial)
  posX: number; // 0..100 (radial)
  posY: number; // 0..100 (radial)
  stops: GradientStop[];
}

interface GradientEditorProps {
  lang: Lang;
  value: string;
  onChange: (cssGradient: string) => void;
}

const DEFAULT_STOPS: GradientStop[] = [
  { id: "st-1", color: "#1E3A8A", pos: 0 },
  { id: "st-2", color: "#2563EB", pos: 100 },
];

const QUICK_PRESETS = [
  {
    label: "Нет",
    value: "",
  },
  {
    label: "Cobalt",
    value: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)",
  },
  {
    label: "Ink",
    value: "linear-gradient(135deg, #111318 0%, #1F2937 100%)",
  },
  {
    label: "Radial",
    value: "radial-gradient(circle at 50% 35%, #2563EB 0%, #0F172A 100%)",
  },
  {
    label: "Split",
    value: "linear-gradient(90deg, #111318 50%, #2563EB 50%)",
  },
];

function makeId(): string {
  return `gs-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeHex(raw: string): string {
  const c = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(c)) return c.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(c)) {
    return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`.toUpperCase();
  }
  return "#2563EB";
}

function parseStops(stopsStr: string): GradientStop[] {
  const regex = /(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\))(?:\s+(-?\d+(?:\.\d+)?)%)?/g;
  const parsed: Array<{ color: string; pos?: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(stopsStr)) !== null) {
    parsed.push({
      color: m[1].startsWith("#") ? normalizeHex(m[1]) : m[1],
      pos: m[2] !== undefined ? Math.max(0, Math.min(100, Math.round(Number(m[2])))) : undefined,
    });
  }
  if (parsed.length < 2) {
    return DEFAULT_STOPS.map((s) => ({ ...s, id: makeId() }));
  }
  return parsed.map((item, idx) => ({
    id: makeId(),
    color: item.color,
    pos:
      item.pos !== undefined
        ? item.pos
        : Math.round((idx / Math.max(1, parsed.length - 1)) * 100),
  }));
}

export function parseGradientCss(css: string): GradientState {
  const trimmed = (css || "").trim();
  if (!trimmed) {
    return {
      type: "none",
      angle: 135,
      shape: "circle",
      posX: 50,
      posY: 50,
      stops: DEFAULT_STOPS.map((s) => ({ ...s, id: makeId() })),
    };
  }

  const linearMatch = trimmed.match(/^linear-gradient\(([\s\S]+)\)$/i);
  if (linearMatch) {
    const body = linearMatch[1];
    const angleMatch = body.match(/^\s*(-?\d+(?:\.\d+)?)deg\s*,\s*([\s\S]+)$/i);
    if (angleMatch) {
      return {
        type: "linear",
        angle: ((Math.round(Number(angleMatch[1])) % 360) + 360) % 360,
        shape: "circle",
        posX: 50,
        posY: 50,
        stops: parseStops(angleMatch[2]),
      };
    }
    return {
      type: "linear",
      angle: 180,
      shape: "circle",
      posX: 50,
      posY: 50,
      stops: parseStops(body),
    };
  }

  const radialMatch = trimmed.match(/^radial-gradient\(([\s\S]+)\)$/i);
  if (radialMatch) {
    const body = radialMatch[1];
    const headerMatch = body.match(
      /^\s*(circle|ellipse)?(?:\s+at\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%)?\s*,\s*([\s\S]+)$/i
    );
    if (headerMatch && (headerMatch[1] || headerMatch[2])) {
      return {
        type: "radial",
        angle: 135,
        shape: headerMatch[1]?.toLowerCase() === "ellipse" ? "ellipse" : "circle",
        posX: headerMatch[2] !== undefined ? Math.max(0, Math.min(100, Math.round(Number(headerMatch[2])))) : 50,
        posY: headerMatch[3] !== undefined ? Math.max(0, Math.min(100, Math.round(Number(headerMatch[3])))) : 50,
        stops: parseStops(headerMatch[4]),
      };
    }
    return {
      type: "radial",
      angle: 135,
      shape: "circle",
      posX: 50,
      posY: 50,
      stops: parseStops(body),
    };
  }

  return {
    type: "none",
    angle: 135,
    shape: "circle",
    posX: 50,
    posY: 50,
    stops: DEFAULT_STOPS.map((s) => ({ ...s, id: makeId() })),
  };
}

export function serializeGradient(state: GradientState): string {
  if (state.type === "none") return "";
  const sorted = [...state.stops].sort((a, b) => a.pos - b.pos);
  const stopList = sorted.map((s) => `${s.color} ${s.pos}%`).join(", ");
  if (state.type === "radial") {
    return `radial-gradient(${state.shape} at ${state.posX}% ${state.posY}%, ${stopList})`;
  }
  return `linear-gradient(${state.angle}deg, ${stopList})`;
}

export function GradientEditor({ lang, value, onChange }: GradientEditorProps) {
  const [state, setState] = useState<GradientState>(() => parseGradientCss(value));

  // Синхронизируем локальное состояние только при внешнем изменении (например, смена блока/брейкпоинта)
  useEffect(() => {
    const currentSerialized = serializeGradient(state);
    if ((value || "") !== currentSerialized) {
      setState(parseGradientCss(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const commit = (next: GradientState) => {
    setState(next);
    onChange(serializeGradient(next));
  };

  const previewCss =
    state.type === "none"
      ? "#1E2128"
      : serializeGradient(state);

  const barGradientCss =
    state.stops.length >= 2
      ? `linear-gradient(90deg, ${[...state.stops]
          .sort((a, b) => a.pos - b.pos)
          .map((s) => `${s.color} ${s.pos}%`)
          .join(", ")})`
      : "#1E2128";

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    const nextStops = state.stops.map((st, idx) =>
      idx === index ? { ...st, ...patch } : st
    );
    commit({ ...state, stops: nextStops });
  };

  const addStop = () => {
    if (state.stops.length >= 5) return;
    const nextStops: GradientStop[] = [
      ...state.stops,
      { id: makeId(), color: "#0F766E", pos: 50 },
    ];
    commit({ ...state, stops: nextStops });
  };

  const removeStop = (index: number) => {
    if (state.stops.length <= 2) return;
    commit({
      ...state,
      stops: state.stops.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#272B33] bg-[#121418] p-3">
      {/* Переключатель типа: Нет / Linear / Radial */}
      <div className="grid grid-cols-3 gap-1 rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
        {(
          [
            { id: "none", label: lang === "ru" ? "Нет" : "Yo'q" },
            { id: "linear", label: "Linear" },
            { id: "radial", label: "Radial" },
          ] as Array<{ id: GradientType; label: string }>
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            data-testid={`grad-type-${opt.id}`}
            onClick={() => {
              const nextType = opt.id;
              commit({ ...state, type: nextType });
            }}
            className={`h-7 rounded text-[11px] font-semibold transition-colors ${
              state.type === opt.id
                ? "bg-[#2563EB] text-white"
                : "text-[#9CA3AF] hover:text-[#F3F4F6]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Быстрые пресеты */}
      <div className="grid grid-cols-5 gap-1">
        {QUICK_PRESETS.map((g) => (
          <button
            key={g.label}
            type="button"
            title={g.label}
            onClick={() => {
              const parsed = parseGradientCss(g.value);
              setState(parsed);
              onChange(g.value);
            }}
            className={`h-7 rounded border text-[9px] font-semibold transition-colors ${
              (value || "") === g.value
                ? "border-[#2563EB] text-white ring-1 ring-[#2563EB]"
                : "border-[#272B33] text-[#E5E7EB]"
            }`}
            style={{ background: g.value || "#1E2128" }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {state.type !== "none" && (
        <>
          {/* Живой предпросмотр + полоса с маркерами границ */}
          <div className="flex flex-col gap-1.5">
            <div
              data-testid="grad-preview-box"
              className="h-9 w-full rounded-md border border-[#343A46]"
              style={{ background: previewCss }}
            />
            <div className="relative h-3 w-full rounded-full border border-[#272B33]" style={{ background: barGradientCss }}>
              {state.stops.map((st, idx) => (
                <span
                  key={st.id}
                  title={`#${idx + 1}: ${st.color} (${st.pos}%)`}
                  style={{ left: `${st.pos}%`, backgroundColor: st.color }}
                  className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                />
              ))}
            </div>
          </div>

          {/* Настройки Linear */}
          {state.type === "linear" && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#D1D5DB]">
                  {lang === "ru" ? "Угол направления" : "Yo'nalish burchagi"}
                </span>
                <div className="flex items-center gap-1 rounded border border-[#272B33] bg-[#0E0F11] px-1.5 py-0.5">
                  <input
                    type="number"
                    data-testid="grad-angle-input"
                    min={0}
                    max={360}
                    value={state.angle}
                    onChange={(e) => {
                      const num = Math.max(0, Math.min(360, Number(e.target.value) || 0));
                      commit({ ...state, angle: num });
                    }}
                    className="font-mono-num w-10 bg-transparent text-right text-[11px] text-[#F3F4F6] outline-none"
                  />
                  <span className="font-mono-num text-[10px] text-[#6B7280]">°</span>
                </div>
              </div>
              <input
                type="range"
                className="studio-range"
                min={0}
                max={360}
                value={state.angle}
                onChange={(e) => commit({ ...state, angle: Number(e.target.value) })}
              />
              <div className="grid grid-cols-4 gap-1">
                {[90, 135, 180, 45].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => commit({ ...state, angle: deg })}
                    className={`font-mono-num h-6 rounded border text-[10px] ${
                      state.angle === deg
                        ? "border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]"
                        : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Настройки Radial */}
          {state.type === "radial" && (
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: "circle", label: lang === "ru" ? "Круг (circle)" : "Doira (circle)" },
                    { id: "ellipse", label: lang === "ru" ? "Эллипс (ellipse)" : "Ellips (ellipse)" },
                  ] as Array<{ id: RadialShape; label: string }>
                ).map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    data-testid={`grad-radial-${sh.id}`}
                    onClick={() => commit({ ...state, shape: sh.id })}
                    className={`h-7 rounded border text-[10px] font-semibold transition-colors ${
                      state.shape === sh.id
                        ? "border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]"
                        : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                    }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-[#9CA3AF]">
                    <span>{lang === "ru" ? "Центр X" : "Markaz X"}</span>
                    <span className="font-mono-num text-[#E5E7EB]">{state.posX}%</span>
                  </div>
                  <input
                    type="range"
                    data-testid="grad-radial-x"
                    className="studio-range"
                    min={0}
                    max={100}
                    value={state.posX}
                    onChange={(e) => commit({ ...state, posX: Number(e.target.value) })}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-[#9CA3AF]">
                    <span>{lang === "ru" ? "Центр Y" : "Markaz Y"}</span>
                    <span className="font-mono-num text-[#E5E7EB]">{state.posY}%</span>
                  </div>
                  <input
                    type="range"
                    data-testid="grad-radial-y"
                    className="studio-range"
                    min={0}
                    max={100}
                    value={state.posY}
                    onChange={(e) => commit({ ...state, posY: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {[
                  { label: lang === "ru" ? "Центр" : "Markaz", x: 50, y: 50 },
                  { label: lang === "ru" ? "Верх" : "Yuqori", x: 50, y: 0 },
                  { label: lang === "ru" ? "Лев. верх" : "Chap yuq.", x: 0, y: 0 },
                ].map((pt) => (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => commit({ ...state, posX: pt.x, posY: pt.y })}
                    className={`h-6 rounded border text-[10px] ${
                      state.posX === pt.x && state.posY === pt.y
                        ? "border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]"
                        : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Точки цвета и границы (Stops) */}
          <div className="flex flex-col gap-2 border-t border-[#272B33] pt-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#D1D5DB]">
                {lang === "ru" ? "Цвета и границы перехода" : "Ranglar va chegaralar"}
              </span>
              {state.stops.length < 5 && (
                <button
                  type="button"
                  data-testid="grad-add-stop"
                  onClick={addStop}
                  className="inline-flex items-center gap-1 rounded border border-[#272B33] bg-[#1E2128] px-1.5 py-0.5 text-[10px] font-semibold text-[#60A5FA] hover:border-[#2563EB]"
                >
                  <Plus className="h-3 w-3" />
                  <span>{lang === "ru" ? "Цвет" : "Rang"}</span>
                </button>
              )}
            </div>

            {state.stops.map((stop, idx) => (
              <div
                key={stop.id}
                className="flex flex-col gap-1.5 rounded-md border border-[#272B33] bg-[#0E0F11] p-2"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    data-testid={`grad-stop-color-${idx}`}
                    value={stop.color.startsWith("#") ? stop.color : "#2563EB"}
                    onChange={(e) =>
                      updateStop(idx, { color: e.target.value.toUpperCase() })
                    }
                    className="h-6 w-7 shrink-0 cursor-pointer rounded border border-[#343A46] bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={stop.color}
                    onChange={(e) => updateStop(idx, { color: e.target.value })}
                    className="font-mono-num h-6 min-w-0 flex-1 rounded border border-[#272B33] bg-[#16181C] px-1.5 text-[10px] text-[#F3F4F6] outline-none focus:border-[#2563EB]"
                  />
                  <div className="flex items-center gap-0.5 rounded border border-[#272B33] bg-[#16181C] px-1">
                    <input
                      type="number"
                      data-testid={`grad-stop-pos-num-${idx}`}
                      min={0}
                      max={100}
                      value={stop.pos}
                      onChange={(e) => {
                        const pos = Math.max(
                          0,
                          Math.min(100, Number(e.target.value) || 0)
                        );
                        updateStop(idx, { pos });
                      }}
                      className="font-mono-num h-6 w-8 bg-transparent text-right text-[10px] text-[#F3F4F6] outline-none"
                    />
                    <span className="font-mono-num text-[9px] text-[#6B7280]">%</span>
                  </div>
                  {state.stops.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeStop(idx)}
                      className="rounded p-1 text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#F87171]"
                      title={lang === "ru" ? "Удалить цвет" : "O'chirish"}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  data-testid={`grad-stop-pos-${idx}`}
                  className="studio-range"
                  min={0}
                  max={100}
                  value={stop.pos}
                  onChange={(e) =>
                    updateStop(idx, { pos: Number(e.target.value) })
                  }
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
