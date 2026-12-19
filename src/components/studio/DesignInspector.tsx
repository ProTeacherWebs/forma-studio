"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ChevronRight,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
} from "lucide-react";
import { GradientEditor } from "@/components/studio/GradientEditor";
import { t } from "@/lib/i18n";
import {
  countBreakpointOverrides,
  createDefaultDesign,
  hasOverrideAtBreakpoint,
  resolveBlockStyle,
  updateDesignProp,
} from "@/lib/style-engine";
import type {
  AlignX,
  AlignY,
  BlockDesignSettings,
  BlockStyleProps,
  Breakpoint,
  HeadingFontChoice,
  Lang,
  LayoutMode,
  SectionTheme,
  ShadowPreset,
  SpacingHighlight,
} from "@/types/studio";

interface DesignInspectorProps {
  lang: Lang;
  breakpoint: Breakpoint;
  design: BlockDesignSettings;
  onChangeBreakpoint: (bp: Breakpoint) => void;
  onChangeDesign: (next: BlockDesignSettings) => void;
  onSpacingHighlight: (hl: SpacingHighlight) => void;
  renderBgImageControl?: (value: string, onChange: (url: string) => void) => React.ReactNode;
}

type AccordionKey = "layout" | "spacing" | "border" | "background" | "typography";

const COLOR_SWATCHES = [
  "",
  "#FFFFFF",
  "#FBF9F5",
  "#F1F5F9",
  "#111318",
  "#0F172A",
  "#2563EB",
  "#0F766E",
  "#EA580C",
  "#B91C1C",
];

export function DesignInspector({
  lang,
  breakpoint,
  design,
  onChangeBreakpoint,
  onChangeDesign,
  onSpacingHighlight,
  renderBgImageControl,
}: DesignInspectorProps) {
  const [openSections, setOpenSections] = useState<Record<AccordionKey, boolean>>({
    layout: true,
    spacing: true,
    border: false,
    background: false,
    typography: false,
  });

  // Удерживаем подсветку расстояний на холсте, пока пользователь тянет ползунок мышкой
  const activeDragHighlightRef = useRef<SpacingHighlight>(null);

  useEffect(() => {
    const handlePointerUp = () => {
      if (activeDragHighlightRef.current) {
        activeDragHighlightRef.current = null;
        onSpacingHighlight(null);
      }
    };
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [onSpacingHighlight]);

  const s = resolveBlockStyle(design, breakpoint);
  const overrideCount = countBreakpointOverrides(design, breakpoint);

  const toggle = (key: AccordionKey) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const setProp = <K extends keyof BlockStyleProps>(key: K, value: BlockStyleProps[K]) => {
    onChangeDesign(updateDesignProp(design, breakpoint, key, value));
  };

  const resetBreakpoint = () => {
    if (breakpoint === "desktop") return;
    const nextResp = { ...(design.responsive ?? {}) };
    delete nextResp[breakpoint];
    onChangeDesign({ ...design, responsive: nextResp });
  };

  const resetAll = () => {
    onChangeDesign(createDefaultDesign());
  };

  const dotColor = breakpoint === "mobile" ? "bg-[#D97706]" : "bg-[#6366F1]";

  const renderLabel = (label: string, propKey: keyof BlockStyleProps) => {
    const overridden = hasOverrideAtBreakpoint(design, breakpoint, propKey);
    return (
      <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#D1D5DB]">
        <span>{label}</span>
        {overridden && (
          <span
            title={`Переопределено для ${breakpoint}`}
            className={`inline-block h-1.5 w-1.5 rounded-full ${dotColor}`}
          />
        )}
      </span>
    );
  };

  const renderSliderRow = (
    label: string,
    propKey: keyof BlockStyleProps,
    value: number,
    min: number,
    max: number,
    step: number,
    unit: string,
    testId: string,
    highlight?: SpacingHighlight
  ) => (
    <div
      className="flex flex-col gap-2"
      onMouseEnter={() => {
        if (highlight && !activeDragHighlightRef.current) {
          onSpacingHighlight(highlight);
        }
      }}
      onMouseLeave={() => {
        if (highlight && !activeDragHighlightRef.current) {
          onSpacingHighlight(null);
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        {renderLabel(label, propKey)}
        <div className="flex items-center gap-1 rounded-md border border-[#272B33] bg-[#0E0F11] px-2 py-0.5">
          <input
            type="number"
            data-testid={`${testId}-num`}
            value={value}
            min={min}
            max={max}
            step={step}
            onFocus={() => highlight && onSpacingHighlight(highlight)}
            onBlur={() => {
              if (highlight && !activeDragHighlightRef.current) {
                onSpacingHighlight(null);
              }
            }}
            onChange={(e) => {
              const num = Number(e.target.value);
              if (!Number.isNaN(num)) {
                setProp(propKey, num as BlockStyleProps[typeof propKey]);
                if (highlight) onSpacingHighlight(highlight);
              }
            }}
            className="font-mono-num w-12 bg-transparent text-right text-[12px] text-[#F3F4F6] outline-none"
          />
          <span className="font-mono-num text-[10px] text-[#6B7280]">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        data-testid={testId}
        className="studio-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={() => {
          if (highlight) {
            activeDragHighlightRef.current = highlight;
            onSpacingHighlight(highlight);
          }
        }}
        onPointerUp={() => {
          if (highlight) {
            activeDragHighlightRef.current = null;
            onSpacingHighlight(null);
          }
        }}
        onChange={(e) => {
          setProp(propKey, Number(e.target.value) as BlockStyleProps[typeof propKey]);
          if (highlight) onSpacingHighlight(highlight);
        }}
      />
    </div>
  );

  const renderAccordion = (
    key: AccordionKey,
    title: string,
    children: React.ReactNode
  ) => {
    const isOpen = openSections[key];
    return (
      <div className="border-b border-[#272B33]">
        <button
          type="button"
          data-testid={`acc-${key}`}
          onClick={() => toggle(key)}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[12px] font-semibold text-[#F3F4F6] transition-colors hover:bg-[#1E2128]/60"
        >
          <span>{title}</span>
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-[#9CA3AF]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
          )}
        </button>
        {isOpen && <div className="flex flex-col gap-4 px-4 pb-5 pt-1">{children}</div>}
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      {/* Переключатель брейкпоинтов прямо в инспекторе */}
      <div className="border-b border-[#272B33] px-4 py-3">
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#272B33] bg-[#0E0F11] p-1">
          {(
            [
              { id: "desktop", label: "Desktop", icon: Monitor },
              { id: "tablet", label: "Tablet", icon: Tablet },
              { id: "mobile", label: "Mobile", icon: Smartphone },
            ] as const
          ).map((bp) => {
            const Icon = bp.icon;
            const active = breakpoint === bp.id;
            return (
              <button
                key={bp.id}
                type="button"
                data-testid={`inspector-bp-${bp.id}`}
                onClick={() => onChangeBreakpoint(bp.id)}
                className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? bp.id === "mobile"
                      ? "bg-[#D97706] text-white"
                      : bp.id === "tablet"
                        ? "bg-[#6366F1] text-white"
                        : "bg-[#2563EB] text-white"
                    : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{bp.label}</span>
              </button>
            );
          })}
        </div>

        {/* Цветная плашка адаптивного режима (ответ #8 пользователя) */}
        {breakpoint !== "desktop" && (
          <div
            data-testid="responsive-mode-banner"
            className={`mt-2.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-[11px] ${
              breakpoint === "mobile"
                ? "border-[#D97706]/50 bg-[#D97706]/15 text-[#FDE68A]"
                : "border-[#6366F1]/50 bg-[#6366F1]/15 text-[#C7D2FE]"
            }`}
          >
            <span className="leading-snug font-medium">
              {breakpoint === "mobile"
                ? t(lang, "editingMobileBanner")
                : t(lang, "editingTabletBanner")}
            </span>
            {overrideCount > 0 && (
              <button
                type="button"
                data-testid="btn-reset-breakpoint"
                onClick={resetBreakpoint}
                title={t(lang, "resetBreakpoint")}
                className="shrink-0 rounded bg-black/30 px-2 py-1 text-[10px] font-semibold text-white hover:bg-black/50"
              >
                × {overrideCount}
              </button>
            )}
          </div>
        )}
      </div>

      {/* 1. Макет и размеры */}
      {renderAccordion(
        "layout",
        t(lang, "secLayout"),
        <>
          {renderSliderRow(t(lang, "blockWidth"), "blockWidthPct", s.blockWidthPct, 50, 100, 1, "%", "slider-block-width", "width")}
          {renderSliderRow(t(lang, "containerWidth"), "containerMaxWidth", s.containerMaxWidth, 640, 1440, 20, "px", "slider-container-width", "container")}
          {renderSliderRow(t(lang, "minHeight"), "minHeight", s.minHeight, 0, 900, 10, "px", "slider-min-height", "min-height")}

          {/* Горизонтальное выравнивание */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "alignX"), "alignX")}
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "left", icon: AlignLeft },
                  { id: "center", icon: AlignCenter },
                  { id: "right", icon: AlignRight },
                ] as Array<{ id: AlignX; icon: typeof AlignLeft }>
              ).map((opt) => {
                const Icon = opt.icon;
                const active = s.alignX === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`align-x-${opt.id}`}
                    onClick={() => setProp("alignX", opt.id)}
                    className={`flex h-9 items-center justify-center rounded-md border transition-colors ${
                      active
                        ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                        : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF] hover:text-[#F3F4F6]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Вертикальное выравнивание */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "alignY"), "alignY")}
            <div className="grid grid-cols-3 gap-1.5">
              {(["top", "center", "bottom"] as AlignY[]).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setProp("alignY", val)}
                  className={`h-8 rounded-md border text-xs font-medium capitalize transition-colors ${
                    s.alignY === val
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  {val === "top" ? "Верх" : val === "center" ? "Центр" : "Низ"}
                </button>
              ))}
            </div>
          </div>

          {/* Расположение (Текст слева / Медиа слева / Столбцом) */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "layoutMode"), "layoutMode")}
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "text-left", label: t(lang, "layoutTextLeft") },
                  { id: "media-left", label: t(lang, "layoutMediaLeft") },
                  { id: "stacked", label: t(lang, "layoutStacked") },
                ] as Array<{ id: LayoutMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`layout-mode-${opt.id}`}
                  onClick={() => setProp("layoutMode", opt.id)}
                  className={`h-9 rounded-md border px-1.5 text-[11px] font-medium transition-colors ${
                    s.layoutMode === opt.id
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Колонки 1–4 */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "columns"), "columns")}
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((col) => (
                <button
                  key={col}
                  type="button"
                  data-testid={`columns-${col}`}
                  onClick={() => setProp("columns", col)}
                  className={`font-mono-num h-8 rounded-md border text-xs font-semibold transition-colors ${
                    s.columns === col
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          {renderSliderRow(t(lang, "gap"), "gap", s.gap, 8, 64, 4, "px", "slider-gap", "gap")}
        </>
      )}

      {/* 2. Отступы (с подсветкой padding/margin на холсте) */}
      {renderAccordion(
        "spacing",
        t(lang, "secSpacing"),
        <>
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-medium text-[#9CA3AF]">
              {t(lang, "spacingPresets")}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: t(lang, "presetCompact"), pt: 28, pb: 28, px: 20 },
                { label: t(lang, "presetBalanced"), pt: 64, pb: 64, px: 32 },
                { label: t(lang, "presetAiry"), pt: 104, pb: 104, px: 48 },
              ].map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onMouseEnter={() => onSpacingHighlight("padding")}
                  onMouseLeave={() => onSpacingHighlight(null)}
                  onClick={() => {
                    let next = updateDesignProp(design, breakpoint, "paddingTop", pr.pt);
                    next = updateDesignProp(next, breakpoint, "paddingBottom", pr.pb);
                    next = updateDesignProp(next, breakpoint, "paddingX", pr.px);
                    onChangeDesign(next);
                  }}
                  className="h-8 rounded-md border border-[#272B33] bg-[#1E2128] text-xs font-medium text-[#D1D5DB] hover:border-[#2563EB] hover:text-white"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          {renderSliderRow(t(lang, "paddingTop"), "paddingTop", s.paddingTop, 0, 160, 4, "px", "slider-padding-top", "padding-top")}
          {renderSliderRow(t(lang, "paddingBottom"), "paddingBottom", s.paddingBottom, 0, 160, 4, "px", "slider-padding-bottom", "padding-bottom")}
          {renderSliderRow(t(lang, "paddingX"), "paddingX", s.paddingX, 0, 96, 4, "px", "slider-padding-x", "padding-x")}
          {renderSliderRow(t(lang, "marginTop"), "marginTop", s.marginTop, 0, 120, 4, "px", "slider-margin-top", "margin-top")}
          {renderSliderRow(t(lang, "marginBottom"), "marginBottom", s.marginBottom, 0, 120, 4, "px", "slider-margin-bottom", "margin-bottom")}
        </>
      )}

      {/* 3. Скругление, рамки и тень */}
      {renderAccordion(
        "border",
        t(lang, "secBorderShadow"),
        <>
          {renderSliderRow(t(lang, "blockRadius"), "blockRadius", s.blockRadius, 0, 48, 2, "px", "slider-block-radius")}
          {renderSliderRow(t(lang, "cardRadius"), "cardRadius", s.cardRadius, 0, 32, 2, "px", "slider-card-radius")}

          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "buttonRadius"), "buttonRadius")}
            <div className="grid grid-cols-5 gap-1">
              {[
                { label: "0", val: 0 },
                { label: "4", val: 4 },
                { label: "8", val: 8 },
                { label: "14", val: 14 },
                { label: "Pill", val: 999 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setProp("buttonRadius", opt.val)}
                  className={`font-mono-num h-8 rounded-md border text-[11px] font-semibold transition-colors ${
                    s.buttonRadius === opt.val
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {renderSliderRow(t(lang, "borderWidth"), "borderWidth", s.borderWidth, 0, 6, 1, "px", "slider-border-width")}

          <div className="flex items-center justify-between">
            {renderLabel(t(lang, "borderColor"), "borderColor")}
            <input
              type="color"
              value={s.borderColor || "#E5E7EB"}
              onChange={(e) => setProp("borderColor", e.target.value)}
              className="h-7 w-12 cursor-pointer rounded border border-[#272B33] bg-[#0E0F11] p-0.5"
            />
          </div>

          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "shadow"), "shadowPreset")}
            <div className="grid grid-cols-5 gap-1">
              {(["none", "sm", "md", "lg", "xl"] as ShadowPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setProp("shadowPreset", preset)}
                  className={`h-8 rounded-md border text-[11px] font-semibold uppercase transition-colors ${
                    s.shadowPreset === preset
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                  }`}
                >
                  {preset === "none" ? t(lang, "shadowNone") : preset}
                </button>
              ))}
            </div>
          </div>

          {renderSliderRow(t(lang, "opacity"), "opacity", s.opacity, 20, 100, 5, "%", "slider-opacity")}
        </>
      )}

      {/* 4. Фон и цвета */}
      {renderAccordion(
        "background",
        t(lang, "secBackground"),
        <>
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "sectionTheme"), "sectionTheme")}
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: "inherit", label: t(lang, "themeInherit") },
                  { id: "light", label: t(lang, "themeLight") },
                  { id: "muted", label: t(lang, "themeMuted") },
                  { id: "dark", label: t(lang, "themeDark") },
                  { id: "accent", label: t(lang, "themeAccent") },
                ] as Array<{ id: SectionTheme; label: string }>
              ).map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setProp("sectionTheme", th.id)}
                  className={`h-8 rounded-md border text-[10px] font-semibold transition-colors ${
                    s.sectionTheme === th.id
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                  }`}
                >
                  {th.label}
                </button>
              ))}
            </div>
          </div>

          {/* Палитра фона */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "bgColor"), "bgColor")}
            <div className="flex flex-wrap items-center gap-1.5">
              {COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex || "auto"}
                  type="button"
                  onClick={() => setProp("bgColor", hex)}
                  title={hex || "Авто"}
                  className={`h-6 w-6 rounded border ${
                    s.bgColor === hex ? "ring-2 ring-[#2563EB] border-white" : "border-[#343A46]"
                  }`}
                  style={{
                    background: hex || "repeating-linear-gradient(45deg,#1E2128,#1E2128 4px,#2D3340 4px,#2D3340 8px)",
                  }}
                />
              ))}
              <input
                type="color"
                value={s.bgColor || "#ffffff"}
                onChange={(e) => setProp("bgColor", e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-[#343A46] bg-transparent"
              />
            </div>
          </div>

          {/* Редактор градиента (Linear / Radial + цвета и границы) */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "bgGradient"), "bgGradient")}
            <GradientEditor
              lang={lang}
              value={s.bgGradient}
              onChange={(val) => setProp("bgGradient", val)}
            />
          </div>

          {/* Фоновое изображение */}
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "bgImage"), "bgImage")}
            {renderBgImageControl ? (
              renderBgImageControl(s.bgImage, (url) => setProp("bgImage", url))
            ) : (
              <input
                type="text"
                placeholder="https://... или /api/media/file/..."
                value={s.bgImage}
                onChange={(e) => setProp("bgImage", e.target.value)}
                className="h-8 w-full rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
              />
            )}
          </div>

          {s.bgImage &&
            renderSliderRow(t(lang, "bgOverlay"), "bgOverlay", s.bgOverlay, 0, 90, 5, "%", "slider-bg-overlay")}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              {renderLabel(t(lang, "textColor"), "textColor")}
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={s.textColor || "#111827"}
                  onChange={(e) => setProp("textColor", e.target.value)}
                  className="h-7 w-9 cursor-pointer rounded border border-[#272B33] bg-[#0E0F11]"
                />
                {s.textColor && (
                  <button
                    type="button"
                    onClick={() => setProp("textColor", "")}
                    className="text-[11px] text-[#9CA3AF] hover:text-white"
                  >
                    Сброс
                  </button>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              {renderLabel(t(lang, "accentColor"), "accentColor")}
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={s.accentColor || "#2563EB"}
                  onChange={(e) => setProp("accentColor", e.target.value)}
                  className="h-7 w-9 cursor-pointer rounded border border-[#272B33] bg-[#0E0F11]"
                />
                {s.accentColor && (
                  <button
                    type="button"
                    onClick={() => setProp("accentColor", "")}
                    className="text-[11px] text-[#9CA3AF] hover:text-white"
                  >
                    Сброс
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* 5. Типографика */}
      {renderAccordion(
        "typography",
        t(lang, "secTypography"),
        <>
          <div className="flex flex-col gap-2">
            {renderLabel(t(lang, "headingFont"), "headingFont")}
            <div className="grid grid-cols-4 gap-1">
              {(["auto", "sans", "serif", "mono"] as HeadingFontChoice[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setProp("headingFont", f)}
                  className={`h-8 rounded-md border text-[11px] font-semibold capitalize ${
                    s.headingFont === f
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#60A5FA]"
                      : "border-[#272B33] bg-[#1E2128] text-[#9CA3AF]"
                  }`}
                >
                  {f === "auto" ? "Авто" : f}
                </button>
              ))}
            </div>
          </div>

          {renderSliderRow(t(lang, "headingSize"), "headingSize", s.headingSize, 20, 76, 1, "px", "slider-heading-size")}
          {renderSliderRow(t(lang, "bodySize"), "bodySize", s.bodySize, 13, 24, 1, "px", "slider-body-size")}
          {renderSliderRow(t(lang, "headingWeight"), "headingWeight", s.headingWeight, 400, 800, 100, "", "slider-heading-weight")}
          {renderSliderRow(t(lang, "lineHeight"), "lineHeight", s.lineHeight, 1.0, 2.0, 0.05, "", "slider-line-height")}
          {renderSliderRow(t(lang, "letterSpacing"), "letterSpacing", s.letterSpacing, -0.05, 0.15, 0.01, "em", "slider-letter-spacing")}

          <button
            type="button"
            data-testid="btn-reset-styles"
            onClick={resetAll}
            className="mt-1 flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#343A46] bg-[#1E2128] text-xs font-semibold text-[#E5E7EB] hover:bg-[#252932]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t(lang, "resetStyles")}</span>
          </button>
        </>
      )}
    </div>
  );
}
