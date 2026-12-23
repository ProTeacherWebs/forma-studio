"use client";

import { FileText, Sparkles } from "lucide-react";
import { t } from "@/lib/i18n";
import type { BlockInstance, CmsCategory, Lang } from "@/types/studio";

interface ContentInspectorProps {
  block: BlockInstance;
  lang: Lang;
  categories: CmsCategory[];
  isTranslating: boolean;
  onUpdateBlock: (updater: (b: BlockInstance) => BlockInstance) => void;
  onTranslateBlock: () => void;
  onOpenDesignPrompt?: (block: BlockInstance) => void;
  renderImageUploader?: (value: string, onChange: (url: string) => void) => React.ReactNode;
}

export function ContentInspector({
  block,
  lang,
  categories,
  isTranslating,
  onUpdateBlock,
  onTranslateBlock,
  onOpenDesignPrompt,
  renderImageUploader,
}: ContentInspectorProps) {
  const updateLocField = (
    field: "eyebrow" | "title" | "subtitle" | "primaryCta" | "secondaryCta" | "footerCopyright" | "footerNote",
    val: string
  ) => {
    onUpdateBlock((b) => ({
      ...b,
      content: {
        ...b.content,
        [field]: {
          ru: b.content[field]?.ru ?? "",
          uz: b.content[field]?.uz ?? "",
          [lang]: val,
        },
      },
    }));
  };

  const renderLocInput = (
    label: string,
    field: "eyebrow" | "title" | "subtitle" | "primaryCta" | "secondaryCta" | "footerCopyright" | "footerNote",
    multiline = false
  ) => {
    const loc = block.content[field];
    const ruOk = Boolean(loc?.ru?.trim());
    const uzOk = Boolean(loc?.uz?.trim());
    const val = loc?.[lang] ?? "";

    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[12px] font-medium text-[#D1D5DB]">{label}</label>
          <div className="flex items-center gap-1 text-[10px] font-mono-num">
            <span className={ruOk ? "text-[#10B981]" : "text-[#D97706]"}>
              RU {ruOk ? "✓" : "!"}
            </span>
            <span className="text-[#4B5563]">/</span>
            <span className={uzOk ? "text-[#10B981]" : "text-[#D97706]"}>
              UZ {uzOk ? "✓" : "!"}
            </span>
          </div>
        </div>
        {multiline ? (
          <textarea
            rows={3}
            value={val}
            onChange={(e) => updateLocField(field, e.target.value)}
            className="w-full rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 py-2 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
          />
        ) : (
          <input
            type="text"
            value={val}
            onChange={(e) => updateLocField(field, e.target.value)}
            className="h-9 w-full rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
          />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#272B33] bg-[#1E2128] p-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-mono-num text-[10px] uppercase tracking-wider text-[#9CA3AF]">
            <span>{block.type} · {lang.toUpperCase()}</span>
            {block.content.openUiRef && (
              <span className="rounded bg-[#2563EB]/20 px-1.5 py-0.5 text-[9px] font-semibold text-[#93C5FD]">
                {block.content.openUiRef}
              </span>
            )}
          </div>
          <div className="truncate text-sm font-semibold text-[#F3F4F6]">
            {block.label[lang] || block.label.ru}
          </div>
        </div>
        <button
          type="button"
          data-testid="btn-ai-translate-block"
          disabled={isTranslating}
          onClick={onTranslateBlock}
          className="flex shrink-0 items-center gap-1.5 rounded-md bg-[#2563EB] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{isTranslating ? t(lang, "aiTranslating") : "ИИ RU↔UZ"}</span>
        </button>
      </div>

      {/* Редактор Chrome-блока (data-field + адаптация палитры + Design Prompt) */}
      {block.type === "chrome" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg border border-[#272B33] bg-[#1E2128] p-3">
            <label
              htmlFor="adapt-palette-toggle"
              className="cursor-pointer text-xs font-medium text-[#F3F4F6]"
            >
              {t(lang, "chromeAdaptPalette")}
            </label>
            <input
              id="adapt-palette-toggle"
              data-testid="toggle-adapt-palette"
              type="checkbox"
              checked={Boolean(block.adaptToPalette)}
              onChange={(e) =>
                onUpdateBlock((b) => ({ ...b, adaptToPalette: e.target.checked }))
              }
              className="h-4 w-4 accent-[#2563EB]"
            />
          </div>

          {block.chromeDesignPrompt && onOpenDesignPrompt && (
            <button
              type="button"
              data-testid="btn-open-chrome-prompt"
              onClick={() => onOpenDesignPrompt(block)}
              className="flex h-9 items-center justify-center gap-2 rounded-md border border-[#343A46] bg-[#1E2128] text-xs font-semibold text-[#E5E7EB] hover:bg-[#252932]"
            >
              <FileText className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>{t(lang, "chromePrompt")}</span>
            </button>
          )}

          <div className="flex flex-col gap-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              {t(lang, "chromeFieldsTitle")}
            </div>
            {Object.keys(block.chromeFields?.ru ?? {}).map((key) => {
              const ruVal = block.chromeFields?.ru?.[key] ?? "";
              const uzVal = block.chromeFields?.uz?.[key] ?? "";
              const current = lang === "ru" ? ruVal : uzVal;
              return (
                <div key={key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[11px] font-medium text-[#60A5FA]">
                      {key}
                    </span>
                    <span className="font-mono-num text-[10px]">
                      <span className={ruVal ? "text-[#10B981]" : "text-[#D97706]"}>
                        RU {ruVal ? "✓" : "!"}
                      </span>
                      {" / "}
                      <span className={uzVal ? "text-[#10B981]" : "text-[#D97706]"}>
                        UZ {uzVal ? "✓" : "!"}
                      </span>
                    </span>
                  </div>
                  <input
                    type="text"
                    data-testid={`chrome-field-${key}`}
                    value={current}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      onUpdateBlock((b) => ({
                        ...b,
                        chromeFields: {
                          ru: { ...(b.chromeFields?.ru ?? {}) },
                          uz: { ...(b.chromeFields?.uz ?? {}) },
                          [lang]: {
                            ...(b.chromeFields?.[lang] ?? {}),
                            [key]: nextVal,
                          },
                        },
                      }));
                    }}
                    className="h-9 w-full rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Стандартные текстовые поля */}
      {block.type !== "chrome" && block.type !== "footer" && (
        <>
          {block.type !== "navbar" && renderLocInput("Надзаголовок (Eyebrow)", "eyebrow")}
          {renderLocInput(block.type === "navbar" ? "Название бренда" : "Заголовок", "title", block.type !== "navbar")}
          {(block.type === "hero" || block.type === "cta" || block.type === "feed") &&
            renderLocInput("Подзаголовок", "subtitle", true)}
          {(block.type === "navbar" || block.type === "hero" || block.type === "cta") &&
            renderLocInput("Основная кнопка", "primaryCta")}
          {block.type === "hero" && renderLocInput("Вторая кнопка", "secondaryCta")}
        </>
      )}

      {/* Фото для Hero */}
      {block.type === "hero" && (
        <div className="flex flex-col gap-2 pt-2 border-t border-[#272B33]">
          <span className="text-[12px] font-medium text-[#D1D5DB]">Изображение Hero</span>
          {renderImageUploader ? (
            renderImageUploader(block.content.imageUrl ?? "", (url) =>
              onUpdateBlock((b) => ({
                ...b,
                content: { ...b.content, imageUrl: url },
              }))
            )
          ) : (
            <input
              type="text"
              value={block.content.imageUrl ?? ""}
              onChange={(e) =>
                onUpdateBlock((b) => ({
                  ...b,
                  content: { ...b.content, imageUrl: e.target.value },
                }))
              }
              className="h-9 w-full rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6]"
            />
          )}
        </div>
      )}

      {/* Настройки ленты CMS */}
      {block.type === "feed" && (
        <div className="flex flex-col gap-3 pt-2 border-t border-[#272B33]">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-medium text-[#D1D5DB]">
              Категория по умолчанию
            </label>
            <select
              value={block.content.feedCategoryFilter ?? "all"}
              onChange={(e) =>
                onUpdateBlock((b) => ({
                  ...b,
                  content: { ...b.content, feedCategoryFilter: e.target.value },
                }))
              }
              className="h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6]"
            >
              <option value="all">{t(lang, "allCategoriesLabel")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name[lang] || c.name.ru}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-medium text-[#D1D5DB]">
              Максимум карточек
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={block.content.feedLimit ?? 6}
              onChange={(e) =>
                onUpdateBlock((b) => ({
                  ...b,
                  content: { ...b.content, feedLimit: Math.max(1, Number(e.target.value) || 6) },
                }))
              }
              className="font-mono-num h-9 rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6]"
            />
          </div>
        </div>
      )}

      {/* Подвал */}
      {block.type === "footer" && (
        <>
          {renderLocInput("Копирайт", "footerCopyright")}
          {renderLocInput("Контакты и адрес", "footerNote", true)}
        </>
      )}
    </div>
  );
}
