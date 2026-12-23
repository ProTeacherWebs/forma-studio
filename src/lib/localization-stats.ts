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
  for (const pill of block.content.heroPills ?? []) {
    checkPair(pill.ru, pill.uz);
  }
  for (const nav of block.content.navLinks ?? []) {
    checkPair(nav.label.ru, nav.label.uz);
  }
  for (const tb of block.content.tabs ?? []) {
    checkPair(tb.label.ru, tb.label.uz);
    checkPair(tb.badge.ru, tb.badge.uz);
    checkPair(tb.heading.ru, tb.heading.uz);
    checkPair(tb.body.ru, tb.body.uz);
    checkPair(tb.metricLabel.ru, tb.metricLabel.uz);
  }
  if (block.content.compare) {
    checkPair(block.content.compare.leftLabel.ru, block.content.compare.leftLabel.uz);
    checkPair(block.content.compare.rightLabel.ru, block.content.compare.rightLabel.uz);
    checkPair(block.content.compare.leftTitle.ru, block.content.compare.leftTitle.uz);
    checkPair(block.content.compare.rightTitle.ru, block.content.compare.rightTitle.uz);
    block.content.compare.leftPoints.forEach((p) => checkPair(p.ru, p.uz));
    block.content.compare.rightPoints.forEach((p) => checkPair(p.ru, p.uz));
  }
  for (const fq of block.content.faqs ?? []) {
    checkPair(fq.question.ru, fq.question.uz);
    checkPair(fq.answer.ru, fq.answer.uz);
  }
  for (const bc of block.content.bentoCards ?? []) {
    checkPair(bc.tag.ru, bc.tag.uz);
    checkPair(bc.title.ru, bc.title.uz);
    checkPair(bc.description.ru, bc.description.uz);
    if (bc.metric) checkPair(bc.metric.ru, bc.metric.uz);
  }
  for (const mq of block.content.marqueeItems ?? []) {
    checkPair(mq.label.ru, mq.label.uz);
    if (mq.note) checkPair(mq.note.ru, mq.note.uz);
  }
  for (const stp of block.content.steps ?? []) {
    checkPair(stp.title.ru, stp.title.uz);
    checkPair(stp.description.ru, stp.description.uz);
    checkPair(stp.highlight.ru, stp.highlight.uz);
    checkPair(stp.metric.ru, stp.metric.uz);
  }
  if (block.content.waitlistPlaceholder) {
    checkPair(block.content.waitlistPlaceholder.ru, block.content.waitlistPlaceholder.uz);
  }
  if (block.content.commandPlaceholder) {
    checkPair(block.content.commandPlaceholder.ru, block.content.commandPlaceholder.uz);
  }
  for (const cmd of block.content.commands ?? []) {
    checkPair(cmd.group.ru, cmd.group.uz);
    checkPair(cmd.label.ru, cmd.label.uz);
  }
  for (const sld of block.content.slides ?? []) {
    checkPair(sld.tag.ru, sld.tag.uz);
    checkPair(sld.title.ru, sld.title.uz);
    checkPair(sld.description.ru, sld.description.uz);
  }
  for (const dk of block.content.dockItems ?? []) {
    checkPair(dk.label.ru, dk.label.uz);
    checkPair(dk.popoverTitle.ru, dk.popoverTitle.uz);
    checkPair(dk.popoverBody.ru, dk.popoverBody.uz);
  }
  for (const bc of block.content.breadcrumbs ?? []) {
    checkPair(bc.label.ru, bc.label.uz);
  }
  for (const gp of block.content.glassPills ?? []) {
    checkPair(gp.ru, gp.uz);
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
      blk.content.heroPills?.forEach((p) => track(p));
      blk.content.navLinks?.forEach((n) => track(n.label));
      for (const tb of blk.content.tabs ?? []) {
        track(tb.label);
        track(tb.badge);
        track(tb.heading);
        track(tb.body);
        track(tb.metricLabel);
      }
      if (blk.content.compare) {
        track(blk.content.compare.leftLabel);
        track(blk.content.compare.rightLabel);
        track(blk.content.compare.leftTitle);
        track(blk.content.compare.rightTitle);
        blk.content.compare.leftPoints.forEach((p) => track(p));
        blk.content.compare.rightPoints.forEach((p) => track(p));
      }
      for (const fq of blk.content.faqs ?? []) {
        track(fq.question);
        track(fq.answer);
      }
      for (const bc of blk.content.bentoCards ?? []) {
        track(bc.tag);
        track(bc.title);
        track(bc.description);
        track(bc.metric);
      }
      for (const mq of blk.content.marqueeItems ?? []) {
        track(mq.label);
        track(mq.note);
      }
      for (const stp of blk.content.steps ?? []) {
        track(stp.title);
        track(stp.description);
        track(stp.highlight);
        track(stp.metric);
      }
      track(blk.content.waitlistPlaceholder);
      track(blk.content.commandPlaceholder);
      for (const cmd of blk.content.commands ?? []) {
        track(cmd.group);
        track(cmd.label);
      }
      for (const sld of blk.content.slides ?? []) {
        track(sld.tag);
        track(sld.title);
        track(sld.description);
      }
      for (const dk of blk.content.dockItems ?? []) {
        track(dk.label);
        track(dk.popoverTitle);
        track(dk.popoverBody);
      }
      for (const bc of blk.content.breadcrumbs ?? []) {
        track(bc.label);
      }
      blk.content.glassPills?.forEach((gp) => track(gp));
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
  block.content.heroPills?.forEach((p, i) => {
    if (p[sourceLang]?.trim()) out[`heroPills.${i}`] = p[sourceLang];
  });
  block.content.navLinks?.forEach((n, i) => {
    if (n.label[sourceLang]?.trim()) out[`navLinks.${i}`] = n.label[sourceLang];
  });
  block.content.tabs?.forEach((tb, i) => {
    if (tb.label[sourceLang]?.trim()) out[`tabs.${i}.label`] = tb.label[sourceLang];
    if (tb.badge[sourceLang]?.trim()) out[`tabs.${i}.badge`] = tb.badge[sourceLang];
    if (tb.heading[sourceLang]?.trim()) out[`tabs.${i}.heading`] = tb.heading[sourceLang];
    if (tb.body[sourceLang]?.trim()) out[`tabs.${i}.body`] = tb.body[sourceLang];
    if (tb.metricLabel[sourceLang]?.trim()) out[`tabs.${i}.metricLabel`] = tb.metricLabel[sourceLang];
  });
  if (block.content.compare) {
    const cmp = block.content.compare;
    if (cmp.leftLabel[sourceLang]?.trim()) out["compare.leftLabel"] = cmp.leftLabel[sourceLang];
    if (cmp.rightLabel[sourceLang]?.trim()) out["compare.rightLabel"] = cmp.rightLabel[sourceLang];
    if (cmp.leftTitle[sourceLang]?.trim()) out["compare.leftTitle"] = cmp.leftTitle[sourceLang];
    if (cmp.rightTitle[sourceLang]?.trim()) out["compare.rightTitle"] = cmp.rightTitle[sourceLang];
    cmp.leftPoints.forEach((p, i) => {
      if (p[sourceLang]?.trim()) out[`compare.leftPoints.${i}`] = p[sourceLang];
    });
    cmp.rightPoints.forEach((p, i) => {
      if (p[sourceLang]?.trim()) out[`compare.rightPoints.${i}`] = p[sourceLang];
    });
  }
  block.content.faqs?.forEach((fq, i) => {
    if (fq.question[sourceLang]?.trim()) out[`faqs.${i}.question`] = fq.question[sourceLang];
    if (fq.answer[sourceLang]?.trim()) out[`faqs.${i}.answer`] = fq.answer[sourceLang];
  });
  block.content.bentoCards?.forEach((bc, i) => {
    if (bc.tag[sourceLang]?.trim()) out[`bentoCards.${i}.tag`] = bc.tag[sourceLang];
    if (bc.title[sourceLang]?.trim()) out[`bentoCards.${i}.title`] = bc.title[sourceLang];
    if (bc.description[sourceLang]?.trim()) out[`bentoCards.${i}.description`] = bc.description[sourceLang];
    if (bc.metric?.[sourceLang]?.trim()) out[`bentoCards.${i}.metric`] = bc.metric[sourceLang];
  });
  block.content.marqueeItems?.forEach((mq, i) => {
    if (mq.label[sourceLang]?.trim()) out[`marqueeItems.${i}.label`] = mq.label[sourceLang];
    if (mq.note?.[sourceLang]?.trim()) out[`marqueeItems.${i}.note`] = mq.note[sourceLang];
  });
  block.content.steps?.forEach((stp, i) => {
    if (stp.title[sourceLang]?.trim()) out[`steps.${i}.title`] = stp.title[sourceLang];
    if (stp.description[sourceLang]?.trim()) out[`steps.${i}.description`] = stp.description[sourceLang];
    if (stp.highlight[sourceLang]?.trim()) out[`steps.${i}.highlight`] = stp.highlight[sourceLang];
    if (stp.metric[sourceLang]?.trim()) out[`steps.${i}.metric`] = stp.metric[sourceLang];
  });
  if (block.content.waitlistPlaceholder?.[sourceLang]?.trim()) {
    out.waitlistPlaceholder = block.content.waitlistPlaceholder[sourceLang];
  }
  if (block.content.commandPlaceholder?.[sourceLang]?.trim()) {
    out.commandPlaceholder = block.content.commandPlaceholder[sourceLang];
  }
  block.content.commands?.forEach((cmd, i) => {
    if (cmd.group[sourceLang]?.trim()) out[`commands.${i}.group`] = cmd.group[sourceLang];
    if (cmd.label[sourceLang]?.trim()) out[`commands.${i}.label`] = cmd.label[sourceLang];
  });
  block.content.slides?.forEach((sld, i) => {
    if (sld.tag[sourceLang]?.trim()) out[`slides.${i}.tag`] = sld.tag[sourceLang];
    if (sld.title[sourceLang]?.trim()) out[`slides.${i}.title`] = sld.title[sourceLang];
    if (sld.description[sourceLang]?.trim()) out[`slides.${i}.description`] = sld.description[sourceLang];
  });
  block.content.dockItems?.forEach((dk, i) => {
    if (dk.label[sourceLang]?.trim()) out[`dockItems.${i}.label`] = dk.label[sourceLang];
    if (dk.popoverTitle[sourceLang]?.trim()) out[`dockItems.${i}.popoverTitle`] = dk.popoverTitle[sourceLang];
    if (dk.popoverBody[sourceLang]?.trim()) out[`dockItems.${i}.popoverBody`] = dk.popoverBody[sourceLang];
  });
  block.content.breadcrumbs?.forEach((bc, i) => {
    if (bc.label[sourceLang]?.trim()) out[`breadcrumbs.${i}.label`] = bc.label[sourceLang];
  });
  block.content.glassPills?.forEach((gp, i) => {
    if (gp[sourceLang]?.trim()) out[`glassPills.${i}`] = gp[sourceLang];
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
  clone.content.heroPills?.forEach((p, i) => {
    if (map[`heroPills.${i}`]?.trim()) p[targetLang] = map[`heroPills.${i}`];
  });
  clone.content.navLinks?.forEach((n, i) => {
    if (map[`navLinks.${i}`]?.trim()) n.label[targetLang] = map[`navLinks.${i}`];
  });
  clone.content.tabs?.forEach((tb, i) => {
    if (map[`tabs.${i}.label`]?.trim()) tb.label[targetLang] = map[`tabs.${i}.label`];
    if (map[`tabs.${i}.badge`]?.trim()) tb.badge[targetLang] = map[`tabs.${i}.badge`];
    if (map[`tabs.${i}.heading`]?.trim()) tb.heading[targetLang] = map[`tabs.${i}.heading`];
    if (map[`tabs.${i}.body`]?.trim()) tb.body[targetLang] = map[`tabs.${i}.body`];
    if (map[`tabs.${i}.metricLabel`]?.trim()) tb.metricLabel[targetLang] = map[`tabs.${i}.metricLabel`];
  });
  if (clone.content.compare) {
    const cmp = clone.content.compare;
    if (map["compare.leftLabel"]?.trim()) cmp.leftLabel[targetLang] = map["compare.leftLabel"];
    if (map["compare.rightLabel"]?.trim()) cmp.rightLabel[targetLang] = map["compare.rightLabel"];
    if (map["compare.leftTitle"]?.trim()) cmp.leftTitle[targetLang] = map["compare.leftTitle"];
    if (map["compare.rightTitle"]?.trim()) cmp.rightTitle[targetLang] = map["compare.rightTitle"];
    cmp.leftPoints.forEach((p, i) => {
      if (map[`compare.leftPoints.${i}`]?.trim()) p[targetLang] = map[`compare.leftPoints.${i}`];
    });
    cmp.rightPoints.forEach((p, i) => {
      if (map[`compare.rightPoints.${i}`]?.trim()) p[targetLang] = map[`compare.rightPoints.${i}`];
    });
  }
  clone.content.faqs?.forEach((fq, i) => {
    if (map[`faqs.${i}.question`]?.trim()) fq.question[targetLang] = map[`faqs.${i}.question`];
    if (map[`faqs.${i}.answer`]?.trim()) fq.answer[targetLang] = map[`faqs.${i}.answer`];
  });
  clone.content.bentoCards?.forEach((bc, i) => {
    if (map[`bentoCards.${i}.tag`]?.trim()) bc.tag[targetLang] = map[`bentoCards.${i}.tag`];
    if (map[`bentoCards.${i}.title`]?.trim()) bc.title[targetLang] = map[`bentoCards.${i}.title`];
    if (map[`bentoCards.${i}.description`]?.trim()) bc.description[targetLang] = map[`bentoCards.${i}.description`];
    if (bc.metric && map[`bentoCards.${i}.metric`]?.trim()) bc.metric[targetLang] = map[`bentoCards.${i}.metric`];
  });
  clone.content.marqueeItems?.forEach((mq, i) => {
    if (map[`marqueeItems.${i}.label`]?.trim()) mq.label[targetLang] = map[`marqueeItems.${i}.label`];
    if (mq.note && map[`marqueeItems.${i}.note`]?.trim()) mq.note[targetLang] = map[`marqueeItems.${i}.note`];
  });
  clone.content.steps?.forEach((stp, i) => {
    if (map[`steps.${i}.title`]?.trim()) stp.title[targetLang] = map[`steps.${i}.title`];
    if (map[`steps.${i}.description`]?.trim()) stp.description[targetLang] = map[`steps.${i}.description`];
    if (map[`steps.${i}.highlight`]?.trim()) stp.highlight[targetLang] = map[`steps.${i}.highlight`];
    if (map[`steps.${i}.metric`]?.trim()) stp.metric[targetLang] = map[`steps.${i}.metric`];
  });
  if (clone.content.waitlistPlaceholder && map.waitlistPlaceholder?.trim()) {
    clone.content.waitlistPlaceholder[targetLang] = map.waitlistPlaceholder;
  }
  if (clone.content.commandPlaceholder && map.commandPlaceholder?.trim()) {
    clone.content.commandPlaceholder[targetLang] = map.commandPlaceholder;
  }
  clone.content.commands?.forEach((cmd, i) => {
    if (map[`commands.${i}.group`]?.trim()) cmd.group[targetLang] = map[`commands.${i}.group`];
    if (map[`commands.${i}.label`]?.trim()) cmd.label[targetLang] = map[`commands.${i}.label`];
  });
  clone.content.slides?.forEach((sld, i) => {
    if (map[`slides.${i}.tag`]?.trim()) sld.tag[targetLang] = map[`slides.${i}.tag`];
    if (map[`slides.${i}.title`]?.trim()) sld.title[targetLang] = map[`slides.${i}.title`];
    if (map[`slides.${i}.description`]?.trim()) sld.description[targetLang] = map[`slides.${i}.description`];
  });
  clone.content.dockItems?.forEach((dk, i) => {
    if (map[`dockItems.${i}.label`]?.trim()) dk.label[targetLang] = map[`dockItems.${i}.label`];
    if (map[`dockItems.${i}.popoverTitle`]?.trim()) dk.popoverTitle[targetLang] = map[`dockItems.${i}.popoverTitle`];
    if (map[`dockItems.${i}.popoverBody`]?.trim()) dk.popoverBody[targetLang] = map[`dockItems.${i}.popoverBody`];
  });
  clone.content.breadcrumbs?.forEach((bc, i) => {
    if (map[`breadcrumbs.${i}.label`]?.trim()) bc.label[targetLang] = map[`breadcrumbs.${i}.label`];
  });
  clone.content.glassPills?.forEach((gp, i) => {
    if (map[`glassPills.${i}`]?.trim()) gp[targetLang] = map[`glassPills.${i}`];
  });

  return clone;
}
