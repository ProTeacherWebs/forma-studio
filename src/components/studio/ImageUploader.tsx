"use client";

import { useRef, useState } from "react";
import { Check, Loader2, Trash2, UploadCloud, X } from "lucide-react";
import { BUILT_IN_MEDIA } from "@/lib/built-in-media";
import { t } from "@/lib/i18n";
import type { Lang, MediaAsset } from "@/types/studio";

interface ImageUploaderProps {
  lang: Lang;
  value: string;
  onChange: (url: string) => void;
  assets: MediaAsset[];
  onRefreshAssets: () => Promise<void>;
  compact?: boolean;
  testIdPrefix?: string;
}

type UploaderTab = "uploaded" | "builtin";

function formatSizeKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ImageUploader({
  lang,
  value,
  onChange,
  assets,
  onRefreshAssets,
  compact = false,
  testIdPrefix = "media-uploader",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<UploaderTab>("uploaded");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUploadFile = async (file: File) => {
    setError(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        file?: MediaAsset;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.file) {
        setError(data.error || "Не удалось загрузить изображение");
        return;
      }

      await onRefreshAssets();
      onChange(data.file.url);
      setTab("uploaded");
    } catch {
      setError("Сетевая ошибка при загрузке файла");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDeleteAsset = async (asset: MediaAsset) => {
    setError(null);
    setDeletingName(asset.filename);
    try {
      const res = await fetch(
        `/api/media/${encodeURIComponent(asset.filename)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Не удалось удалить файл");
        return;
      }
      if (value === asset.url) {
        onChange("");
      }
      await onRefreshAssets();
    } catch {
      setError("Сетевая ошибка при удалении файла");
    } finally {
      setDeletingName(null);
    }
  };

  const gridClass = compact
    ? "grid grid-cols-2 gap-2"
    : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4";

  return (
    <div className="flex flex-col gap-3" data-testid={testIdPrefix}>
      {/* Зона Drag-and-Drop загрузки */}
      <div
        role="button"
        tabIndex={0}
        data-testid={`${testIdPrefix}-dropzone`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) {
            void handleUploadFile(dropped);
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed text-center transition-colors ${
          compact ? "px-3 py-4" : "px-6 py-8"
        } ${
          isDragging
            ? "border-[#2563EB] bg-[#2563EB]/12 text-[#93C5FD]"
            : "border-[#343A46] bg-[#0E0F11] text-[#9CA3AF] hover:border-[#2563EB] hover:bg-[#161A24]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          data-testid={`${testIdPrefix}-file-input`}
          className="hidden"
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (selected) {
              void handleUploadFile(selected);
            }
          }}
        />
        {isUploading ? (
          <Loader2 className="mb-2 h-5 w-5 animate-spin text-[#60A5FA]" />
        ) : (
          <UploadCloud className="mb-2 h-5 w-5 text-[#60A5FA]" />
        )}
        <span className="text-xs font-medium text-[#E5E7EB]">
          {isUploading ? t(lang, "mediaUploading") : t(lang, "mediaDropzone")}
        </span>
        <span className="mt-1 text-[11px] text-[#6B7280]">
          {t(lang, "mediaHint")}
        </span>
      </div>

      {error && (
        <div
          data-testid={`${testIdPrefix}-error`}
          className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1.5 text-[11px] text-[#FCA5A5]"
        >
          {error}
        </div>
      )}

      {/* Вкладки «Загруженные» / «Встроенные» */}
      <div className="flex items-center gap-1 rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
        <button
          type="button"
          data-testid={`${testIdPrefix}-tab-uploaded`}
          onClick={() => setTab("uploaded")}
          className={`flex-1 rounded px-2 py-1.5 text-[11px] font-semibold transition-colors ${
            tab === "uploaded"
              ? "bg-[#2563EB] text-white"
              : "text-[#9CA3AF] hover:text-[#F3F4F6]"
          }`}
        >
          {t(lang, "mediaUploaded")} ({assets.length})
        </button>
        <button
          type="button"
          data-testid={`${testIdPrefix}-tab-builtin`}
          onClick={() => setTab("builtin")}
          className={`flex-1 rounded px-2 py-1.5 text-[11px] font-semibold transition-colors ${
            tab === "builtin"
              ? "bg-[#2563EB] text-white"
              : "text-[#9CA3AF] hover:text-[#F3F4F6]"
          }`}
        >
          {t(lang, "mediaBuiltin")} ({BUILT_IN_MEDIA.length})
        </button>
      </div>

      {/* Сетка миниатюр */}
      {tab === "uploaded" ? (
        assets.length === 0 ? (
          <div className="rounded-md border border-[#272B33] bg-[#121418] px-3 py-4 text-center text-[11px] text-[#6B7280]">
            {lang === "ru"
              ? "Пока нет загруженных файлов. Перетащите изображение выше для авто-сжатия в WebP."
              : "Hozircha yuklangan fayllar yo'q. WebP formatiga siqish uchun yuqoriga rasm tashlang."}
          </div>
        ) : (
          <div className={`${gridClass} ${compact ? "max-h-48 overflow-y-auto studio-scroll pr-0.5" : ""}`}>
            {assets.map((asset) => {
              const selected = value === asset.url;
              return (
                <div
                  key={asset.filename}
                  data-testid={`${testIdPrefix}-asset-${asset.filename}`}
                  onClick={() => onChange(asset.url)}
                  className={`group relative cursor-pointer overflow-hidden rounded-md border bg-[#0E0F11] transition-colors ${
                    selected
                      ? "border-[#2563EB] ring-1 ring-[#2563EB]"
                      : "border-[#272B33] hover:border-[#343A46]"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#121418]">
                    <img
                      src={asset.url}
                      alt={asset.originalName}
                      className="h-full w-full object-cover"
                    />
                    {selected && (
                      <span className="absolute left-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563EB] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={deletingName === asset.filename}
                      data-testid={`${testIdPrefix}-delete-${asset.filename}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteAsset(asset);
                      }}
                      title={t(lang, "delete")}
                      className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded bg-black/70 text-[#F87171] opacity-0 transition-opacity hover:bg-[#EF4444] hover:text-white group-hover:opacity-100"
                    >
                      {deletingName === asset.filename ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                  <div className="flex flex-col gap-0.5 px-2 py-1.5">
                    <span className="truncate text-[10px] font-medium text-[#E5E7EB]">
                      {asset.filename}
                    </span>
                    <span className="font-mono-num text-[9px] text-[#9CA3AF]">
                      {asset.width}×{asset.height} · {formatSizeKb(asset.size)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className={`${gridClass} ${compact ? "max-h-48 overflow-y-auto studio-scroll pr-0.5" : ""}`}>
          {BUILT_IN_MEDIA.map((item) => {
            const selected = value === item.url;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`${testIdPrefix}-builtin-${item.id}`}
                onClick={() => onChange(item.url)}
                className={`overflow-hidden rounded-md border bg-[#0E0F11] text-left transition-colors ${
                  selected
                    ? "border-[#2563EB] ring-1 ring-[#2563EB]"
                    : "border-[#272B33] hover:border-[#343A46]"
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#121418]">
                  <img
                    src={item.url}
                    alt={item.label[lang]}
                    className="h-full w-full object-cover"
                  />
                  {selected && (
                    <span className="absolute left-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>
                <div className="truncate px-2 py-1.5 text-[10px] font-medium text-[#D1D5DB]">
                  {item.label[lang]}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Прямой URL и превью выбранного изображения */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-medium text-[#9CA3AF]">
          {t(lang, "mediaUrlLabel")}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            data-testid={`${testIdPrefix}-url-input`}
            placeholder="https://... или /api/media/file/..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 min-w-0 flex-1 rounded-md border border-[#272B33] bg-[#0E0F11] px-2.5 text-xs text-[#F3F4F6] outline-none focus:border-[#2563EB]"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title={t(lang, "delete")}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#272B33] bg-[#1E2128] text-[#9CA3AF] hover:border-[#343A46] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {value && (
          <div className="flex items-center gap-2 rounded-md border border-[#272B33] bg-[#121418] p-1.5">
            <img
              src={value}
              alt="preview"
              className="h-9 w-14 shrink-0 rounded object-cover bg-black/20"
            />
            <span className="font-mono-num truncate text-[10px] text-[#9CA3AF]">
              {value.startsWith("data:") ? "inline SVG / Data URL" : value}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
