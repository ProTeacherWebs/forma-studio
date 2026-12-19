"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileArchive,
  Loader2,
  X,
} from "lucide-react";
import { buildSiteZipBlob, getExportFileListPreview } from "@/lib/export-zip";
import { t } from "@/lib/i18n";
import { getProjectLocalizationReport } from "@/lib/localization-stats";
import type { Lang, SiteProject } from "@/types/studio";

interface ExportModalProps {
  open: boolean;
  lang: Lang;
  project: SiteProject;
  onClose: () => void;
}

export function ExportModal({ open, lang, project, onClose }: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => getExportFileListPreview(project), [project]);
  const loc = useMemo(() => getProjectLocalizationReport(project), [project]);

  if (!open) return null;

  const handleDownload = async () => {
    setError(null);
    setIsExporting(true);
    try {
      const { blob } = await buildSiteZipBlob(project);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "site-export.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось сформировать ZIP-архив"
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      data-testid="export-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#272B33] bg-[#16181C] shadow-2xl"
      >
        {/* Шапка */}
        <div className="flex items-start justify-between border-b border-[#272B33] px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/20 text-[#60A5FA]">
              <FileArchive className="h-5 w-5" />
            </div>
            <div>
              <h2 className="m-0 text-sm font-bold text-[#F3F4F6]">
                {t(lang, "exportTitle")}
              </h2>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">
                {t(lang, "exportSubtitle")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-[#1E2128] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Тело */}
        <div className="studio-scroll flex flex-1 flex-col gap-5 p-5">
          {/* Проверка локализации RU / UZ */}
          <div className="rounded-lg border border-[#272B33] bg-[#121418] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F3F4F6]">
                {t(lang, "exportReady")}
              </span>
              {loc.missingUzCount === 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10B981]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>RU ✓ / UZ ✓</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F59E0B]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>
                    {lang === "ru"
                      ? `Не переведено UZ: ${loc.missingUzCount}`
                      : `UZ tarjima yetishmaydi: ${loc.missingUzCount}`}
                  </span>
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {(
                [
                  { label: "RU", pct: loc.ruPct, filled: loc.ruFilled, color: "#10B981" },
                  {
                    label: "UZ",
                    pct: loc.uzPct,
                    filled: loc.uzFilled,
                    color: loc.missingUzCount === 0 ? "#10B981" : "#D97706",
                  },
                ] as const
              ).map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <span className="font-mono-num w-6 text-[11px] font-bold text-[#D1D5DB]">
                    {row.label}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#272B33]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                    />
                  </div>
                  <span className="font-mono-num w-20 text-right text-[11px] text-[#9CA3AF]">
                    {row.filled}/{loc.totalFields} ({row.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Сводка */}
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: lang === "ru" ? "Страницы" : "Sahifalar", val: project.pages.length },
              { label: "items/*.html", val: preview.itemPagesCount },
              { label: "assets/*", val: preview.assetCount },
              { label: "Chrome", val: preview.chromeBlocksCount },
            ].map((cell) => (
              <div
                key={cell.label}
                className="rounded-lg border border-[#272B33] bg-[#0E0F11] px-2 py-2.5"
              >
                <div className="font-mono-num text-lg font-bold text-[#F3F4F6]">
                  {cell.val}
                </div>
                <div className="font-mono-num text-[10px] text-[#6B7280]">
                  {cell.label}
                </div>
              </div>
            ))}
          </div>

          {/* Список файлов */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[#D1D5DB]">
              {t(lang, "exportFiles")} ({preview.files.length})
            </span>
            <ul
              data-testid="export-file-list"
              className="m-0 max-h-48 list-none overflow-y-auto studio-scroll rounded-lg border border-[#272B33] bg-[#0E0F11] p-2 font-mono-num text-[11px] text-[#D1D5DB]"
            >
              {preview.files.map((file) => (
                <li
                  key={file}
                  className="rounded px-2 py-1 hover:bg-[#1E2128]"
                >
                  {file}
                </li>
              ))}
            </ul>
          </div>

          {error && (
            <div className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]">
              {error}
            </div>
          )}
        </div>

        {/* Подвал */}
        <div className="flex items-center justify-end gap-2 border-t border-[#272B33] bg-[#121418] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#272B33] bg-[#1E2128] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] hover:bg-[#252932]"
          >
            {t(lang, "cmsCancel")}
          </button>
          <button
            type="button"
            data-testid="btn-confirm-export-zip"
            disabled={isExporting}
            onClick={() => void handleDownload()}
            className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>
              {isExporting ? t(lang, "exportGenerating") : t(lang, "exportDownload")}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
