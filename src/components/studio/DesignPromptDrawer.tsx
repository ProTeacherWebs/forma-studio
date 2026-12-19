"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, FileText, X } from "lucide-react";
import type { Lang } from "@/types/studio";

export interface DesignPromptDrawerData {
  name: string;
  category?: string;
  sourceUrl?: string;
  sourceDomain?: string;
  designPrompt: string;
  fieldKeys: string[];
}

interface DesignPromptDrawerProps {
  lang: Lang;
  data: DesignPromptDrawerData | null;
  onClose: () => void;
}

export function DesignPromptDrawer({
  lang,
  data,
  onClose,
}: DesignPromptDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!data) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.designPrompt || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
      data-testid="design-prompt-drawer"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-[#272B33] bg-[#16181C] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#272B33] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="h-4 w-4 shrink-0 text-[#60A5FA]" />
            <div className="min-w-0">
              <h2 className="m-0 truncate text-sm font-bold text-[#F3F4F6]">
                {data.name}
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-[#9CA3AF]">
                {data.category && (
                  <span className="font-mono-num uppercase text-[#60A5FA]">
                    {data.category}
                  </span>
                )}
                {data.sourceDomain && <span>· {data.sourceDomain}</span>}
              </div>
            </div>
          </div>
          <button
            type="button"
            data-testid="btn-close-prompt-drawer"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-[#1E2128] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="studio-scroll flex flex-1 flex-col gap-5 p-5">
          {data.sourceUrl && (
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                {lang === "ru" ? "Источник" : "Manba"}
              </span>
              <a
                href={data.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 break-all text-xs text-[#60A5FA] hover:underline"
              >
                <span>{data.sourceUrl}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Design Prompt
              </span>
              {data.designPrompt && (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1 rounded border border-[#272B33] bg-[#1E2128] px-2 py-1 text-[11px] font-medium text-[#E5E7EB] hover:border-[#343A46]"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-[#10B981]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>
                    {copied
                      ? lang === "ru"
                        ? "Скопировано"
                        : "Nusxalandi"
                      : lang === "ru"
                        ? "Копировать"
                        : "Nusxalash"}
                  </span>
                </button>
              )}
            </div>
            <pre className="m-0 whitespace-pre-wrap break-words rounded-lg border border-[#272B33] bg-[#0E0F11] p-3.5 font-mono-num text-xs leading-relaxed text-[#E5E7EB]">
              {data.designPrompt ||
                (lang === "ru"
                  ? "Для этого блока Design Prompt не передан."
                  : "Ushbu blok uchun Design Prompt yuborilmagan.")}
            </pre>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              {lang === "ru"
                ? `Обнаруженные поля data-field (${data.fieldKeys.length})`
                : `Topilgan data-field maydonlari (${data.fieldKeys.length})`}
            </span>
            {data.fieldKeys.length === 0 ? (
              <p className="m-0 text-xs text-[#6B7280]">
                {lang === "ru"
                  ? "Атрибуты data-field не найдены."
                  : "data-field atributlari topilmadi."}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {data.fieldKeys.map((key) => (
                  <span
                    key={key}
                    className="font-mono-num rounded border border-[#272B33] bg-[#1E2128] px-2 py-1 text-[11px] text-[#60A5FA]"
                  >
                    {key}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
