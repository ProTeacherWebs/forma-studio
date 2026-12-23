import JSZip from "jszip";
import { formatUzs } from "@/lib/i18n";
import { applyDataFieldsToHtml, escapeHtml } from "@/lib/sanitize";
import {
  generateBlockResponsiveCss,
  resolveBlockStyle,
  resolveFontFamily,
  resolveThemeColors,
} from "@/lib/style-engine";
import { compileTailwindClassesForHtml } from "@/lib/tailwind-compiler";
import type {
  BlockInstance,
  CmsCategory,
  CmsItem,
  LocalizedText,
  SitePage,
  SiteProject,
} from "@/types/studio";

interface AssetEntry {
  originalUrl: string;
  zipPath: string; // e.g. "assets/photo.webp" or "assets/graphic-1.svg"
  kind: "media-api" | "data-svg" | "data-base64";
}

function isLocalOrEmbeddedAsset(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith("/api/media/file/") ||
    trimmed.startsWith("data:image/svg+xml") ||
    (trimmed.startsWith("data:image/") && trimmed.includes(";base64,"))
  );
}

function collectProjectAssets(project: SiteProject): {
  entries: AssetEntry[];
  assetMap: Map<string, string>;
} {
  const seen = new Set<string>();
  const entries: AssetEntry[] = [];
  const assetMap = new Map<string, string>();
  let svgCounter = 1;
  let binCounter = 1;

  const register = (raw?: string) => {
    if (!raw) return;
    const url = raw.trim();
    if (!url || seen.has(url) || !isLocalOrEmbeddedAsset(url)) return;
    seen.add(url);

    let zipPath = "";
    let kind: AssetEntry["kind"] = "media-api";

    if (url.startsWith("/api/media/file/")) {
      const encodedName = url.slice("/api/media/file/".length).split("?")[0];
      const safeName = decodeURIComponent(encodedName).replace(/[^a-zA-Z0-9._-]/g, "_");
      zipPath = `assets/${safeName || `upload-${binCounter++}.webp`}`;
      kind = "media-api";
    } else if (url.startsWith("data:image/svg+xml")) {
      zipPath = `assets/graphic-${svgCounter++}.svg`;
      kind = "data-svg";
    } else {
      const mimeMatch = url.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,/i);
      const rawExt = mimeMatch ? mimeMatch[1].toLowerCase() : "png";
      const ext = rawExt === "jpeg" ? "jpg" : rawExt.replace(/[^a-z0-9]/g, "") || "png";
      zipPath = `assets/embedded-${binCounter++}.${ext}`;
      kind = "data-base64";
    }

    entries.push({ originalUrl: url, zipPath, kind });
    assetMap.set(url, zipPath);
  };

  for (const page of project.pages) {
    for (const blk of page.blocks) {
      if (blk.hidden) continue;
      register(blk.content.imageUrl);
      for (const sld of blk.content.slides ?? []) {
        register(sld.imageUrl);
      }
      register(blk.design.bgImage);
      register(blk.design.responsive?.tablet?.bgImage);
      register(blk.design.responsive?.mobile?.bgImage);
      if (blk.type === "chrome") {
        for (const v of Object.values(blk.chromeFields?.ru ?? {})) register(v);
        for (const v of Object.values(blk.chromeFields?.uz ?? {})) register(v);
        const srcMatches = (blk.chromeHtml ?? "").matchAll(
          /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/gi
        );
        for (const m of srcMatches) {
          register(m[1] ?? m[2] ?? "");
        }
      }
    }
  }

  for (const item of project.items) {
    if (item.published) register(item.imageUrl);
  }

  return { entries, assetMap };
}

function decodeSvgDataUrl(dataUrl: string): string {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx < 0) return "";
  const header = dataUrl.slice(0, commaIdx);
  const payload = dataUrl.slice(commaIdx + 1);
  if (header.includes(";base64")) {
    return atob(payload);
  }
  return decodeURIComponent(payload);
}

function decodeBase64ToBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(",");
  const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binStr = atob(b64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i += 1) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

function makeRewriter(assetMap: Map<string, string>, prefix = "") {
  return (url: string): string => {
    const trimmed = url.trim();
    const mapped = assetMap.get(trimmed);
    return mapped ? `${prefix}${mapped}` : trimmed;
  };
}

function injectChromeI18nAttrs(
  html: string,
  ruFields: Record<string, string>,
  uzFields: Record<string, string>
): string {
  if (!html) return "";
  return html.replace(
    /<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*\bdata-field\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*)(\/?)>/g,
    (full, tagName: string, attrs: string, q1?: string, q2?: string, selfClose?: string) => {
      const key = (q1 || q2 || "").trim();
      if (!key || tagName.toLowerCase() === "img") return full;
      const ruVal = ruFields[key] ?? "";
      const uzVal = uzFields[key] || ruVal;
      if (!ruVal && !uzVal) return full;
      if (/\bdata-i18n-ru\s*=/i.test(attrs)) return full;
      return `<${tagName}${attrs} data-i18n-ru="${escapeHtml(ruVal)}" data-i18n-uz="${escapeHtml(uzVal)}"${selfClose ? " /" : ""}>`;
    }
  );
}

function locSpan(
  loc: LocalizedText | undefined,
  Tag: "div" | "h1" | "h2" | "h3" | "p" | "span" | "strong",
  className = ""
): string {
  if (!loc) return "";
  const ru = loc.ru || loc.uz || "";
  const uz = loc.uz || ru;
  const cls = className ? ` class="${className}"` : "";
  return `<${Tag}${cls} data-i18n-ru="${escapeHtml(ru)}" data-i18n-uz="${escapeHtml(uz)}">${escapeHtml(ru)}</${Tag}>`;
}

function pageFilename(page: SitePage): string {
  return page.isHome || page.slug === "index" ? "index.html" : `${page.slug}.html`;
}

function renderSiteHeader(project: SiteProject, currentFile: string, prefix = ""): string {
  const navLinks = project.pages
    .map((p) => {
      const file = pageFilename(p);
      const active = prefix === "" && file === currentFile ? " is-active" : "";
      const ru = p.title.ru || p.title.uz;
      const uz = p.title.uz || ru;
      return `<a href="${prefix}${file}" class="site-nav-link${active}" data-i18n-ru="${escapeHtml(ru)}" data-i18n-uz="${escapeHtml(uz)}">${escapeHtml(ru)}</a>`;
    })
    .join("");

  return `<header class="site-header">
  <div class="site-header-inner">
    <a href="${prefix}index.html" class="site-brand" data-i18n-ru="${escapeHtml(project.name.ru)}" data-i18n-uz="${escapeHtml(project.name.uz || project.name.ru)}">${escapeHtml(project.name.ru)}</a>
    <nav class="site-nav">${navLinks}</nav>
    <div class="lang-switcher" role="group" aria-label="Language">
      <button type="button" class="lang-btn is-active" data-lang-btn="ru">RU</button>
      <button type="button" class="lang-btn" data-lang-btn="uz">UZ</button>
    </div>
  </div>
</header>`;
}

function renderBlockHtml(
  block: BlockInstance,
  project: SiteProject,
  rewriteUrl: (u: string) => string
): string {
  const s = resolveBlockStyle(block.design, "desktop");
  const alignCls =
    s.alignX === "center"
      ? "align-center"
      : s.alignX === "right"
        ? "align-right"
        : "align-left";

  const renderInner = (): string => {
    if (block.type === "spotlight-hero") {
      return `<div class="tw21-spotlight">
        <div class="tw21-grid-bg"></div>
        <div class="section-head ${alignCls}" style="position:relative;z-index:2;max-width:740px;margin:0 auto;">
          ${locSpan(block.content.eyebrow, "div", "eyebrow")}
          ${locSpan(block.content.title, "h1", "block-heading")}
          ${locSpan(block.content.subtitle, "p", "block-subtitle")}
          <div class="hero-actions ${alignCls}">
            ${block.content.primaryCta ? `<a href="#cta" class="btn btn-primary" data-i18n-ru="${escapeHtml(block.content.primaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.primaryCta.uz || block.content.primaryCta.ru)}">${escapeHtml(block.content.primaryCta.ru)}</a>` : ""}
          </div>
        </div>
      </div>`;
    }

    if (block.type === "bento") {
      const cards = (block.content.bentoCards ?? [])
        .map(
          (bc) => `<div class="card tw21-bento-card${bc.span === 2 ? " is-wide" : ""}">
            <div class="pricing-top">
              ${locSpan(bc.tag, "span", "card-tag")}
              ${bc.metric ? locSpan(bc.metric, "span", "feed-date") : ""}
            </div>
            ${locSpan(bc.title, "h3", "card-title")}
            ${locSpan(bc.description, "p", "card-text")}
          </div>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="tw21-bento-grid">${cards}</div>`;
    }

    if (block.type === "marquee") {
      const doubled = [...(block.content.marqueeItems ?? []), ...(block.content.marqueeItems ?? [])];
      const pills = doubled
        .map(
          (mq) => `<div class="tw21-marquee-item">
            <span class="tw21-dot"></span>
            <strong data-i18n-ru="${escapeHtml(mq.label.ru)}" data-i18n-uz="${escapeHtml(mq.label.uz || mq.label.ru)}">${escapeHtml(mq.label.ru)}</strong>
          </div>`
        )
        .join("");
      return `${block.content.eyebrow ? `<div class="section-head ${alignCls}">${locSpan(block.content.eyebrow, "div", "eyebrow")}</div>` : ""}
      <div class="tw21-marquee-mask"><div class="tw21-marquee-track">${pills}</div></div>`;
    }

    if (block.type === "steps") {
      const steps = block.content.steps ?? [];
      const btns = steps
        .map(
          (stp, i) => `<button type="button" class="tw21-step-btn${i === 0 ? " is-active" : ""}" data-tw21-step-btn="${i}">
            <span class="card-tag">${escapeHtml(stp.step)}</span>
            <strong data-i18n-ru="${escapeHtml(stp.title.ru)}" data-i18n-uz="${escapeHtml(stp.title.uz || stp.title.ru)}">${escapeHtml(stp.title.ru)}</strong>
          </button>`
        )
        .join("");
      const panels = steps
        .map(
          (stp, i) => `<div class="card tw21-step-panel${i === 0 ? " is-active" : ""}" data-tw21-step-panel="${i}">
            ${locSpan(stp.highlight, "span", "card-tag")}
            ${locSpan(stp.metric, "div", "stat-value")}
            ${locSpan(stp.title, "h3", "card-title")}
            ${locSpan(stp.description, "p", "card-text")}
          </div>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="tw21-steps-grid" data-tw21-steps><div class="tw21-steps-list">${btns}</div><div>${panels}</div></div>`;
    }

    if (block.type === "navbar") {
      const links = (block.content.navLinks ?? [])
        .map(
          (l, i) =>
            `<a href="${escapeHtml(l.href)}" class="openui-pill-link${i === 0 ? " is-active" : ""}" data-i18n-ru="${escapeHtml(l.label.ru)}" data-i18n-uz="${escapeHtml(l.label.uz || l.label.ru)}">${escapeHtml(l.label.ru)}</a>`
        )
        .join("");
      return `<div class="openui-navbar">
        ${locSpan(block.content.title, "span", "site-brand")}
        <nav class="openui-pill-nav">${links}</nav>
        ${block.content.primaryCta ? `<a href="#cta" class="btn btn-primary" data-i18n-ru="${escapeHtml(block.content.primaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.primaryCta.uz || block.content.primaryCta.ru)}">${escapeHtml(block.content.primaryCta.ru)}</a>` : ""}
      </div>`;
    }

    if (block.type === "hero") {
      const stacked = s.layoutMode === "stacked";
      const mediaLeft = s.layoutMode === "media-left";
      const imgUrl = block.content.imageUrl ? rewriteUrl(block.content.imageUrl) : "";
      const pills = block.content.heroPills ?? [];
      const pillBtn =
        pills.length > 0
          ? `<button type="button" class="openui-hero-pill" data-openui-pill='${escapeHtml(JSON.stringify(pills))}'>${escapeHtml(pills[0].ru)} ↻</button>`
          : "";
      const textCol = `<div class="hero-copy ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h1", "block-heading")}
        ${pillBtn}
        ${locSpan(block.content.subtitle, "p", "block-subtitle")}
        <div class="hero-actions ${alignCls}">
          ${block.content.primaryCta ? `<a href="${escapeHtml(block.content.primaryCtaHref || "#")}" class="btn btn-primary" data-i18n-ru="${escapeHtml(block.content.primaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.primaryCta.uz || block.content.primaryCta.ru)}">${escapeHtml(block.content.primaryCta.ru)}</a>` : ""}
          ${block.content.secondaryCta ? `<a href="${escapeHtml(block.content.secondaryCtaHref || "#")}" class="btn btn-secondary" data-i18n-ru="${escapeHtml(block.content.secondaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.secondaryCta.uz || block.content.secondaryCta.ru)}">${escapeHtml(block.content.secondaryCta.ru)}</a>` : ""}
        </div>
      </div>`;
      const imgCol = imgUrl
        ? `<div class="hero-media"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(block.content.imageAlt?.ru || block.content.title?.ru || "")}" class="hero-img" /></div>`
        : "";
      return `<div class="hero-grid ${stacked ? "is-stacked" : mediaLeft ? "is-media-left" : ""}">${textCol}${imgCol}</div>`;
    }

    if (block.type === "tabs") {
      const tabs = block.content.tabs ?? [];
      const btns = tabs
        .map(
          (tb, i) =>
            `<button type="button" class="openui-tab-btn${i === 0 ? " is-active" : ""}" data-openui-tab-btn="${i}" data-i18n-ru="${escapeHtml(tb.label.ru)}" data-i18n-uz="${escapeHtml(tb.label.uz || tb.label.ru)}">${escapeHtml(tb.label.ru)}</button>`
        )
        .join("");
      const panels = tabs
        .map(
          (tb, i) => `<div class="openui-tab-panel${i === 0 ? " is-active" : ""}" data-openui-tab-panel="${i}">
            <div>
              ${locSpan(tb.badge, "div", "card-tag")}
              ${locSpan(tb.heading, "h3", "card-title")}
              ${locSpan(tb.body, "p", "card-text")}
            </div>
            <div class="openui-tab-metric">
              ${locSpan(tb.metricValue, "div", "stat-value")}
              ${locSpan(tb.metricLabel, "div", "card-text")}
            </div>
          </div>`
        )
        .join("");
      return `<div class="openui-tabs-wrap" data-openui-tabs>
        <div class="section-head ${alignCls}">
          ${locSpan(block.content.eyebrow, "div", "eyebrow")}
          ${locSpan(block.content.title, "h2", "block-heading")}
        </div>
        <div class="openui-pill-nav">${btns}</div>
        ${panels}
      </div>`;
    }

    if (block.type === "compare" && block.content.compare) {
      const c = block.content.compare;
      const leftLi = c.leftPoints
        .map((p) => `<li data-i18n-ru="${escapeHtml(p.ru)}" data-i18n-uz="${escapeHtml(p.uz || p.ru)}">— ${escapeHtml(p.ru)}</li>`)
        .join("");
      const rightLi = c.rightPoints
        .map((p) => `<li data-i18n-ru="${escapeHtml(p.ru)}" data-i18n-uz="${escapeHtml(p.uz || p.ru)}">✓ ${escapeHtml(p.ru)}</li>`)
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="openui-compare" data-openui-compare>
        <div class="openui-compare-right">
          ${locSpan(c.rightLabel, "span", "card-tag")}
          ${locSpan(c.rightTitle, "h3", "card-title")}
          <ul>${rightLi}</ul>
        </div>
        <div class="openui-compare-left" data-openui-compare-mask style="clip-path:inset(0 50% 0 0)">
          ${locSpan(c.leftLabel, "span", "card-tag")}
          ${locSpan(c.leftTitle, "h3", "card-title")}
          <ul>${leftLi}</ul>
        </div>
        <input type="range" min="5" max="95" value="50" class="openui-compare-input" data-openui-compare-range aria-label="Compare" />
      </div>`;
    }

    if (block.type === "faq") {
      const itemsHtml = (block.content.faqs ?? [])
        .map(
          (fq, i) => `<div class="openui-faq-item${i === 0 ? " is-open" : ""}" data-openui-faq>
            <button type="button" class="openui-faq-btn" data-openui-faq-btn>
              <span data-i18n-ru="${escapeHtml(fq.question.ru)}" data-i18n-uz="${escapeHtml(fq.question.uz || fq.question.ru)}">${escapeHtml(fq.question.ru)}</span>
              <span class="openui-faq-plus">+</span>
            </button>
            <div class="openui-faq-body" data-i18n-ru="${escapeHtml(fq.answer.ru)}" data-i18n-uz="${escapeHtml(fq.answer.uz || fq.answer.ru)}">${escapeHtml(fq.answer.ru)}</div>
          </div>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="openui-faq-list">${itemsHtml}</div>`;
    }

    if (block.type === "features") {
      const cards = (block.content.items ?? [])
        .map(
          (it) => `<div class="card">
            ${locSpan(it.tag, "div", "card-tag")}
            ${locSpan(it.title, "h3", "card-title")}
            ${locSpan(it.description, "p", "card-text")}
          </div>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="block-grid">${cards}</div>`;
    }

    if (block.type === "feed") {
      const filterBtns = [
        `<button type="button" class="filter-btn is-active" data-feed-filter="all" data-i18n-ru="Все" data-i18n-uz="Barchasi">Все</button>`,
        ...project.categories.map(
          (c) =>
            `<button type="button" class="filter-btn" data-feed-filter="${escapeHtml(c.id)}" data-i18n-ru="${escapeHtml(c.name.ru)}" data-i18n-uz="${escapeHtml(c.name.uz || c.name.ru)}">${escapeHtml(c.name.ru)}</button>`
        ),
      ].join("");

      const published = project.items
        .filter((it) => it.published)
        .slice(0, block.content.feedLimit ?? 12);

      const cards = published
        .map((item) => {
          const cat = project.categories.find((c) => c.id === item.categoryId);
          const img = item.imageUrl ? rewriteUrl(item.imageUrl) : "";
          const badgeRu = item.badge.ru || "";
          const badgeUz = item.badge.uz || badgeRu;
          const footerRight =
            item.kind === "product"
              ? `<span class="price-uzs">${escapeHtml(formatUzs(item.priceUzs))}</span>`
              : `<span class="read-more" data-i18n-ru="Подробнее →" data-i18n-uz="Batafsil →">Подробнее →</span>`;

          return `<a href="items/${escapeHtml(item.slug)}.html" class="card feed-card" data-feed-item-cat="${escapeHtml(item.categoryId)}">
            ${img ? `<div class="feed-media"><img src="${escapeHtml(img)}" alt="${escapeHtml(item.title.ru)}" />${badgeRu ? `<span class="feed-badge" data-i18n-ru="${escapeHtml(badgeRu)}" data-i18n-uz="${escapeHtml(badgeUz)}">${escapeHtml(badgeRu)}</span>` : ""}</div>` : ""}
            <div class="feed-body">
              <div class="feed-meta">
                <span class="feed-cat" style="color:${escapeHtml(cat?.color || "var(--block-accent)")}" data-i18n-ru="${escapeHtml(cat?.name.ru || "CMS")}" data-i18n-uz="${escapeHtml(cat?.name.uz || cat?.name.ru || "CMS")}">${escapeHtml(cat?.name.ru || "CMS")}</span>
                <span class="feed-date">${escapeHtml(item.publishedAt)}</span>
              </div>
              ${locSpan(item.title, "h3", "card-title")}
              ${locSpan(item.excerpt, "p", "card-text")}
              <div class="feed-footer">${footerRight}</div>
            </div>
          </a>`;
        })
        .join("");

      return `<div class="feed-wrapper" data-feed-block="${escapeHtml(block.id)}">
        <div class="feed-head">
          <div class="section-head ${alignCls}">
            ${locSpan(block.content.eyebrow, "div", "eyebrow")}
            ${locSpan(block.content.title, "h2", "block-heading")}
            ${locSpan(block.content.subtitle, "p", "block-subtitle")}
          </div>
          <div class="feed-filters">${filterBtns}</div>
        </div>
        <div class="block-grid">${cards}</div>
      </div>`;
    }

    if (block.type === "stats") {
      const cards = (block.content.stats ?? [])
        .map(
          (st) => `<div class="card">
            ${locSpan(st.value, "div", "stat-value")}
            ${locSpan(st.label, "div", "card-title")}
            ${locSpan(st.note, "div", "card-text")}
          </div>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="block-grid">${cards}</div>`;
    }

    if (block.type === "pricing") {
      const cards = (block.content.tiers ?? [])
        .map((tier) => {
          const feats = tier.features
            .map(
              (f) =>
                `<li><span class="check">✓</span><span data-i18n-ru="${escapeHtml(f.ru)}" data-i18n-uz="${escapeHtml(f.uz || f.ru)}">${escapeHtml(f.ru)}</span></li>`
            )
            .join("");
          return `<div class="card pricing-card ${tier.highlighted ? "is-highlighted" : ""}">
            <div class="pricing-top">
              ${locSpan(tier.name, "span", "card-title")}
              ${locSpan(tier.period, "span", "feed-date")}
            </div>
            ${locSpan(tier.price, "div", "stat-value")}
            ${locSpan(tier.description, "p", "card-text")}
            <ul class="pricing-features">${feats}</ul>
            <a href="#cta" class="btn ${tier.highlighted ? "btn-primary" : "btn-secondary"}" data-i18n-ru="${escapeHtml(tier.ctaLabel.ru)}" data-i18n-uz="${escapeHtml(tier.ctaLabel.uz || tier.ctaLabel.ru)}">${escapeHtml(tier.ctaLabel.ru)}</a>
          </div>`;
        })
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="block-grid">${cards}</div>`;
    }

    if (block.type === "testimonials") {
      const cards = (block.content.testimonials ?? [])
        .map(
          (tm) => `<blockquote class="card testimonial-card">
            <p class="testimonial-quote" data-i18n-ru="${escapeHtml(`«${tm.quote.ru}»`)}" data-i18n-uz="${escapeHtml(`«${tm.quote.uz || tm.quote.ru}»`)}">«${escapeHtml(tm.quote.ru)}»</p>
            <div class="testimonial-author">
              <strong>${escapeHtml(tm.author.ru)}</strong>
              <span data-i18n-ru="${escapeHtml(`${tm.role.ru} · ${tm.company.ru}`)}" data-i18n-uz="${escapeHtml(`${tm.role.uz || tm.role.ru} · ${tm.company.uz || tm.company.ru}`)}">${escapeHtml(tm.role.ru)} · ${escapeHtml(tm.company.ru)}</span>
            </div>
          </blockquote>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
      </div>
      <div class="block-grid">${cards}</div>`;
    }

    if (block.type === "cta") {
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
        ${locSpan(block.content.subtitle, "p", "block-subtitle")}
        ${block.content.primaryCta ? `<div class="hero-actions ${alignCls}"><a href="${escapeHtml(block.content.primaryCtaHref || "#")}" class="btn btn-primary" data-i18n-ru="${escapeHtml(block.content.primaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.primaryCta.uz || block.content.primaryCta.ru)}">${escapeHtml(block.content.primaryCta.ru)}</a></div>` : ""}
      </div>`;
    }

    if (block.type === "footer") {
      const links = (block.content.footerLinks ?? [])
        .map(
          (l) =>
            `<a href="${escapeHtml(l.href)}" class="footer-link" data-i18n-ru="${escapeHtml(l.label.ru)}" data-i18n-uz="${escapeHtml(l.label.uz || l.label.ru)}">${escapeHtml(l.label.ru)}</a>`
        )
        .join("");
      return `<div class="footer-inner">
        <div>
          ${locSpan(block.content.footerCopyright, "div", "footer-copy")}
          ${locSpan(block.content.footerNote, "div", "footer-note")}
        </div>
        <div class="footer-links">${links}</div>
      </div>
      <div class="openui-dia-mesh" aria-hidden="true"></div>`;
    }

    if (block.type === "command-palette") {
      const rows = (block.content.commands ?? [])
        .map(
          (c) => `<button type="button" class="ntui-cmd-item" data-ntui-cmd-item>
            <span data-i18n-ru="${escapeHtml(c.label.ru)}" data-i18n-uz="${escapeHtml(c.label.uz || c.label.ru)}">${escapeHtml(c.label.ru)}</span>
            <kbd class="ntui-kbd">${escapeHtml(c.shortcut)}</kbd>
          </button>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
        ${locSpan(block.content.subtitle, "p", "block-subtitle")}
      </div>
      <div class="ntui-cmd-card" data-ntui-cmd>
        <div class="ntui-cmd-top">
          <input type="text" class="ntui-cmd-input" data-ntui-cmd-input placeholder="${escapeHtml(block.content.commandPlaceholder?.ru || "Поиск...")}" />
          <kbd class="ntui-kbd">⌘K</kbd>
        </div>
        <div class="ntui-cmd-list">${rows}</div>
      </div>`;
    }

    if (block.type === "carousel") {
      const slides = block.content.slides ?? [];
      const slidesHtml = slides
        .map((sld, i) => {
          const img = sld.imageUrl ? rewriteUrl(sld.imageUrl) : "";
          return `<div class="ntui-slide${i === 0 ? " is-active" : ""}" data-ntui-slide="${i}" role="group" aria-roledescription="slide">
            ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(sld.title.ru)}" class="ntui-slide-img" />` : ""}
            <div class="ntui-slide-body">
              ${locSpan(sld.tag, "span", "card-tag")}
              ${locSpan(sld.title, "h3", "card-title")}
              ${locSpan(sld.description, "p", "card-text")}
            </div>
          </div>`;
        })
        .join("");
      const dots = slides
        .map(
          (_sld, i) =>
            `<button type="button" class="ntui-dot${i === 0 ? " is-active" : ""}" data-ntui-dot="${i}" aria-label="Slide ${i + 1}"></button>`
        )
        .join("");
      return `<div class="ntui-carousel" data-ntui-carousel>
        <div class="feed-head">
          <div class="section-head ${alignCls}">
            ${locSpan(block.content.eyebrow, "div", "eyebrow")}
            ${locSpan(block.content.title, "h2", "block-heading")}
          </div>
          <div class="ntui-carousel-nav">
            <button type="button" class="filter-btn" data-ntui-prev>←</button>
            <button type="button" class="filter-btn" data-ntui-next>→</button>
          </div>
        </div>
        <div class="card ntui-slide-stage">${slidesHtml}</div>
        <div class="ntui-dots">${dots}</div>
      </div>`;
    }

    if (block.type === "dock") {
      const items = block.content.dockItems ?? [];
      const btns = items
        .map(
          (dk) => `<button type="button" class="ntui-dock-btn" data-ntui-dock-btn="${escapeHtml(dk.id)}" title="${escapeHtml(dk.label.ru)}">
            <span>${escapeHtml(dk.icon)}</span>
            ${dk.badgeCount ? `<span class="ntui-dock-badge">${dk.badgeCount}</span>` : ""}
          </button>`
        )
        .join("");
      const popovers = items
        .map(
          (dk) => `<div class="ntui-popover" data-ntui-popover="${escapeHtml(dk.id)}">
            ${locSpan(dk.popoverTitle, "strong", "")}
            ${locSpan(dk.popoverBody, "p", "card-text")}
          </div>`
        )
        .join("");
      return `<div class="section-head ${alignCls}">
        ${locSpan(block.content.eyebrow, "div", "eyebrow")}
        ${locSpan(block.content.title, "h2", "block-heading")}
        ${locSpan(block.content.subtitle, "p", "block-subtitle")}
      </div>
      <div class="ntui-dock-wrap" data-ntui-dock>
        <div class="ntui-popover-stage">${popovers}</div>
        <div class="ntui-dock-bar">${btns}</div>
      </div>`;
    }

    if (block.type === "breadcrumb") {
      const crumbs = block.content.breadcrumbs ?? [];
      let ellipsisInserted = false;
      const itemsHtml = crumbs
        .map((c, i) => {
          const isMid = crumbs.length > 3 && i > 0 && i < crumbs.length - 1;
          let ellipsisHtml = "";
          if (isMid && !ellipsisInserted) {
            ellipsisInserted = true;
            ellipsisHtml = `<span class="ntui-bc-ellipsis-wrap"><span class="ntui-bc-sep">/</span><button type="button" class="ntui-bc-ellipsis" data-ntui-bc-expand>...</button></span>`;
          }
          const sep = i > 0 ? `<span class="ntui-bc-sep">/</span>` : "";
          const cls = isMid ? "ntui-bc-mid" : "";
          const isLast = i === crumbs.length - 1;
          const inner = isLast
            ? `<span aria-current="page" class="ntui-bc-current" data-i18n-ru="${escapeHtml(c.label.ru)}" data-i18n-uz="${escapeHtml(c.label.uz || c.label.ru)}">${escapeHtml(c.label.ru)}</span>`
            : `<a href="${escapeHtml(c.href || "#")}" class="ntui-bc-link" data-i18n-ru="${escapeHtml(c.label.ru)}" data-i18n-uz="${escapeHtml(c.label.uz || c.label.ru)}">${escapeHtml(c.label.ru)}</a>`;
          return `${ellipsisHtml}<span class="ntui-bc-item ${cls}">${sep}${inner}</span>`;
        })
        .join("");
      return `<div class="ntui-bc-row">
        <nav aria-label="Breadcrumb" class="ntui-bc-nav" data-ntui-bc>${itemsHtml}</nav>
        ${block.content.primaryCta ? `<a href="${escapeHtml(block.content.primaryCtaHref || "#")}" class="btn btn-secondary" data-i18n-ru="${escapeHtml(block.content.primaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.primaryCta.uz || block.content.primaryCta.ru)}">${escapeHtml(block.content.primaryCta.ru)}</a>` : ""}
      </div>`;
    }

    if (block.type === "liquid-glass") {
      const pills = (block.content.glassPills ?? [])
        .map(
          (p) =>
            `<span class="ntui-glass-pill" data-i18n-ru="${escapeHtml(p.ru)}" data-i18n-uz="${escapeHtml(p.uz || p.ru)}">${escapeHtml(p.ru)}</span>`
        )
        .join("");
      return `<div class="ntui-glass-stage">
        <div class="ntui-liquid-glass ${alignCls}">
          ${locSpan(block.content.eyebrow, "div", "eyebrow")}
          ${locSpan(block.content.title, "h2", "block-heading")}
          ${locSpan(block.content.subtitle, "p", "block-subtitle")}
          ${pills ? `<div class="ntui-glass-pills">${pills}</div>` : ""}
          ${block.content.primaryCta ? `<a href="${escapeHtml(block.content.primaryCtaHref || "#")}" class="btn ntui-glass-cta" data-i18n-ru="${escapeHtml(block.content.primaryCta.ru)}" data-i18n-uz="${escapeHtml(block.content.primaryCta.uz || block.content.primaryCta.ru)}">${escapeHtml(block.content.primaryCta.ru)}</a>` : ""}
        </div>
      </div>`;
    }

    // Chrome-блок
    const ruMap: Record<string, string> = {};
    const uzMap: Record<string, string> = {};
    for (const [k, v] of Object.entries(block.chromeFields?.ru ?? {})) {
      ruMap[k] = rewriteUrl(v);
    }
    for (const [k, v] of Object.entries(block.chromeFields?.uz ?? {})) {
      uzMap[k] = rewriteUrl(v);
    }
    let chromeHtml = applyDataFieldsToHtml(block.chromeHtml ?? "", ruMap);
    chromeHtml = chromeHtml.replace(
      /\bsrc\s*=\s*(["'])([^"']+)\1/gi,
      (_m, q: string, u: string) => `src=${q}${escapeHtml(rewriteUrl(u))}${q}`
    );
    chromeHtml = injectChromeI18nAttrs(chromeHtml, ruMap, uzMap);
    return `<div class="${block.adaptToPalette ? "chrome-adapted" : ""}"><div data-chrome-block-body="${escapeHtml(block.id)}">${chromeHtml}</div></div>`;
  };

  return `<section id="${escapeHtml(block.type)}" data-block-id="${escapeHtml(block.id)}" data-block-type="${escapeHtml(block.type)}">
  <div class="block-container">${renderInner()}</div>
</section>`;
}

function buildStylesCss(project: SiteProject, assetMap: Map<string, string>): string {
  const rewrite = makeRewriter(assetMap, "");
  const p = project.palette;
  const headingStack =
    p.headingFont === "serif"
      ? "Georgia, 'Times New Roman', serif"
      : p.headingFont === "mono"
        ? "ui-monospace, SFMono-Regular, monospace"
        : "'Manrope', system-ui, -apple-system, sans-serif";
  const bodyStack =
    p.bodyFont === "serif"
      ? "Georgia, 'Times New Roman', serif"
      : "'Manrope', system-ui, -apple-system, sans-serif";

  const baseCss = `/* Forma Studio — Standalone Export Stylesheet */
:root {
  --site-bg: ${p.bg};
  --site-surface: ${p.surface};
  --site-surface-alt: ${p.surfaceAlt};
  --site-text: ${p.text};
  --site-muted: ${p.muted};
  --site-accent: ${p.accent};
  --site-accent-text: ${p.accentText};
  --site-border: ${p.border};
  --font-manrope: 'Manrope', system-ui, -apple-system, sans-serif;
  --font-newsreader: Georgia, 'Times New Roman', serif;
  --font-plex-mono: ui-monospace, SFMono-Regular, monospace;
}

*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: var(--site-bg); color: var(--site-text); font-family: ${bodyStack}; line-height: 1.5; }
a { color: inherit; text-decoration: none; }
img { max-width: 100%; display: block; }

.site-header { position: sticky; top: 0; z-index: 40; background: var(--site-surface); border-bottom: 1px solid var(--site-border); }
.site-header-inner { max-width: 1200px; margin: 0 auto; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.site-brand { font-family: ${headingStack}; font-weight: 800; font-size: 18px; }
.site-nav { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.site-nav-link { font-size: 14px; font-weight: 500; color: var(--site-muted); }
.site-nav-link.is-active, .site-nav-link:hover { color: var(--site-accent); }
.lang-switcher { display: inline-flex; border: 1px solid var(--site-border); border-radius: 6px; padding: 2px; background: var(--site-bg); }
.lang-btn { border: 0; background: transparent; color: var(--site-muted); font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
.lang-btn.is-active { background: var(--site-accent); color: var(--site-accent-text); }

.block-container { width: 100%; max-width: var(--block-container-max, 1160px); margin: 0 auto; }
.section-head { display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
.align-left { text-align: left; align-items: flex-start; justify-content: flex-start; }
.align-center { text-align: center; align-items: center; justify-content: center; }
.align-right { text-align: right; align-items: flex-end; justify-content: flex-end; }

.eyebrow { font-family: ui-monospace, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--block-accent, var(--site-accent)); }
.block-heading { margin: 0; font-family: var(--block-heading-font, ${headingStack}); font-size: var(--block-heading-size, 40px); font-weight: var(--block-heading-weight, 700); line-height: 1.15; letter-spacing: var(--block-letter-spacing, -0.02em); }
.block-subtitle { margin: 0; max-width: 640px; font-size: var(--block-body-size, 16px); color: var(--block-muted, var(--site-muted)); }

.hero-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--block-gap, 24px); align-items: center; }
.hero-grid.is-stacked { grid-template-columns: 1fr; }
.hero-grid.is-media-left .hero-copy { order: 2; }
.hero-grid.is-media-left .hero-media { order: 1; }
.hero-copy { display: flex; flex-direction: column; gap: 16px; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
.hero-img { width: 100%; border-radius: var(--block-card-radius, 12px); border: 1px solid var(--block-border, var(--site-border)); }

.btn { display: inline-flex; align-items: center; justify-content: center; padding: 11px 20px; font-size: 14px; font-weight: 600; border-radius: var(--block-btn-radius, 8px); border: 1px solid transparent; cursor: pointer; }
.btn-primary { background: var(--block-accent, var(--site-accent)); color: var(--site-accent-text); }
.btn-secondary { background: transparent; color: inherit; border-color: var(--block-border, var(--site-border)); }

.block-grid { display: grid; grid-template-columns: repeat(var(--block-cols, 3), minmax(0, 1fr)); gap: var(--block-gap, 24px); }
.card { background: var(--block-surface, var(--site-surface)); border: 1px solid var(--block-border, var(--site-border)); border-radius: var(--block-card-radius, 12px); padding: 20px; display: flex; flex-direction: column; gap: 10px; text-align: left; }
.card-tag { font-family: ui-monospace, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: var(--block-accent, var(--site-accent)); }
.card-title { margin: 0; font-family: var(--block-heading-font, ${headingStack}); font-size: 18px; font-weight: 700; }
.card-text { margin: 0; font-size: 14px; color: var(--block-muted, var(--site-muted)); }
.stat-value { font-family: ui-monospace, monospace; font-size: 28px; font-weight: 700; color: var(--block-accent, var(--site-accent)); }

.pricing-card.is-highlighted { border-color: var(--block-accent, var(--site-accent)); box-shadow: 0 0 0 1px var(--block-accent, var(--site-accent)); }
.pricing-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pricing-features { list-style: none; padding: 0; margin: 8px 0 12px; display: flex; flex-direction: column; gap: 8px; flex: 1; font-size: 14px; }
.pricing-features .check { color: var(--block-accent, var(--site-accent)); margin-right: 8px; font-weight: 700; }

.testimonial-card { margin: 0; justify-content: space-between; }
.testimonial-quote { margin: 0; font-size: 16px; line-height: 1.6; }
.testimonial-author { display: flex; flex-direction: column; gap: 2px; font-size: 13px; color: var(--block-muted, var(--site-muted)); }

.feed-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.feed-head .section-head { margin-bottom: 0; }
.feed-filters { display: flex; flex-wrap: wrap; gap: 8px; }
.filter-btn { border: 1px solid var(--block-border, var(--site-border)); background: var(--block-surface, var(--site-surface)); color: inherit; padding: 6px 12px; font-size: 12px; font-weight: 600; border-radius: var(--block-btn-radius, 8px); cursor: pointer; }
.filter-btn.is-active { background: var(--block-accent, var(--site-accent)); color: var(--site-accent-text); border-color: var(--block-accent, var(--site-accent)); }
.feed-card { padding: 0; overflow: hidden; transition: transform 0.15s ease; }
.feed-card:hover { transform: translateY(-2px); }
.feed-card.is-hidden { display: none; }
.feed-media { position: relative; aspect-ratio: 16 / 10; overflow: hidden; background: rgba(0,0,0,0.05); }
.feed-media img { width: 100%; height: 100%; object-fit: cover; }
.feed-badge { position: absolute; top: 12px; left: 12px; background: var(--block-accent, var(--site-accent)); color: var(--site-accent-text); font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: var(--block-btn-radius, 6px); }
.feed-body { padding: 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.feed-meta { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; font-family: ui-monospace, monospace; }
.feed-cat { font-weight: 700; text-transform: uppercase; }
.feed-date { color: var(--block-muted, var(--site-muted)); }
.feed-footer { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--block-border, var(--site-border)); display: flex; justify-content: space-between; align-items: center; }
.price-uzs { font-family: ui-monospace, monospace; font-weight: 700; font-size: 14px; }
.read-more { font-size: 12px; font-weight: 600; color: var(--block-accent, var(--site-accent)); }

.footer-inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.footer-copy { font-weight: 600; font-size: 14px; }
.footer-note { font-size: 12px; color: var(--block-muted, var(--site-muted)); margin-top: 4px; }
.footer-links { display: flex; gap: 16px; font-size: 13px; color: var(--block-muted, var(--site-muted)); }

.item-detail { max-width: 820px; margin: 0 auto; padding: 48px 24px 80px; }
.item-back { display: inline-flex; margin-bottom: 24px; font-size: 13px; font-weight: 600; color: var(--site-accent); }
.item-cover { width: 100%; border-radius: 12px; border: 1px solid var(--site-border); margin: 20px 0 28px; }
.item-body { font-size: 17px; line-height: 1.75; color: var(--site-text); }

/* 21st.dev exported blocks */
.tw21-spotlight { position: relative; padding: 36px 16px; border-radius: 14px; overflow: hidden; }
.tw21-grid-bg { position: absolute; inset: 0; background-image: linear-gradient(to right, rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.14) 1px, transparent 1px); background-size: 36px 36px; pointer-events: none; }
.tw21-bento-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--block-gap, 16px); }
.tw21-bento-card { grid-column: span 5 / span 5; min-height: 160px; justify-content: space-between; }
.tw21-bento-card.is-wide { grid-column: span 7 / span 7; }
@keyframes tw21-marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.tw21-marquee-mask { overflow: hidden; width: 100%; }
.tw21-marquee-track { display: flex; width: max-content; gap: 16px; animation: tw21-marquee 26s linear infinite; }
.tw21-marquee-item { display: inline-flex; align-items: center; gap: 10px; border: 1px solid var(--block-border, var(--site-border)); background: var(--block-surface, var(--site-surface)); border-radius: var(--block-card-radius, 10px); padding: 10px 18px; white-space: nowrap; }
.tw21-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--block-accent, var(--site-accent)); }
.tw21-steps-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--block-gap, 24px); }
.tw21-steps-list { display: flex; flex-direction: column; gap: 10px; }
.tw21-step-btn { border: 1px solid var(--block-border, var(--site-border)); background: transparent; color: inherit; border-radius: var(--block-card-radius, 12px); padding: 16px; text-align: left; display: flex; flex-direction: column; gap: 4px; cursor: pointer; }
.tw21-step-btn.is-active { border-color: var(--block-accent, var(--site-accent)); background: var(--block-surface, var(--site-surface)); }
.tw21-step-panel { display: none; min-height: 200px; justify-content: center; }
.tw21-step-panel.is-active { display: flex; }
@media (max-width: 768px) {
  .tw21-bento-card, .tw21-bento-card.is-wide { grid-column: span 12 / span 12; }
  .tw21-steps-grid { grid-template-columns: 1fr; }
}

/* Open UI exported interactive sections */
.openui-navbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.openui-pill-nav { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border: 1px solid var(--block-border, var(--site-border)); border-radius: 999px; background: var(--block-surface, var(--site-surface)); }
.openui-pill-link, .openui-tab-btn { border: 0; background: transparent; color: var(--block-muted, var(--site-muted)); padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; cursor: pointer; }
.openui-pill-link.is-active, .openui-tab-btn.is-active { background: var(--block-accent, var(--site-accent)); color: var(--site-accent-text); }
.openui-hero-pill { width: fit-content; border: 1px solid var(--block-accent, var(--site-accent)); background: transparent; color: var(--block-accent, var(--site-accent)); padding: 6px 16px; border-radius: 999px; font-size: 16px; font-weight: 700; cursor: pointer; }
.openui-tabs-wrap { display: flex; flex-direction: column; gap: 18px; }
.openui-tab-panel { display: none; grid-template-columns: 2fr 1fr; gap: 20px; padding: 24px; border: 1px solid var(--block-border, var(--site-border)); border-radius: var(--block-card-radius, 12px); background: var(--block-surface, var(--site-surface)); text-align: left; }
.openui-tab-panel.is-active { display: grid; }
.openui-tab-metric { border: 1px solid var(--block-border, var(--site-border)); border-radius: 10px; padding: 16px; display: flex; flex-direction: column; justify-content: center; }
.openui-compare { position: relative; min-height: 220px; border: 1px solid var(--block-border, var(--site-border)); border-radius: var(--block-card-radius, 12px); overflow: hidden; text-align: left; }
.openui-compare-right, .openui-compare-left { padding: 28px; }
.openui-compare-right { background: var(--block-surface, var(--site-surface)); }
.openui-compare-left { position: absolute; inset: 0; background: #14161b; color: #f3f4f6; }
.openui-compare ul { list-style: none; padding: 0; margin: 12px 0 0; display: flex; flex-direction: column; gap: 8px; }
.openui-compare-input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; z-index: 5; }
.openui-faq-list { display: flex; flex-direction: column; gap: 10px; text-align: left; }
.openui-faq-item { border: 1px solid var(--block-border, var(--site-border)); border-radius: var(--block-card-radius, 10px); background: var(--block-surface, var(--site-surface)); overflow: hidden; }
.openui-faq-btn { width: 100%; border: 0; background: transparent; color: inherit; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; font-size: 15px; font-weight: 700; cursor: pointer; text-align: left; }
.openui-faq-plus { font-size: 20px; color: var(--block-accent, var(--site-accent)); transition: transform 0.2s ease; }
.openui-faq-item.is-open .openui-faq-plus { transform: rotate(45deg); }
.openui-faq-body { display: none; padding: 0 20px 16px; color: var(--block-muted, var(--site-muted)); font-size: 14px; }
.openui-faq-item.is-open .openui-faq-body { display: block; }
.openui-dia-mesh { margin-top: 24px; height: 18px; width: 100%; border-radius: 999px; background: linear-gradient(90deg, #2563EB, #06B6D4, #10B981, #F59E0B, #EA580C, #EC4899, #2563EB); }

/* namethatui.com exported blocks */
.ntui-cmd-card { max-width: 580px; margin: 0 auto; border: 1px solid var(--block-border, var(--site-border)); border-radius: var(--block-card-radius, 14px); background: var(--block-surface, var(--site-surface)); overflow: hidden; text-align: left; }
.ntui-cmd-top { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--block-border, var(--site-border)); }
.ntui-cmd-input { flex: 1; border: 0; background: transparent; color: inherit; font-size: 14px; outline: none; }
.ntui-kbd { font-family: ui-monospace, monospace; font-size: 10px; border: 1px solid var(--block-border, var(--site-border)); border-radius: 4px; padding: 2px 6px; color: var(--block-muted, var(--site-muted)); }
.ntui-cmd-list { padding: 8px; display: flex; flex-direction: column; gap: 4px; }
.ntui-cmd-item { display: flex; align-items: center; justify-content: space-between; width: 100%; border: 0; background: transparent; color: inherit; padding: 10px 12px; border-radius: 8px; font-size: 14px; cursor: pointer; text-align: left; }
.ntui-cmd-item:hover { background: rgba(148,163,184,0.14); }
.ntui-cmd-item.is-hidden { display: none; }

.ntui-carousel-nav { display: flex; gap: 8px; }
.ntui-slide-stage { padding: 0; overflow: hidden; }
.ntui-slide { display: none; grid-template-columns: 1fr 1fr; }
.ntui-slide.is-active { display: grid; }
.ntui-slide-img { width: 100%; height: 100%; min-height: 240px; object-fit: cover; }
.ntui-slide-body { padding: 28px; display: flex; flex-direction: column; justify-content: center; gap: 10px; text-align: left; }
.ntui-dots { display: flex; justify-content: center; gap: 8px; margin-top: 14px; }
.ntui-dot { width: 8px; height: 8px; border: 0; border-radius: 999px; background: var(--block-border, var(--site-border)); padding: 0; cursor: pointer; transition: width 0.2s ease; }
.ntui-dot.is-active { width: 28px; background: var(--block-accent, var(--site-accent)); }

.ntui-dock-wrap { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.ntui-popover-stage { min-height: 76px; width: 100%; max-width: 360px; }
.ntui-popover { display: none; border: 1px solid var(--block-accent, var(--site-accent)); background: var(--block-surface, var(--site-surface)); border-radius: var(--block-card-radius, 14px); padding: 14px 18px; text-align: left; }
.ntui-popover.is-open { display: block; }
.ntui-dock-bar { display: inline-flex; flex-wrap: wrap; gap: 12px; padding: 12px 18px; border: 1px solid var(--block-border, var(--site-border)); background: var(--block-surface, var(--site-surface)); border-radius: 18px; }
.ntui-dock-btn { position: relative; width: 48px; height: 48px; border: 1px solid var(--block-border, var(--site-border)); background: transparent; color: inherit; border-radius: var(--block-btn-radius, 14px); font-size: 18px; cursor: pointer; transition: transform 0.2s ease; }
.ntui-dock-btn:hover { transform: translateY(-4px) scale(1.12); }
.ntui-dock-btn.is-active { background: var(--block-accent, var(--site-accent)); color: var(--site-accent-text); border-color: var(--block-accent, var(--site-accent)); }
.ntui-dock-badge { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: #EF4444; color: #fff; font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

.ntui-bc-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; }
.ntui-bc-nav { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 14px; }
.ntui-bc-item { display: inline-flex; align-items: center; gap: 6px; }
.ntui-bc-ellipsis-wrap { display: inline-flex; align-items: center; gap: 6px; }
.ntui-bc-nav:not(.is-expanded) .ntui-bc-mid { display: none; }
.ntui-bc-nav.is-expanded .ntui-bc-ellipsis-wrap { display: none; }
.ntui-bc-sep { opacity: 0.4; }
.ntui-bc-link { color: var(--block-muted, var(--site-muted)); }
.ntui-bc-current { font-weight: 700; }
.ntui-bc-ellipsis { border: 1px solid var(--block-border, var(--site-border)); background: var(--block-surface, var(--site-surface)); color: inherit; border-radius: 4px; padding: 1px 6px; font-size: 12px; cursor: pointer; }

.ntui-glass-stage { padding: 48px 24px; border-radius: var(--block-card-radius, 20px); background: radial-gradient(circle at 18% 22%, var(--block-accent, var(--site-accent)) 0%, transparent 52%), radial-gradient(circle at 84% 78%, #0D9488 0%, transparent 54%), radial-gradient(circle at 72% 18%, #6366F1 0%, transparent 48%), #0F172A; }
.ntui-liquid-glass { max-width: 680px; margin: 0 auto; padding: 36px; display: flex; flex-direction: column; gap: 14px; border-radius: var(--block-card-radius, 22px); color: #fff; background: linear-gradient(135deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.08) 100%); backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%); border: 1px solid rgba(255,255,255,0.34); box-shadow: inset 0 1px 0 rgba(255,255,255,0.52), 0 24px 60px rgba(0,0,0,0.28); }
.ntui-liquid-glass .eyebrow, .ntui-liquid-glass .block-subtitle { color: rgba(255,255,255,0.82); }
.ntui-glass-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.ntui-glass-pill { border: 1px solid rgba(255,255,255,0.3); background: rgba(255,255,255,0.15); border-radius: 999px; padding: 4px 12px; font-size: 11px; font-family: ui-monospace, monospace; }
.ntui-glass-cta { background: rgba(255,255,255,0.92); color: #0F172A; }
@media (max-width: 768px) {
  .ntui-slide { grid-template-columns: 1fr; }
}

/* Бренд-адаптация импортированных Chrome-блоков */
.chrome-adapted { background-color: var(--adapt-bg) !important; color: var(--adapt-text) !important; font-family: var(--adapt-body-font) !important; }
.chrome-adapted h1, .chrome-adapted h2, .chrome-adapted h3, .chrome-adapted h4 { font-family: var(--adapt-heading-font) !important; color: var(--adapt-text) !important; }
.chrome-adapted a, .chrome-adapted button { background-color: var(--adapt-accent) !important; color: var(--adapt-accent-text) !important; border-color: var(--adapt-accent) !important; border-radius: var(--adapt-btn-radius) !important; }

@media (max-width: 1024px) {
  .block-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 768px) {
  .hero-grid { grid-template-columns: 1fr; }
  .block-grid { grid-template-columns: 1fr; }
  .block-heading { font-size: clamp(24px, 7vw, 36px); }
}
`;

  const blocksCssParts: string[] = [];
  for (const page of project.pages) {
    for (const blk of page.blocks) {
      if (blk.hidden) continue;
      blocksCssParts.push(generateBlockResponsiveCss(blk, project.palette, rewrite));

      if (blk.type === "chrome") {
        const compiled = compileTailwindClassesForHtml(
          blk.chromeHtml ?? "",
          `[data-chrome-block-body="${blk.id}"]`
        );
        if (compiled) {
          blocksCssParts.push(`/* Tailwind compiled for Chrome block ${blk.id} */\n${compiled}`);
        }
        if (blk.adaptToPalette) {
          const s = resolveBlockStyle(blk.design, "desktop");
          const colors = resolveThemeColors(s, project.palette);
          const headingFont = resolveFontFamily(s.headingFont, project.palette);
          const btnRadius = s.buttonRadius >= 999 ? "9999px" : `${s.buttonRadius}px`;
          blocksCssParts.push(`[data-block-id="${blk.id}"] .chrome-adapted {
  --adapt-bg: ${colors.bg};
  --adapt-text: ${colors.text};
  --adapt-accent: ${colors.accent};
  --adapt-accent-text: ${project.palette.accentText};
  --adapt-heading-font: ${headingFont};
  --adapt-body-font: ${bodyStack};
  --adapt-btn-radius: ${btnRadius};
}`);
        }
      }
    }
  }

  return `${baseCss}\n\n${blocksCssParts.join("\n\n")}\n`;
}

function buildAppJs(): string {
  return `/* Forma Studio — Standalone Runtime (RU / UZ + CMS Category Filter) */
(function () {
  function getStoredLang() {
    try {
      var saved = localStorage.getItem("forma_lang");
      return saved === "uz" ? "uz" : "ru";
    } catch (e) {
      return "ru";
    }
  }

  function applyLang(lang) {
    try {
      localStorage.setItem("forma_lang", lang);
    } catch (e) {}
    document.documentElement.lang = lang;

    var nodes = document.querySelectorAll("[data-i18n-ru]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var nextText = lang === "uz" ? (el.getAttribute("data-i18n-uz") || el.getAttribute("data-i18n-ru")) : el.getAttribute("data-i18n-ru");
      if (nextText !== null) el.textContent = nextText;
    }

    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var j = 0; j < btns.length; j++) {
      var btn = btns[j];
      if (btn.getAttribute("data-lang-btn") === lang) {
        btn.classList.add("is-active");
      } else {
        btn.classList.remove("is-active");
      }
    }
  }

  var langBtns = document.querySelectorAll("[data-lang-btn]");
  for (var i = 0; i < langBtns.length; i++) {
    langBtns[i].addEventListener("click", function () {
      var lang = this.getAttribute("data-lang-btn") || "ru";
      applyLang(lang);
    });
  }

  var feedBlocks = document.querySelectorAll("[data-feed-block]");
  for (var f = 0; f < feedBlocks.length; f++) {
    (function (wrapper) {
      var filters = wrapper.querySelectorAll("[data-feed-filter]");
      var cards = wrapper.querySelectorAll("[data-feed-item-cat]");
      for (var k = 0; k < filters.length; k++) {
        filters[k].addEventListener("click", function () {
          var selected = this.getAttribute("data-feed-filter") || "all";
          for (var a = 0; a < filters.length; a++) {
            filters[a].classList.remove("is-active");
          }
          this.classList.add("is-active");
          for (var c = 0; c < cards.length; c++) {
            var cat = cards[c].getAttribute("data-feed-item-cat") || "";
            if (selected === "all" || cat === selected) {
              cards[c].classList.remove("is-hidden");
            } else {
              cards[c].classList.add("is-hidden");
            }
          }
        });
      }
    })(feedBlocks[f]);
  }

  // Open UI интерактивные компоненты (Hero Pill, Tabs, Slide Compare, Accordion FAQ)
  var pills = document.querySelectorAll("[data-openui-pill]");
  for (var p = 0; p < pills.length; p++) {
    (function (btn) {
      var list = [];
      try { list = JSON.parse(btn.getAttribute("data-openui-pill") || "[]"); } catch (e) {}
      var idx = 0;
      btn.addEventListener("click", function () {
        if (!list.length) return;
        idx = (idx + 1) % list.length;
        var l = getStoredLang();
        var item = list[idx];
        btn.textContent = (l === "uz" ? (item.uz || item.ru) : item.ru) + " ↻";
      });
    })(pills[p]);
  }

  var tabWraps = document.querySelectorAll("[data-openui-tabs]");
  for (var t = 0; t < tabWraps.length; t++) {
    (function (wrap) {
      var btns = wrap.querySelectorAll("[data-openui-tab-btn]");
      var panels = wrap.querySelectorAll("[data-openui-tab-panel]");
      for (var bi = 0; bi < btns.length; bi++) {
        btns[bi].addEventListener("click", function () {
          var target = this.getAttribute("data-openui-tab-btn");
          for (var x = 0; x < btns.length; x++) btns[x].classList.remove("is-active");
          this.classList.add("is-active");
          for (var y = 0; y < panels.length; y++) {
            if (panels[y].getAttribute("data-openui-tab-panel") === target) panels[y].classList.add("is-active");
            else panels[y].classList.remove("is-active");
          }
        });
      }
    })(tabWraps[t]);
  }

  var compares = document.querySelectorAll("[data-openui-compare]");
  for (var cm = 0; cm < compares.length; cm++) {
    (function (wrap) {
      var range = wrap.querySelector("[data-openui-compare-range]");
      var mask = wrap.querySelector("[data-openui-compare-mask]");
      if (!range || !mask) return;
      range.addEventListener("input", function () {
        var v = Number(range.value) || 50;
        mask.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
      });
    })(compares[cm]);
  }

  var faqs = document.querySelectorAll("[data-openui-faq]");
  for (var fq = 0; fq < faqs.length; fq++) {
    (function (item) {
      var btn = item.querySelector("[data-openui-faq-btn]");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var wasOpen = item.classList.contains("is-open");
        for (var k = 0; k < faqs.length; k++) faqs[k].classList.remove("is-open");
        if (!wasOpen) item.classList.add("is-open");
      });
    })(faqs[fq]);
  }

  var stepWraps = document.querySelectorAll("[data-tw21-steps]");
  for (var sw = 0; sw < stepWraps.length; sw++) {
    (function (wrap) {
      var btns = wrap.querySelectorAll("[data-tw21-step-btn]");
      var panels = wrap.querySelectorAll("[data-tw21-step-panel]");
      for (var si = 0; si < btns.length; si++) {
        btns[si].addEventListener("click", function () {
          var target = this.getAttribute("data-tw21-step-btn");
          for (var a = 0; a < btns.length; a++) btns[a].classList.remove("is-active");
          this.classList.add("is-active");
          for (var b = 0; b < panels.length; b++) {
            if (panels[b].getAttribute("data-tw21-step-panel") === target) panels[b].classList.add("is-active");
            else panels[b].classList.remove("is-active");
          }
        });
      }
    })(stepWraps[sw]);
  }

  // namethatui.com интерактивные компоненты
  var cmdCards = document.querySelectorAll("[data-ntui-cmd]");
  for (var cc = 0; cc < cmdCards.length; cc++) {
    (function (card) {
      var input = card.querySelector("[data-ntui-cmd-input]");
      var items = card.querySelectorAll("[data-ntui-cmd-item]");
      if (!input) return;
      input.addEventListener("input", function () {
        var q = (input.value || "").toLowerCase().trim();
        for (var i = 0; i < items.length; i++) {
          var txt = (items[i].textContent || "").toLowerCase();
          if (!q || txt.indexOf(q) >= 0) items[i].classList.remove("is-hidden");
          else items[i].classList.add("is-hidden");
        }
      });
    })(cmdCards[cc]);
  }

  var carousels = document.querySelectorAll("[data-ntui-carousel]");
  for (var cr = 0; cr < carousels.length; cr++) {
    (function (wrap) {
      var slides = wrap.querySelectorAll("[data-ntui-slide]");
      var dots = wrap.querySelectorAll("[data-ntui-dot]");
      var prev = wrap.querySelector("[data-ntui-prev]");
      var next = wrap.querySelector("[data-ntui-next]");
      if (!slides.length) return;
      var idx = 0;
      function show(n) {
        idx = ((n % slides.length) + slides.length) % slides.length;
        for (var i = 0; i < slides.length; i++) slides[i].classList.toggle("is-active", i === idx);
        for (var j = 0; j < dots.length; j++) dots[j].classList.toggle("is-active", j === idx);
      }
      if (prev) prev.addEventListener("click", function () { show(idx - 1); });
      if (next) next.addEventListener("click", function () { show(idx + 1); });
      for (var d = 0; d < dots.length; d++) {
        dots[d].addEventListener("click", function () {
          show(Number(this.getAttribute("data-ntui-dot")) || 0);
        });
      }
    })(carousels[cr]);
  }

  var docks = document.querySelectorAll("[data-ntui-dock]");
  for (var dk = 0; dk < docks.length; dk++) {
    (function (wrap) {
      var btns = wrap.querySelectorAll("[data-ntui-dock-btn]");
      var pops = wrap.querySelectorAll("[data-ntui-popover]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener("click", function () {
          var id = this.getAttribute("data-ntui-dock-btn");
          var wasActive = this.classList.contains("is-active");
          for (var a = 0; a < btns.length; a++) btns[a].classList.remove("is-active");
          for (var b = 0; b < pops.length; b++) pops[b].classList.remove("is-open");
          if (!wasActive) {
            this.classList.add("is-active");
            var target = wrap.querySelector('[data-ntui-popover="' + id + '"]');
            if (target) target.classList.add("is-open");
          }
        });
      }
    })(docks[dk]);
  }

  var bcs = document.querySelectorAll("[data-ntui-bc]");
  for (var bc = 0; bc < bcs.length; bc++) {
    (function (nav) {
      var btn = nav.querySelector("[data-ntui-bc-expand]");
      if (btn) {
        btn.addEventListener("click", function () {
          nav.classList.add("is-expanded");
        });
      }
    })(bcs[bc]);
  }

  applyLang(getStoredLang());
})();
`;
}

function buildHtmlShell(
  title: string,
  cssPath: string,
  jsPath: string,
  headerHtml: string,
  bodyHtml: string
): string {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="${cssPath}" />
</head>
<body>
  ${headerHtml}
  <main>${bodyHtml}</main>
  <script src="${jsPath}"></script>
</body>
</html>
`;
}

function renderItemPage(
  item: CmsItem,
  category: CmsCategory | undefined,
  project: SiteProject,
  assetMap: Map<string, string>
): string {
  const rewrite = makeRewriter(assetMap, "../");
  const img = item.imageUrl ? rewrite(item.imageUrl) : "";
  const header = renderSiteHeader(project, "", "../");
  const priceHtml =
    item.kind === "product"
      ? `<div class="stat-value" style="margin:12px 0;">${escapeHtml(formatUzs(item.priceUzs))}</div>`
      : "";

  const body = `<article class="item-detail">
    <a href="../index.html" class="item-back" data-i18n-ru="← Назад на главную" data-i18n-uz="← Bosh sahifaga qaytish">← Назад на главную</a>
    <div class="feed-meta" style="margin-bottom:10px;">
      <span class="feed-cat" style="color:${escapeHtml(category?.color || "var(--site-accent)")}" data-i18n-ru="${escapeHtml(category?.name.ru || "CMS")}" data-i18n-uz="${escapeHtml(category?.name.uz || category?.name.ru || "CMS")}">${escapeHtml(category?.name.ru || "CMS")}</span>
      <span class="feed-date">${escapeHtml(item.publishedAt)}</span>
    </div>
    ${locSpan(item.title, "h1", "block-heading")}
    ${priceHtml}
    ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(item.title.ru)}" class="item-cover" />` : ""}
    ${locSpan(item.excerpt, "p", "block-subtitle")}
    <div style="margin-top:20px;">${locSpan(item.body, "p", "item-body")}</div>
  </article>`;

  return buildHtmlShell(
    `${item.title.ru} — ${project.name.ru}`,
    "../styles.css",
    "../app.js",
    header,
    body
  );
}

export function getExportFileListPreview(project: SiteProject): {
  files: string[];
  assetCount: number;
  itemPagesCount: number;
  chromeBlocksCount: number;
} {
  const { entries } = collectProjectAssets(project);
  const pageFiles = project.pages.map(pageFilename);
  const publishedItems = project.items.filter((it) => it.published);
  const itemFiles = publishedItems.map((it) => `items/${it.slug}.html`);
  const assetFiles = entries.map((e) => e.zipPath);

  let chromeBlocksCount = 0;
  for (const page of project.pages) {
    for (const blk of page.blocks) {
      if (!blk.hidden && blk.type === "chrome") chromeBlocksCount += 1;
    }
  }

  return {
    files: [...pageFiles, ...itemFiles, "styles.css", "app.js", ...assetFiles],
    assetCount: assetFiles.length,
    itemPagesCount: itemFiles.length,
    chromeBlocksCount,
  };
}

export async function buildSiteZipBlob(
  project: SiteProject
): Promise<{ blob: Blob; files: string[] }> {
  const zip = new JSZip();
  const { entries, assetMap } = collectProjectAssets(project);
  const addedFiles: string[] = [];

  // 1. Упаковка медиафайлов в assets/
  for (const entry of entries) {
    try {
      if (entry.kind === "media-api") {
        const res = await fetch(entry.originalUrl);
        if (res.ok) {
          const buf = await res.arrayBuffer();
          zip.file(entry.zipPath, buf);
          addedFiles.push(entry.zipPath);
        }
      } else if (entry.kind === "data-svg") {
        const svgText = decodeSvgDataUrl(entry.originalUrl);
        zip.file(entry.zipPath, svgText);
        addedFiles.push(entry.zipPath);
      } else {
        const bytes = decodeBase64ToBytes(entry.originalUrl);
        zip.file(entry.zipPath, bytes);
        addedFiles.push(entry.zipPath);
      }
    } catch {
      // skip unreachable asset
    }
  }

  // 2. Генерация styles.css и app.js
  zip.file("styles.css", buildStylesCss(project, assetMap));
  addedFiles.push("styles.css");

  zip.file("app.js", buildAppJs());
  addedFiles.push("app.js");

  // 3. Генерация HTML-страниц сайта
  const rewriteRoot = makeRewriter(assetMap, "");
  for (const page of project.pages) {
    const file = pageFilename(page);
    const header = renderSiteHeader(project, file, "");
    const blocksHtml = page.blocks
      .filter((b) => !b.hidden)
      .map((b) => renderBlockHtml(b, project, rewriteRoot))
      .join("\n");
    const html = buildHtmlShell(
      `${page.title.ru} — ${project.name.ru}`,
      "styles.css",
      "app.js",
      header,
      blocksHtml
    );
    zip.file(file, html);
    addedFiles.push(file);
  }

  // 4. Генерация страниц записей items/<slug>.html
  for (const item of project.items.filter((it) => it.published)) {
    const cat = project.categories.find((c) => c.id === item.categoryId);
    const itemPath = `items/${item.slug}.html`;
    zip.file(itemPath, renderItemPage(item, cat, project, assetMap));
    addedFiles.push(itemPath);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, files: addedFiles };
}
