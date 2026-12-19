import type {
  BlockDesignSettings,
  BlockInstance,
  BlockStyleProps,
  Breakpoint,
  ShadowPreset,
  SitePalette,
} from "@/types/studio";

export const DEFAULT_BLOCK_STYLE: BlockStyleProps = {
  blockWidthPct: 100,
  containerMaxWidth: 1160,
  minHeight: 0,
  alignX: "left",
  alignY: "center",
  layoutMode: "text-left",
  columns: 3,
  gap: 24,

  paddingTop: 64,
  paddingBottom: 64,
  paddingX: 32,
  marginTop: 0,
  marginBottom: 0,

  blockRadius: 0,
  cardRadius: 12,
  buttonRadius: 8,
  borderWidth: 0,
  borderColor: "#E5E7EB",
  shadowPreset: "none",
  opacity: 100,

  sectionTheme: "inherit",
  bgColor: "",
  bgGradient: "",
  bgImage: "",
  bgOverlay: 45,
  textColor: "",
  accentColor: "",

  headingFont: "auto",
  headingSize: 40,
  bodySize: 16,
  headingWeight: 700,
  lineHeight: 1.4,
  letterSpacing: -0.02,
};

export function createDefaultDesign(
  overrides?: Partial<BlockStyleProps>,
  responsive?: BlockDesignSettings["responsive"]
): BlockDesignSettings {
  return {
    ...DEFAULT_BLOCK_STYLE,
    ...overrides,
    responsive: responsive ? { ...responsive } : {},
  };
}

export function resolveBlockStyle(
  design: BlockDesignSettings,
  breakpoint: Breakpoint
): BlockStyleProps {
  const base: BlockStyleProps = {
    blockWidthPct: design.blockWidthPct,
    containerMaxWidth: design.containerMaxWidth,
    minHeight: design.minHeight,
    alignX: design.alignX,
    alignY: design.alignY,
    layoutMode: design.layoutMode,
    columns: design.columns,
    gap: design.gap,
    paddingTop: design.paddingTop,
    paddingBottom: design.paddingBottom,
    paddingX: design.paddingX,
    marginTop: design.marginTop,
    marginBottom: design.marginBottom,
    blockRadius: design.blockRadius,
    cardRadius: design.cardRadius,
    buttonRadius: design.buttonRadius,
    borderWidth: design.borderWidth,
    borderColor: design.borderColor,
    shadowPreset: design.shadowPreset,
    opacity: design.opacity,
    sectionTheme: design.sectionTheme,
    bgColor: design.bgColor,
    bgGradient: design.bgGradient,
    bgImage: design.bgImage,
    bgOverlay: design.bgOverlay,
    textColor: design.textColor,
    accentColor: design.accentColor,
    headingFont: design.headingFont,
    headingSize: design.headingSize,
    bodySize: design.bodySize,
    headingWeight: design.headingWeight,
    lineHeight: design.lineHeight,
    letterSpacing: design.letterSpacing,
  };

  if (breakpoint === "desktop") return base;
  const tabletMerged = { ...base, ...(design.responsive?.tablet ?? {}) };
  if (breakpoint === "tablet") return tabletMerged;
  return { ...tabletMerged, ...(design.responsive?.mobile ?? {}) };
}

export function hasOverrideAtBreakpoint<K extends keyof BlockStyleProps>(
  design: BlockDesignSettings,
  breakpoint: Breakpoint,
  key: K
): boolean {
  if (breakpoint === "desktop") return false;
  const map = breakpoint === "tablet" ? design.responsive?.tablet : design.responsive?.mobile;
  return Boolean(map && map[key] !== undefined);
}

export function countBreakpointOverrides(
  design: BlockDesignSettings,
  breakpoint: Breakpoint
): number {
  if (breakpoint === "desktop") return 0;
  const map = breakpoint === "tablet" ? design.responsive?.tablet : design.responsive?.mobile;
  return map ? Object.keys(map).length : 0;
}

export function updateDesignProp<K extends keyof BlockStyleProps>(
  design: BlockDesignSettings,
  breakpoint: Breakpoint,
  key: K,
  value: BlockStyleProps[K]
): BlockDesignSettings {
  if (breakpoint === "desktop") {
    return {
      ...design,
      [key]: value,
    };
  }
  const currentResp = design.responsive ?? {};
  const bucket = currentResp[breakpoint] ?? {};
  return {
    ...design,
    responsive: {
      ...currentResp,
      [breakpoint]: {
        ...bucket,
        [key]: value,
      },
    },
  };
}

export function shadowPresetToCss(preset: ShadowPreset): string {
  switch (preset) {
    case "sm":
      return "0 2px 8px rgba(15, 23, 42, 0.08)";
    case "md":
      return "0 10px 24px rgba(15, 23, 42, 0.12)";
    case "lg":
      return "0 20px 44px rgba(15, 23, 42, 0.18)";
    case "xl":
      return "0 30px 64px rgba(15, 23, 42, 0.28)";
    default:
      return "none";
  }
}

export function resolveFontFamily(
  choice: BlockStyleProps["headingFont"],
  palette: SitePalette
): string {
  const effective = choice === "auto" ? palette.headingFont : choice;
  if (effective === "serif") return "var(--font-newsreader), Georgia, serif";
  if (effective === "mono") return "var(--font-plex-mono), ui-monospace, monospace";
  return "var(--font-manrope), system-ui, sans-serif";
}

export function resolveThemeColors(
  style: BlockStyleProps,
  palette: SitePalette
): { bg: string; text: string; muted: string; accent: string; surface: string; border: string } {
  let bg = palette.bg;
  let text = palette.text;
  let muted = palette.muted;
  let surface = palette.surface;
  let border = palette.border;
  const accent = style.accentColor || palette.accent;

  if (style.sectionTheme === "light") {
    bg = "#FFFFFF";
    text = "#111827";
    muted = "#4B5563";
    surface = "#F9FAFB";
    border = "#E5E7EB";
  } else if (style.sectionTheme === "muted") {
    bg = palette.surfaceAlt;
    text = palette.text;
    muted = palette.muted;
    surface = palette.surface;
  } else if (style.sectionTheme === "dark") {
    bg = "#111318";
    text = "#F9FAFB";
    muted = "#9CA3AF";
    surface = "#1B1F27";
    border = "#2D3340";
  } else if (style.sectionTheme === "accent") {
    bg = accent;
    text = palette.accentText;
    muted = palette.accentText;
    surface = "rgba(255,255,255,0.12)";
    border = "rgba(255,255,255,0.22)";
  }

  if (style.bgColor) bg = style.bgColor;
  if (style.textColor) text = style.textColor;

  return { bg, text, muted, accent, surface, border };
}

function propsToDeclarations(
  s: BlockStyleProps,
  palette: SitePalette,
  rewriteUrl?: (u: string) => string
): string[] {
  const colors = resolveThemeColors(s, palette);
  const bgUrl = s.bgImage ? (rewriteUrl ? rewriteUrl(s.bgImage) : s.bgImage) : "";
  const background = bgUrl
    ? `linear-gradient(rgba(10,12,16,${(s.bgOverlay / 100).toFixed(2)}), rgba(10,12,16,${(s.bgOverlay / 100).toFixed(2)})), url("${bgUrl}") center/cover no-repeat`
    : s.bgGradient || colors.bg;

  const justify =
    s.alignY === "top" ? "flex-start" : s.alignY === "bottom" ? "flex-end" : "center";

  const decls: string[] = [
    `width: ${s.blockWidthPct}%;`,
    `margin-left: auto;`,
    `margin-right: auto;`,
    `margin-top: ${s.marginTop}px;`,
    `margin-bottom: ${s.marginBottom}px;`,
    `padding: ${s.paddingTop}px ${s.paddingX}px ${s.paddingBottom}px;`,
    `min-height: ${s.minHeight > 0 ? `${s.minHeight}px` : "auto"};`,
    `display: flex;`,
    `flex-direction: column;`,
    `justify-content: ${justify};`,
    `text-align: ${s.alignX};`,
    `border-radius: ${s.blockRadius}px;`,
    `border: ${s.borderWidth > 0 ? `${s.borderWidth}px solid ${s.borderColor}` : "none"};`,
    `box-shadow: ${shadowPresetToCss(s.shadowPreset)};`,
    `opacity: ${(s.opacity / 100).toFixed(2)};`,
    `background: ${background};`,
    `color: ${colors.text};`,
    `--block-container-max: ${s.containerMaxWidth}px;`,
    `--block-cols: ${s.columns};`,
    `--block-gap: ${s.gap}px;`,
    `--block-card-radius: ${s.cardRadius}px;`,
    `--block-btn-radius: ${s.buttonRadius >= 999 ? "9999px" : `${s.buttonRadius}px`};`,
    `--block-accent: ${colors.accent};`,
    `--block-surface: ${colors.surface};`,
    `--block-border: ${colors.border};`,
    `--block-muted: ${colors.muted};`,
    `--block-heading-font: ${resolveFontFamily(s.headingFont, palette)};`,
    `--block-heading-size: ${s.headingSize}px;`,
    `--block-body-size: ${s.bodySize}px;`,
    `--block-heading-weight: ${s.headingWeight};`,
    `--block-line-height: ${s.lineHeight};`,
    `--block-letter-spacing: ${s.letterSpacing}em;`,
  ];
  return decls;
}

export function generateBlockResponsiveCss(
  block: BlockInstance,
  palette: SitePalette,
  rewriteUrl?: (u: string) => string
): string {
  const sel = `[data-block-id="${block.id}"]`;
  const desktop = resolveBlockStyle(block.design, "desktop");
  const lines: string[] = [];

  lines.push(`${sel} {\n  ${propsToDeclarations(desktop, palette, rewriteUrl).join("\n  ")}\n}`);

  if (block.design.responsive?.tablet && Object.keys(block.design.responsive.tablet).length > 0) {
    const tablet = resolveBlockStyle(block.design, "tablet");
    lines.push(
      `@media (max-width: 1024px) {\n  ${sel} {\n    ${propsToDeclarations(tablet, palette, rewriteUrl).join("\n    ")}\n  }\n}`
    );
  }

  if (block.design.responsive?.mobile && Object.keys(block.design.responsive.mobile).length > 0) {
    const mobile = resolveBlockStyle(block.design, "mobile");
    lines.push(
      `@media (max-width: 768px) {\n  ${sel} {\n    ${propsToDeclarations(mobile, palette, rewriteUrl).join("\n    ")}\n  }\n}`
    );
  }

  return lines.join("\n\n");
}
