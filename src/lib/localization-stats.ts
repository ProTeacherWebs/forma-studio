import type {
  BlockInstance,
  CmsItem,
  Lang,
  LocalizedText,
  SiteProject,
} from "@/types/studio";

export interface LocStatus {
  ruOk: boolean;
  uzOk: boolean;
  missingUzCount: number;
}

export interface ProjectLocalizationReport {
  totalFields: number;
  ruFilled: number;
  uzFilled: number;
  missingUzCount: number;
  ruPct: number;
  uzPct: number;
}

const SIMPLE_CONTENT_KEYS = [
  "eyebrow",
  "title",
  "subtitle",
  "primaryCta",
  "secondaryCta",
  "footerCopyright",
  "footerNote",
] as const;

export function getBlockLocStatus(block: BlockInstance): LocStatus {
  let ruCount = 0;
  let missingUzCount = 0;

  const checkPair = (ru: string, uz: string) => {
    const r = Boolean(ru?.trim());
    const u = Boolean(uz?.trim());
    if (r) ruCount += 1;
    if (r && !u) missingUzCount += 1;
  };

  if (block.type === "chrome") {
    const ruMap = block.chromeFields?.ru ?? {};
    const uzMap = block.chromeFields?.uz ?? {};
    const keys = new Set([...Object.keys(ruMap), ...Object.keys(uzMap)]);
    for (const k of keys) {
      checkPair(ruMap[k] ?? "", uzMap[k] ?? "");
    }
    return {
      ruOk: ruCount > 0 || keys.size === 0,
      uzOk: missingUzCount === 0,
      missingUzCount,
    };
  }

  for (const key of SIMPLE_CONTENT_KEYS) {
    const loc = block.content[key];
    if (loc) checkPair(loc.ru, loc.uz);
  }
  for (const it of block.content.items ?? []) {
    checkPair(it.tag.ru, it.tag.uz);
    checkPair(it.title.ru, it.title.uz);
    checkPair(it.description.ru, it.description.uz);
  }
  for (const tier of block.content.tiers ?? []) {
    checkPair(tier.name.ru, tier.name.uz);
    checkPair(tier.period.ru, tier.period.uz);
    checkPair(tier.description.ru, tier.description.uz);
    checkPair(tier.ctaLabel.ru, tier.ctaLabel.uz);
    tier.features.forEach((f) => checkPair(f.ru, f.uz));
  }
  for (const tm of block.content.testimonials ?? []) {
    checkPair(tm.quote.ru, tm.quote.uz);
    checkPair(tm.role.ru, tm.role.uz);
  }
  for (const st of block.content.stats ?? []) {
    checkPair(st.label.ru, st.label.uz);
    checkPair(st.note.ru, st.note.uz);
  }

  return {
    ruOk: ruCount > 0,
    uzOk: missingUzCount === 0,
    missingUzCount,
  };
}

export function getItemLocStatus(item: CmsItem): LocStatus {
  const fields: LocalizedText[] = [item.title, item.excerpt, item.body];
  let ruFilled = 0;
  let missingUzCount = 0;
  for (const f of fields) {
    const r = Boolean(f?.ru?.trim());
    const u = Boolean(f?.uz?.trim());
    if (r) ruFilled += 1;
    if (r && !u) missingUzCount += 1;
  }
  return {
    ruOk: Boolean(item.title.ru?.trim()) && ruFilled > 0,
    uzOk: Boolean(item.title.uz?.trim()) && missingUzCount === 0,
    missingUzCount,
  };
}

export function getProjectLocalizationReport(
  project: SiteProject
): ProjectLocalizationReport {
  let totalFields = 0;
  let ruFilled = 0;
  let uzFilled = 0;
  let missingUzCount = 0;

  const track = (loc?: LocalizedText) => {
    if (!loc) return;
    if (!loc.ru?.trim() && !loc.uz?.trim()) return;
    totalFields += 1;
    const r = Boolean(loc.ru?.trim());
    const u = Boolean(loc.uz?.trim());
    if (r) ruFilled += 1;
    if (u) uzFilled += 1;
    if (r && !u) missingUzCount += 1;
  };

  for (const page of project.pages) {
    track(page.title);
    for (const blk of page.blocks) {
      if (blk.type === "chrome") {
        const ruMap = blk.chromeFields?.ru ?? {};
        const uzMap = blk.chromeFields?.uz ?? {};
        const keys = new Set([...Object.keys(ruMap), ...Object.keys(uzMap)]);
        for (const k of keys) {
          track({ ru: ruMap[k] ?? "", uz: uzMap[k] ?? "" });
        }
        continue;
      }
      for (const key of SIMPLE_CONTENT_KEYS) {
        track(blk.content[key]);
      }
      for (const it of blk.content.items ?? []) {
        track(it.tag);
        track(it.title);
        track(it.description);
      }
      for (const tier of blk.content.tiers ?? []) {
        track(tier.name);
        track(tier.period);
        track(tier.description);
        track(tier.ctaLabel);
        tier.features.forEach((f) => track(f));
      }
      for (const tm of blk.content.testimonials ?? []) {
        track(tm.quote);
        track(tm.role);
      }
      for (const st of blk.content.stats ?? []) {
        track(st.label);
        track(st.note);
      }
    }
  }

  for (const cat of project.categories) {
    track(cat.name);
  }
  for (const item of project.items) {
    track(item.title);
    track(item.excerpt);
    track(item.body);
    track(item.badge);
  }

  return {
    totalFields,
    ruFilled,
    uzFilled,
    missingUzCount,
    ruPct: totalFields > 0 ? Math.round((ruFilled / totalFields) * 100) : 100,
    uzPct: totalFields > 0 ? Math.round((uzFilled / totalFields) * 100) : 100,
  };
}

export function extractBlockTranslatableMap(
  block: BlockInstance,
  sourceLang: Lang
): Record<string, string> {
  const out: Record<string, string> = {};

  if (block.type === "chrome") {
    const src = block.chromeFields?.[sourceLang] ?? {};
    for (const [k, v] of Object.entries(src)) {
      if (v?.trim()) out[`chrome.${k}`] = v;
    }
    return out;
  }

  for (const key of SIMPLE_CONTENT_KEYS) {
    const v = block.content[key]?.[sourceLang];
    if (v?.trim()) out[key] = v;
  }
  block.content.items?.forEach((it, i) => {
    if (it.tag[sourceLang]?.trim()) out[`items.${i}.tag`] = it.tag[sourceLang];
    if (it.title[sourceLang]?.trim()) out[`items.${i}.title`] = it.title[sourceLang];
    if (it.description[sourceLang]?.trim()) {
      out[`items.${i}.description`] = it.description[sourceLang];
    }
  });
  block.content.tiers?.forEach((tier, i) => {
    if (tier.name[sourceLang]?.trim()) out[`tiers.${i}.name`] = tier.name[sourceLang];
    if (tier.period[sourceLang]?.trim()) out[`tiers.${i}.period`] = tier.period[sourceLang];
    if (tier.description[sourceLang]?.trim()) {
      out[`tiers.${i}.description`] = tier.description[sourceLang];
    }
    if (tier.ctaLabel[sourceLang]?.trim()) {
      out[`tiers.${i}.ctaLabel`] = tier.ctaLabel[sourceLang];
    }
    tier.features.forEach((f, fi) => {
      if (f[sourceLang]?.trim()) out[`tiers.${i}.features.${fi}`] = f[sourceLang];
    });
  });
  block.content.testimonials?.forEach((tm, i) => {
    if (tm.quote[sourceLang]?.trim()) out[`testimonials.${i}.quote`] = tm.quote[sourceLang];
    if (tm.role[sourceLang]?.trim()) out[`testimonials.${i}.role`] = tm.role[sourceLang];
  });
  block.content.stats?.forEach((st, i) => {
    if (st.label[sourceLang]?.trim()) out[`stats.${i}.label`] = st.label[sourceLang];
    if (st.note[sourceLang]?.trim()) out[`stats.${i}.note`] = st.note[sourceLang];
  });

  return out;
}

export function applyBlockTranslatedMap(
  block: BlockInstance,
  targetLang: Lang,
  map: Record<string, string>
): BlockInstance {
  const clone: BlockInstance = structuredClone(block);

  if (clone.type === "chrome") {
    clone.chromeFields = {
      ru: { ...(clone.chromeFields?.ru ?? {}) },
      uz: { ...(clone.chromeFields?.uz ?? {}) },
    };
    for (const [k, v] of Object.entries(map)) {
      if (k.startsWith("chrome.") && v.trim()) {
        clone.chromeFields[targetLang][k.slice(7)] = v;
      }
    }
    return clone;
  }

  for (const key of SIMPLE_CONTENT_KEYS) {
    const translated = map[key];
    if (translated?.trim()) {
      const current = clone.content[key] ?? { ru: "", uz: "" };
      clone.content[key] = { ...current, [targetLang]: translated };
    }
  }
  clone.content.items?.forEach((it, i) => {
    if (map[`items.${i}.tag`]?.trim()) it.tag[targetLang] = map[`items.${i}.tag`];
    if (map[`items.${i}.title`]?.trim()) it.title[targetLang] = map[`items.${i}.title`];
    if (map[`items.${i}.description`]?.trim()) {
      it.description[targetLang] = map[`items.${i}.description`];
    }
  });
  clone.content.tiers?.forEach((tier, i) => {
    if (map[`tiers.${i}.name`]?.trim()) tier.name[targetLang] = map[`tiers.${i}.name`];
    if (map[`tiers.${i}.period`]?.trim()) tier.period[targetLang] = map[`tiers.${i}.period`];
    if (map[`tiers.${i}.description`]?.trim()) {
      tier.description[targetLang] = map[`tiers.${i}.description`];
    }
    if (map[`tiers.${i}.ctaLabel`]?.trim()) {
      tier.ctaLabel[targetLang] = map[`tiers.${i}.ctaLabel`];
    }
    tier.features.forEach((f, fi) => {
      const val = map[`tiers.${i}.features.${fi}`];
      if (val?.trim()) f[targetLang] = val;
    });
  });
  clone.content.testimonials?.forEach((tm, i) => {
    if (map[`testimonials.${i}.quote`]?.trim()) {
      tm.quote[targetLang] = map[`testimonials.${i}.quote`];
    }
    if (map[`testimonials.${i}.role`]?.trim()) {
      tm.role[targetLang] = map[`testimonials.${i}.role`];
    }
  });
  clone.content.stats?.forEach((st, i) => {
    if (map[`stats.${i}.label`]?.trim()) st.label[targetLang] = map[`stats.${i}.label`];
    if (map[`stats.${i}.note`]?.trim()) st.note[targetLang] = map[`stats.${i}.note`];
  });

  return clone;
}
