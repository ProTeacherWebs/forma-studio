"use client";

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Chrome,
  Copy,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BlockPreviewModal } from "@/components/studio/BlockPreviewModal";
import { BlockRenderer } from "@/components/studio/BlockRenderer";
import { CmsView } from "@/components/studio/CmsView";
import { ContentInspector } from "@/components/studio/ContentInspector";
import { DesignInspector } from "@/components/studio/DesignInspector";
import {
  DesignPromptDrawer,
  type DesignPromptDrawerData,
} from "@/components/studio/DesignPromptDrawer";
import { ExportModal } from "@/components/studio/ExportModal";
import { IconRail } from "@/components/studio/IconRail";
import { ImageUploader } from "@/components/studio/ImageUploader";
import { TopToolbar } from "@/components/studio/TopToolbar";
import { t } from "@/lib/i18n";
import {
  applyBlockTranslatedMap,
  extractBlockTranslatableMap,
  getBlockLocStatus,
  getProjectLocalizationReport,
} from "@/lib/localization-stats";
import { applyDataFieldsToHtml } from "@/lib/sanitize";
import { createDefaultDesign, updateDesignProp } from "@/lib/style-engine";
import { compileTailwindClassesForHtml } from "@/lib/tailwind-compiler";
import {
  BLOCK_CATALOG,
  type BlockCatalogGroup,
  type BlockCatalogItem,
  createBlockFromCatalog,
  createTemplateProject,
  TEMPLATE_META,
} from "@/lib/templates";
import type {
  BlockInstance,
  Breakpoint,
  CmsCategory,
  CmsItem,
  CustomChromeBlock,
  InspectorTab,
  Lang,
  LeftTab,
  MediaAsset,
  SiteProject,
  SpacingHighlight,
  StudioRailMode,
  TemplateNiche,
} from "@/types/studio";

type DragPayload =
  | { kind: "catalog"; blockType: Exclude<BlockInstance["type"], "chrome"> }
  | { kind: "chrome"; chromeBlock: CustomChromeBlock }
  | { kind: "existing"; blockId: string };

function createBlockFromChrome(cb: CustomChromeBlock): BlockInstance {
  return {
    id: `blk-chrome-${Math.random().toString(36).slice(2, 8)}`,
    type: "chrome",
    label: { ru: cb.name, uz: cb.name },
    content: {},
    design: createDefaultDesign({
      paddingTop: 24,
      paddingBottom: 24,
      paddingX: 24,
      containerMaxWidth: 1200,
    }),
    chromeBlockId: cb.id,
    chromeHtml: cb.html,
    chromeSourceUrl: cb.sourceUrl,
    chromeSourceDomain: cb.sourceDomain,
    chromeDesignPrompt: cb.designPrompt,
    chromeFields: {
      ru: { ...(cb.fields?.ru ?? {}) },
      uz: { ...(cb.fields?.uz ?? {}) },
    },
    adaptToPalette: false,
  };
}

const MAX_HISTORY = 40;

const MemoBlockMiniPreview = memo(function MemoBlockMiniPreview({
  block,
  lang,
  palette,
  categories,
  items,
}: {
  block: BlockInstance;
  lang: Lang;
  palette: SiteProject["palette"];
  categories: CmsCategory[];
  items: CmsItem[];
}) {
  return (
    <div
      className="relative h-28 w-full overflow-hidden border-b border-[#272B33]"
      style={{ backgroundColor: palette.bg }}
    >
      <div className="pointer-events-none origin-top-left scale-[0.23] w-[435%]">
        <BlockRenderer
          block={block}
          lang={lang}
          breakpoint="desktop"
          palette={palette}
          categories={categories}
          items={items}
          spacingHighlight={null}
          isSelected={false}
          readOnly
          onInlineEdit={() => {}}
        />
      </div>
    </div>
  );
});

export function StudioApp() {
  const [lang, setLang] = useState<Lang>("ru");
  const [railMode, setRailMode] = useState<StudioRailMode>("editor");
  const [leftTab, setLeftTab] = useState<LeftTab>("layers");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("design");
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");

  const [project, setProject] = useState<SiteProject>(() => createTemplateProject("news"));
  const [past, setPast] = useState<SiteProject[]>([]);
  const [future, setFuture] = useState<SiteProject[]>([]);

  const [activePageId, setActivePageId] = useState<string>("page-home");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>("blk-news-hero");
  const [spacingHighlight, setSpacingHighlight] = useState<SpacingHighlight>(null);
  const [catalogGroup, setCatalogGroup] = useState<BlockCatalogGroup>("all");
  const [catalogSource, setCatalogSource] = useState<
    "all" | "21st.dev" | "open-ui" | "namethatui"
  >("all");
  const [previewState, setPreviewState] = useState<
    | { mode: "block"; item: BlockCatalogItem; block: BlockInstance }
    | { mode: "page" }
    | null
  >(null);

  const previewBlocksMap = useMemo(() => {
    const map: Partial<Record<Exclude<BlockInstance["type"], "chrome">, BlockInstance>> = {};
    for (const item of BLOCK_CATALOG) {
      map[item.type] = createBlockFromCatalog(item.type);
    }
    return map;
  }, []);

  // Медиабиблиотека
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [selectedLibraryUrl, setSelectedLibraryUrl] = useState<string>("");

  const refreshMediaAssets = useCallback(async () => {
    try {
      const res = await fetch("/api/media");
      if (!res.ok) return;
      const data = (await res.json()) as { ok?: boolean; files?: MediaAsset[] };
      if (data.ok && Array.isArray(data.files)) {
        setMediaAssets(data.files);
      }
    } catch {
      // ignore network error during initial load
    }
  }, []);

  useEffect(() => {
    void refreshMediaAssets();
  }, [refreshMediaAssets]);

  // Импортированные Chrome-блоки
  const [customChromeBlocks, setCustomChromeBlocks] = useState<CustomChromeBlock[]>([]);
  const [isLoadingChrome, setIsLoadingChrome] = useState(false);
  const [promptDrawerData, setPromptDrawerData] =
    useState<DesignPromptDrawerData | null>(null);

  const refreshCustomBlocks = useCallback(async () => {
    setIsLoadingChrome(true);
    try {
      const res = await fetch("/api/blocks/custom");
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        blocks?: CustomChromeBlock[];
      };
      if (data.ok && Array.isArray(data.blocks)) {
        setCustomChromeBlocks(data.blocks);
      }
    } catch {
      // ignore network error during initial load
    } finally {
      setIsLoadingChrome(false);
    }
  }, []);

  useEffect(() => {
    void refreshCustomBlocks();
  }, [refreshCustomBlocks]);

  const handleDeleteCustomBlock = async (id: string) => {
    try {
      const res = await fetch(`/api/blocks/custom/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCustomChromeBlocks((prev) => prev.filter((b) => b.id !== id));
      }
    } catch {
      // ignore network error
    }
  };

  // Drag-and-Drop состояние
  const [dragPayload, setDragPayload] = useState<DragPayload | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // ИИ-перевод и компактные уведомления
  const [isTranslatingBlock, setIsTranslatingBlock] = useState(false);
  const [isTranslatingPage, setIsTranslatingPage] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [toast, setToast] = useState<{
    kind: "success" | "warn" | "info";
    text: string;
  } | null>(null);

  const showToast = useCallback(
    (kind: "success" | "warn" | "info", text: string) => {
      setToast({ kind, text });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const activePage = project.pages.find((p) => p.id === activePageId) ?? project.pages[0];
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) ?? null;
  const locReport = getProjectLocalizationReport(project);

  const canvasWidth =
    breakpoint === "desktop" ? 1280 : breakpoint === "tablet" ? 768 : 390;

  // Запись в историю для Undo/Redo
  const commitProject = useCallback((updater: (prev: SiteProject) => SiteProject) => {
    setProject((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setProject((current) => {
        setFuture((f) => [current, ...f.slice(0, MAX_HISTORY - 1)]);
        return previous;
      });
      return prevPast.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setProject((current) => {
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), current]);
        return next;
      });
      return prevFuture.slice(1);
    });
  }, []);

  // Горячие клавиши Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isEditingInput) return;

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (e.key.toLowerCase() === "z" && e.shiftKey) ||
        e.key.toLowerCase() === "y"
      ) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleSelectRail = (mode: StudioRailMode) => {
    setRailMode(mode);
    if (mode === "chrome") setLeftTab("chrome");
    if (mode === "editor" && leftTab === "chrome") setLeftTab("layers");
  };

  const handleSwitchTemplate = (niche: TemplateNiche) => {
    const next = createTemplateProject(niche);
    commitProject(() => next);
    setActivePageId(next.pages[0].id);
    const firstHero = next.pages[0].blocks.find((b) => b.type === "hero");
    setSelectedBlockId(firstHero?.id ?? next.pages[0].blocks[0]?.id ?? null);
    setRailMode("editor");
  };

  const updateActivePageBlocks = useCallback(
    (updater: (blocks: BlockInstance[]) => BlockInstance[]) => {
      commitProject((prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === activePage.id ? { ...p, blocks: updater(p.blocks) } : p
        ),
      }));
    },
    [activePage.id, commitProject]
  );

  const handleAddBlockAt = (
    type: Exclude<BlockInstance["type"], "chrome">,
    index?: number
  ) => {
    const newBlock = createBlockFromCatalog(type);
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      if (typeof index === "number" && index >= 0 && index <= copy.length) {
        copy.splice(index, 0, newBlock);
      } else {
        copy.push(newBlock);
      }
      return copy;
    });
    setSelectedBlockId(newBlock.id);
    setLeftTab("layers");
  };

  const handleAddChromeBlockAt = (cb: CustomChromeBlock, index?: number) => {
    const newBlock = createBlockFromChrome(cb);
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      if (typeof index === "number" && index >= 0 && index <= copy.length) {
        copy.splice(index, 0, newBlock);
      } else {
        copy.push(newBlock);
      }
      return copy;
    });
    setSelectedBlockId(newBlock.id);
    setRailMode("editor");
    setLeftTab("layers");
    setInspectorTab("content");
  };

  const handleReorderBlock = (blockId: string, targetIndex: number) => {
    updateActivePageBlocks((blocks) => {
      const fromIdx = blocks.findIndex((b) => b.id === blockId);
      if (fromIdx < 0) return blocks;
      const copy = [...blocks];
      const [moved] = copy.splice(fromIdx, 1);
      const adjusted = fromIdx < targetIndex ? targetIndex - 1 : targetIndex;
      const clamped = Math.max(0, Math.min(copy.length, adjusted));
      copy.splice(clamped, 0, moved);
      return copy;
    });
  };

  const handleMoveBlock = (id: string, dir: -1 | 1) => {
    updateActivePageBlocks((blocks) => {
      const idx = blocks.findIndex((b) => b.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= blocks.length) return blocks;
      const copy = [...blocks];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleDuplicateBlock = (id: string) => {
    updateActivePageBlocks((blocks) => {
      const idx = blocks.findIndex((b) => b.id === id);
      if (idx < 0) return blocks;
      const orig = blocks[idx];
      const clone: BlockInstance = structuredClone(orig);
      clone.id = `blk-${orig.type}-${Math.random().toString(36).slice(2, 8)}`;
      const copy = [...blocks];
      copy.splice(idx + 1, 0, clone);
      setSelectedBlockId(clone.id);
      return copy;
    });
  };

  const handleToggleHide = (id: string) => {
    updateActivePageBlocks((blocks) =>
      blocks.map((b) => (b.id === id ? { ...b, hidden: !b.hidden } : b))
    );
  };

  const handleDeleteBlock = (id: string) => {
    updateActivePageBlocks((blocks) => blocks.filter((b) => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const handleUpdateSelectedBlock = (updater: (b: BlockInstance) => BlockInstance) => {
    if (!selectedBlockId) return;
    updateActivePageBlocks((blocks) =>
      blocks.map((b) => (b.id === selectedBlockId ? updater(b) : b))
    );
  };

  const handleInlineEdit = (
    blockId: string,
    field:
      | "eyebrow"
      | "title"
      | "subtitle"
      | "primaryCta"
      | "secondaryCta"
      | "footerCopyright"
      | "footerNote",
    value: string
  ) => {
    updateActivePageBlocks((blocks) =>
      blocks.map((b) => {
        if (b.id !== blockId) return b;
        const current = b.content[field] ?? { ru: "", uz: "" };
        return {
          ...b,
          content: {
            ...b.content,
            [field]: { ...current, [lang]: value },
          },
        };
      })
    );
  };

  const handleAddPage = () => {
    const num = project.pages.length + 1;
    const newId = `page-${Date.now().toString(36)}`;
    const hero = createBlockFromCatalog("hero");
    const newPage = {
      id: newId,
      slug: `page-${num}`,
      title: { ru: `Страница ${num}`, uz: `Sahifa ${num}` },
      blocks: [hero],
    };
    commitProject((prev) => ({ ...prev, pages: [...prev.pages, newPage] }));
    setActivePageId(newId);
    setSelectedBlockId(hero.id);
  };

  // ИИ-перевод (Gemini + Groq fallback)
  const callAiTranslate = useCallback(
    async (
      sourceLang: Lang,
      targetLang: Lang,
      fields: Record<string, string>,
      context: string
    ): Promise<Record<string, string> | null> => {
      try {
        const res = await fetch("/api/ai/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sourceLang, targetLang, fields, context }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          provider?: string;
          translations?: Record<string, string>;
          warning?: string;
          error?: string;
        };
        if (data.ok && data.translations && Object.keys(data.translations).length > 0) {
          showToast(
            "success",
            lang === "ru"
              ? `Переведено через ИИ (${data.provider ?? "ai"})`
              : `AI orqali tarjima qilindi (${data.provider ?? "ai"})`
          );
          return data.translations;
        }
        showToast(
          "warn",
          data.warning || data.error || "Ключи Gemini / Groq не настроены в .env"
        );
        return null;
      } catch {
        showToast("warn", "Сетевая ошибка при обращении к /api/ai/translate");
        return null;
      }
    },
    [lang, showToast]
  );

  const handleTranslateBlock = async (blockId: string) => {
    const blk = activePage.blocks.find((b) => b.id === blockId);
    if (!blk) return;
    const sourceLang = lang;
    const targetLang: Lang = lang === "ru" ? "uz" : "ru";
    const fields = extractBlockTranslatableMap(blk, sourceLang);
    if (Object.keys(fields).length === 0) return;

    setIsTranslatingBlock(true);
    try {
      const translated = await callAiTranslate(
        sourceLang,
        targetLang,
        fields,
        `Page block "${blk.label.ru}" (${blk.type})`
      );
      if (translated) {
        updateActivePageBlocks((blocks) =>
          blocks.map((b) =>
            b.id === blockId ? applyBlockTranslatedMap(b, targetLang, translated) : b
          )
        );
      }
    } finally {
      setIsTranslatingBlock(false);
    }
  };

  const handleTranslatePage = async () => {
    const sourceLang = lang;
    const targetLang: Lang = lang === "ru" ? "uz" : "ru";
    const combined: Record<string, string> = {};
    for (const blk of activePage.blocks) {
      const map = extractBlockTranslatableMap(blk, sourceLang);
      for (const [k, v] of Object.entries(map)) {
        combined[`${blk.id}::${k}`] = v;
      }
    }
    if (Object.keys(combined).length === 0) return;

    setIsTranslatingPage(true);
    try {
      const translated = await callAiTranslate(
        sourceLang,
        targetLang,
        combined,
        `Full page "${activePage.title.ru}"`
      );
      if (translated) {
        updateActivePageBlocks((blocks) =>
          blocks.map((b) => {
            const blockPrefix = `${b.id}::`;
            const subMap: Record<string, string> = {};
            for (const [fullKey, val] of Object.entries(translated)) {
              if (fullKey.startsWith(blockPrefix)) {
                subMap[fullKey.slice(blockPrefix.length)] = val;
              }
            }
            return Object.keys(subMap).length > 0
              ? applyBlockTranslatedMap(b, targetLang, subMap)
              : b;
          })
        );
      }
    } finally {
      setIsTranslatingPage(false);
    }
  };

  // Операции Мини-CMS
  const handleSaveCmsItem = (item: CmsItem, isNew: boolean) => {
    commitProject((prev) => ({
      ...prev,
      items: isNew
        ? [item, ...prev.items]
        : prev.items.map((it) => (it.id === item.id ? item : it)),
    }));
    showToast(
      "success",
      lang === "ru"
        ? isNew
          ? "Запись добавлена в Мини-CMS"
          : "Запись сохранена"
        : isNew
          ? "Yozuv Mini-CMS ga qo'shildi"
          : "Yozuv saqlandi"
    );
  };

  const handleDeleteCmsItem = (id: string) => {
    commitProject((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const handleAddCmsCategory = (cat: CmsCategory) => {
    commitProject((prev) => ({
      ...prev,
      categories: [...prev.categories, cat],
    }));
  };

  const handleDeleteCmsCategory = (catId: string) => {
    commitProject((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== catId),
      items: prev.items.map((it) =>
        it.categoryId === catId ? { ...it, categoryId: "" } : it
      ),
    }));
  };

  // Завершение DnD
  const handleDropAt = (index: number, e?: React.DragEvent) => {
    let payload = dragPayload;
    if (!payload && e) {
      try {
        const raw = e.dataTransfer.getData("application/x-forma-dnd");
        if (raw) payload = JSON.parse(raw) as DragPayload;
      } catch {
        // ignore invalid payload
      }
    }
    if (!payload) {
      setDropIndex(null);
      return;
    }
    if (payload.kind === "catalog") {
      handleAddBlockAt(payload.blockType, index);
    } else if (payload.kind === "chrome") {
      handleAddChromeBlockAt(payload.chromeBlock, index);
    } else if (payload.kind === "existing") {
      handleReorderBlock(payload.blockId, index);
    }
    setDragPayload(null);
    setDropIndex(null);
  };

  const startDrag = (e: React.DragEvent, payload: DragPayload) => {
    setDragPayload(payload);
    e.dataTransfer.effectAllowed = payload.kind === "existing" ? "move" : "copy";
    e.dataTransfer.setData("application/x-forma-dnd", JSON.stringify(payload));
  };

  const renderDropLine = (index: number) => {
    const active = dropIndex === index && dragPayload !== null;
    return (
      <div
        key={`drop-slot-${index}`}
        data-testid={`drop-slot-${index}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (dropIndex !== index) setDropIndex(index);
        }}
        onDrop={(e) => {
          e.preventDefault();
          handleDropAt(index, e);
        }}
        className={`relative z-30 transition-all ${
          active ? "my-1 h-4" : dragPayload ? "h-2" : "h-0"
        }`}
      >
        {active && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB] shadow" />
            <span className="h-[2px] flex-1 bg-[#2563EB]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB] shadow" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0E0F11] text-[#F3F4F6]">
      {/* Левый Icon Rail (48px) */}
      <IconRail
        lang={lang}
        mode={railMode}
        chromeCount={customChromeBlocks.length}
        cmsCount={project.items.length}
        onSelectMode={handleSelectRail}
      />

      {/* Основная область справа от Icon Rail */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopToolbar
          lang={lang}
          projectName={project.name[lang] || project.name.ru}
          pages={project.pages}
          activePageId={activePage.id}
          breakpoint={breakpoint}
          canUndo={past.length > 0}
          canRedo={future.length > 0}
          isTranslatingPage={isTranslatingPage}
          uzMissingCount={locReport.missingUzCount}
          onSelectPage={(id) => {
            setActivePageId(id);
            const target = project.pages.find((p) => p.id === id);
            setSelectedBlockId(target?.blocks[0]?.id ?? null);
          }}
          onAddPage={handleAddPage}
          onChangeBreakpoint={setBreakpoint}
          onChangeLang={setLang}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onTranslatePage={() => void handleTranslatePage()}
          onOpenPreview={() => setPreviewState({ mode: "page" })}
          onOpenExport={() => setIsExportOpen(true)}
        />

        {/* Витрина 4 стартовых шаблонов */}
        {railMode === "cms" ? (
          <CmsView
            lang={lang}
            cmsKind={project.cmsKind}
            categories={project.categories}
            items={project.items}
            mediaAssets={mediaAssets}
            onRefreshAssets={refreshMediaAssets}
            onSaveItem={handleSaveCmsItem}
            onDeleteItem={handleDeleteCmsItem}
            onAddCategory={handleAddCmsCategory}
            onDeleteCategory={handleDeleteCmsCategory}
            onTranslateFields={callAiTranslate}
          />
        ) : railMode === "media" ? (
          <main className="studio-scroll min-h-0 flex-1 bg-[#0E0F11] p-8">
            <div className="mx-auto max-w-5xl">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="m-0 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#F3F4F6]">
                    <ImageIcon className="h-6 w-6 text-[#60A5FA]" />
                    <span>
                      {lang === "ru"
                        ? "Медиабиблиотека (WebP)"
                        : "Media kutubxonasi (WebP)"}
                    </span>
                  </h1>
                  <p className="mt-1.5 text-sm text-[#9CA3AF]">
                    {t(lang, "mediaHint")}
                  </p>
                </div>
                <span className="font-mono-num rounded-md border border-[#272B33] bg-[#16181C] px-3 py-1.5 text-xs text-[#D1D5DB]">
                  {t(lang, "mediaUploaded")}: {mediaAssets.length}
                </span>
              </div>

              <div className="rounded-xl border border-[#272B33] bg-[#16181C] p-5">
                <ImageUploader
                  lang={lang}
                  value={selectedLibraryUrl}
                  onChange={setSelectedLibraryUrl}
                  assets={mediaAssets}
                  onRefreshAssets={refreshMediaAssets}
                  testIdPrefix="library-uploader"
                />

                {selectedLibraryUrl && selectedBlock && (
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#272B33] pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateSelectedBlock((b) => ({
                          ...b,
                          design: updateDesignProp(
                            b.design,
                            breakpoint,
                            "bgImage",
                            selectedLibraryUrl
                          ),
                        }));
                        setRailMode("editor");
                        setInspectorTab("design");
                      }}
                      className="rounded-md bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6]"
                    >
                      {lang === "ru"
                        ? "Поставить в фон выбранного блока"
                        : "Tanlangan blok foniga qo'yish"}
                    </button>
                    {selectedBlock.type === "hero" && (
                      <button
                        type="button"
                        onClick={() => {
                          handleUpdateSelectedBlock((b) => ({
                            ...b,
                            content: { ...b.content, imageUrl: selectedLibraryUrl },
                          }));
                          setRailMode("editor");
                          setInspectorTab("content");
                        }}
                        className="rounded-md border border-[#343A46] bg-[#1E2128] px-3.5 py-2 text-xs font-semibold text-[#F3F4F6] hover:bg-[#252932]"
                      >
                        {lang === "ru"
                          ? "Поставить фото в Hero"
                          : "Hero rasmi sifatida qo'yish"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </main>
        ) : railMode === "templates" ? (
          <main className="studio-scroll min-h-0 flex-1 bg-[#0E0F11] p-8">
            <div className="mx-auto max-w-5xl">
              <div className="mb-8">
                <h1 className="m-0 text-2xl font-bold tracking-tight text-[#F3F4F6]">
                  {t(lang, "templatesTitle")}
                </h1>
                <p className="mt-1.5 text-sm text-[#9CA3AF]">
                  {t(lang, "templatesSubtitle")}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {TEMPLATE_META.map((tpl) => {
                  const isActive = project.templateId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      data-testid={`template-card-${tpl.id}`}
                      className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                        isActive
                          ? "border-[#2563EB] bg-[#161A24]"
                          : "border-[#272B33] bg-[#16181C] hover:border-[#343A46]"
                      }`}
                    >
                      <div>
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {tpl.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="h-5 w-5 rounded border border-white/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                            <span className="font-mono-num ml-2 text-[11px] text-[#9CA3AF]">
                              {tpl.fontNote}
                            </span>
                          </div>
                          <span className="rounded bg-[#1E2128] px-2 py-0.5 text-[11px] font-medium text-[#9CA3AF]">
                            {tpl.niche[lang]}
                          </span>
                        </div>
                        <h2 className="m-0 text-lg font-bold text-[#F3F4F6]">
                          {tpl.name[lang]}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#9CA3AF]">
                          {tpl.description[lang]}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between pt-4 border-t border-[#272B33]">
                        <button
                          type="button"
                          data-testid={`apply-template-${tpl.id}`}
                          onClick={() => handleSwitchTemplate(tpl.id)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                            isActive
                              ? "bg-[#2563EB]/20 text-[#60A5FA]"
                              : "bg-[#2563EB] text-white hover:bg-[#3B82F6]"
                          }`}
                        >
                          {isActive && <Check className="h-3.5 w-3.5" />}
                          <span>
                            {isActive ? t(lang, "templatesActive") : t(lang, "templatesApply")}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </main>
        ) : (
          /* 3-колоночный визуальный редактор с независимым скроллом во всех трёх колонках */
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* КОЛОНКА 1: Левая панель (288px) */}
            <aside
              data-testid="left-panel"
              className="flex h-full w-72 shrink-0 flex-col border-r border-[#272B33] bg-[#16181C]"
            >
              <div className="flex shrink-0 border-b border-[#272B33] px-2 pt-2">
                {(
                  [
                    { id: "layers", label: t(lang, "tabLayers"), icon: Layers },
                    { id: "blocks", label: t(lang, "tabBlocks"), icon: Plus },
                    { id: "chrome", label: t(lang, "tabChrome"), icon: Chrome },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = leftTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`left-tab-${tab.id}`}
                      onClick={() => setLeftTab(tab.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 pb-2.5 pt-1 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#2563EB] text-[#F3F4F6]"
                          : "border-transparent text-[#9CA3AF] hover:text-[#E5E7EB]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="studio-scroll min-h-0 flex-1 p-3">
                {leftTab === "layers" && (
                  <div className="flex flex-col gap-1.5">
                    {activePage.blocks.map((blk, idx) => {
                      const active = blk.id === selectedBlockId;
                      return (
                        <div
                          key={blk.id}
                          draggable
                          data-testid={`layer-item-${blk.id}`}
                          onDragStart={(e) =>
                            startDrag(e, { kind: "existing", blockId: blk.id })
                          }
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDropIndex(idx);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleDropAt(idx, e);
                          }}
                          onDragEnd={() => {
                            setDragPayload(null);
                            setDropIndex(null);
                          }}
                          onClick={() => setSelectedBlockId(blk.id)}
                          className={`group flex cursor-grab items-center justify-between rounded-lg border px-2.5 py-2 text-xs transition-colors active:cursor-grabbing ${
                            active
                              ? "border-[#2563EB] bg-[#1E2536] text-[#F3F4F6]"
                              : "border-[#272B33] bg-[#1E2128]/60 text-[#D1D5DB] hover:border-[#343A46]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                            <span className="font-mono-num text-[10px] text-[#6B7280]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="truncate font-medium">
                              {blk.label[lang] || blk.label.ru}
                            </span>
                            {getBlockLocStatus(blk).missingUzCount > 0 && (
                              <span
                                title={`UZ ! (${getBlockLocStatus(blk).missingUzCount})`}
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
                              />
                            )}
                          </div>
                          <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleHide(blk.id);
                              }}
                              className="rounded p-1 hover:bg-white/10"
                              title={blk.hidden ? t(lang, "show") : t(lang, "hide")}
                            >
                              {blk.hidden ? (
                                <EyeOff className="h-3 w-3 text-[#D97706]" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteBlock(blk.id);
                              }}
                              className="rounded p-1 hover:bg-[#EF4444]/20 hover:text-[#F87171]"
                              title={t(lang, "delete")}
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {leftTab === "blocks" && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#C7D2FE]">
                        21st · open-ui · namethatui · {BLOCK_CATALOG.length}
                      </span>
                      <span className="text-[10px] text-[#6B7280]">
                        {lang === "ru" ? "Превью" : "Ko'rish"}
                      </span>
                    </div>

                    {/* Фильтр источника: Все / 21st.dev / open-ui / namethatui */}
                    <div className="grid grid-cols-4 gap-1 rounded-md border border-[#272B33] bg-[#0E0F11] p-0.5">
                      {(
                        [
                          { id: "all", testId: "all", label: lang === "ru" ? "Все" : "Barchasi" },
                          { id: "21st.dev", testId: "21st", label: "21st" },
                          { id: "open-ui", testId: "openui", label: "open-ui" },
                          { id: "namethatui", testId: "ntui", label: "ntui" },
                        ] as const
                      ).map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          title={src.id === "all" ? src.label : src.id}
                          data-testid={`catalog-source-${src.testId}`}
                          onClick={() => setCatalogSource(src.id)}
                          className={`h-6 rounded text-[10px] font-semibold transition-colors ${
                            catalogSource === src.id
                              ? src.id === "21st.dev"
                                ? "bg-[#6366F1] text-white"
                                : src.id === "namethatui"
                                  ? "bg-[#0D9488] text-white"
                                  : "bg-[#2563EB] text-white"
                              : "text-[#9CA3AF] hover:text-white"
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: "all", ru: "Все", uz: "Barchasi" },
                          { id: "navigation", ru: "Верх", uz: "Yuqori" },
                          { id: "content", ru: "Контент", uz: "Kontent" },
                          { id: "commerce", ru: "Бизнес", uz: "Biznes" },
                          { id: "closing", ru: "Низ", uz: "Pastki" },
                        ] as Array<{ id: BlockCatalogGroup; ru: string; uz: string }>
                      ).map((grp) => (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => setCatalogGroup(grp.id)}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            catalogGroup === grp.id
                              ? "border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]"
                              : "border-[#272B33] bg-[#121418] text-[#9CA3AF] hover:text-white"
                          }`}
                        >
                          {lang === "ru" ? grp.ru : grp.uz}
                        </button>
                      ))}
                    </div>

                    {BLOCK_CATALOG.filter(
                      (item) =>
                        (catalogSource === "all" || item.source === catalogSource) &&
                        (catalogGroup === "all" || item.group === catalogGroup)
                    ).map((item) => {
                      const previewBlk = previewBlocksMap[item.type];
                      return (
                        <div
                          key={item.type}
                          draggable
                          data-testid={`catalog-add-${item.type}`}
                          onDragStart={(e) =>
                            startDrag(e, { kind: "catalog", blockType: item.type })
                          }
                          onDragEnd={() => {
                            setDragPayload(null);
                            setDropIndex(null);
                          }}
                          className="flex cursor-grab flex-col overflow-hidden rounded-lg border border-[#272B33] bg-[#1E2128] text-left transition-colors hover:border-[#2563EB] active:cursor-grabbing"
                        >
                          {/* Живое мини-превью блока */}
                          {previewBlk && (
                            <div className="relative">
                              <MemoBlockMiniPreview
                                block={previewBlk}
                                lang={lang}
                                palette={project.palette}
                                categories={project.categories}
                                items={project.items}
                              />
                              <span
                                className={`font-mono-num absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[9px] font-semibold shadow ${
                                  item.source === "21st.dev"
                                    ? "bg-[#4F46E5] text-white"
                                    : item.source === "namethatui"
                                      ? "bg-[#0D9488] text-white"
                                      : "bg-[#0E0F11]/90 text-[#93C5FD]"
                                }`}
                              >
                                {item.source}
                              </span>
                            </div>
                          )}

                          <div className="flex flex-col gap-2 p-2.5">
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-[#F3F4F6]">
                                {item.name[lang]}
                              </div>
                              <div className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#9CA3AF]">
                                {item.description[lang]}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid={`catalog-preview-${item.type}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (previewBlk) {
                                    setPreviewState({
                                      mode: "block",
                                      item,
                                      block: previewBlk,
                                    });
                                  }
                                }}
                                title={lang === "ru" ? "Предпросмотр блока" : "Blokni ko'rish"}
                                className="flex h-7 items-center justify-center gap-1 rounded border border-[#343A46] bg-[#16181C] px-2 text-[11px] font-medium text-[#D1D5DB] hover:border-[#2563EB] hover:text-white"
                              >
                                <Eye className="h-3 w-3" />
                                <span>{lang === "ru" ? "Превью" : "Ko'rish"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddBlockAt(item.type)}
                                className="flex h-7 flex-1 items-center justify-center gap-1 rounded bg-[#2563EB] px-2 text-[11px] font-semibold text-white hover:bg-[#3B82F6]"
                              >
                                <Plus className="h-3 w-3" />
                                <span>{lang === "ru" ? "На холст" : "Holstga"}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {leftTab === "chrome" && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                        POST /api/blocks/import
                      </span>
                      <button
                        type="button"
                        data-testid="btn-refresh-chrome"
                        disabled={isLoadingChrome}
                        onClick={() => void refreshCustomBlocks()}
                        className="inline-flex items-center gap-1 rounded border border-[#272B33] bg-[#1E2128] px-2 py-1 text-[11px] font-medium text-[#E5E7EB] hover:border-[#343A46] disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${isLoadingChrome ? "animate-spin" : ""}`}
                        />
                        <span>{t(lang, "chromeRefresh")}</span>
                      </button>
                    </div>

                    {customChromeBlocks.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#343A46] bg-[#121418] p-4 text-center text-xs leading-relaxed text-[#9CA3AF]">
                        {t(lang, "chromeEmpty")}
                      </div>
                    ) : (
                      customChromeBlocks.map((cb) => {
                        const previewHtml = applyDataFieldsToHtml(
                          cb.html,
                          cb.fields?.ru ?? {}
                        );
                        const previewCss = compileTailwindClassesForHtml(
                          previewHtml,
                          `[data-chrome-preview="${cb.id}"]`
                        );
                        const fieldKeys = Object.keys(cb.fields?.ru ?? {});

                        return (
                          <div
                            key={cb.id}
                            draggable
                            data-testid={`chrome-card-${cb.id}`}
                            onDragStart={(e) =>
                              startDrag(e, { kind: "chrome", chromeBlock: cb })
                            }
                            onDragEnd={() => {
                              setDragPayload(null);
                              setDropIndex(null);
                            }}
                            className="flex cursor-grab flex-col overflow-hidden rounded-lg border border-[#272B33] bg-[#1E2128] transition-colors hover:border-[#2563EB] active:cursor-grabbing"
                          >
                            {/* Живое мини-превью */}
                            <div className="relative h-24 w-full overflow-hidden border-b border-[#272B33] bg-white">
                              {cb.previewImage ? (
                                <img
                                  src={cb.previewImage}
                                  alt={cb.name}
                                  className="h-full w-full object-cover object-top"
                                />
                              ) : (
                                <div className="pointer-events-none origin-top-left scale-[0.28] w-[357%]">
                                  <style
                                    dangerouslySetInnerHTML={{ __html: previewCss }}
                                  />
                                  <div
                                    data-chrome-preview={cb.id}
                                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                                  />
                                </div>
                              )}
                              <span className="font-mono-num absolute left-1.5 top-1.5 rounded bg-[#0E0F11]/85 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#60A5FA]">
                                {cb.category}
                              </span>
                            </div>

                            <div className="flex flex-col gap-2 p-2.5">
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-[#F3F4F6]">
                                  {cb.name}
                                </div>
                                <div className="truncate font-mono-num text-[10px] text-[#9CA3AF]">
                                  {cb.sourceDomain}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  data-testid={`chrome-add-${cb.id}`}
                                  onClick={() => handleAddChromeBlockAt(cb)}
                                  className="flex flex-1 items-center justify-center gap-1 rounded bg-[#2563EB] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#3B82F6]"
                                >
                                  <Plus className="h-3 w-3" />
                                  <span>{lang === "ru" ? "На холст" : "Holstga"}</span>
                                </button>
                                <button
                                  type="button"
                                  data-testid={`chrome-prompt-${cb.id}`}
                                  onClick={() =>
                                    setPromptDrawerData({
                                      name: cb.name,
                                      category: cb.category,
                                      sourceUrl: cb.sourceUrl,
                                      sourceDomain: cb.sourceDomain,
                                      designPrompt: cb.designPrompt,
                                      fieldKeys,
                                    })
                                  }
                                  title={t(lang, "chromePrompt")}
                                  className="flex h-7 w-7 items-center justify-center rounded border border-[#343A46] bg-[#16181C] text-[#9CA3AF] hover:text-white"
                                >
                                  <FileText className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  data-testid={`chrome-delete-${cb.id}`}
                                  onClick={() => void handleDeleteCustomBlock(cb.id)}
                                  title={t(lang, "delete")}
                                  className="flex h-7 w-7 items-center justify-center rounded border border-[#343A46] bg-[#16181C] text-[#F87171] hover:bg-[#EF4444]/20"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </aside>

            {/* КОЛОНКА 2: Центральный холст с независимой прокруткой */}
            <main
              data-testid="canvas-scroll-container"
              className="studio-scroll min-h-0 min-w-0 flex-1 bg-[#0E0F11] px-6 py-8"
              onDragOver={(e) => {
                if (dragPayload) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dropIndex !== null) {
                  handleDropAt(dropIndex, e);
                } else {
                  handleDropAt(activePage.blocks.length, e);
                }
              }}
            >
              <div
                data-testid="canvas-frame"
                style={{
                  width: `${canvasWidth}px`,
                  maxWidth: "100%",
                  backgroundColor: project.palette.bg,
                }}
                className="mx-auto min-h-[820px] overflow-hidden rounded-lg border border-[#272B33] shadow-2xl transition-[width] duration-200"
              >
                {renderDropLine(0)}
                {activePage.blocks.map((blk, idx) => {
                  const isSelected = blk.id === selectedBlockId;
                  return (
                    <div key={blk.id}>
                      <div
                        draggable
                        data-testid={`canvas-block-${blk.id}`}
                        onDragStart={(e) =>
                          startDrag(e, { kind: "existing", blockId: blk.id })
                        }
                        onDragOver={(e) => {
                          e.preventDefault();
                          const rect = e.currentTarget.getBoundingClientRect();
                          const mid = rect.top + rect.height / 2;
                          const nextIdx = e.clientY < mid ? idx : idx + 1;
                          if (dropIndex !== nextIdx) setDropIndex(nextIdx);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDropAt(dropIndex ?? idx + 1, e);
                        }}
                        onDragEnd={() => {
                          setDragPayload(null);
                          setDropIndex(null);
                        }}
                        onClick={() => setSelectedBlockId(blk.id)}
                        className={`group relative transition-shadow ${
                          isSelected
                            ? "ring-2 ring-inset ring-[#2563EB]"
                            : "hover:ring-1 hover:ring-inset hover:ring-[#2563EB]/60"
                        }`}
                      >
                        {/* Плавающий тулбар блока */}
                        {isSelected && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-3 top-2 z-30 flex items-center gap-1 rounded-md border border-[#272B33] bg-[#16181C]/95 px-1.5 py-1 text-[11px] text-[#E5E7EB] shadow-lg backdrop-blur"
                          >
                            <span className="px-1.5 font-semibold text-[#60A5FA]">
                              {blk.label[lang] || blk.label.ru}
                            </span>
                            <button
                              type="button"
                              data-testid="block-move-up"
                              disabled={idx === 0}
                              onClick={() => handleMoveBlock(blk.id, -1)}
                              title={t(lang, "moveUp")}
                              className="rounded p-1 hover:bg-[#252932] disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid="block-move-down"
                              disabled={idx === activePage.blocks.length - 1}
                              onClick={() => handleMoveBlock(blk.id, 1)}
                              title={t(lang, "moveDown")}
                              className="rounded p-1 hover:bg-[#252932] disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid="block-duplicate"
                              onClick={() => handleDuplicateBlock(blk.id)}
                              title={t(lang, "duplicate")}
                              className="rounded p-1 hover:bg-[#252932]"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid="block-toggle-hide"
                              onClick={() => handleToggleHide(blk.id)}
                              title={blk.hidden ? t(lang, "show") : t(lang, "hide")}
                              className="rounded p-1 hover:bg-[#252932]"
                            >
                              {blk.hidden ? (
                                <EyeOff className="h-3.5 w-3.5 text-[#D97706]" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isTranslatingBlock}
                              onClick={() => void handleTranslateBlock(blk.id)}
                              title={t(lang, "aiTranslateBlock")}
                              className="rounded p-1 text-[#60A5FA] hover:bg-[#252932] disabled:opacity-40"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid="block-delete"
                              onClick={() => handleDeleteBlock(blk.id)}
                              title={t(lang, "delete")}
                              className="rounded p-1 text-[#F87171] hover:bg-[#EF4444]/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}

                        <BlockRenderer
                          block={blk}
                          lang={lang}
                          breakpoint={breakpoint}
                          palette={project.palette}
                          categories={project.categories}
                          items={project.items}
                          spacingHighlight={spacingHighlight}
                          isSelected={isSelected}
                          onInlineEdit={(field, val) =>
                            handleInlineEdit(blk.id, field, val)
                          }
                          {...(blk.type === "chrome"
                            ? (() => {
                                const rendered = applyDataFieldsToHtml(
                                  blk.chromeHtml ?? "",
                                  blk.chromeFields?.[lang] ?? {},
                                  blk.chromeFields?.ru ?? {}
                                );
                                const compiled = compileTailwindClassesForHtml(
                                  rendered,
                                  `[data-chrome-block-body="${blk.id}"]`
                                );
                                return {
                                  chromeRenderedHtml: rendered,
                                  chromeCompiledCss: compiled,
                                };
                              })()
                            : {})}
                        />
                      </div>
                      {renderDropLine(idx + 1)}
                    </div>
                  );
                })}
              </div>
            </main>

            {/* КОЛОНКА 3: Правый инспектор (320px, воздушная плотность Tilda/Framer) */}
            <aside
              data-testid="right-inspector"
              className="flex h-full w-80 shrink-0 flex-col border-l border-[#272B33] bg-[#16181C]"
            >
              <div className="flex shrink-0 border-b border-[#272B33] px-3 pt-2">
                {(["content", "design"] as const).map((tab) => {
                  const active = inspectorTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      data-testid={`inspector-tab-${tab}`}
                      onClick={() => setInspectorTab(tab)}
                      className={`flex-1 border-b-2 pb-2.5 pt-1 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#2563EB] text-[#F3F4F6]"
                          : "border-transparent text-[#9CA3AF] hover:text-[#E5E7EB]"
                      }`}
                    >
                      {tab === "content"
                        ? t(lang, "inspectorContent")
                        : t(lang, "inspectorDesign")}
                    </button>
                  );
                })}
              </div>

              <div className="studio-scroll min-h-0 flex-1">
                {!selectedBlock ? (
                  <p className="p-4 text-xs text-[#9CA3AF]">
                    {t(lang, "noBlockSelected")}
                  </p>
                ) : inspectorTab === "design" ? (
                  <DesignInspector
                    lang={lang}
                    breakpoint={breakpoint}
                    design={selectedBlock.design}
                    onChangeBreakpoint={setBreakpoint}
                    onChangeDesign={(nextDesign) =>
                      handleUpdateSelectedBlock((b) => ({ ...b, design: nextDesign }))
                    }
                    onSpacingHighlight={setSpacingHighlight}
                    renderBgImageControl={(val, onChange) => (
                      <ImageUploader
                        compact
                        lang={lang}
                        value={val}
                        onChange={onChange}
                        assets={mediaAssets}
                        onRefreshAssets={refreshMediaAssets}
                        testIdPrefix="bg-uploader"
                      />
                    )}
                  />
                ) : (
                  <ContentInspector
                    block={selectedBlock}
                    lang={lang}
                    categories={project.categories}
                    isTranslating={isTranslatingBlock}
                    onUpdateBlock={handleUpdateSelectedBlock}
                    onTranslateBlock={() => void handleTranslateBlock(selectedBlock.id)}
                    onOpenDesignPrompt={(blk) =>
                      setPromptDrawerData({
                        name: blk.label[lang] || blk.label.ru,
                        category: "chrome",
                        sourceUrl: blk.chromeSourceUrl,
                        sourceDomain: blk.chromeSourceDomain,
                        designPrompt: blk.chromeDesignPrompt ?? "",
                        fieldKeys: Object.keys(blk.chromeFields?.ru ?? {}),
                      })
                    }
                    renderImageUploader={(val, onChange) => (
                      <ImageUploader
                        compact
                        lang={lang}
                        value={val}
                        onChange={onChange}
                        assets={mediaAssets}
                        onRefreshAssets={refreshMediaAssets}
                        testIdPrefix="hero-uploader"
                      />
                    )}
                  />
                )}
              </div>
            </aside>
          </div>
        )}
      </div>

      <DesignPromptDrawer
        lang={lang}
        data={promptDrawerData}
        onClose={() => setPromptDrawerData(null)}
      />

      <ExportModal
        open={isExportOpen}
        lang={lang}
        project={project}
        onClose={() => setIsExportOpen(false)}
      />

      <BlockPreviewModal
        open={previewState !== null}
        mode={previewState?.mode ?? "page"}
        lang={lang}
        palette={project.palette}
        categories={project.categories}
        items={project.items}
        block={previewState?.mode === "block" ? previewState.block : null}
        catalogItem={previewState?.mode === "block" ? previewState.item : null}
        pageBlocks={activePage.blocks}
        pageTitle={activePage.title[lang] || activePage.title.ru}
        onAddBlock={(type) => handleAddBlockAt(type)}
        onClose={() => setPreviewState(null)}
      />

      {toast && (
        <div
          data-testid="studio-toast"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-lg border px-4 py-2.5 text-xs font-medium shadow-2xl ${
            toast.kind === "success"
              ? "border-[#10B981]/50 bg-[#0F241D] text-[#A7F3D0]"
              : toast.kind === "warn"
                ? "border-[#D97706]/50 bg-[#2A1D0D] text-[#FDE68A]"
                : "border-[#2563EB]/50 bg-[#131C30] text-[#BFDBFE]"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
