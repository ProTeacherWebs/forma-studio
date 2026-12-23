export type Lang = "ru" | "uz";

export type Breakpoint = "desktop" | "tablet" | "mobile";

export interface LocalizedText {
  ru: string;
  uz: string;
}

export type TemplateNiche = "news" | "shop" | "business" | "corporate";

export type BlockType =
  | "navbar"
  | "spotlight-hero"
  | "hero"
  | "features"
  | "bento"
  | "marquee"
  | "steps"
  | "tabs"
  | "compare"
  | "feed"
  | "stats"
  | "pricing"
  | "testimonials"
  | "faq"
  | "cta"
  | "footer"
  | "command-palette"
  | "carousel"
  | "dock"
  | "breadcrumb"
  | "liquid-glass"
  | "chrome";

export type CustomBlockCategory =
  | "hero"
  | "features"
  | "pricing"
  | "testimonials"
  | "cta"
  | "footer"
  | "custom";

export type AlignX = "left" | "center" | "right";
export type AlignY = "top" | "center" | "bottom";
export type LayoutMode = "text-left" | "media-left" | "stacked";
export type ShadowPreset = "none" | "sm" | "md" | "lg" | "xl";
export type SectionTheme = "inherit" | "light" | "muted" | "dark" | "accent";
export type HeadingFontChoice = "auto" | "sans" | "serif" | "mono";

export interface BlockStyleProps {
  // Макет и размеры
  blockWidthPct: number; // 50..100
  containerMaxWidth: number; // 640..1440
  minHeight: number; // 0..900
  alignX: AlignX;
  alignY: AlignY;
  layoutMode: LayoutMode;
  columns: number; // 1..4
  gap: number; // 8..64

  // Отступы
  paddingTop: number; // 0..160
  paddingBottom: number; // 0..160
  paddingX: number; // 0..96
  marginTop: number; // 0..120
  marginBottom: number; // 0..120

  // Скругление, рамки и тень
  blockRadius: number; // 0..48
  cardRadius: number; // 0..32
  buttonRadius: number; // 0..999 (999 = Pill)
  borderWidth: number; // 0..6
  borderColor: string;
  shadowPreset: ShadowPreset;
  opacity: number; // 20..100

  // Фон и цвета
  sectionTheme: SectionTheme;
  bgColor: string; // "" = inherit from theme
  bgGradient: string; // "" = none
  bgImage: string; // "" = none
  bgOverlay: number; // 0..90 (%)
  textColor: string; // "" = inherit
  accentColor: string; // "" = inherit

  // Типографика
  headingFont: HeadingFontChoice;
  headingSize: number; // 20..76
  bodySize: number; // 13..24
  headingWeight: number; // 400..800
  lineHeight: number; // 1.0..2.0
  letterSpacing: number; // -0.05..0.15 (em)
}

export interface BlockDesignSettings extends BlockStyleProps {
  responsive?: {
    tablet?: Partial<BlockStyleProps>;
    mobile?: Partial<BlockStyleProps>;
  };
}

export interface FeatureItem {
  id: string;
  tag: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  metric?: LocalizedText;
}

export interface PricingTier {
  id: string;
  name: LocalizedText;
  price: LocalizedText;
  period: LocalizedText;
  description: LocalizedText;
  highlighted?: boolean;
  ctaLabel: LocalizedText;
  features: LocalizedText[];
}

export interface TestimonialItem {
  id: string;
  quote: LocalizedText;
  author: LocalizedText;
  role: LocalizedText;
  company: LocalizedText;
}

export interface StatItem {
  id: string;
  value: LocalizedText;
  label: LocalizedText;
  note: LocalizedText;
}

export interface TabShowcaseItem {
  id: string;
  label: LocalizedText;
  badge: LocalizedText;
  heading: LocalizedText;
  body: LocalizedText;
  metricValue: LocalizedText;
  metricLabel: LocalizedText;
}

export interface CompareData {
  leftLabel: LocalizedText;
  rightLabel: LocalizedText;
  leftTitle: LocalizedText;
  rightTitle: LocalizedText;
  leftPoints: LocalizedText[];
  rightPoints: LocalizedText[];
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface BentoCardItem {
  id: string;
  span?: 1 | 2;
  tag: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  metric?: LocalizedText;
}

export interface MarqueeItem {
  id: string;
  label: LocalizedText;
  note?: LocalizedText;
}

export interface StepItem {
  id: string;
  step: string;
  title: LocalizedText;
  description: LocalizedText;
  highlight: LocalizedText;
  metric: LocalizedText;
}

export interface CommandItem {
  id: string;
  group: LocalizedText;
  label: LocalizedText;
  shortcut: string;
}

export interface CarouselSlide {
  id: string;
  tag: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  imageUrl?: string;
}

export interface DockItem {
  id: string;
  icon: string;
  label: LocalizedText;
  popoverTitle: LocalizedText;
  popoverBody: LocalizedText;
  badgeCount?: number;
}

export interface BreadcrumbCrumb {
  id: string;
  label: LocalizedText;
  href?: string;
}

export interface BlockContent {
  sourceBadge?: "21st.dev" | "open-ui" | "namethatui";
  openUiRef?: string;
  eyebrow?: LocalizedText;
  title?: LocalizedText;
  subtitle?: LocalizedText;
  waitlistPlaceholder?: LocalizedText;
  commandPlaceholder?: LocalizedText;
  commands?: CommandItem[];
  slides?: CarouselSlide[];
  dockItems?: DockItem[];
  breadcrumbs?: BreadcrumbCrumb[];
  glassPills?: LocalizedText[];
  heroPills?: LocalizedText[];
  navLinks?: Array<{ label: LocalizedText; href: string }>;
  primaryCta?: LocalizedText;
  primaryCtaHref?: string;
  secondaryCta?: LocalizedText;
  secondaryCtaHref?: string;
  imageUrl?: string;
  imageAlt?: LocalizedText;
  items?: FeatureItem[];
  bentoCards?: BentoCardItem[];
  marqueeItems?: MarqueeItem[];
  steps?: StepItem[];
  tabs?: TabShowcaseItem[];
  compare?: CompareData;
  tiers?: PricingTier[];
  testimonials?: TestimonialItem[];
  stats?: StatItem[];
  faqs?: FaqItem[];
  feedCategoryFilter?: string; // "all" or categoryId
  feedLimit?: number;
  footerCopyright?: LocalizedText;
  footerNote?: LocalizedText;
  footerLinks?: Array<{ label: LocalizedText; href: string }>;
}

export interface BlockInstance {
  id: string;
  type: BlockType;
  label: LocalizedText;
  hidden?: boolean;
  content: BlockContent;
  design: BlockDesignSettings;
  // Поля для импортированных Chrome-блоков
  chromeBlockId?: string;
  chromeHtml?: string;
  chromeSourceUrl?: string;
  chromeSourceDomain?: string;
  chromeDesignPrompt?: string;
  chromeFields?: {
    ru: Record<string, string>;
    uz: Record<string, string>;
  };
  adaptToPalette?: boolean;
}

export interface CustomChromeBlock {
  id: string;
  name: string;
  category: CustomBlockCategory;
  sourceUrl: string;
  sourceDomain: string;
  previewImage?: string;
  html: string;
  designPrompt: string;
  fields: {
    ru: Record<string, string>;
    uz: Record<string, string>;
  };
  createdAt: string;
}

export interface MediaAsset {
  filename: string;
  originalName: string;
  url: string;
  size: number;
  width: number;
  height: number;
  createdAt: string;
}

export interface CmsCategory {
  id: string;
  slug: string;
  name: LocalizedText;
  color: string;
}

export interface CmsItem {
  id: string;
  slug: string;
  kind: "article" | "product";
  categoryId: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  imageUrl: string;
  priceUzs?: number;
  badge: LocalizedText;
  published: boolean;
  publishedAt: string;
}

export interface SitePage {
  id: string;
  slug: string;
  title: LocalizedText;
  isHome?: boolean;
  blocks: BlockInstance[];
}

export interface SitePalette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
  headingFont: "sans" | "serif" | "mono";
  bodyFont: "sans" | "serif";
}

export interface SiteProject {
  id: string;
  templateId: TemplateNiche;
  cmsKind: "article" | "product";
  name: LocalizedText;
  tagline: LocalizedText;
  palette: SitePalette;
  pages: SitePage[];
  categories: CmsCategory[];
  items: CmsItem[];
}

export type SpacingHighlight =
  | "padding"
  | "padding-top"
  | "padding-bottom"
  | "padding-x"
  | "margin"
  | "margin-top"
  | "margin-bottom"
  | "gap"
  | "width"
  | "container"
  | "min-height"
  | null;

export type StudioRailMode = "editor" | "chrome" | "cms" | "media" | "templates";
export type LeftTab = "layers" | "blocks" | "chrome";
export type InspectorTab = "content" | "design";
