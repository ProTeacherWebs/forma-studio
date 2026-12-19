"use client";

import { useState } from "react";
import { Plus, Search, Tag, Trash2, X } from "lucide-react";
import { CmsSlideOver } from "@/components/studio/CmsSlideOver";
import { formatUzs, t } from "@/lib/i18n";
import { getItemLocStatus } from "@/lib/localization-stats";
import type { CmsCategory, CmsItem, Lang, MediaAsset } from "@/types/studio";

interface CmsViewProps {
  lang: Lang;
  cmsKind: "article" | "product";
  categories: CmsCategory[];
  items: CmsItem[];
  mediaAssets: MediaAsset[];
  onRefreshAssets: () => Promise<void>;
  onSaveItem: (item: CmsItem, isNew: boolean) => void;
  onDeleteItem: (id: string) => void;
  onAddCategory: (cat: CmsCategory) => void;
  onDeleteCategory: (id: string) => void;
  onTranslateFields: (
    sourceLang: Lang,
    targetLang: Lang,
    fields: Record<string, string>,
    context: string
  ) => Promise<Record<string, string> | null>;
}

const CAT_COLORS = ["#2563EB", "#0F766E", "#D97706", "#B91C1C", "#6366F1", "#18181B"];

export function CmsView({
  lang,
  cmsKind,
  categories,
  items,
  mediaAssets,
  onRefreshAssets,
  onSaveItem,
  onDeleteItem,
  onAddCategory,
  onDeleteCategory,
  onTranslateFields,
}: CmsViewProps) {
  const [activeCatId, setActiveCatId] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ item: CmsItem; isNew: boolean } | null>(null);

  // Создание новой категории
  const [showNewCat, setShowNewCat] = useState(false);
  const [catNameRu, setCatNameRu] = useState("");
  const [catNameUz, setCatNameUz] = useState("");
  const [catColor, setCatColor] = useState(CAT_COLORS[0]);

  const filteredItems = items
    .filter((it) => activeCatId === "all" || it.categoryId === activeCatId)
    .filter((it) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        it.title.ru.toLowerCase().includes(q) ||
        it.title.uz.toLowerCase().includes(q) ||
        it.slug.toLowerCase().includes(q)
      );
    });

  const openNewItem = () => {
    const today = new Date().toISOString().slice(0, 10);
    setEditing({
      isNew: true,
      item: {
        id: `cms-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        slug: "",
        kind: cmsKind,
        categoryId: activeCatId !== "all" ? activeCatId : (categories[0]?.id ?? ""),
        title: { ru: "", uz: "" },
        excerpt: { ru: "", uz: "" },
        body: { ru: "", uz: "" },
        imageUrl: "",
        priceUzs: cmsKind === "product" ? 0 : undefined,
        badge: { ru: "", uz: "" },
        published: true,
        publishedAt: today,
      },
    });
  };

  const handleCreateCategory = () => {
    const ru = catNameRu.trim();
    const uz = catNameUz.trim() || ru;
    if (!ru) return;
    const slug =
      ru
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, "-")
        .replace(/^-+|-+$/g, "") || `cat-${Date.now().toString(36)}`;
    onAddCategory({
      id: `cat-${Date.now().toString(36)}`,
      slug,
      name: { ru, uz },
      color: catColor,
    });
    setCatNameRu("");
    setCatNameUz("");
    setShowNewCat(false);
  };

  return (
    <main
      data-testid="cms-view"
      className="studio-scroll flex min-h-0 flex-1 flex-col bg-[#0E0F11] p-6"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
        {/* Шапка раздела */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="m-0 text-xl font-bold tracking-tight text-[#F3F4F6]">
              {cmsKind === "product"
                ? t(lang, "cmsTitleProducts")
                : t(lang, "cmsTitleArticles")}
            </h1>
            <p className="mt-1 font-mono-num text-xs text-[#9CA3AF]">
              {items.length} {lang === "ru" ? "записей" : "yozuv"} · {categories.length}{" "}
              {lang === "ru" ? "категорий" : "toifa"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="btn-open-new-category"
              onClick={() => setShowNewCat((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#272B33] bg-[#16181C] px-3 text-xs font-semibold text-[#E5E7EB] hover:border-[#343A46]"
            >
              <Tag className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>+ {t(lang, "cmsNewCategory")}</span>
            </button>
            <button
              type="button"
              data-testid="btn-new-cms-item"
              onClick={openNewItem}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#3B82F6]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>
                {cmsKind === "product"
                  ? t(lang, "cmsNewProduct")
                  : t(lang, "cmsNewArticle")}
              </span>
            </button>
          </div>
        </div>

        {/* Форма создания категории */}
        {showNewCat && (
          <div className="flex flex-wrap items-end gap-3 rounded-lg border border-[#272B33] bg-[#16181C] p-4">
            <div className="flex flex-col gap-1 min-w-[180px] flex-1">
              <label className="text-[11px] font-medium text-[#9CA3AF]">
                {lang === "ru" ? "Категория (RU)" : "Toifa (RU)"}
              </label>
              <input
                type="text"
                data-testid="cat-input-ru"
                value={catNameRu}
                onChange={(e) => setCatNameRu(e.target.value)}
                placeholder="Например: Аксессуары"
                className="h-8 rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="flex flex-col gap-1 min-w-[180px] flex-1">
              <label className="text-[11px] font-medium text-[#9CA3AF]">
                {lang === "ru" ? "Категория (UZ)" : "Toifa (UZ)"}
              </label>
              <input
                type="text"
                data-testid="cat-input-uz"
                value={catNameUz}
                onChange={(e) => setCatNameUz(e.target.value)}
                placeholder="Masalan: Aksessuarlar"
                className="h-8 rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="flex items-center gap-1.5 pb-1">
              {CAT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setCatColor(hex)}
                  className={`h-5 w-5 rounded-full border ${
                    catColor === hex ? "border-white ring-2 ring-[#2563EB]" : "border-white/20"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <button
              type="button"
              data-testid="btn-create-category"
              onClick={handleCreateCategory}
              className="h-8 rounded-md bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#3B82F6]"
            >
              {lang === "ru" ? "Создать" : "Yaratish"}
            </button>
          </div>
        )}

        {/* Фильтры-таблетки категорий и поиск */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCatId("all")}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                activeCatId === "all"
                  ? "border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]"
                  : "border-[#272B33] bg-[#16181C] text-[#9CA3AF] hover:text-[#F3F4F6]"
              }`}
            >
              {t(lang, "cmsAllCategories")} ({items.length})
            </button>
            {categories.map((cat) => {
              const active = activeCatId === cat.id;
              const count = items.filter((it) => it.categoryId === cat.id).length;
              return (
                <div
                  key={cat.id}
                  data-testid={`cms-cat-pill-${cat.id}`}
                  className={`group inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]"
                      : "border-[#272B33] bg-[#16181C] text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCatId(cat.id)}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>
                      {cat.name[lang] || cat.name.ru} ({count})
                    </span>
                  </button>
                  <button
                    type="button"
                    title={t(lang, "delete")}
                    onClick={() => {
                      if (activeCatId === cat.id) setActiveCatId("all");
                      onDeleteCategory(cat.id);
                    }}
                    className="rounded-full p-0.5 opacity-0 hover:bg-white/10 group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, "cmsSearch")}
              className="h-8 w-full rounded-md border border-[#272B33] bg-[#16181C] pl-8 pr-3 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Плотная таблица в стиле Linear (строки 44px) */}
        <div className="overflow-x-auto rounded-xl border border-[#272B33] bg-[#16181C]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="h-9 border-b border-[#272B33] bg-[#121418] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <th className="px-4">{t(lang, "cmsColTitle")}</th>
                <th className="px-3">{t(lang, "cmsColCategory")}</th>
                {cmsKind === "product" && (
                  <th className="px-3 text-right">{t(lang, "cmsColPrice")}</th>
                )}
                <th className="px-3">{t(lang, "cmsColStatus")}</th>
                <th className="px-3">{t(lang, "cmsColDate")}</th>
                <th className="w-12 px-3" />
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={cmsKind === "product" ? 6 : 5}
                    className="px-4 py-10 text-center text-xs text-[#6B7280]"
                  >
                    {lang === "ru"
                      ? "Записей пока нет. Создайте первую запись кнопкой выше."
                      : "Hozircha yozuvlar yo'q. Yuqoridagi tugma bilan birinchi yozuvni yarating."}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const cat = categories.find((c) => c.id === item.categoryId);
                  const st = getItemLocStatus(item);
                  return (
                    <tr
                      key={item.id}
                      data-testid={`cms-row-${item.id}`}
                      onClick={() => setEditing({ item, isNew: false })}
                      className="h-11 cursor-pointer border-b border-[#272B33]/70 transition-colors last:border-b-0 hover:bg-[#1E2128]"
                    >
                      <td className="px-4">
                        <div className="flex items-center gap-2.5 min-w-[220px]">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="h-7 w-7 shrink-0 rounded border border-white/10 object-cover bg-black/20"
                            />
                          ) : (
                            <span className="h-7 w-7 shrink-0 rounded border border-[#272B33] bg-[#0E0F11]" />
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#F3F4F6]">
                              {item.title[lang] || item.title.ru || item.slug}
                            </div>
                            <div className="font-mono-num truncate text-[10px] text-[#6B7280]">
                              /{item.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3">
                        {cat ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#272B33] bg-[#0E0F11] px-2.5 py-0.5 text-[11px] font-medium text-[#D1D5DB]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            {cat.name[lang] || cat.name.ru}
                          </span>
                        ) : (
                          <span className="text-[#6B7280]">—</span>
                        )}
                      </td>

                      {cmsKind === "product" && (
                        <td className="font-mono-num px-3 text-right font-semibold text-[#F3F4F6] whitespace-nowrap">
                          {formatUzs(item.priceUzs)}
                        </td>
                      )}

                      <td className="font-mono-num px-3 whitespace-nowrap text-[11px]">
                        <span className={st.ruOk ? "text-[#10B981]" : "text-[#D97706]"}>
                          RU {st.ruOk ? "✓" : "!"}
                        </span>
                        <span className="mx-1.5 text-[#4B5563]">/</span>
                        <span className={st.uzOk ? "text-[#10B981]" : "text-[#D97706]"}>
                          UZ {st.uzOk ? "✓" : "!"}
                        </span>
                      </td>

                      <td className="font-mono-num px-3 text-[#9CA3AF] whitespace-nowrap">
                        {item.publishedAt}
                      </td>

                      <td className="px-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteItem(item.id);
                          }}
                          title={t(lang, "delete")}
                          className="rounded p-1.5 text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#F87171]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <CmsSlideOver
          lang={lang}
          item={editing.item}
          isNew={editing.isNew}
          categories={categories}
          mediaAssets={mediaAssets}
          onRefreshAssets={onRefreshAssets}
          onSave={(saved) => {
            onSaveItem(saved, editing.isNew);
            setEditing(null);
          }}
          onDelete={(id) => {
            onDeleteItem(id);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
          onTranslateFields={onTranslateFields}
        />
      )}
    </main>
  );
}
