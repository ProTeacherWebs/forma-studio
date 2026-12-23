"use client";

import {
  Download,
  Eye,
  Monitor,
  Plus,
  Redo2,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
} from "lucide-react";
import { t } from "@/lib/i18n";
import type { Breakpoint, Lang, SitePage } from "@/types/studio";

interface TopToolbarProps {
  lang: Lang;
  projectName: string;
  pages: SitePage[];
  activePageId: string;
  breakpoint: Breakpoint;
  canUndo: boolean;
  canRedo: boolean;
  isTranslatingPage: boolean;
  uzMissingCount: number;
  onSelectPage: (pageId: string) => void;
  onAddPage: () => void;
  onChangeBreakpoint: (bp: Breakpoint) => void;
  onChangeLang: (lang: Lang) => void;
  onUndo: () => void;
  onRedo: () => void;
  onTranslatePage: () => void;
  onOpenPreview: () => void;
  onOpenExport: () => void;
}

export function TopToolbar({
  lang,
  projectName,
  pages,
  activePageId,
  breakpoint,
  canUndo,
  canRedo,
  isTranslatingPage,
  uzMissingCount,
  onSelectPage,
  onAddPage,
  onChangeBreakpoint,
  onChangeLang,
  onUndo,
  onRedo,
  onTranslatePage,
  onOpenPreview,
  onOpenExport,
}: TopToolbarProps) {
  const breakpoints: Array<{ id: Breakpoint; width: string; icon: typeof Monitor; label: string }> = [
    { id: "desktop", width: "1280", icon: Monitor, label: t(lang, "desktop") },
    { id: "tablet", width: "768", icon: Tablet, label: t(lang, "tablet") },
    { id: "mobile", width: "390", icon: Smartphone, label: t(lang, "mobile") },
  ];

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#272B33] bg-[#16181C] px-3 select-none">
      {/* Левая часть: проект и выбор страницы */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="truncate text-[13px] font-semibold text-[#F3F4F6] max-w-[160px]">
          {projectName}
        </span>
        <span className="text-[#4B5563]">/</span>
        <div className="flex items-center gap-1">
          <select
            aria-label="Page selector"
            data-testid="page-selector"
            value={activePageId}
            onChange={(e) => onSelectPage(e.target.value)}
            className="h-7 rounded-md border border-[#272B33] bg-[#1E2128] px-2 text-xs font-medium text-[#F3F4F6] outline-none focus:border-[#2563EB]"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title[lang] || p.title.ru} (/{p.slug === "index" ? "" : p.slug})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onAddPage}
            title={t(lang, "addPage")}
            className="flex h-7 items-center gap-1 rounded-md border border-[#272B33] bg-[#1E2128] px-2 text-xs text-[#9CA3AF] hover:border-[#343A46] hover:text-[#F3F4F6]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Центр: брейкпоинты и переключатель RU / UZ */}
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
          {breakpoints.map((bp) => {
            const Icon = bp.icon;
            const active = breakpoint === bp.id;
            return (
              <button
                key={bp.id}
                type="button"
                data-testid={`bp-${bp.id}`}
                onClick={() => onChangeBreakpoint(bp.id)}
                title={`${bp.label} (${bp.width}px)`}
                className={`flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-colors ${
                  active
                    ? bp.id === "mobile"
                      ? "bg-[#D97706]/20 text-[#FBBF24]"
                      : bp.id === "tablet"
                        ? "bg-[#6366F1]/20 text-[#A5B4FC]"
                        : "bg-[#2563EB]/20 text-[#60A5FA]"
                    : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="font-mono-num hidden sm:inline text-[11px]">{bp.width}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
          {(["ru", "uz"] as const).map((code) => {
            const active = lang === code;
            return (
              <button
                key={code}
                type="button"
                data-testid={`lang-${code}`}
                onClick={() => onChangeLang(code)}
                className={`flex h-7 items-center gap-1 rounded px-2.5 text-xs font-semibold uppercase transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                <span>{code}</span>
                {code === "uz" && uzMissingCount > 0 && (
                  <span
                    title={`Не переведено полей: ${uzMissingCount}`}
                    className="h-1.5 w-1.5 rounded-full bg-[#D97706]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Правая часть: Undo/Redo, ИИ-перевод страницы, Экспорт ZIP */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-center rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
          <button
            type="button"
            data-testid="btn-undo"
            disabled={!canUndo}
            onClick={onUndo}
            title={`${t(lang, "undo")} (Ctrl+Z)`}
            className="flex h-7 w-7 items-center justify-center rounded text-[#9CA3AF] hover:bg-[#1E2128] hover:text-[#F3F4F6] disabled:opacity-30"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="btn-redo"
            disabled={!canRedo}
            onClick={onRedo}
            title={`${t(lang, "redo")} (Ctrl+Shift+Z)`}
            className="flex h-7 w-7 items-center justify-center rounded text-[#9CA3AF] hover:bg-[#1E2128] hover:text-[#F3F4F6] disabled:opacity-30"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          data-testid="btn-ai-translate-page"
          disabled={isTranslatingPage}
          onClick={onTranslatePage}
          title={t(lang, "aiTranslatePage")}
          className="hidden md:flex h-8 items-center gap-1.5 rounded-md border border-[#272B33] bg-[#1E2128] px-2.5 text-xs font-medium text-[#E5E7EB] hover:border-[#343A46] hover:bg-[#252932] disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>{isTranslatingPage ? t(lang, "aiTranslating") : "RU ↔ UZ"}</span>
        </button>

        <button
          type="button"
          data-testid="btn-site-preview"
          onClick={onOpenPreview}
          title={lang === "ru" ? "Предпросмотр страницы" : "Sahifani ko'rish"}
          className="flex h-8 items-center gap-1.5 rounded-md border border-[#272B33] bg-[#1E2128] px-2.5 text-xs font-medium text-[#E5E7EB] hover:border-[#343A46] hover:bg-[#252932]"
        >
          <Eye className="h-3.5 w-3.5 text-[#9CA3AF]" />
          <span className="hidden lg:inline">
            {lang === "ru" ? "Предпросмотр" : "Ko'rish"}
          </span>
        </button>

        <button
          type="button"
          data-testid="btn-export-zip"
          onClick={onOpenExport}
          className="flex h-8 items-center gap-1.5 rounded-md bg-[#2563EB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t(lang, "exportZip")}</span>
        </button>
      </div>
    </header>
  );
}
