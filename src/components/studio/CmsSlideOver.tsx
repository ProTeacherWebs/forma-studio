"use client";

import { useState } from "react";
import { Loader2, Sparkles, Trash2, X } from "lucide-react";
import { ImageUploader } from "@/components/studio/ImageUploader";
import { formatUzs, t } from "@/lib/i18n";
import type { CmsCategory, CmsItem, Lang, MediaAsset } from "@/types/studio";

interface CmsSlideOverProps {
  lang: Lang;
  item: CmsItem;
  isNew: boolean;
  categories: CmsCategory[];
  mediaAssets: MediaAsset[];
  onRefreshAssets: () => Promise<void>;
  onSave: (item: CmsItem) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
  onTranslateFields: (
    sourceLang: Lang,
    targetLang: Lang,
    fields: Record<string, string>,
    context: string
  ) => Promise<Record<string, string> | null>;
}

const CYR_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .split("")
    .map((ch) => CYR_MAP[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function CmsSlideOver({
  lang,
  item,
  isNew,
  categories,
  mediaAssets,
  onRefreshAssets,
  onSave,
  onDelete,
  onClose,
  onTranslateFields,
}: CmsSlideOverProps) {
  const [draft, setDraft] = useState<CmsItem>(() => structuredClone(item));
  const [editLang, setEditLang] = useState<Lang>(lang);
  const [slugTouched, setSlugTouched] = useState(!isNew && Boolean(item.slug));
  const [isTranslating, setIsTranslating] = useState(false);

  const setLoc = (
    field: "title" | "excerpt" | "body" | "badge",
    value: string
  ) => {
    setDraft((prev) => {
      const next: CmsItem = {
        ...prev,
        [field]: {
          ...prev[field],
          [editLang]: value,
        },
      };
      if (field === "title" && editLang === "ru" && !slugTouched) {
        next.slug = slugifyTitle(value);
      }
      return next;
    });
  };

  const handleAiTranslate = async () => {
    const sourceLang = editLang;
    const targetLang: Lang = editLang === "ru" ? "uz" : "ru";
    const fields: Record<string, string> = {};
    if (draft.title[sourceLang]?.trim()) fields.title = draft.title[sourceLang];
    if (draft.excerpt[sourceLang]?.trim()) fields.excerpt = draft.excerpt[sourceLang];
    if (draft.body[sourceLang]?.trim()) fields.body = draft.body[sourceLang];
    if (draft.badge[sourceLang]?.trim()) fields.badge = draft.badge[sourceLang];

    if (Object.keys(fields).length === 0) return;

    setIsTranslating(true);
    try {
      const translated = await onTranslateFields(
        sourceLang,
        targetLang,
        fields,
        `CMS ${draft.kind} entry`
      );
      if (translated) {
        setDraft((prev) => ({
          ...prev,
          title: translated.title
            ? { ...prev.title, [targetLang]: translated.title }
            : prev.title,
          excerpt: translated.excerpt
            ? { ...prev.excerpt, [targetLang]: translated.excerpt }
            : prev.excerpt,
          body: translated.body
            ? { ...prev.body, [targetLang]: translated.body }
            : prev.body,
          badge: translated.badge
            ? { ...prev.badge, [targetLang]: translated.badge }
            : prev.badge,
        }));
        setEditLang(targetLang);
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSave = () => {
    const finalTitle = draft.title.ru.trim() || draft.title.uz.trim();
    if (!finalTitle) return;
    const safeSlug =
      draft.slug.trim() || slugifyTitle(finalTitle) || `item-${Date.now().toString(36)}`;
    onSave({
      ...draft,
      slug: safeSlug,
    });
  };

  const renderBadge = (field: "title" | "excerpt" | "body" | "badge") => {
    const ruOk = Boolean(draft[field].ru?.trim());
    const uzOk = Boolean(draft[field].uz?.trim());
    return (
      <span className="font-mono-num text-[10px]">
        <span className={ruOk ? "text-[#10B981]" : "text-[#D97706]"}>
          RU {ruOk ? "✓" : "!"}
        </span>
        <span className="mx-1 text-[#4B5563]">/</span>
        <span className={uzOk ? "text-[#10B981]" : "text-[#D97706]"}>
          UZ {uzOk ? "✓" : "!"}
        </span>
      </span>
    );
  };

  return (
    <div
      data-testid="cms-slide-over"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-[#272B33] bg-[#16181C] shadow-2xl"
      >
        {/* Шапка */}
        <div className="flex items-center justify-between border-b border-[#272B33] px-5 py-3.5">
          <div>
            <h2 className="m-0 text-sm font-bold text-[#F3F4F6]">
              {isNew
                ? draft.kind === "product"
                  ? t(lang, "cmsNewProduct")
                  : t(lang, "cmsNewArticle")
                : draft.title[lang] || draft.title.ru}
            </h2>
            <span className="font-mono-num text-[10px] uppercase text-[#9CA3AF]">
              {draft.kind} · {draft.slug || "auto-slug"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-[#1E2128] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Языковой бар + ИИ-перевод */}
        <div className="flex items-center justify-between border-b border-[#272B33] bg-[#121418] px-5 py-2.5">
          <div className="flex items-center rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
            {(["ru", "uz"] as const).map((code) => (
              <button
                key={code}
                type="button"
                data-testid={`cms-lang-${code}`}
                onClick={() => setEditLang(code)}
                className={`rounded px-3 py-1 text-xs font-semibold uppercase transition-colors ${
                  editLang === code
                    ? "bg-[#2563EB] text-white"
                    : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="btn-cms-ai-translate"
            disabled={isTranslating}
            onClick={() => void handleAiTranslate()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2563EB]/40 bg-[#2563EB]/15 px-3 py-1.5 text-xs font-semibold text-[#93C5FD] hover:bg-[#2563EB]/25 disabled:opacity-50"
          >
            {isTranslating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>
              {isTranslating
                ? t(lang, "aiTranslating")
                : editLang === "ru"
                  ? "ИИ: RU → UZ"
                  : "ИИ: UZ → RU"}
            </span>
          </button>
        </div>

        {/* Форма редактирования */}
        <div className="studio-scroll flex flex-1 flex-col gap-4 p-5">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#D1D5DB]">
                {lang === "ru" ? "Название" : "Nomi"} ({editLang.toUpperCase()})
              </label>
              {renderBadge("title")}
            </div>
            <input
              type="text"
              data-testid="cms-input-title"
              value={draft.title[editLang]}
              onChange={(e) => setLoc("title", e.target.value)}
              placeholder={
                draft.kind === "product"
                  ? "Например: Смартфон Pixel 9 Pro"
                  : "Заголовок статьи"
              }
              className="h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-3 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[#D1D5DB]">Slug</label>
              <input
                type="text"
                data-testid="cms-input-slug"
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setDraft((prev) => ({ ...prev, slug: e.target.value }));
                }}
                className="font-mono-num h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-3 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[#D1D5DB]">
                {t(lang, "cmsColCategory")}
              </label>
              <select
                data-testid="cms-select-category"
                value={draft.categoryId}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, categoryId: e.target.value }))
                }
                className="h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
              >
                <option value="">—</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name[lang] || cat.name.ru}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {draft.kind === "product" && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#D1D5DB]">
                    {t(lang, "cmsColPrice")}
                  </label>
                  <span className="font-mono-num text-[10px] text-[#60A5FA]">
                    {formatUzs(draft.priceUzs)}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  data-testid="cms-input-price-uzs"
                  value={draft.priceUzs ?? ""}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setDraft((prev) => ({
                      ...prev,
                      priceUzs: e.target.value === "" || Number.isNaN(num) ? undefined : num,
                    }));
                  }}
                  className="font-mono-num h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-3 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#D1D5DB]">
                  {lang === "ru" ? "Бейдж" : "Nishon"} ({editLang.toUpperCase()})
                </label>
                {renderBadge("badge")}
              </div>
              <input
                type="text"
                data-testid="cms-input-badge"
                value={draft.badge[editLang]}
                onChange={(e) => setLoc("badge", e.target.value)}
                placeholder={draft.kind === "product" ? "Хит / Новинка" : "Репортаж"}
                className="h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-3 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
              />
            </div>

            {draft.kind !== "product" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#D1D5DB]">
                  {t(lang, "cmsColDate")}
                </label>
                <input
                  type="date"
                  value={draft.publishedAt}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, publishedAt: e.target.value }))
                  }
                  className="font-mono-num h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-3 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
                />
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#D1D5DB]">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, published: e.target.checked }))
              }
              className="h-4 w-4 accent-[#2563EB]"
            />
            <span>
              {lang === "ru" ? "Опубликовано на сайте" : "Saytda chop etilgan"}
            </span>
          </label>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#D1D5DB]">
                {lang === "ru" ? "Краткое описание" : "Qisqa tavsif"} ({editLang.toUpperCase()})
              </label>
              {renderBadge("excerpt")}
            </div>
            <textarea
              rows={2}
              data-testid="cms-input-excerpt"
              value={draft.excerpt[editLang]}
              onChange={(e) => setLoc("excerpt", e.target.value)}
              className="rounded-md border border-[#272B33] bg-[#0E0F11] px-3 py-2 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#D1D5DB]">
                {lang === "ru" ? "Полный текст" : "To'liq matn"} ({editLang.toUpperCase()})
              </label>
              {renderBadge("body")}
            </div>
            <textarea
              rows={4}
              data-testid="cms-input-body"
              value={draft.body[editLang]}
              onChange={(e) => setLoc("body", e.target.value)}
              className="rounded-md border border-[#272B33] bg-[#0E0F11] px-3 py-2 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex flex-col gap-2 border-t border-[#272B33] pt-3">
            <span className="text-xs font-medium text-[#D1D5DB]">
              {lang === "ru" ? "Изображение записи" : "Yozuv rasmi"}
            </span>
            <ImageUploader
              compact
              lang={lang}
              value={draft.imageUrl}
              onChange={(url) => setDraft((prev) => ({ ...prev, imageUrl: url }))}
              assets={mediaAssets}
              onRefreshAssets={onRefreshAssets}
              testIdPrefix="cms-uploader"
            />
          </div>
        </div>

        {/* Нижняя панель */}
        <div className="flex items-center justify-between gap-2 border-t border-[#272B33] bg-[#121418] px-5 py-3">
          {!isNew && onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(draft.id)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t(lang, "cmsDelete")}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#272B33] bg-[#1E2128] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] hover:bg-[#252932]"
            >
              {t(lang, "cmsCancel")}
            </button>
            <button
              type="button"
              data-testid="btn-cms-save"
              onClick={handleSave}
              className="rounded-md bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6]"
            >
              {t(lang, "cmsSave")}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
