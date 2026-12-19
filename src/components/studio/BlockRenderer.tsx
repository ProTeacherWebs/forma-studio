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
    marginTop: `${s.marginTop}px`,
    marginBottom: `${s.marginBottom}px`,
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
    transition: "padding 0.12s ease, margin 0.12s ease, border-radius 0.12s ease",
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

  // Подсветка зон отступов (padding / margin) прямо на холсте (ответ #7 пользователя)
  const showPaddingOverlay = isSelected && spacingHighlight === "padding";
  const showMarginOverlay = isSelected && spacingHighlight === "margin";

  return (
    <div className="relative w-full">
      {showMarginOverlay && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-center bg-[#D97706]/20 border-y border-dashed border-[#D97706]"
          style={{ height: `${Math.max(s.marginTop, 16)}px` }}
        >
          <span className="font-mono-num rounded bg-[#D97706] px-1.5 py-0.5 text-[10px] font-semibold text-white">
            margin-top: {s.marginTop}px
          </span>
        </div>
      )}

      <section data-block-id={block.id} data-block-type={block.type} style={sectionStyle}>
        {showPaddingOverlay && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-center bg-[#10B981]/18 border-b border-dashed border-[#10B981]"
              style={{ height: `${Math.max(s.paddingTop, 16)}px` }}
            >
              <span className="font-mono-num rounded bg-[#10B981] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                padding-top: {s.paddingTop}px
              </span>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-center bg-[#10B981]/18 border-t border-dashed border-[#10B981]"
              style={{ height: `${Math.max(s.paddingBottom, 16)}px` }}
            >
              <span className="font-mono-num rounded bg-[#10B981] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                padding-bottom: {s.paddingBottom}px
              </span>
            </div>
          </>
        )}

        <div
          className="mx-auto w-full"
          style={{ maxWidth: `${s.containerMaxWidth}px` }}
        >
          {block.type === "hero" && (
            <div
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

      {showMarginOverlay && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-center bg-[#D97706]/20 border-y border-dashed border-[#D97706]"
          style={{ height: `${Math.max(s.marginBottom, 16)}px` }}
        >
          <span className="font-mono-num rounded bg-[#D97706] px-1.5 py-0.5 text-[10px] font-semibold text-white">
            margin-bottom: {s.marginBottom}px
          </span>
        </div>
      )}
    </div>
  );
}
