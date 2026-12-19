"use client";

import { useState } from "react";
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
  onInlineEdit: (field: "eyebrow" | "title" | "subtitle" | "primaryCta" | "secondaryCta" | "footerCopyright" | "footerNote", value: string) => void;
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
  onInlineEdit,
  chromeCompiledCss,
  chromeRenderedHtml,
}: BlockRendererProps) {
  const [activeFeedCat, setActiveFeedCat] = useState<string>(
    block.content.feedCategoryFilter || "all"
  );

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
    field: "eyebrow" | "title" | "subtitle" | "primaryCta" | "secondaryCta" | "footerCopyright" | "footerNote",
    value: string,
    Tag: "div" | "h1" | "h2" | "p" | "span",
    className: string,
    style?: React.CSSProperties
  ) => (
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
  const hl = isSelected ? spacingHighlight : null;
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
  const gapHatch =
    "repeating-linear-gradient(-45deg, rgba(168,85,247,0.32) 0px, rgba(168,85,247,0.32) 5px, rgba(168,85,247,0.10) 5px, rgba(168,85,247,0.10) 10px)";

  const gapGridStyle: React.CSSProperties = showGapOverlay
    ? {
        backgroundImage: gapHatch,
        outline: "1.5px dashed #A855F7",
        outlineOffset: "2px",
        position: "relative",
      }
    : {};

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
            {/* Content Box рамка */}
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

          {showGapOverlay && (
            <div
              data-testid="devtools-overlay"
              aria-hidden
              className="pointer-events-none absolute -top-5 right-0 z-30"
            >
              <span className="font-mono-num whitespace-nowrap rounded bg-[#9333EA] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                gap: {s.gap}px
              </span>
            </div>
          )}
          {block.type === "hero" && (
            <div
              className={`grid items-center ${
                s.layoutMode === "stacked" || breakpoint === "mobile"
                  ? "grid-cols-1"
                  : "grid-cols-12"
              }`}
              style={{ gap: `${s.gap}px`, ...gapGridStyle }}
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
                {renderEditable(
                  "title",
                  txt(block.content.title),
                  "h1",
                  "m-0",
                  headingStyle
                )}
                {block.content.subtitle &&
                  renderEditable(
                    "subtitle",
                    txt(block.content.subtitle),
                    "p",
                    "m-0 max-w-2xl",
                    { color: colors.muted }
                  )}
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
            </div>
          )}

          {block.type === "features" && (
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
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                  ...gapGridStyle,
                }}
              >
                {(block.content.items ?? []).map((item) => (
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
                    <h3
                      className="m-0 text-lg font-bold"
                      style={{ fontFamily: headingFont }}
                    >
                      {txt(item.title)}
                    </h3>
                    <p className="m-0 text-sm" style={{ color: colors.muted }}>
                      {txt(item.description)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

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

                {/* Живые фильтры категорий */}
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

              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                  ...gapGridStyle,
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
                          borderColor: colors.border,
                          borderRadius: cardRadius,
                        }}
                        className="flex flex-col overflow-hidden border text-left"
                      >
                        {item.imageUrl && (
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/5">
                            <img
                              src={item.imageUrl}
                              alt={txt(item.title)}
                              className="h-full w-full object-cover"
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
                          <h3
                            className="m-0 text-base font-bold leading-snug"
                            style={{ fontFamily: headingFont }}
                          >
                            {txt(item.title)}
                          </h3>
                          <p className="m-0 flex-1 text-sm" style={{ color: colors.muted }}>
                            {txt(item.excerpt)}
                          </p>
                          <div className="mt-2 flex items-center justify-between pt-2 border-t" style={{ borderColor: colors.border }}>
                            {item.kind === "product" ? (
                              <span className="font-mono-num text-sm font-bold" style={{ color: colors.text }}>
                                {formatUzs(item.priceUzs)}
                              </span>
                            ) : (
                              <span className="text-xs font-medium" style={{ color: colors.accent }}>
                                {t(lang, "readMore")} →
                              </span>
                            )}
                            {item.kind === "product" && (
                              <span
                                style={{
                                  backgroundColor: colors.accent,
                                  color: palette.accentText,
                                  borderRadius: btnRadius,
                                }}
                                className="px-3 py-1 text-xs font-semibold"
                              >
                                {t(lang, "buyAction")}
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
              </div>
            </div>
          )}

          {block.type === "stats" && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable("eyebrow", txt(block.content.eyebrow), "div", "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]", {
                    color: colors.accent,
                  })}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                  ...gapGridStyle,
                }}
              >
                {(block.content.stats ?? []).map((st) => (
                  <div
                    key={st.id}
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: cardRadius,
                    }}
                    className="flex flex-col gap-1 border p-5 text-left"
                  >
                    <div
                      className="font-mono-num text-3xl font-bold"
                      style={{ color: colors.accent }}
                    >
                      {txt(st.value)}
                    </div>
                    <div className="text-sm font-bold">{txt(st.label)}</div>
                    <div className="text-xs" style={{ color: colors.muted }}>
                      {txt(st.note)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {block.type === "pricing" && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable("eyebrow", txt(block.content.eyebrow), "div", "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]", {
                    color: colors.accent,
                  })}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                  ...gapGridStyle,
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
                      {txt(tier.price)}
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
              </div>
            </div>
          )}

          {block.type === "testimonials" && (
            <div className="flex flex-col gap-6">
              <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                {block.content.eyebrow &&
                  renderEditable("eyebrow", txt(block.content.eyebrow), "div", "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]", {
                    color: colors.accent,
                  })}
                {renderEditable("title", txt(block.content.title), "h2", "m-0", headingStyle)}
              </div>
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  gap: `${s.gap}px`,
                  ...gapGridStyle,
                }}
              >
                {(block.content.testimonials ?? []).map((tm) => (
                  <blockquote
                    key={tm.id}
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: cardRadius,
                    }}
                    className="m-0 flex flex-col justify-between gap-4 border p-6 text-left"
                  >
                    <p className="m-0 text-base leading-relaxed">«{txt(tm.quote)}»</p>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold">{txt(tm.author)}</span>
                      <span className="text-xs" style={{ color: colors.muted }}>
                        {txt(tm.role)} · {txt(tm.company)}
                      </span>
                    </div>
                  </blockquote>
                ))}
              </div>
            </div>
          )}

          {block.type === "cta" && (
            <div className={`flex flex-col gap-4 ${alignItemsClass}`}>
              {block.content.eyebrow &&
                renderEditable("eyebrow", txt(block.content.eyebrow), "div", "font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em]", {
                  color: colors.accent,
                })}
              {renderEditable("title", txt(block.content.title), "h2", "m-0 max-w-3xl", headingStyle)}
              {block.content.subtitle &&
                renderEditable("subtitle", txt(block.content.subtitle), "p", "m-0 max-w-2xl", {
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
          )}

          {block.type === "footer" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-left">
              <div className="flex flex-col gap-1">
                {renderEditable("footerCopyright", txt(block.content.footerCopyright), "div", "text-sm font-semibold")}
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
          )}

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
              {chromeCompiledCss && <style dangerouslySetInnerHTML={{ __html: chromeCompiledCss }} />}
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
