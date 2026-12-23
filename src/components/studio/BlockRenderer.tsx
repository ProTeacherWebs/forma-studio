"use client";

import { useState } from "react";
import { DevToolsGapGrid } from "@/components/studio/DevToolsGapGrid";
import { formatUzs, t } from "@/lib/i18n";
import {
  resolveBlockStyle,
  resolveFontFamily,
  resolveThemeColors,
  shadowPresetToCss,
} from "@/lib/style-engine";
import type {
  BlockInstance,
  Breakpoint,
  CmsCategory,
  CmsItem,
  Lang,
  SitePalette,
  SpacingHighlight,
} from "@/types/studio";

interface BlockRendererProps {
  block: BlockInstance;
  lang: Lang;
  breakpoint: Breakpoint;
  palette: SitePalette;
  categories: CmsCategory[];
  items: CmsItem[];
  spacingHighlight: SpacingHighlight;
  isSelected: boolean;
  readOnly?: boolean;
  onInlineEdit: (
    field:
      | "eyebrow"
      | "title"
      | "subtitle"
      | "primaryCta"
      | "secondaryCta"
      | "footerCopyright"
      | "footerNote",
    value: string
  ) => void;
  chromeCompiledCss?: string;
  chromeRenderedHtml?: string;
}

export function BlockRenderer({
  block,
  lang,
  breakpoint,
  palette,
  categories,
  items,
  spacingHighlight,
  isSelected,
  readOnly = false,
  onInlineEdit,
  chromeCompiledCss,
  chromeRenderedHtml,
}: BlockRendererProps) {
  // Интерактивное состояние Open UI и 21st.dev паттернов
  const [spotlightPos, setSpotlightPos] = useState<{ x: number; y: number } | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistDone, setWaitlistDone] = useState(false);
  const [activeBentoId, setActiveBentoId] = useState<string | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeNavIdx, setActiveNavIdx] = useState(0);
  const [heroPillIdx, setHeroPillIdx] = useState(0);
  const [featuresView, setFeaturesView] = useState<"stack" | "grid">("stack");
  const [stackIdx, setStackIdx] = useState(0);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [comparePct, setComparePct] = useState(50);
  const [activeFeedCat, setActiveFeedCat] = useState<string>(
    block.content.feedCategoryFilter || "all"
  );
  const [quickViewItemId, setQuickViewItemId] = useState<string | null>(null);
  const [activeStatIdx, setActiveStatIdx] = useState(0);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    block.content.faqs?.[0]?.id ?? null
  );
  const [ctaOpen, setCtaOpen] = useState(false);

  // namethatui.com интерактивное состояние
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdSelectedText, setCmdSelectedText] = useState<string | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeDockId, setActiveDockId] = useState<string | null>(null);
  const [breadcrumbExpanded, setBreadcrumbExpanded] = useState(false);

  const s = resolveBlockStyle(block.design, breakpoint);
  const colors = resolveThemeColors(s, palette);
  const headingFont = resolveFontFamily(s.headingFont, palette);
  const bodyFont =
    palette.bodyFont === "serif"
      ? "var(--font-newsreader), Georgia, serif"
      : "var(--font-manrope), system-ui, sans-serif";

  const background = s.bgImage
    ? `linear-gradient(rgba(10,12,16,${(s.bgOverlay / 100).toFixed(2)}), rgba(10,12,16,${(s.bgOverlay / 100).toFixed(2)})), url("${s.bgImage}") center/cover no-repeat`
    : s.bgGradient || colors.bg;

  const justifyContent =
    s.alignY === "top" ? "flex-start" : s.alignY === "bottom" ? "flex-end" : "center";

  const effectiveCols =
    breakpoint === "mobile"
      ? 1
      : breakpoint === "tablet"
        ? Math.min(2, s.columns)
        : s.columns;

  const btnRadius = s.buttonRadius >= 999 ? "9999px" : `${s.buttonRadius}px`;
  const cardRadius = `${s.cardRadius}px`;

  const txt = (loc?: { ru: string; uz: string }) => {
    if (!loc) return "";
    return loc[lang] || loc.ru || "";
  };

  const sectionStyle: React.CSSProperties = {
    width: `${s.blockWidthPct}%`,
    marginLeft: "auto",
    marginRight: "auto",
    paddingTop: `${s.paddingTop}px`,
    paddingBottom: `${s.paddingBottom}px`,
    paddingLeft: `${s.paddingX}px`,
    paddingRight: `${s.paddingX}px`,
    minHeight: s.minHeight > 0 ? `${s.minHeight}px` : undefined,
    display: "flex",
    flexDirection: "column",
    justifyContent,
    textAlign: s.alignX,
    borderRadius: `${s.blockRadius}px`,
    border: s.borderWidth > 0 ? `${s.borderWidth}px solid ${s.borderColor}` : undefined,
    boxShadow: shadowPresetToCss(s.shadowPreset),
    opacity: block.hidden ? 0.35 : s.opacity / 100,
    background,
    color: colors.text,
    fontFamily: bodyFont,
    fontSize: `${s.bodySize}px`,
    lineHeight: s.lineHeight,
    position: "relative",
    overflow: "hidden",
    transition: "padding 0.08s ease, width 0.08s ease, border-radius 0.12s ease",
  };

  const headingStyle: React.CSSProperties = {
    fontFamily: headingFont,
    fontSize: `${s.headingSize}px`,
    fontWeight: s.headingWeight,
    lineHeight: Math.max(1.05, s.lineHeight - 0.2),
    letterSpacing: `${s.letterSpacing}em`,
  };

  const alignItemsClass =
    s.alignX === "center"
      ? "items-center text-center"
      : s.alignX === "right"
        ? "items-end text-right"
        : "items-start text-left";

  const justifyBtnsClass =
    s.alignX === "center"
      ? "justify-center"
      : s.alignX === "right"
        ? "justify-end"
        : "justify-start";

  const renderEditable = (
    field:
      | "eyebrow"
      | "title"
      | "subtitle"
      | "primaryCta"
      | "secondaryCta"
      | "footerCopyright"
      | "footerNote",
    value: string,
    Tag: "div" | "h1" | "h2" | "p" | "span",
    className: string,
    style?: React.CSSProperties
  ) =>
    readOnly ? (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    ) : (
      <Tag
        contentEditable
        suppressContentEditableWarning
        onBlur={(e) => {
          const next = e.currentTarget.textContent ?? "";
          if (next !== value) onInlineEdit(field, next);
        }}
        onClick={(e) => e.stopPropagation()}
        className={`inline-editable ${className}`}
        style={style}
      >
        {value}
      </Tag>
    );

  // DevTools Box-Model подсветка всех расстояний и размеров прямо на холсте
  const hl = !readOnly && isSelected ? spacingHighlight : null;
  const showMarginOverlay =
    hl === "margin" || hl === "margin-top" || hl === "margin-bottom";
  const showPaddingOverlay =
    hl === "padding" ||
    hl === "padding-top" ||
    hl === "padding-bottom" ||
    hl === "padding-x";
  const showGapOverlay = hl === "gap";
  const showWidthOverlay = hl === "width";
  const showContainerOverlay = hl === "container";
  const showMinHeightOverlay = hl === "min-height";

  const marginHatch =
    "repeating-linear-gradient(-45deg, rgba(249,115,22,0.28) 0px, rgba(249,115,22,0.28) 5px, rgba(249,115,22,0.08) 5px, rgba(249,115,22,0.08) 10px)";
  const paddingHatch =
    "repeating-linear-gradient(-45deg, rgba(16,185,129,0.26) 0px, rgba(16,185,129,0.26) 5px, rgba(16,185,129,0.07) 5px, rgba(16,185,129,0.07) 10px)";

  // Вспомогательные данные для Open UI блоков
  const heroPills = block.content.heroPills ?? [];
  const activeHeroPill =
    heroPills.length > 0 ? heroPills[heroPillIdx % heroPills.length] : null;
  const featureItems = block.content.items ?? [];
  const tabItems = block.content.tabs ?? [];
  const activeTab = tabItems.length > 0 ? tabItems[activeTabIdx % tabItems.length] : null;
  const quickViewItem = quickViewItemId
    ? items.find((it) => it.id === quickViewItemId) ?? null
    : null;
  const testimonials = block.content.testimonials ?? [];
  const statItems = block.content.stats ?? [];

  const applyYearlyDiscount = (rawPrice: string): string => {
    if (billingPeriod === "monthly") return rawPrice;
    const digits = rawPrice.replace(/\s+/g, "").match(/\d+/);
    if (!digits) return rawPrice;
    const num = Number(digits[0]);
    if (!Number.isFinite(num) || num <= 0) return rawPrice;
    const discounted = Math.round((num * 0.8) / 1000) * 1000;
    return `${formatUzs(discounted)}`;
  };

  return (
    <div
      className="relative w-full"
      style={{
        paddingTop: `${s.marginTop}px`,
        paddingBottom: `${s.marginBottom}px`,
      }}
    >
      {/* Оранжевый DevTools Margin Overlay (верх + низ) */}
      {showMarginOverlay && (
        <div
          data-testid="devtools-overlay"
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30"
        >
          <div
            className="absolute inset-x-0 top-0 z-30 flex items-center justify-center border-y border-dashed border-[#F97316]"
            style={{
              height: `${s.marginTop}px`,
              minHeight: s.marginTop === 0 ? "2px" : undefined,
              backgroundImage: s.marginTop > 0 ? marginHatch : undefined,
              opacity: hl === "margin-bottom" ? 0.45 : 1,
            }}
          >
            <span className="font-mono-num rounded bg-[#EA580C] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
              margin-top: {s.marginTop}px
            </span>
          </div>
          <div
            className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-center border-y border-dashed border-[#F97316]"
            style={{
              height: `${s.marginBottom}px`,
              minHeight: s.marginBottom === 0 ? "2px" : undefined,
              backgroundImage: s.marginBottom > 0 ? marginHatch : undefined,
              opacity: hl === "margin-top" ? 0.45 : 1,
            }}
          >
            <span className="font-mono-num rounded bg-[#EA580C] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
              margin-bottom: {s.marginBottom}px
            </span>
          </div>
        </div>
      )}

      {/* Оранжевая подсветка боковых auto-margin при width < 100% */}
      {showWidthOverlay && s.blockWidthPct < 100 && (
        <div aria-hidden className="pointer-events-none">
          <div
            className="absolute left-0 top-0 bottom-0 z-20 border-r border-dashed border-[#F97316]"
            style={{
              width: `${(100 - s.blockWidthPct) / 2}%`,
              backgroundImage: marginHatch,
            }}
          />
          <div
            className="absolute right-0 top-0 bottom-0 z-20 border-l border-dashed border-[#F97316]"
            style={{
              width: `${(100 - s.blockWidthPct) / 2}%`,
              backgroundImage: marginHatch,
            }}
          />
        </div>
      )}

      <section data-block-id={block.id} data-block-type={block.type} style={sectionStyle}>
        {/* Mintlify 078 — фоновая телеметрия для Hero */}
        {block.type === "hero" && (
          <div aria-hidden className="openui-telemetry-stream">
            <div className="openui-telemetry-track">
              {Array.from({ length: 24 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    height: i % 3 === 0 ? "18px" : "6px",
                    backgroundColor: colors.accent,
                  }}
                  className="block w-[2px] rounded-full opacity-55"
                />
              ))}
            </div>
          </div>
        )}

        {/* Изумрудный DevTools Padding Overlay (все 4 стороны + Content Box) */}
        {showPaddingOverlay && (
          <div
            data-testid="devtools-overlay"
            aria-hidden
            className="pointer-events-none absolute inset-0 z-30"
          >
            <div
              className="absolute inset-x-0 top-0 z-30 flex items-center justify-center border-b border-dashed border-[#10B981]"
              style={{
                height: `${s.paddingTop}px`,
                minHeight: s.paddingTop === 0 ? "2px" : undefined,
                backgroundImage: s.paddingTop > 0 ? paddingHatch : undefined,
                opacity: hl === "padding" || hl === "padding-top" ? 1 : 0.45,
              }}
            >
              <span className="font-mono-num rounded bg-[#059669] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                padding-top: {s.paddingTop}px
              </span>
            </div>
            <div
              className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-center border-t border-dashed border-[#10B981]"
              style={{
                height: `${s.paddingBottom}px`,
                minHeight: s.paddingBottom === 0 ? "2px" : undefined,
                backgroundImage: s.paddingBottom > 0 ? paddingHatch : undefined,
                opacity: hl === "padding" || hl === "padding-bottom" ? 1 : 0.45,
              }}
            >
              <span className="font-mono-num rounded bg-[#059669] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                padding-bottom: {s.paddingBottom}px
              </span>
            </div>
            <div
              className="absolute left-0 z-30 flex items-center justify-center border-r border-dashed border-[#10B981]"
              style={{
                width: `${s.paddingX}px`,
                top: `${s.paddingTop}px`,
                bottom: `${s.paddingBottom}px`,
                backgroundImage: s.paddingX > 0 ? paddingHatch : undefined,
                opacity: hl === "padding" || hl === "padding-x" ? 1 : 0.45,
              }}
            >
              {s.paddingX >= 20 && (
                <span className="font-mono-num rounded bg-[#059669] px-1 py-0.5 text-[9px] font-semibold text-white shadow">
                  {s.paddingX}
                </span>
              )}
            </div>
            <div
              className="absolute right-0 z-30 flex items-center justify-center border-l border-dashed border-[#10B981]"
              style={{
                width: `${s.paddingX}px`,
                top: `${s.paddingTop}px`,
                bottom: `${s.paddingBottom}px`,
                backgroundImage: s.paddingX > 0 ? paddingHatch : undefined,
                opacity: hl === "padding" || hl === "padding-x" ? 1 : 0.45,
              }}
            >
              {s.paddingX >= 20 && (
                <span className="font-mono-num rounded bg-[#059669] px-1 py-0.5 text-[9px] font-semibold text-white shadow">
                  {s.paddingX}
                </span>
              )}
            </div>
            <div
              className="absolute z-20 border border-dashed border-[#3B82F6]/80"
              style={{
                top: `${s.paddingTop}px`,
                bottom: `${s.paddingBottom}px`,
                left: `${s.paddingX}px`,
                right: `${s.paddingX}px`,
              }}
            />
          </div>
        )}

        {/* Линейка ширины блока */}
        {showWidthOverlay && (
          <div
            data-testid="devtools-overlay"
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-1/2 z-30 flex -translate-y-1/2 items-center"
          >
            <span className="h-4 w-[2px] bg-[#2563EB]" />
            <span className="h-[1.5px] flex-1 bg-[#2563EB]" />
            <span className="font-mono-num mx-2 rounded bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              width: {s.blockWidthPct}%
            </span>
            <span className="h-[1.5px] flex-1 bg-[#2563EB]" />
            <span className="h-4 w-[2px] bg-[#2563EB]" />
          </div>
        )}

        {/* Линейка минимальной высоты */}
        {showMinHeightOverlay && (
          <div
            data-testid="devtools-overlay"
            aria-hidden
            className="pointer-events-none absolute bottom-0 right-4 top-0 z-30 flex flex-col items-center"
          >
            <span className="h-[2px] w-4 bg-[#2563EB]" />
            <span className="w-[1.5px] flex-1 bg-[#2563EB]" />
            <span className="font-mono-num my-1 rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow whitespace-nowrap">
              min-height: {s.minHeight}px
            </span>
            <span className="w-[1.5px] flex-1 bg-[#2563EB]" />
            <span className="h-[2px] w-4 bg-[#2563EB]" />
          </div>
        )}

        <div
          className="relative mx-auto w-full"
          style={{
            maxWidth: `${s.containerMaxWidth}px`,
            ...(showContainerOverlay
              ? {
                  outline: "1.5px dashed #3B82F6",
                  outlineOffset: "2px",
                }
              : {}),
          }}
        >
          {showContainerOverlay && (
            <div
              data-testid="devtools-overlay"
              aria-hidden
              className="pointer-events-none absolute -top-5 left-1/2 z-30 -translate-x-1/2"
            >
              <span className="font-mono-num whitespace-nowrap rounded bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                container: {s.containerMaxWidth}px
              </span>
            </div>
          )}

          {/* 21ST.DEV: SPOTLIGHT HERO */}
          {block.type === "spotlight-hero" && (
            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setSpotlightPos({
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                });
              }}
              onMouseLeave={() => setSpotlightPos(null)}
              className="relative overflow-hidden rounded-xl py-8 px-4"
            >
              <div aria-hidden className="tw21-grid-bg pointer-events-none absolute inset-0 opacity-50" />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: spotlightPos ? 1 : 0.75,
                  background: spotlightPos
                    ? `radial-gradient(520px circle at ${spotlightPos.x}px ${spotlightPos.y}px, ${colors.accent}44, transparent 70%)`
                    : `radial-gradient(480px circle at 50% 0%, ${colors.accent}38, transparent 70%)`,
                }}
              />
              <div className={`relative z-10 mx-auto flex max-w-3xl flex-col gap-5 ${alignItemsClass}`}>
                {block.content.eyebrow && (
                  <span
                    style={{
                      borderColor: `${colors.accent}66`,
                      backgroundColor: `${colors.accent}18`,
                      color: colors.accent,
                    }}
                    className="font-mono-num inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                    {renderEditable("eyebrow", txt(block.content.eyebrow), "span", "")}
                  </span>
                )}
                {renderEditable("title", txt(block.content.title), "h1", "m-0", headingStyle)}
                {block.content.subtitle &&
                  renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0 max-w-2xl", {
                    color: colors.muted,
                  })}
                <form
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (waitlistEmail.trim()) setWaitlistDone(true);
                  }}
                  className={`mt-2 flex w-full max-w-md flex-wrap gap-2 ${justifyBtnsClass}`}
                >
                  {waitlistDone ? (
                    <div
                      style={{
                        borderColor: "#10B981",
                        backgroundColor: "rgba(16,185,129,0.16)",
                        color: "#A7F3D0",
                        borderRadius: btnRadius,
                      }}
                      className="w-full border px-4 py-2.5 text-center text-sm font-semibold"
                    >
                      {lang === "ru"
                        ? "Заявка принята! Проверьте почту."
                        : "Ariza qabul qilindi! Pochtani tekshiring."}
                    </div>
                  ) : (
                    <>
                      <input
                        type="email"
                        value={waitlistEmail}
                        onChange={(e) => setWaitlistEmail(e.target.value)}
                        placeholder={txt(block.content.waitlistPlaceholder) || "name@company.uz"}
                        style={{
                          borderColor: colors.border,
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderRadius: btnRadius,
                        }}
                        className="h-11 min-w-[200px] flex-1 border px-4 text-sm outline-none"
                      />
                      <button
                        type="submit"
                        style={{
                          backgroundColor: colors.accent,
                          color: palette.accentText,
                          borderRadius: btnRadius,
                        }}
                        className="h-11 px-5 text-sm font-semibold"
                      >
                        {txt(block.content.primaryCta) || (lang === "ru" ? "Начать" : "Boshlash")}
                      </button>
                    </>
                  )}
                </form>
              </div>
            </div>
          )}

          {/* 21ST.DEV: BENTO GRID */}
          {block.type === "bento" && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-2 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.accent }
                  )}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>

              <DevToolsGapGrid
                showGap={showGapOverlay}
                gapPx={s.gap}
                className={`grid ${breakpoint === "mobile" ? "grid-cols-1" : "grid-cols-12"}`}
                style={{ gap: `${s.gap}px` }}
              >
                {(block.content.bentoCards ?? []).map((card) => {
                  const colCls =
                    breakpoint === "mobile"
                      ? ""
                      : card.span === 2
                        ? "col-span-7"
                        : "col-span-5";
                  const active = activeBentoId === card.id;
                  return (
                    <div
                      key={card.id}
                      onMouseEnter={() => setActiveBentoId(card.id)}
                      onMouseLeave={() => setActiveBentoId(null)}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: active ? colors.accent : colors.border,
                        borderRadius: cardRadius,
                        backgroundImage: active
                          ? `radial-gradient(360px circle at 20% 0%, ${colors.accent}22, transparent 70%)`
                          : undefined,
                      }}
                      className={`${colCls} flex min-h-[168px] flex-col justify-between gap-4 border p-6 text-left transition-all duration-200`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono-num text-[11px] font-semibold uppercase tracking-wider"
                          style={{ color: colors.accent }}
                        >
                          {txt(card.tag)}
                        </span>
                        {card.metric && (
                          <span
                            className="font-mono-num rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                            style={{ borderColor: colors.border, color: colors.text }}
                          >
                            {txt(card.metric)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="m-0 text-xl font-bold" style={{ fontFamily: headingFont }}>
                          {txt(card.title)}
                        </h3>
                        <p className="m-0 mt-1.5 text-sm leading-relaxed" style={{ color: colors.muted }}>
                          {txt(card.description)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </DevToolsGapGrid>
            </div>
          )}

          {/* 21ST.DEV: MARQUEE */}
          {block.type === "marquee" && (
            <div className="flex flex-col gap-5">
              {block.content.eyebrow && (
                <div className={`flex flex-col ${alignItemsClass}`}>
                  {renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.muted }
                  )}
                </div>
              )}
              <div className="tw21-marquee-mask">
                <div className="tw21-marquee-track">
                  {[...(block.content.marqueeItems ?? []), ...(block.content.marqueeItems ?? [])].map(
                    (mq, idx) => (
                      <div
                        key={`${mq.id}-${idx}`}
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          borderRadius: cardRadius,
                        }}
                        className="flex items-center gap-3 border px-5 py-3 shrink-0"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: colors.accent }}
                        />
                        <span className="text-sm font-bold whitespace-nowrap" style={{ fontFamily: headingFont }}>
                          {txt(mq.label)}
                        </span>
                        {mq.note && (
                          <span className="font-mono-num text-[11px] whitespace-nowrap" style={{ color: colors.muted }}>
                            · {txt(mq.note)}
                          </span>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 21ST.DEV: FEATURE STEPS */}
          {block.type === "steps" && (() => {
            const steps = block.content.steps ?? [];
            const activeStep = steps.length > 0 ? steps[activeStepIdx % steps.length] : null;
            return (
              <div className="flex flex-col gap-6">
                <div className={`flex flex-col gap-2 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                </div>

                {activeStep && (
                  <DevToolsGapGrid
                    showGap={showGapOverlay}
                    gapPx={s.gap}
                    className={`grid items-stretch ${breakpoint === "mobile" ? "grid-cols-1" : "grid-cols-12"}`}
                    style={{ gap: `${s.gap}px` }}
                  >
                    <div
                      className={breakpoint === "mobile" ? "flex flex-col gap-2" : "col-span-6 flex flex-col gap-2.5"}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {steps.map((stp, idx) => {
                        const active = idx === activeStepIdx % steps.length;
                        return (
                          <button
                            key={stp.id}
                            type="button"
                            onClick={() => setActiveStepIdx(idx)}
                            style={{
                              backgroundColor: active ? colors.surface : "transparent",
                              borderColor: active ? colors.accent : colors.border,
                              borderRadius: cardRadius,
                            }}
                            className="relative flex flex-col gap-1 overflow-hidden border p-4 text-left transition-all"
                          >
                            {active && (
                              <span
                                style={{ backgroundColor: colors.accent }}
                                className="absolute inset-y-0 left-0 w-1"
                              />
                            )}
                            <div className="flex items-center justify-between pl-1">
                              <span
                                className="font-mono-num text-xs font-bold"
                                style={{ color: colors.accent }}
                              >
                                {stp.step}
                              </span>
                              <span className="font-mono-num text-[11px]" style={{ color: colors.muted }}>
                                {txt(stp.metric)}
                              </span>
                            </div>
                            <span className="pl-1 text-base font-bold" style={{ fontFamily: headingFont }}>
                              {txt(stp.title)}
                            </span>
                            <span className="pl-1 text-sm" style={{ color: colors.muted }}>
                              {txt(stp.description)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: colors.accent,
                        borderRadius: cardRadius,
                        backgroundImage: `radial-gradient(400px circle at 100% 0%, ${colors.accent}20, transparent 70%)`,
                      }}
                      className={`${
                        breakpoint === "mobile" ? "" : "col-span-6"
                      } flex flex-col justify-between gap-6 border p-7 text-left shadow-lg`}
                    >
                      <span
                        className="font-mono-num w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase"
                        style={{ backgroundColor: `${colors.accent}1C`, color: colors.accent }}
                      >
                        {txt(activeStep.highlight)}
                      </span>
                      <div>
                        <div className="font-mono-num text-5xl font-extrabold" style={{ color: colors.accent }}>
                          {txt(activeStep.metric)}
                        </div>
                        <h3 className="m-0 mt-3 text-2xl font-bold" style={{ fontFamily: headingFont }}>
                          {txt(activeStep.title)}
                        </h3>
                        <p className="m-0 mt-2 text-sm leading-relaxed" style={{ color: colors.muted }}>
                          {txt(activeStep.description)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveStepIdx((i) => (i + 1) % steps.length);
                        }}
                        style={{
                          backgroundColor: colors.accent,
                          color: palette.accentText,
                          borderRadius: btnRadius,
                        }}
                        className="w-fit px-4 py-2 text-xs font-semibold"
                      >
                        {lang === "ru" ? "Следующий шаг →" : "Keyingi qadam →"}
                      </button>
                    </div>
                  </DevToolsGapGrid>
                )}
              </div>
            );
          })()}

          {/* 1. NAVBAR (open-ui · 051/023 — Aave Pill + Pool Sticky) */}
          {block.type === "navbar" && (
            <div
              className="flex flex-wrap items-center justify-between gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              {renderEditable(
                "title",
                txt(block.content.title),
                "span",
                "text-base font-extrabold tracking-tight",
                { fontFamily: headingFont }
              )}

              <nav
                className="flex flex-wrap items-center gap-1 rounded-full border p-1"
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
              >
                {(block.content.navLinks ?? []).map((lnk, idx) => {
                  const active = idx === activeNavIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveNavIdx(idx)}
                      style={{
                        backgroundColor: active ? colors.accent : "transparent",
                        color: active ? palette.accentText : colors.muted,
                        borderRadius: "9999px",
                      }}
                      className="px-3 py-1 text-xs font-semibold transition-all duration-200"
                    >
                      {txt(lnk.label)}
                    </button>
                  );
                })}
              </nav>

              {block.content.primaryCta && (
                <span
                  style={{
                    backgroundColor: colors.accent,
                    color: palette.accentText,
                    borderRadius: btnRadius,
                  }}
                  className="inline-flex items-center px-4 py-1.5 text-xs font-semibold"
                >
                  {renderEditable("primaryCta", txt(block.content.primaryCta), "span", "")}
                </span>
              )}
            </div>
          )}

          {/* 2. HERO (open-ui · 093/078 — Graphical Pill Tap + Mintlify Telemetry) */}
          {block.type === "hero" && (
            <DevToolsGapGrid
              showGap={showGapOverlay}
              gapPx={s.gap}
              className={`grid items-center ${
                s.layoutMode === "stacked" || breakpoint === "mobile"
                  ? "grid-cols-1"
                  : "grid-cols-12"
              }`}
              style={{ gap: `${s.gap}px` }}
            >
              <div
                className={`flex flex-col gap-4 ${alignItemsClass} ${
                  s.layoutMode === "stacked" || breakpoint === "mobile"
                    ? ""
                    : s.layoutMode === "media-left"
                      ? "col-span-6 order-2"
                      : "col-span-6 order-1"
                }`}
              >
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.accent }
                  )}
                <div className="flex flex-col gap-2.5">
                  {renderEditable("title", txt(block.content.title), "h1", "m-0", headingStyle)}
                  {activeHeroPill && (
                    <button
                      type="button"
                      data-testid="openui-hero-pill"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHeroPillIdx((i) => (i + 1) % heroPills.length);
                      }}
                      title={lang === "ru" ? "Нажмите, чтобы переключить акцент" : "Aksentni almashtirish uchun bosing"}
                      style={{
                        borderColor: colors.accent,
                        backgroundColor: `${colors.accent}18`,
                        color: colors.accent,
                        fontFamily: headingFont,
                      }}
                      className="inline-flex w-fit items-center gap-2 rounded-full border px-4 py-1 text-base font-bold transition-transform active:scale-95"
                    >
                      <span>{txt(activeHeroPill)}</span>
                      <span className="font-mono-num text-[11px] opacity-70">↻</span>
                    </button>
                  )}
                </div>
                {block.content.subtitle &&
                  renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0 max-w-2xl", {
                    color: colors.muted,
                  })}
                <div className={`mt-2 flex flex-wrap gap-3 ${justifyBtnsClass}`}>
                  {block.content.primaryCta && (
                    <span
                      style={{
                        backgroundColor: colors.accent,
                        color: palette.accentText,
                        borderRadius: btnRadius,
                      }}
                      className="inline-flex items-center px-5 py-2.5 text-sm font-semibold"
                    >
                      {renderEditable("primaryCta", txt(block.content.primaryCta), "span", "")}
                    </span>
                  )}
                  {block.content.secondaryCta && (
                    <span
                      style={{
                        borderColor: colors.border,
                        color: colors.text,
                        borderRadius: btnRadius,
                      }}
                      className="inline-flex items-center border px-5 py-2.5 text-sm font-medium"
                    >
                      {renderEditable("secondaryCta", txt(block.content.secondaryCta), "span", "")}
                    </span>
                  )}
                </div>
              </div>

              {block.content.imageUrl && (
                <div
                  className={
                    s.layoutMode === "stacked" || breakpoint === "mobile"
                      ? ""
                      : s.layoutMode === "media-left"
                        ? "col-span-6 order-1"
                        : "col-span-6 order-2"
                  }
                >
                  <img
                    src={block.content.imageUrl}
                    alt={txt(block.content.imageAlt) || txt(block.content.title)}
                    style={{
                      borderRadius: cardRadius,
                      border: `1px solid ${colors.border}`,
                    }}
                    className="h-auto w-full object-cover"
                  />
                </div>
              )}
            </DevToolsGapGrid>
          )}

          {/* 3. FEATURES (open-ui · 045 — Interface Craft Card Stack + Grid) */}
          {block.type === "features" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className={`flex flex-col gap-2 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                </div>
                <div
                  className="inline-flex rounded-full border p-0.5 text-[11px] font-semibold"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {(["stack", "grid"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setFeaturesView(mode)}
                      style={{
                        backgroundColor: featuresView === mode ? colors.accent : "transparent",
                        color: featuresView === mode ? palette.accentText : colors.muted,
                        borderRadius: "9999px",
                      }}
                      className="px-3 py-1 transition-colors"
                    >
                      {mode === "stack"
                        ? lang === "ru"
                          ? "Колода"
                          : "Koloda"
                        : lang === "ru"
                          ? "Сетка"
                          : "Tarmoq"}
                    </button>
                  ))}
                </div>
              </div>

              {featuresView === "stack" && featureItems.length > 0 && breakpoint !== "mobile" ? (
                <DevToolsGapGrid
                  showGap={showGapOverlay}
                  gapPx={s.gap}
                  className="grid grid-cols-12 items-center"
                  style={{ gap: `${s.gap}px` }}
                >
                  <div
                    className="relative col-span-6 h-56 select-none"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStackIdx((i) => (i + 1) % featureItems.length);
                    }}
                  >
                    {featureItems.map((item, idx) => {
                      const offset = (idx - stackIdx + featureItems.length) % featureItems.length;
                      const isFront = offset === 0;
                      const rotate = offset === 0 ? 0 : offset === 1 ? 3 : -3;
                      const translateY = offset * 10;
                      const scale = Math.max(0.9, 1 - offset * 0.045);
                      return (
                        <div
                          key={item.id}
                          style={{
                            backgroundColor: isFront ? colors.surface : colors.border,
                            borderColor: isFront ? colors.accent : colors.border,
                            borderRadius: cardRadius,
                            transform: `translateY(${translateY}px) scale(${scale}) rotate(${rotate}deg)`,
                            zIndex: featureItems.length - offset,
                            opacity: Math.max(0.45, 1 - offset * 0.25),
                          }}
                          className="absolute inset-x-0 top-0 flex h-44 cursor-pointer flex-col justify-between border p-6 text-left shadow-lg transition-all duration-300"
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="font-mono-num text-[11px] font-semibold uppercase tracking-wider"
                              style={{ color: colors.accent }}
                            >
                              {txt(item.tag)}
                            </span>
                            <span className="font-mono-num text-[10px]" style={{ color: colors.muted }}>
                              {idx + 1}/{featureItems.length}
                            </span>
                          </div>
                          <div>
                            <h3 className="m-0 text-xl font-bold" style={{ fontFamily: headingFont }}>
                              {txt(item.title)}
                            </h3>
                            <p className="m-0 mt-1.5 text-sm" style={{ color: colors.muted }}>
                              {txt(item.description)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="col-span-6 flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                    {featureItems.map((item, idx) => {
                      const active = idx === stackIdx % featureItems.length;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setStackIdx(idx)}
                          style={{
                            borderColor: active ? colors.accent : colors.border,
                            backgroundColor: active ? `${colors.accent}12` : colors.surface,
                            borderRadius: cardRadius,
                          }}
                          className="flex flex-col gap-0.5 border p-3.5 text-left transition-colors"
                        >
                          <span className="font-mono-num text-[10px] font-semibold" style={{ color: colors.accent }}>
                            {txt(item.tag)}
                          </span>
                          <span className="text-sm font-bold">{txt(item.title)}</span>
                        </button>
                      );
                    })}
                  </div>
                </DevToolsGapGrid>
              ) : (
                <DevToolsGapGrid
                  showGap={showGapOverlay}
                  gapPx={s.gap}
                  className="grid"
                  style={{
                    gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                    gap: `${s.gap}px`,
                  }}
                >
                  {featureItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: cardRadius,
                      }}
                      className="flex flex-col gap-2.5 border p-5 text-left"
                    >
                      <span
                        className="font-mono-num text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: colors.accent }}
                      >
                        {txt(item.tag)}
                      </span>
                      <h3 className="m-0 text-lg font-bold" style={{ fontFamily: headingFont }}>
                        {txt(item.title)}
                      </h3>
                      <p className="m-0 text-sm" style={{ color: colors.muted }}>
                        {txt(item.description)}
                      </p>
                    </div>
                  ))}
                </DevToolsGapGrid>
              )}
            </div>
          )}

          {/* 4. TABS (open-ui · 067/051 — Ferrari Luce Multigraph + Aave Pill) */}
          {block.type === "tabs" && activeTab && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-2 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.accent }
                  )}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>

              <div
                className="inline-flex w-fit flex-wrap gap-1 rounded-full border p-1"
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                onClick={(e) => e.stopPropagation()}
              >
                {tabItems.map((tb, idx) => {
                  const active = idx === activeTabIdx % tabItems.length;
                  return (
                    <button
                      key={tb.id}
                      type="button"
                      data-testid={`openui-tab-${idx}`}
                      onClick={() => setActiveTabIdx(idx)}
                      style={{
                        backgroundColor: active ? colors.accent : "transparent",
                        color: active ? palette.accentText : colors.muted,
                        borderRadius: "9999px",
                      }}
                      className="px-4 py-1.5 text-xs font-semibold transition-all duration-200"
                    >
                      {txt(tb.label)}
                    </button>
                  );
                })}
              </div>

              <DevToolsGapGrid
                showGap={showGapOverlay}
                gapPx={s.gap}
                className={`grid items-center border p-6 text-left ${
                  breakpoint === "mobile" ? "grid-cols-1" : "grid-cols-12"
                }`}
                style={{
                  gap: `${s.gap}px`,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: cardRadius,
                }}
              >
                <div className={breakpoint === "mobile" ? "flex flex-col gap-2" : "col-span-8 flex flex-col gap-2"}>
                  <span
                    className="font-mono-num text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: colors.accent }}
                  >
                    {txt(activeTab.badge)}
                  </span>
                  <h3 className="m-0 text-2xl font-bold" style={{ fontFamily: headingFont }}>
                    {txt(activeTab.heading)}
                  </h3>
                  <p className="m-0 text-sm leading-relaxed" style={{ color: colors.muted }}>
                    {txt(activeTab.body)}
                  </p>
                </div>
                <div
                  className={
                    breakpoint === "mobile"
                      ? "rounded-lg border p-4"
                      : "col-span-4 flex flex-col items-start justify-center rounded-lg border p-5"
                  }
                  style={{ borderColor: colors.border, backgroundColor: `${colors.accent}0F` }}
                >
                  <div className="font-mono-num text-4xl font-bold" style={{ color: colors.accent }}>
                    {txt(activeTab.metricValue)}
                  </div>
                  <div className="mt-1 text-xs font-medium" style={{ color: colors.muted }}>
                    {txt(activeTab.metricLabel)}
                  </div>
                </div>
              </DevToolsGapGrid>
            </div>
          )}

          {/* 5. COMPARE (open-ui · 018 — Dub Slide to Compare) */}
          {block.type === "compare" && block.content.compare && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                </div>
                <div
                  className="inline-flex rounded-full border p-1 text-xs font-semibold"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setComparePct(85)}
                    style={{
                      backgroundColor: comparePct > 60 ? colors.accent : "transparent",
                      color: comparePct > 60 ? palette.accentText : colors.muted,
                      borderRadius: "9999px",
                    }}
                    className="px-3 py-1 transition-colors"
                  >
                    {txt(block.content.compare.leftLabel)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setComparePct(15)}
                    style={{
                      backgroundColor: comparePct < 40 ? colors.accent : "transparent",
                      color: comparePct < 40 ? palette.accentText : colors.muted,
                      borderRadius: "9999px",
                    }}
                    className="px-3 py-1 transition-colors"
                  >
                    {txt(block.content.compare.rightLabel)}
                  </button>
                </div>
              </div>

              <div
                className="relative overflow-hidden border text-left"
                style={{
                  borderColor: colors.border,
                  borderRadius: cardRadius,
                  minHeight: "230px",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Правый слой (Новый подход / После) */}
                <div
                  className="flex h-full min-h-[230px] flex-col justify-center gap-3 p-6 md:p-8"
                  style={{ backgroundColor: colors.surface }}
                >
                  <span
                    className="font-mono-num w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                    style={{ backgroundColor: `${colors.accent}20`, color: colors.accent }}
                  >
                    {txt(block.content.compare.rightLabel)}
                  </span>
                  <h3 className="m-0 text-xl font-bold" style={{ fontFamily: headingFont }}>
                    {txt(block.content.compare.rightTitle)}
                  </h3>
                  <ul className="m-0 flex flex-col gap-2 list-none p-0 text-sm">
                    {block.content.compare.rightPoints.map((pt, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span style={{ color: colors.accent }}>✓</span>
                        <span>{txt(pt)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Левый слой (Старый подход / До) с clip-path */}
                <div
                  className="absolute inset-0 flex flex-col justify-center gap-3 p-6 md:p-8"
                  style={{
                    backgroundColor: "#14161B",
                    color: "#F3F4F6",
                    clipPath: `inset(0 ${100 - comparePct}% 0 0)`,
                  }}
                >
                  <span className="font-mono-num w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">
                    {txt(block.content.compare.leftLabel)}
                  </span>
                  <h3 className="m-0 text-xl font-bold text-white" style={{ fontFamily: headingFont }}>
                    {txt(block.content.compare.leftTitle)}
                  </h3>
                  <ul className="m-0 flex flex-col gap-2 list-none p-0 text-sm text-[#D1D5DB]">
                    {block.content.compare.leftPoints.map((pt, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="text-[#9CA3AF]">—</span>
                        <span>{txt(pt)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Вертикальный разделитель и ручка */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 z-20 flex items-center"
                  style={{ left: `${comparePct}%`, transform: "translateX(-50%)" }}
                >
                  <span className="h-full w-[2px]" style={{ backgroundColor: colors.accent }} />
                  <span
                    style={{ backgroundColor: colors.accent, color: palette.accentText }}
                    className="font-mono-num absolute flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-lg"
                  >
                    ⇄
                  </span>
                </div>

                <input
                  type="range"
                  data-testid="openui-compare-slider"
                  aria-label="Compare slider"
                  min={5}
                  max={95}
                  value={comparePct}
                  onChange={(e) => setComparePct(Number(e.target.value))}
                  className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
                />
              </div>
            </div>
          )}

          {/* 6. FEED (open-ui · 069 — Avara Focus Cards & Info Sheet) */}
          {block.type === "feed" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                  {block.content.subtitle &&
                    renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0 max-w-xl text-sm", {
                      color: colors.muted,
                    })}
                </div>

                <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setActiveFeedCat("all")}
                    style={{
                      borderRadius: btnRadius,
                      backgroundColor: activeFeedCat === "all" ? colors.accent : colors.surface,
                      color: activeFeedCat === "all" ? palette.accentText : colors.text,
                      borderColor: activeFeedCat === "all" ? colors.accent : colors.border,
                    }}
                    className="border px-3 py-1 text-xs font-semibold transition-colors"
                  >
                    {t(lang, "allCategoriesLabel")}
                  </button>
                  {categories.map((cat) => {
                    const active = activeFeedCat === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveFeedCat(cat.id)}
                        style={{
                          borderRadius: btnRadius,
                          backgroundColor: active ? colors.accent : colors.surface,
                          color: active ? palette.accentText : colors.text,
                          borderColor: active ? colors.accent : colors.border,
                        }}
                        className="border px-3 py-1 text-xs font-semibold transition-colors"
                      >
                        {txt(cat.name)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <DevToolsGapGrid
                showGap={showGapOverlay}
                gapPx={s.gap}
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                }}
              >
                {items
                  .filter((it) => it.published)
                  .filter((it) => activeFeedCat === "all" || it.categoryId === activeFeedCat)
                  .slice(0, block.content.feedLimit ?? 6)
                  .map((item) => {
                    const cat = categories.find((c) => c.id === item.categoryId);
                    return (
                      <article
                        key={item.id}
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: quickViewItemId === item.id ? colors.accent : colors.border,
                          borderRadius: cardRadius,
                        }}
                        className="group flex flex-col overflow-hidden border text-left transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        {item.imageUrl && (
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/5">
                            <img
                              src={item.imageUrl}
                              alt={txt(item.title)}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            {txt(item.badge) && (
                              <span
                                style={{
                                  backgroundColor: colors.accent,
                                  color: palette.accentText,
                                  borderRadius: btnRadius,
                                }}
                                className="absolute left-3 top-3 px-2 py-0.5 text-[11px] font-semibold"
                              >
                                {txt(item.badge)}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex flex-1 flex-col gap-2 p-4">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span
                              className="font-mono-num font-semibold uppercase tracking-wider"
                              style={{ color: cat?.color || colors.accent }}
                            >
                              {cat ? txt(cat.name) : "CMS"}
                            </span>
                            <span className="font-mono-num" style={{ color: colors.muted }}>
                              {item.publishedAt}
                            </span>
                          </div>
                          <h3 className="m-0 text-base font-bold leading-snug" style={{ fontFamily: headingFont }}>
                            {txt(item.title)}
                          </h3>
                          <p className="m-0 flex-1 text-sm" style={{ color: colors.muted }}>
                            {txt(item.excerpt)}
                          </p>
                          <div
                            className="mt-2 flex items-center justify-between pt-2 border-t"
                            style={{ borderColor: colors.border }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {item.kind === "product" ? (
                              <span className="font-mono-num text-sm font-bold" style={{ color: colors.text }}>
                                {formatUzs(item.priceUzs)}
                              </span>
                            ) : (
                              <span className="text-xs font-medium" style={{ color: colors.accent }}>
                                {t(lang, "readMore")} →
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setQuickViewItemId(quickViewItemId === item.id ? null : item.id)
                              }
                              style={{
                                backgroundColor: quickViewItemId === item.id ? colors.accent : "transparent",
                                color: quickViewItemId === item.id ? palette.accentText : colors.accent,
                                borderColor: colors.accent,
                                borderRadius: btnRadius,
                              }}
                              className="border px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            >
                              {lang === "ru" ? "Обзор" : "Ko'rish"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
              </DevToolsGapGrid>

              {/* Avara 069 — раскрывающаяся карточка деталей */}
              {quickViewItem && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.accent,
                    borderRadius: cardRadius,
                  }}
                  className="flex flex-col gap-3 border p-5 text-left shadow-lg sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-mono-num text-[10px] font-bold uppercase" style={{ color: colors.accent }}>
                      {txt(quickViewItem.badge) || "DETAIL SHEET"}
                    </span>
                    <h4 className="m-0 text-lg font-bold" style={{ fontFamily: headingFont }}>
                      {txt(quickViewItem.title)}
                    </h4>
                    <p className="m-0 max-w-2xl text-sm" style={{ color: colors.muted }}>
                      {txt(quickViewItem.body) || txt(quickViewItem.excerpt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {quickViewItem.kind === "product" && (
                      <span className="font-mono-num text-base font-bold">
                        {formatUzs(quickViewItem.priceUzs)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setQuickViewItemId(null)}
                      style={{ borderColor: colors.border, borderRadius: btnRadius }}
                      className="border px-3 py-1.5 text-xs font-semibold"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. STATS (open-ui · 035 — Cursor Timeline & Metrics) */}
          {block.type === "stats" && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.accent }
                  )}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>

              <div className="h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: colors.border }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: colors.accent,
                    width: `${statItems.length > 0 ? ((activeStatIdx + 1) / statItems.length) * 100 : 100}%`,
                  }}
                />
              </div>

              <DevToolsGapGrid
                showGap={showGapOverlay}
                gapPx={s.gap}
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                }}
              >
                {statItems.map((st, idx) => {
                  const active = idx === activeStatIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveStatIdx(idx);
                      }}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: active ? colors.accent : colors.border,
                        borderRadius: cardRadius,
                      }}
                      className="flex flex-col gap-1 border p-5 text-left transition-all"
                    >
                      <span className="font-mono-num text-[10px]" style={{ color: colors.muted }}>
                        0{idx + 1}
                      </span>
                      <div className="font-mono-num text-3xl font-bold" style={{ color: colors.accent }}>
                        {txt(st.value)}
                      </div>
                      <div className="text-sm font-bold">{txt(st.label)}</div>
                      <div className="text-xs" style={{ color: colors.muted }}>
                        {txt(st.note)}
                      </div>
                    </button>
                  );
                })}
              </DevToolsGapGrid>
            </div>
          )}

          {/* 8. PRICING (open-ui · 051 — Aave Billing Switch & Plans) */}
          {block.type === "pricing" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                </div>

                <div
                  className="inline-flex rounded-full border p-1 text-xs font-semibold"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {(["monthly", "yearly"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setBillingPeriod(p)}
                      style={{
                        backgroundColor: billingPeriod === p ? colors.accent : "transparent",
                        color: billingPeriod === p ? palette.accentText : colors.muted,
                        borderRadius: "9999px",
                      }}
                      className="px-3 py-1 transition-colors"
                    >
                      {p === "monthly"
                        ? lang === "ru"
                          ? "База"
                          : "Oylik"
                        : lang === "ru"
                          ? "Год −20%"
                          : "Yillik −20%"}
                    </button>
                  ))}
                </div>
              </div>

              <DevToolsGapGrid
                showGap={showGapOverlay}
                gapPx={s.gap}
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                }}
              >
                {(block.content.tiers ?? []).map((tier) => (
                  <div
                    key={tier.id}
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: tier.highlighted ? colors.accent : colors.border,
                      borderRadius: cardRadius,
                    }}
                    className={`flex flex-col gap-4 border p-6 text-left ${
                      tier.highlighted ? "ring-1 ring-inset" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold">{txt(tier.name)}</span>
                      <span className="font-mono-num text-xs" style={{ color: colors.muted }}>
                        {txt(tier.period)}
                      </span>
                    </div>
                    <div className="font-mono-num text-2xl font-bold" style={{ color: colors.text }}>
                      {applyYearlyDiscount(txt(tier.price))}
                    </div>
                    <p className="m-0 text-sm" style={{ color: colors.muted }}>
                      {txt(tier.description)}
                    </p>
                    <ul className="m-0 flex flex-1 flex-col gap-2 list-none p-0 text-sm">
                      {tier.features.map((f, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span style={{ color: colors.accent }}>✓</span>
                          <span>{txt(f)}</span>
                        </li>
                      ))}
                    </ul>
                    <span
                      style={{
                        backgroundColor: tier.highlighted ? colors.accent : "transparent",
                        color: tier.highlighted ? palette.accentText : colors.text,
                        borderColor: tier.highlighted ? colors.accent : colors.border,
                        borderRadius: btnRadius,
                      }}
                      className="inline-flex justify-center border px-4 py-2 text-sm font-semibold"
                    >
                      {txt(tier.ctaLabel)}
                    </span>
                  </div>
                ))}
              </DevToolsGapGrid>
            </div>
          )}

          {/* 9. TESTIMONIALS (open-ui · 053 — Stripe Sessions 3D Tilt Carousel) */}
          {block.type === "testimonials" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                </div>

                {testimonials.length > 1 && (
                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTestimonialIdx(
                          (i) => (i - 1 + testimonials.length) % testimonials.length
                        )
                      }
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTestimonialIdx((i) => (i + 1) % testimonials.length)
                      }
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>

              <DevToolsGapGrid
                showGap={showGapOverlay}
                gapPx={s.gap}
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                }}
              >
                {testimonials.map((tm, idx) => {
                  const focused = idx === activeTestimonialIdx % testimonials.length;
                  return (
                    <blockquote
                      key={tm.id}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: focused ? colors.accent : colors.border,
                        borderRadius: cardRadius,
                      }}
                      className="openui-tilt-card m-0 flex flex-col justify-between gap-4 border p-6 text-left shadow-sm"
                    >
                      <p className="m-0 text-base leading-relaxed">«{txt(tm.quote)}»</p>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{txt(tm.author)}</span>
                        <span className="text-xs" style={{ color: colors.muted }}>
                          {txt(tm.role)} · {txt(tm.company)}
                        </span>
                      </div>
                    </blockquote>
                  );
                })}
              </DevToolsGapGrid>
            </div>
          )}

          {/* 10. FAQ (open-ui · 004 — Skiper UI Accordion) */}
          {block.type === "faq" && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.accent }
                  )}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>

              <div className="flex flex-col gap-2.5 text-left" onClick={(e) => e.stopPropagation()}>
                {(block.content.faqs ?? []).map((fq) => {
                  const isOpen = openFaqId === fq.id;
                  return (
                    <div
                      key={fq.id}
                      data-testid={`openui-faq-item-${fq.id}`}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: isOpen ? colors.accent : colors.border,
                        borderRadius: cardRadius,
                      }}
                      className="overflow-hidden border transition-colors"
                    >
                      <button
                        type="button"
                        data-testid={`openui-faq-btn-${fq.id}`}
                        onClick={() => setOpenFaqId(isOpen ? null : fq.id)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold"
                      >
                        <span style={{ fontFamily: headingFont }}>{txt(fq.question)}</span>
                        <span
                          style={{
                            color: colors.accent,
                            transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                          }}
                          className="shrink-0 text-xl font-normal leading-none transition-transform duration-200"
                        >
                          +
                        </span>
                      </button>
                      {isOpen && (
                        <div
                          className="px-5 pb-4 text-sm leading-relaxed"
                          style={{ color: colors.muted }}
                        >
                          {txt(fq.answer)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 11. CTA (open-ui · 087 — X Money 3D Card Reveal) */}
          {block.type === "cta" && (
            <div
              className={`openui-envelope-stage flex flex-col gap-4 ${alignItemsClass}`}
              onClick={(e) => {
                e.stopPropagation();
                setCtaOpen((prev) => !prev);
              }}
            >
              <div
                data-open={ctaOpen ? "true" : "false"}
                style={{
                  borderColor: colors.border,
                  borderRadius: cardRadius,
                  backgroundColor: colors.surface,
                }}
                className="openui-envelope-card mx-auto flex w-full max-w-2xl flex-col gap-3 border p-8 shadow-xl"
              >
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                    { color: colors.accent }
                  )}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                {block.content.subtitle &&
                  renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0", {
                    color: colors.muted,
                  })}
                {block.content.primaryCta && (
                  <div className={`mt-2 flex ${justifyBtnsClass}`}>
                    <span
                      style={{
                        backgroundColor: colors.accent,
                        color: palette.accentText,
                        borderRadius: btnRadius,
                      }}
                      className="inline-flex items-center px-6 py-3 text-sm font-semibold"
                    >
                      {renderEditable("primaryCta", txt(block.content.primaryCta), "span", "")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 12. FOOTER (open-ui · 081 — Dia Mesh Gradient Signature Footer) */}
          {block.type === "footer" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-left">
                <div className="flex flex-col gap-1">
                  {renderEditable(
                    "footerCopyright",
                    txt(block.content.footerCopyright),
                    "div",
                    "text-sm font-semibold"
                  )}
                  {block.content.footerNote &&
                    renderEditable("footerNote", txt(block.content.footerNote), "div", "text-xs", {
                      color: colors.muted,
                    })}
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-medium">
                  {(block.content.footerLinks ?? []).map((lnk, i) => (
                    <span key={i} style={{ color: colors.muted }}>
                      {txt(lnk.label)}
                    </span>
                  ))}
                </div>
              </div>
              <div aria-hidden className="openui-dia-mesh" />
            </div>
          )}

          {/* namethatui.com: COMMAND PALETTE (⌘K) */}
          {block.type === "command-palette" && (() => {
            const allCommands = block.content.commands ?? [];
            const q = cmdQuery.trim().toLowerCase();
            const filtered = q
              ? allCommands.filter((c) => {
                  const lbl = txt(c.label).toLowerCase();
                  const grp = txt(c.group).toLowerCase();
                  return lbl.includes(q) || grp.includes(q) || c.shortcut.toLowerCase().includes(q);
                })
              : allCommands;
            const groups: Array<{ name: string; items: typeof filtered }> = [];
            for (const cmd of filtered) {
              const gName = txt(cmd.group);
              const existing = groups.find((g) => g.name === gName);
              if (existing) existing.items.push(cmd);
              else groups.push({ name: gName, items: [cmd] });
            }
            return (
              <div className="flex flex-col gap-6">
                <div className={`flex flex-col gap-2 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                  {block.content.subtitle &&
                    renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0 max-w-2xl", {
                      color: colors.muted,
                    })}
                </div>

                <div
                  role="dialog"
                  aria-label={txt(block.content.title) || "Command Palette"}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: cardRadius,
                  }}
                  className="mx-auto w-full max-w-xl overflow-hidden border text-left shadow-xl"
                >
                  <div
                    style={{ borderColor: colors.border }}
                    className="flex items-center gap-3 border-b px-4 py-3"
                  >
                    <span className="font-mono-num text-sm opacity-60">⌕</span>
                    <input
                      type="text"
                      data-testid="ntui-cmd-input"
                      value={cmdQuery}
                      onChange={(e) => {
                        setCmdQuery(e.target.value);
                        setCmdSelectedText(null);
                      }}
                      placeholder={
                        txt(block.content.commandPlaceholder) ||
                        (lang === "ru" ? "Поиск команды..." : "Buyruq qidirish...")
                      }
                      style={{ color: colors.text }}
                      className="w-full bg-transparent text-sm outline-none placeholder:opacity-50"
                    />
                    <kbd
                      style={{ borderColor: colors.border, color: colors.muted }}
                      className="font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                    >
                      ⌘K
                    </kbd>
                  </div>

                  <div className="max-h-72 overflow-y-auto p-2">
                    {groups.length === 0 ? (
                      <div
                        className="px-3 py-6 text-center text-xs"
                        style={{ color: colors.muted }}
                      >
                        {lang === "ru" ? "Команды не найдены" : "Buyruqlar topilmadi"}
                      </div>
                    ) : (
                      groups.map((grp) => (
                        <div key={grp.name} className="mb-2 last:mb-0">
                          <div
                            className="font-mono-num px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                            style={{ color: colors.muted }}
                          >
                            {grp.name}
                          </div>
                          {grp.items.map((cmd) => (
                            <button
                              key={cmd.id}
                              type="button"
                              data-testid={`ntui-cmd-item-${cmd.id}`}
                              onClick={() => setCmdSelectedText(txt(cmd.label))}
                              style={{
                                borderRadius: `${Math.max(4, s.cardRadius - 6)}px`,
                                color: colors.text,
                              }}
                              className="flex w-full items-center justify-between gap-3 px-2.5 py-2 text-left text-sm transition-colors hover:bg-black/5"
                            >
                              <span className="truncate font-medium">{txt(cmd.label)}</span>
                              <kbd
                                style={{ borderColor: colors.border, color: colors.muted }}
                                className="font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[10px]"
                              >
                                {cmd.shortcut}
                              </kbd>
                            </button>
                          ))}
                        </div>
                      ))
                    )}
                  </div>

                  <div
                    style={{ borderColor: colors.border, color: colors.muted }}
                    className="flex items-center justify-between gap-2 border-t px-4 py-2 text-[11px]"
                  >
                    <span className="truncate font-medium" data-testid="ntui-cmd-status">
                      {cmdSelectedText
                        ? `${lang === "ru" ? "Выбрано:" : "Tanlandi:"} ${cmdSelectedText}`
                        : lang === "ru"
                          ? `Найдено команд: ${filtered.length}`
                          : `Topilgan buyruqlar: ${filtered.length}`}
                    </span>
                    <span className="font-mono-num shrink-0 opacity-75">Enter ↵</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* namethatui.com: CAROUSEL & PAGINATION DOTS */}
          {block.type === "carousel" && (() => {
            const slides = block.content.slides ?? [];
            const count = slides.length;
            const currentIdx = count > 0 ? ((slideIdx % count) + count) % count : 0;
            const activeSlide = count > 0 ? slides[currentIdx] : null;
            return (
              <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                    {block.content.eyebrow &&
                      renderEditable(
                        "eyebrow",
                        txt(block.content.eyebrow),
                        "div",
                        "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                        { color: colors.accent }
                      )}
                    {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                  </div>

                  {count > 1 && (
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <span
                        className="font-mono-num mr-1 text-xs font-semibold"
                        style={{ color: colors.muted }}
                      >
                        {String(currentIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        aria-label={lang === "ru" ? "Предыдущий слайд" : "Oldingi slayd"}
                        onClick={() => setSlideIdx((i) => (i - 1 + count) % count)}
                        style={{
                          borderColor: colors.border,
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderRadius: btnRadius,
                        }}
                        className="flex h-9 w-9 items-center justify-center border text-sm font-bold transition-opacity hover:opacity-80"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={lang === "ru" ? "Следующий слайд" : "Keyingi slayd"}
                        onClick={() => setSlideIdx((i) => (i + 1) % count)}
                        style={{
                          borderColor: colors.border,
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderRadius: btnRadius,
                        }}
                        className="flex h-9 w-9 items-center justify-center border text-sm font-bold transition-opacity hover:opacity-80"
                      >
                        →
                      </button>
                    </div>
                  )}
                </div>

                {activeSlide && (
                  <div
                    role="region"
                    aria-roledescription="carousel"
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: cardRadius,
                    }}
                    className="overflow-hidden border shadow-md"
                  >
                    <DevToolsGapGrid
                      showGap={showGapOverlay}
                      gapPx={s.gap}
                      className={`grid items-stretch ${breakpoint === "mobile" ? "grid-cols-1" : "grid-cols-12"}`}
                      style={{ gap: `${s.gap}px` }}
                    >
                      {activeSlide.imageUrl && (
                        <div
                          className={`${
                            breakpoint === "mobile" ? "aspect-video" : "col-span-6 min-h-[260px]"
                          } overflow-hidden bg-black/10`}
                        >
                          <img
                            src={activeSlide.imageUrl}
                            alt={txt(activeSlide.title)}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${currentIdx + 1} / ${count}`}
                        className={`${
                          activeSlide.imageUrl && breakpoint !== "mobile" ? "col-span-6" : "col-span-12"
                        } flex flex-col justify-center gap-3 p-7 text-left`}
                      >
                        <span
                          className="font-mono-num w-fit rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                          style={{ backgroundColor: `${colors.accent}1A`, color: colors.accent }}
                        >
                          {txt(activeSlide.tag)}
                        </span>
                        <h3 className="m-0 text-2xl font-bold" style={{ fontFamily: headingFont }}>
                          {txt(activeSlide.title)}
                        </h3>
                        <p className="m-0 text-sm leading-relaxed" style={{ color: colors.muted }}>
                          {txt(activeSlide.description)}
                        </p>
                      </div>
                    </DevToolsGapGrid>
                  </div>
                )}

                {count > 1 && (
                  <div
                    role="tablist"
                    aria-label={lang === "ru" ? "Слайды" : "Slaydlar"}
                    className="flex items-center justify-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {slides.map((sld, i) => {
                      const active = i === currentIdx;
                      return (
                        <button
                          key={sld.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={txt(sld.title)}
                          onClick={() => setSlideIdx(i)}
                          style={{
                            width: active ? "28px" : "8px",
                            backgroundColor: active ? colors.accent : colors.border,
                          }}
                          className="h-2 rounded-full transition-all duration-200"
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* namethatui.com: DOCK + POPOVER */}
          {block.type === "dock" && (() => {
            const dockItems = block.content.dockItems ?? [];
            const activeItem = activeDockId
              ? dockItems.find((d) => d.id === activeDockId) ?? null
              : null;
            return (
              <div className="flex flex-col gap-6">
                <div className={`flex flex-col gap-2 ${alignItemsClass}`}>
                  {block.content.eyebrow &&
                    renderEditable(
                      "eyebrow",
                      txt(block.content.eyebrow),
                      "div",
                      "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]",
                      { color: colors.accent }
                    )}
                  {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
                  {block.content.subtitle &&
                    renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0 max-w-xl", {
                      color: colors.muted,
                    })}
                </div>

                <div
                  className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 pt-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Popover bubble */}
                  <div className="min-h-[88px] w-full max-w-sm">
                    {activeItem ? (
                      <div
                        role="dialog"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.accent,
                          borderRadius: cardRadius,
                        }}
                        className="relative border px-5 py-3.5 text-left shadow-xl"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold" style={{ fontFamily: headingFont }}>
                            {txt(activeItem.popoverTitle)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveDockId(null)}
                            className="text-xs opacity-60 hover:opacity-100"
                          >
                            ✕
                          </button>
                        </div>
                        <p className="m-0 mt-1 text-xs leading-relaxed" style={{ color: colors.muted }}>
                          {txt(activeItem.popoverBody)}
                        </p>
                      </div>
                    ) : (
                      <div
                        className="flex h-[88px] items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
                        style={{ borderColor: colors.border, color: colors.muted }}
                      >
                        {lang === "ru"
                          ? "Нажмите на иконку дока ниже, чтобы открыть Popover"
                          : "Popover oynasini ochish uchun quyidagi dok belgisini bosing"}
                      </div>
                    )}
                  </div>

                  {/* macOS-style floating dock bar */}
                  <div
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: `${Math.max(16, s.cardRadius)}px`,
                    }}
                    className="inline-flex flex-wrap items-center justify-center gap-3 border px-4 py-3 shadow-lg"
                  >
                    {dockItems.map((item) => {
                      const active = activeDockId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveDockId(active ? null : item.id)}
                          aria-label={txt(item.label)}
                          title={txt(item.label)}
                          style={{
                            backgroundColor: active ? colors.accent : `${colors.accent}12`,
                            borderColor: active ? colors.accent : colors.border,
                            color: active ? palette.accentText : colors.text,
                            borderRadius: btnRadius,
                          }}
                          className="ntui-dock-btn relative flex h-12 w-12 items-center justify-center border text-lg font-semibold"
                        >
                          <span>{item.icon}</span>
                          {item.badgeCount && item.badgeCount > 0 && (
                            <span className="font-mono-num absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white shadow">
                              {item.badgeCount}
                            </span>
                          )}
                          {active && (
                            <span
                              style={{ backgroundColor: colors.accent }}
                              className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* namethatui.com: BREADCRUMB (COLLAPSIBLE ELLIPSIS) */}
          {block.type === "breadcrumb" && (() => {
            const crumbs = block.content.breadcrumbs ?? [];
            const shouldCollapse = !breadcrumbExpanded && crumbs.length > 3;
            const visibleCrumbs = shouldCollapse
              ? [crumbs[0], null, crumbs[crumbs.length - 1]]
              : crumbs;
            return (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center gap-1.5 text-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  {visibleCrumbs.map((crumb, idx) => {
                    const isLast = idx === visibleCrumbs.length - 1;
                    return (
                      <span key={crumb ? crumb.id : "ellipsis"} className="inline-flex items-center gap-1.5">
                        {idx > 0 && (
                          <span className="opacity-40" aria-hidden>
                            /
                          </span>
                        )}
                        {crumb === null ? (
                          <button
                            type="button"
                            onClick={() => setBreadcrumbExpanded(true)}
                            title={lang === "ru" ? "Показать все разделы" : "Barcha bo'limlarni ko'rsatish"}
                            style={{
                              borderColor: colors.border,
                              backgroundColor: colors.surface,
                              color: colors.muted,
                            }}
                            className="font-mono-num rounded border px-1.5 py-0.5 text-xs font-semibold hover:opacity-80"
                          >
                            ...
                          </button>
                        ) : isLast ? (
                          <span
                            aria-current="page"
                            className="font-semibold"
                            style={{ color: colors.text }}
                          >
                            {txt(crumb.label)}
                          </span>
                        ) : (
                          <span
                            className="cursor-pointer transition-opacity hover:opacity-80"
                            style={{ color: colors.muted }}
                          >
                            {txt(crumb.label)}
                          </span>
                        )}
                      </span>
                    );
                  })}
                  {breadcrumbExpanded && crumbs.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setBreadcrumbExpanded(false)}
                      className="ml-2 text-[11px] underline opacity-60 hover:opacity-100"
                      style={{ color: colors.muted }}
                    >
                      {lang === "ru" ? "Свернуть" : "Yig'ish"}
                    </button>
                  )}
                </nav>

                {block.content.primaryCta && (
                  <span
                    style={{
                      backgroundColor: `${colors.accent}16`,
                      color: colors.accent,
                      borderRadius: btnRadius,
                    }}
                    className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                  >
                    {renderEditable("primaryCta", txt(block.content.primaryCta), "span", "")}
                  </span>
                )}
              </div>
            );
          })()}

          {/* namethatui.com: LIQUID GLASS */}
          {block.type === "liquid-glass" && (
            <div
              className="relative overflow-hidden px-6 py-12 sm:px-10"
              style={{
                borderRadius: cardRadius,
                background:
                  `radial-gradient(circle at 18% 22%, ${colors.accent} 0%, transparent 52%), ` +
                  `radial-gradient(circle at 84% 78%, #0D9488 0%, transparent 54%), ` +
                  `radial-gradient(circle at 72% 18%, #6366F1 0%, transparent 48%), ` +
                  `#0F172A`,
              }}
            >
              <div
                className={`ntui-liquid-glass relative z-10 mx-auto flex max-w-2xl flex-col gap-4 p-8 sm:p-10 text-white ${alignItemsClass}`}
                style={{ borderRadius: `${Math.max(16, s.cardRadius)}px` }}
              >
                {block.content.eyebrow &&
                  renderEditable(
                    "eyebrow",
                    txt(block.content.eyebrow),
                    "div",
                    "font-mono-num text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80"
                  )}
                {renderEditable("title", txt(block.content.title), "h2", "m-0 text-white", headingStyle)}
                {block.content.subtitle &&
                  renderEditable(
                    "subtitle",
                    txt(block.content.subtitle),
                    "p",
                    "m-0 max-w-xl text-white/80"
                  )}

                {(block.content.glassPills ?? []).length > 0 && (
                  <div className={`mt-1 flex flex-wrap gap-2 ${justifyBtnsClass}`}>
                    {(block.content.glassPills ?? []).map((pill, i) => (
                      <span
                        key={i}
                        className="font-mono-num rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur"
                      >
                        {txt(pill)}
                      </span>
                    ))}
                  </div>
                )}

                {block.content.primaryCta && (
                  <div className={`mt-2 flex ${justifyBtnsClass}`}>
                    <span
                      style={{ borderRadius: btnRadius }}
                      className="inline-flex items-center border border-white/40 bg-white/90 px-6 py-2.5 text-sm font-bold text-[#0F172A] shadow-lg"
                    >
                      {renderEditable("primaryCta", txt(block.content.primaryCta), "span", "")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Chrome-блок */}
          {block.type === "chrome" && (
            <div
              className={block.adaptToPalette ? "chrome-adapted" : ""}
              style={
                block.adaptToPalette
                  ? ({
                      "--adapt-bg": colors.bg,
                      "--adapt-text": colors.text,
                      "--adapt-accent": colors.accent,
                      "--adapt-accent-text": palette.accentText,
                      "--adapt-heading-font": headingFont,
                      "--adapt-body-font": bodyFont,
                      "--adapt-btn-radius": btnRadius,
                    } as React.CSSProperties)
                  : undefined
              }
            >
              {chromeCompiledCss && (
                <style dangerouslySetInnerHTML={{ __html: chromeCompiledCss }} />
              )}
              <div
                data-chrome-block-body={block.id}
                dangerouslySetInnerHTML={{ __html: chromeRenderedHtml ?? block.chromeHtml ?? "" }}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
