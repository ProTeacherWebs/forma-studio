// Локальный runtime-компилятор Tailwind-классов для импортированных Chrome-блоков
// Используется как на холсте студии, так и при оффлайн-экспорте в ZIP.

const SPACING_SCALE: Record<string, string> = {
  "0": "0px",
  "0.5": "0.125rem",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "7": "1.75rem",
  "8": "2rem",
  "9": "2.25rem",
  "10": "2.5rem",
  "11": "2.75rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "56": "14rem",
  "60": "15rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
  px: "1px",
  auto: "auto",
  full: "100%",
  screen: "100vw",
};

const MAX_WIDTH_SCALE: Record<string, string> = {
  none: "none",
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
  full: "100%",
  prose: "65ch",
};

const FONT_SIZE_SCALE: Record<string, string> = {
  xs: "font-size:0.75rem;line-height:1rem",
  sm: "font-size:0.875rem;line-height:1.25rem",
  base: "font-size:1rem;line-height:1.5rem",
  lg: "font-size:1.125rem;line-height:1.75rem",
  xl: "font-size:1.25rem;line-height:1.75rem",
  "2xl": "font-size:1.5rem;line-height:2rem",
  "3xl": "font-size:1.875rem;line-height:2.25rem",
  "4xl": "font-size:2.25rem;line-height:2.5rem",
  "5xl": "font-size:3rem;line-height:1.08",
  "6xl": "font-size:3.75rem;line-height:1.04",
  "7xl": "font-size:4.5rem;line-height:1",
};

const FONT_WEIGHT_SCALE: Record<string, string> = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const RADIUS_SCALE: Record<string, string> = {
  "": "0.25rem",
  none: "0px",
  sm: "0.125rem",
  md: "0.375rem",
  lg: "0.5rem",
  xl: "0.75rem",
  "2xl": "1rem",
  "3xl": "1.5rem",
  full: "9999px",
};

const SHADOW_SCALE: Record<string, string> = {
  "": "0 1px 3px 0 rgba(0,0,0,.1),0 1px 2px -1px rgba(0,0,0,.1)",
  none: "none",
  sm: "0 1px 2px 0 rgba(0,0,0,.05)",
  md: "0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1)",
  lg: "0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1)",
  xl: "0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1)",
  "2xl": "0 25px 50px -12px rgba(0,0,0,.25)",
};

const COLORS: Record<string, Record<string, string>> = {
  slate: { "50": "#f8fafc", "100": "#f1f5f9", "200": "#e2e8f0", "300": "#cbd5e1", "400": "#94a3b8", "500": "#64748b", "600": "#475569", "700": "#334155", "800": "#1e293b", "900": "#0f172a", "950": "#020617" },
  gray: { "50": "#f9fafb", "100": "#f3f4f6", "200": "#e5e7eb", "300": "#d1d5db", "400": "#9ca3af", "500": "#6b7280", "600": "#4b5563", "700": "#374151", "800": "#1f2937", "900": "#111827", "950": "#030712" },
  zinc: { "50": "#fafafa", "100": "#f4f4f5", "200": "#e4e4e7", "300": "#d4d4d8", "400": "#a1a1aa", "500": "#71717a", "600": "#52525b", "700": "#3f3f46", "800": "#27272a", "900": "#18181b", "950": "#09090b" },
  neutral: { "50": "#fafafa", "100": "#f5f5f5", "200": "#e5e5e5", "300": "#d4d4d4", "400": "#a3a3a3", "500": "#737373", "600": "#525252", "700": "#404040", "800": "#262626", "900": "#171717", "950": "#0a0a0a" },
  stone: { "50": "#fafaf9", "100": "#f5f5f4", "200": "#e7e5e4", "300": "#d6d3d1", "400": "#a8a29e", "500": "#78716c", "600": "#57534e", "700": "#44403c", "800": "#292524", "900": "#1c1917", "950": "#0c0a09" },
  red: { "50": "#fef2f2", "100": "#fee2e2", "200": "#fecaca", "300": "#fca5a5", "400": "#f87171", "500": "#ef4444", "600": "#dc2626", "700": "#b91c1c", "800": "#991b1b", "900": "#7f1d1d", "950": "#450a0a" },
  orange: { "50": "#fff7ed", "100": "#ffedd5", "200": "#fed7aa", "300": "#fdba74", "400": "#fb923c", "500": "#f97316", "600": "#ea580c", "700": "#c2410c", "800": "#9a3412", "900": "#7c2d12", "950": "#431407" },
  amber: { "50": "#fffbeb", "100": "#fef3c7", "200": "#fde68a", "300": "#fcd34d", "400": "#fbbf24", "500": "#f59e0b", "600": "#d97706", "700": "#b45309", "800": "#92400e", "900": "#78350f", "950": "#451a03" },
  yellow: { "50": "#fefce8", "100": "#fef9c3", "200": "#fef08a", "300": "#fde047", "400": "#facc15", "500": "#eab308", "600": "#ca8a04", "700": "#a16207", "800": "#854d0e", "900": "#713f12", "950": "#422006" },
  green: { "50": "#f0fdf4", "100": "#dcfce7", "200": "#bbf7d0", "300": "#86efac", "400": "#4ade80", "500": "#22c55e", "600": "#16a34a", "700": "#15803d", "800": "#166534", "900": "#14532d", "950": "#052e16" },
  emerald: { "50": "#ecfdf5", "100": "#d1fae5", "200": "#a7f3d0", "300": "#6ee7b7", "400": "#34d399", "500": "#10b981", "600": "#059669", "700": "#047857", "800": "#065f46", "900": "#064e3b", "950": "#022c22" },
  teal: { "50": "#f0fdfa", "100": "#ccfbf1", "200": "#99f6e4", "300": "#5eead4", "400": "#2dd4bf", "500": "#14b8a6", "600": "#0d9488", "700": "#0f766e", "800": "#115e59", "900": "#134e4a", "950": "#042f2e" },
  cyan: { "50": "#ecfeff", "100": "#cffafe", "200": "#a5f3fc", "300": "#67e8f9", "400": "#22d3ee", "500": "#06b6d4", "600": "#0891b2", "700": "#0e7490", "800": "#155e75", "900": "#164e63", "950": "#083344" },
  sky: { "50": "#f0f9ff", "100": "#e0f2fe", "200": "#bae6fd", "300": "#7dd3fc", "400": "#38bdf8", "500": "#0ea5e9", "600": "#0284c7", "700": "#0369a1", "800": "#075985", "900": "#0c4a6e", "950": "#082f49" },
  blue: { "50": "#eff6ff", "100": "#dbeafe", "200": "#bfdbfe", "300": "#93c5fd", "400": "#60a5fa", "500": "#3b82f6", "600": "#2563eb", "700": "#1d4ed8", "800": "#1e40af", "900": "#1e3a8a", "950": "#172554" },
  indigo: { "50": "#eef2ff", "100": "#e0e7ff", "200": "#c7d2fe", "300": "#a5b4fc", "400": "#818cf8", "500": "#6366f1", "600": "#4f46e5", "700": "#4338ca", "800": "#3730a3", "900": "#312e81", "950": "#1e1b4b" },
  violet: { "50": "#f5f3ff", "100": "#ede9fe", "200": "#ddd6fe", "300": "#c4b5fd", "400": "#a78bfa", "500": "#8b5cf6", "600": "#7c3aed", "700": "#6d28d9", "800": "#5b21b6", "900": "#4c1d95", "950": "#2e1065" },
  purple: { "50": "#faf5ff", "100": "#f3e8ff", "200": "#e9d5ff", "300": "#d8b4fe", "400": "#c084fc", "500": "#a855f7", "600": "#9333ea", "700": "#7e22ce", "800": "#6b21a8", "900": "#581c87", "950": "#3b0764" },
  pink: { "50": "#fdf2f8", "100": "#fce7f3", "200": "#fbcfe8", "300": "#f9a8d4", "400": "#f472b6", "500": "#ec4899", "600": "#db2777", "700": "#be185d", "800": "#9d174d", "900": "#831843", "950": "#500724" },
  rose: { "50": "#fff1f2", "100": "#ffe4e6", "200": "#fecdd3", "300": "#fda4af", "400": "#fb7185", "500": "#f43f5e", "600": "#e11d48", "700": "#be123c", "800": "#9f1239", "900": "#881337", "950": "#4c0519" },
};

const BREAKPOINTS: Record<string, string> = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
};

export function escapeCssIdent(cls: string): string {
  return cls.replace(/([:\/\[\]#\.%!(),])/g, "\\$1");
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  return hex;
}

function resolveColor(token: string): string | null {
  const [colorPart, alphaPart] = token.split("/");
  let base: string | null = null;

  if (colorPart === "white") base = "#ffffff";
  else if (colorPart === "black") base = "#000000";
  else if (colorPart === "transparent") return "transparent";
  else if (colorPart === "current") return "currentColor";
  else if (colorPart.startsWith("[") && colorPart.endsWith("]")) {
    const inner = colorPart.slice(1, -1);
    if (/^(#|rgb|hsl|var)/i.test(inner)) base = inner;
  } else {
    const dashIdx = colorPart.lastIndexOf("-");
    if (dashIdx > 0) {
      const fam = colorPart.slice(0, dashIdx);
      const shade = colorPart.slice(dashIdx + 1);
      base = COLORS[fam]?.[shade] ?? null;
    }
  }

  if (!base) return null;
  if (alphaPart !== undefined && /^\d+$/.test(alphaPart)) {
    const alpha = Math.max(0, Math.min(1, Number(alphaPart) / 100));
    if (base.startsWith("#")) return hexToRgba(base, alpha);
    return `color-mix(in srgb, ${base} ${alphaPart}%, transparent)`;
  }
  return base;
}

function resolveSpacingValue(val: string): string | null {
  if (val in SPACING_SCALE) return SPACING_SCALE[val];
  if (val.startsWith("[") && val.endsWith("]")) {
    return val.slice(1, -1).replace(/_/g, " ");
  }
  const fracMatch = val.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den > 0) return `${((num / den) * 100).toFixed(4).replace(/\.?0+$/, "")}%`;
  }
  return null;
}

function utilityToDecl(util: string): { decl: string; childSuffix?: string } | null {
  // Display
  if (util === "block") return { decl: "display:block" };
  if (util === "inline-block") return { decl: "display:inline-block" };
  if (util === "inline") return { decl: "display:inline" };
  if (util === "flex") return { decl: "display:flex" };
  if (util === "inline-flex") return { decl: "display:inline-flex" };
  if (util === "grid") return { decl: "display:grid" };
  if (util === "hidden") return { decl: "display:none" };

  // Position / Overflow
  if (["static", "relative", "absolute", "fixed", "sticky"].includes(util)) {
    return { decl: `position:${util}` };
  }
  if (util === "inset-0") return { decl: "inset:0px" };
  if (util === "overflow-hidden") return { decl: "overflow:hidden" };
  if (util === "overflow-auto") return { decl: "overflow:auto" };
  if (util === "overflow-x-auto") return { decl: "overflow-x:auto" };
  if (util === "cursor-pointer") return { decl: "cursor:pointer" };
  if (util === "object-cover") return { decl: "object-fit:cover" };
  if (util === "object-contain") return { decl: "object-fit:contain" };

  // Z-index
  const zMatch = util.match(/^z-(\d+|auto)$/);
  if (zMatch) return { decl: `z-index:${zMatch[1]}` };

  // Flex / Grid
  if (util === "flex-row") return { decl: "flex-direction:row" };
  if (util === "flex-col") return { decl: "flex-direction:column" };
  if (util === "flex-wrap") return { decl: "flex-wrap:wrap" };
  if (util === "flex-nowrap") return { decl: "flex-wrap:nowrap" };
  if (util === "flex-1") return { decl: "flex:1 1 0%" };
  if (util === "shrink-0") return { decl: "flex-shrink:0" };

  const itemsMap: Record<string, string> = {
    "items-start": "flex-start",
    "items-center": "center",
    "items-end": "flex-end",
    "items-stretch": "stretch",
    "items-baseline": "baseline",
  };
  if (util in itemsMap) return { decl: `align-items:${itemsMap[util]}` };

  const justifyMap: Record<string, string> = {
    "justify-start": "flex-start",
    "justify-center": "center",
    "justify-end": "flex-end",
    "justify-between": "space-between",
    "justify-around": "space-around",
    "justify-evenly": "space-evenly",
  };
  if (util in justifyMap) return { decl: `justify-content:${justifyMap[util]}` };

  const gridCols = util.match(/^grid-cols-(\d+)$/);
  if (gridCols) {
    return { decl: `grid-template-columns:repeat(${gridCols[1]}, minmax(0, 1fr))` };
  }
  const colSpan = util.match(/^col-span-(\d+)$/);
  if (colSpan) {
    return { decl: `grid-column:span ${colSpan[1]} / span ${colSpan[1]}` };
  }

  // Gap & Space
  const gapMatch = util.match(/^gap-(x-|y-)?(.+)$/);
  if (gapMatch) {
    const val = resolveSpacingValue(gapMatch[2]);
    if (val) {
      if (gapMatch[1] === "x-") return { decl: `column-gap:${val}` };
      if (gapMatch[1] === "y-") return { decl: `row-gap:${val}` };
      return { decl: `gap:${val}` };
    }
  }
  const spaceMatch = util.match(/^space-(x|y)-(.+)$/);
  if (spaceMatch) {
    const val = resolveSpacingValue(spaceMatch[2]);
    if (val) {
      return {
        decl: spaceMatch[1] === "y" ? `margin-top:${val}` : `margin-left:${val}`,
        childSuffix: " > :not([hidden]) ~ :not([hidden])",
      };
    }
  }

  // Padding & Margin
  const boxMatch = util.match(/^(-)?(p|m)(x|y|t|b|l|r)?-(.+)$/);
  if (boxMatch) {
    const neg = boxMatch[1] === "-" ? "-" : "";
    const prop = boxMatch[2] === "p" ? "padding" : "margin";
    const side = boxMatch[3] || "";
    const raw = resolveSpacingValue(boxMatch[4]);
    if (raw) {
      const val = raw === "auto" || raw.startsWith("-") ? raw : `${neg}${raw}`;
      if (!side) return { decl: `${prop}:${val}` };
      if (side === "x") return { decl: `${prop}-left:${val};${prop}-right:${val}` };
      if (side === "y") return { decl: `${prop}-top:${val};${prop}-bottom:${val}` };
      const map: Record<string, string> = { t: "top", b: "bottom", l: "left", r: "right" };
      return { decl: `${prop}-${map[side]}:${val}` };
    }
  }

  // Top / Right / Bottom / Left
  const posMatch = util.match(/^(-)?(top|right|bottom|left)-(.+)$/);
  if (posMatch) {
    const raw = resolveSpacingValue(posMatch[3]);
    if (raw) return { decl: `${posMatch[2]}:${posMatch[1] || ""}${raw}` };
  }

  // Width / Height / Min / Max
  const sizeMatch = util.match(/^(min-w|max-w|min-h|max-h|w|h)-(.+)$/);
  if (sizeMatch) {
    const key = sizeMatch[1];
    const token = sizeMatch[2];
    if (key === "max-w" && token in MAX_WIDTH_SCALE) {
      return { decl: `max-width:${MAX_WIDTH_SCALE[token]}` };
    }
    const val = resolveSpacingValue(token);
    if (val) {
      const propMap: Record<string, string> = {
        w: "width",
        h: "height",
        "min-w": "min-width",
        "max-w": "max-width",
        "min-h": "min-height",
        "max-h": "max-height",
      };
      const finalVal =
        (key === "h" || key === "min-h") && token === "screen" ? "100vh" : val;
      return { decl: `${propMap[key]}:${finalVal}` };
    }
  }

  // Typography
  if (util.startsWith("text-")) {
    const sub = util.slice(5);
    if (sub in FONT_SIZE_SCALE) return { decl: FONT_SIZE_SCALE[sub] };
    if (["left", "center", "right", "justify"].includes(sub)) {
      return { decl: `text-align:${sub}` };
    }
    if (sub.startsWith("[") && sub.endsWith("]")) {
      const inner = sub.slice(1, -1);
      if (/^\d+(\.\d+)?(px|rem|em|vw|%)$/.test(inner)) {
        return { decl: `font-size:${inner}` };
      }
      const c = resolveColor(sub);
      if (c) return { decl: `color:${c}` };
    }
    const col = resolveColor(sub);
    if (col) return { decl: `color:${col}` };
  }

  if (util.startsWith("font-")) {
    const sub = util.slice(5);
    if (sub in FONT_WEIGHT_SCALE) return { decl: `font-weight:${FONT_WEIGHT_SCALE[sub]}` };
    if (sub === "sans") return { decl: "font-family:var(--font-manrope), system-ui, sans-serif" };
    if (sub === "serif") return { decl: "font-family:var(--font-newsreader), Georgia, serif" };
    if (sub === "mono") return { decl: "font-family:var(--font-plex-mono), ui-monospace, monospace" };
  }

  const leadingMap: Record<string, string> = {
    none: "1",
    tight: "1.25",
    snug: "1.375",
    normal: "1.5",
    relaxed: "1.625",
    loose: "2",
  };
  if (util.startsWith("leading-")) {
    const sub = util.slice(8);
    if (sub in leadingMap) return { decl: `line-height:${leadingMap[sub]}` };
    if (sub.startsWith("[") && sub.endsWith("]")) {
      return { decl: `line-height:${sub.slice(1, -1)}` };
    }
  }

  const trackingMap: Record<string, string> = {
    tighter: "-0.05em",
    tight: "-0.025em",
    normal: "0em",
    wide: "0.025em",
    wider: "0.05em",
    widest: "0.1em",
  };
  if (util.startsWith("tracking-")) {
    const sub = util.slice(9);
    if (sub in trackingMap) return { decl: `letter-spacing:${trackingMap[sub]}` };
  }

  if (util === "uppercase") return { decl: "text-transform:uppercase" };
  if (util === "lowercase") return { decl: "text-transform:lowercase" };
  if (util === "capitalize") return { decl: "text-transform:capitalize" };
  if (util === "italic") return { decl: "font-style:italic" };
  if (util === "underline") return { decl: "text-decoration:underline" };
  if (util === "no-underline") return { decl: "text-decoration:none" };
  if (util === "antialiased") return { decl: "-webkit-font-smoothing:antialiased" };

  // Gradients & Background color
  const gradMap: Record<string, string> = {
    "bg-gradient-to-r": "to right",
    "bg-gradient-to-l": "to left",
    "bg-gradient-to-t": "to top",
    "bg-gradient-to-b": "to bottom",
    "bg-gradient-to-tr": "to top right",
    "bg-gradient-to-br": "to bottom right",
  };
  if (util in gradMap) {
    return {
      decl: `background-image:linear-gradient(${gradMap[util]}, var(--tw-grad-from, transparent), var(--tw-grad-to, transparent))`,
    };
  }
  if (util.startsWith("from-")) {
    const col = resolveColor(util.slice(5));
    if (col) return { decl: `--tw-grad-from:${col}` };
  }
  if (util.startsWith("to-")) {
    const col = resolveColor(util.slice(3));
    if (col) return { decl: `--tw-grad-to:${col}` };
  }
  if (util.startsWith("bg-")) {
    const col = resolveColor(util.slice(3));
    if (col) return { decl: `background-color:${col}` };
  }

  // Borders
  if (util === "border") return { decl: "border-width:1px;border-style:solid" };
  const bwMatch = util.match(/^border-(t|b|l|r)?-?(\d+)$/);
  if (bwMatch) {
    const sideMap: Record<string, string> = { t: "-top", b: "-bottom", l: "-left", r: "-right" };
    const side = bwMatch[1] ? sideMap[bwMatch[1]] : "";
    return { decl: `border${side}-width:${bwMatch[2]}px;border${side}-style:solid` };
  }
  if (util === "border-t") return { decl: "border-top-width:1px;border-top-style:solid" };
  if (util === "border-b") return { decl: "border-bottom-width:1px;border-bottom-style:solid" };
  if (util === "border-l") return { decl: "border-left-width:1px;border-left-style:solid" };
  if (util === "border-r") return { decl: "border-right-width:1px;border-right-style:solid" };
  if (util === "border-dashed") return { decl: "border-style:dashed" };
  if (util.startsWith("border-")) {
    const col = resolveColor(util.slice(7));
    if (col) return { decl: `border-color:${col}` };
  }

  // Radius
  if (util === "rounded") return { decl: `border-radius:${RADIUS_SCALE[""]}` };
  const radMatch = util.match(/^rounded-(.+)$/);
  if (radMatch) {
    const token = radMatch[1];
    if (token in RADIUS_SCALE) return { decl: `border-radius:${RADIUS_SCALE[token]}` };
    if (token.startsWith("[") && token.endsWith("]")) {
      return { decl: `border-radius:${token.slice(1, -1)}` };
    }
  }

  // Shadow
  if (util === "shadow") return { decl: `box-shadow:${SHADOW_SCALE[""]}` };
  if (util.startsWith("shadow-")) {
    const token = util.slice(7);
    if (token in SHADOW_SCALE) return { decl: `box-shadow:${SHADOW_SCALE[token]}` };
  }

  // Opacity
  const opMatch = util.match(/^opacity-(\d+)$/);
  if (opMatch) {
    return { decl: `opacity:${Math.max(0, Math.min(1, Number(opMatch[1]) / 100))}` };
  }

  // Transitions
  if (util === "transition" || util === "transition-all" || util === "transition-colors") {
    return { decl: "transition:all 150ms cubic-bezier(0.4,0,0.2,1)" };
  }

  return null;
}

export function compileTailwindClassesForHtml(
  html: string,
  scopeSelector?: string
): string {
  if (!html) return "";

  const tokenSet = new Set<string>();
  const classAttrRegex = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let m: RegExpExecArray | null;
  while ((m = classAttrRegex.exec(html)) !== null) {
    const raw = m[1] ?? m[2] ?? "";
    for (const tok of raw.split(/\s+/)) {
      if (tok) tokenSet.add(tok);
    }
  }

  const baseRules: string[] = [];
  const mediaBuckets: Record<string, string[]> = {
    sm: [],
    md: [],
    lg: [],
    xl: [],
  };

  for (const fullToken of tokenSet) {
    const parts = fullToken.split(":");
    const util = parts[parts.length - 1];
    const modifiers = parts.slice(0, -1);

    let bp: string | null = null;
    let pseudo = "";
    for (const mod of modifiers) {
      if (mod in BREAKPOINTS) bp = mod;
      else if (mod === "hover") pseudo += ":hover";
      else if (mod === "focus") pseudo += ":focus";
      else if (mod === "active") pseudo += ":active";
    }

    const compiled = utilityToDecl(util);
    if (!compiled) continue;

    const escaped = escapeCssIdent(fullToken);
    const suffix = compiled.childSuffix ?? "";
    const selector = scopeSelector
      ? `${scopeSelector} .${escaped}${pseudo}${suffix}, ${scopeSelector}.${escaped}${pseudo}${suffix}`
      : `.${escaped}${pseudo}${suffix}`;

    const rule = `${selector} { ${compiled.decl}; }`;
    if (bp) {
      mediaBuckets[bp].push(`  ${rule}`);
    } else {
      baseRules.push(rule);
    }
  }

  const out: string[] = [...baseRules];
  for (const bp of ["sm", "md", "lg", "xl"] as const) {
    if (mediaBuckets[bp].length > 0) {
      out.push(`@media (min-width: ${BREAKPOINTS[bp]}) {\n${mediaBuckets[bp].join("\n")}\n}`);
    }
  }

  return out.join("\n");
}
