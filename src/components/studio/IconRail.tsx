"use client";

import {
  Blocks,
  Chrome,
  Database,
  Image as ImageIcon,
  LayoutTemplate,
} from "lucide-react";
import { t } from "@/lib/i18n";
import type { Lang, StudioRailMode } from "@/types/studio";

interface IconRailProps {
  lang: Lang;
  mode: StudioRailMode;
  chromeCount: number;
  cmsCount: number;
  onSelectMode: (mode: StudioRailMode) => void;
}

export function IconRail({
  lang,
  mode,
  chromeCount,
  cmsCount,
  onSelectMode,
}: IconRailProps) {
  const items: Array<{
    id: StudioRailMode;
    label: string;
    icon: typeof Blocks;
    badge?: number;
  }> = [
    { id: "editor", label: t(lang, "railEditor"), icon: Blocks },
    { id: "chrome", label: t(lang, "railChrome"), icon: Chrome, badge: chromeCount },
    { id: "cms", label: t(lang, "railCms"), icon: Database, badge: cmsCount },
    { id: "media", label: t(lang, "railMedia"), icon: ImageIcon },
    { id: "templates", label: t(lang, "railTemplates"), icon: LayoutTemplate },
  ];

  return (
    <aside
      aria-label="Studio navigation"
      className="flex h-full w-12 shrink-0 flex-col items-center border-r border-[#272B33] bg-[#121418] py-2.5 select-none"
    >
      <div
        title="Forma Studio"
        className="mb-4 flex h-8 w-8 items-center justify-center rounded-md bg-[#2563EB] text-xs font-extrabold tracking-tight text-white shadow-sm"
      >
        FS
      </div>

      <nav className="flex flex-1 flex-col items-center gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`rail-${item.id}`}
              onClick={() => onSelectMode(item.id)}
              title={item.label}
              className={`group relative flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                active
                  ? "bg-[#1E2536] text-[#60A5FA]"
                  : "text-[#9CA3AF] hover:bg-[#1E2128] hover:text-[#F3F4F6]"
              }`}
            >
              {active && (
                <span className="absolute -left-1.5 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#2563EB]" />
              )}
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="font-mono-num absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[9px] font-semibold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
