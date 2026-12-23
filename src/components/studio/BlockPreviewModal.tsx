"use client";

import { useState } from "react";
import { Monitor, Plus, Smartphone, Tablet, X } from "lucide-react";
import { BlockRenderer } from "@/components/studio/BlockRenderer";
import type { BlockCatalogItem } from "@/lib/templates";
import type {
  BlockInstance,
  Breakpoint,
  CmsCategory,
  CmsItem,
  Lang,
  SitePalette,
} from "@/types/studio";

interface BlockPreviewModalProps {
  open: boolean;
  mode: "block" | "page";
  lang: Lang;
  palette: SitePalette;
  categories: CmsCategory[];
  items: CmsItem[];
  block?: BlockInstance | null;
  catalogItem?: BlockCatalogItem | null;
  pageBlocks?: BlockInstance[];
  pageTitle?: string;
  onAddBlock?: (type: Exclude<BlockInstance["type"], "chrome">) => void;
  onClose: () => void;
}

export function BlockPreviewModal({
  open,
  mode,
  lang,
  palette,
  categories,
  items,
  block,
  catalogItem,
  pageBlocks,
  pageTitle,
  onAddBlock,
  onClose,
}: BlockPreviewModalProps) {
  const [previewLang, setPreviewLang] = useState<Lang>(lang);
  const [previewBp, setPreviewBp] = useState<Breakpoint>("desktop");

  if (!open) return null;

  const frameWidth =
    previewBp === "desktop" ? 1280 : previewBp === "tablet" ? 768 : 390;

  const title =
    mode === "block"
      ? catalogItem?.name[previewLang] || block?.label[previewLang] || "Preview"
      : pageTitle || (previewLang === "ru" ? "Предпросмотр страницы" : "Sahifa ko'rinishi");

  const blocksToRender =
    mode === "block"
      ? block
        ? [block]
        : []
      : (pageBlocks ?? []).filter((b) => !b.hidden);

  return (
    <div
      data-testid="block-preview-modal"
      className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Верхняя панель управления предпросмотром */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#272B33] bg-[#16181C] px-5"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="truncate text-sm font-bold text-[#F3F4F6]">{title}</span>
          {mode === "block" && catalogItem && (
            <span
              className={`font-mono-num shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                catalogItem.source === "21st.dev"
                  ? "bg-[#6366F1]/25 text-[#C7D2FE]"
                  : catalogItem.source === "namethatui"
                    ? "bg-[#0D9488]/25 text-[#5EEAD4]"
                    : "bg-[#2563EB]/20 text-[#93C5FD]"
              }`}
            >
              {catalogItem.openUiRef}
            </span>
          )}
          <span className="hidden text-xs text-[#6B7280] md:inline">
            {previewLang === "ru"
              ? "· Живой интерактивный предпросмотр"
              : "· Jonli interaktiv ko'rinish"}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Брейкпоинты */}
          <div className="flex items-center rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
            {(
              [
                { id: "desktop", label: "1280", icon: Monitor },
                { id: "tablet", label: "768", icon: Tablet },
                { id: "mobile", label: "390", icon: Smartphone },
              ] as const
            ).map((bp) => {
              const Icon = bp.icon;
              const active = previewBp === bp.id;
              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => setPreviewBp(bp.id)}
                  className={`flex h-7 items-center gap-1 rounded px-2 text-[11px] font-mono-num transition-colors ${
                    active
                      ? "bg-[#2563EB]/25 text-[#93C5FD]"
                      : "text-[#9CA3AF] hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{bp.label}</span>
                </button>
              );
            })}
          </div>

          {/* Язык RU / UZ */}
          <div className="flex items-center rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
            {(["ru", "uz"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setPreviewLang(code)}
                className={`h-7 rounded px-2.5 text-[11px] font-semibold uppercase transition-colors ${
                  previewLang === code
                    ? "bg-[#2563EB] text-white"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {mode === "block" && catalogItem && onAddBlock && (
            <button
              type="button"
              data-testid="btn-preview-add-block"
              onClick={() => {
                onAddBlock(catalogItem.type);
                onClose();
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#3B82F6]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{previewLang === "ru" ? "Добавить на холст" : "Holstga qo'shish"}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="btn-close-preview-modal"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#272B33] bg-[#1E2128] text-[#9CA3AF] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Тело предпросмотра */}
      <div
        className="studio-scroll flex-1 px-6 py-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: `${frameWidth}px`,
            maxWidth: "100%",
            backgroundColor: palette.bg,
          }}
          className="mx-auto overflow-hidden rounded-xl border border-[#272B33] shadow-2xl transition-[width] duration-200"
        >
          {blocksToRender.map((blk) => (
            <BlockRenderer
              key={blk.id}
              block={blk}
              lang={previewLang}
              breakpoint={previewBp}
              palette={palette}
              categories={categories}
              items={items}
              spacingHighlight={null}
              isSelected={false}
              readOnly
              onInlineEdit={() => {}}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
