"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Chrome,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BlockRenderer } from "@/components/studio/BlockRenderer";
import { IconRail } from "@/components/studio/IconRail";
import { TopToolbar } from "@/components/studio/TopToolbar";
import { t } from "@/lib/i18n";
import {
  BLOCK_CATALOG,
  createBlockFromCatalog,
  createTemplateProject,
  TEMPLATE_META,
} from "@/lib/templates";
import type {
  BlockInstance,
  Breakpoint,
  InspectorTab,
  Lang,
  LeftTab,
  SiteProject,
  SpacingHighlight,
  StudioRailMode,
  TemplateNiche,
} from "@/types/studio";

export function StudioApp() {
  const [lang, setLang] = useState<Lang>("ru");
  const [railMode, setRailMode] = useState<StudioRailMode>("editor");
  const [leftTab, setLeftTab] = useState<LeftTab>("layers");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("design");
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");
  const [project, setProject] = useState<SiteProject>(() => createTemplateProject("news"));
  const [activePageId, setActivePageId] = useState<string>("page-home");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>("blk-news-hero");
  const [spacingHighlight] = useState<SpacingHighlight>(null);

  const activePage = project.pages.find((p) => p.id === activePageId) ?? project.pages[0];
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) ?? null;

  const canvasWidth =
    breakpoint === "desktop" ? 1280 : breakpoint === "tablet" ? 768 : 390;

  const handleSelectRail = (mode: StudioRailMode) => {
    setRailMode(mode);
    if (mode === "chrome") setLeftTab("chrome");
    if (mode === "editor" && leftTab === "chrome") setLeftTab("layers");
  };

  const handleSwitchTemplate = (niche: TemplateNiche) => {
    const next = createTemplateProject(niche);
    setProject(next);
    setActivePageId(next.pages[0].id);
    setSelectedBlockId(next.pages[0].blocks[0]?.id ?? null);
    setRailMode("editor");
  };

  const updateActivePageBlocks = (updater: (blocks: BlockInstance[]) => BlockInstance[]) => {
    setProject((prev) => ({
      ...prev,
      pages: prev.pages.map((p) =>
        p.id === activePage.id ? { ...p, blocks: updater(p.blocks) } : p
      ),
    }));
  };

  const handleAddBlock = (type: Exclude<BlockInstance["type"], "chrome">) => {
    const newBlock = createBlockFromCatalog(type);
    updateActivePageBlocks((blocks) => [...blocks, newBlock]);
    setSelectedBlockId(newBlock.id);
    setLeftTab("layers");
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

  const handleInlineEdit = (
    blockId: string,
    field: "eyebrow" | "title" | "subtitle" | "primaryCta" | "secondaryCta" | "footerCopyright" | "footerNote",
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
    setProject((prev) => ({ ...prev, pages: [...prev.pages, newPage] }));
    setActivePageId(newId);
    setSelectedBlockId(hero.id);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0E0F11] text-[#F3F4F6]">
      {/* Левый Icon Rail (48px) */}
      <IconRail
        lang={lang}
        mode={railMode}
        chromeCount={0}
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
          canUndo={false}
          canRedo={false}
          isTranslatingPage={false}
          uzMissingCount={0}
          onSelectPage={(id) => {
            setActivePageId(id);
            const target = project.pages.find((p) => p.id === id);
            setSelectedBlockId(target?.blocks[0]?.id ?? null);
          }}
          onAddPage={handleAddPage}
          onChangeBreakpoint={setBreakpoint}
          onChangeLang={setLang}
          onUndo={() => {}}
          onRedo={() => {}}
          onTranslatePage={() => {}}
          onOpenExport={() => {}}
        />

        {/* Витрина 4 стартовых шаблонов */}
        {railMode === "templates" ? (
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
                          onClick={() => setSelectedBlockId(blk.id)}
                          className={`group flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                            active
                              ? "border-[#2563EB] bg-[#1E2536] text-[#F3F4F6]"
                              : "border-[#272B33] bg-[#1E2128]/60 text-[#D1D5DB] hover:border-[#343A46]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-mono-num text-[10px] text-[#6B7280]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="truncate font-medium">
                              {blk.label[lang] || blk.label.ru}
                            </span>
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
                  <div className="flex flex-col gap-2">
                    {BLOCK_CATALOG.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        data-testid={`catalog-add-${item.type}`}
                        onClick={() => handleAddBlock(item.type)}
                        className="flex flex-col gap-1 rounded-lg border border-[#272B33] bg-[#1E2128] p-3 text-left transition-colors hover:border-[#2563EB] hover:bg-[#232834]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#F3F4F6]">
                            {item.name[lang]}
                          </span>
                          <Plus className="h-3.5 w-3.5 text-[#60A5FA]" />
                        </div>
                        <span className="text-[11px] leading-snug text-[#9CA3AF]">
                          {item.description[lang]}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {leftTab === "chrome" && (
                  <div className="rounded-lg border border-dashed border-[#343A46] bg-[#121418] p-4 text-center text-xs text-[#9CA3AF]">
                    {t(lang, "chromeEmpty")}
                  </div>
                )}
              </div>
            </aside>

            {/* КОЛОНКА 2: Центральный холст с независимой прокруткой */}
            <main
              data-testid="canvas-scroll-container"
              className="studio-scroll min-h-0 min-w-0 flex-1 bg-[#0E0F11] px-6 py-8"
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
                {activePage.blocks.map((blk, idx) => {
                  const isSelected = blk.id === selectedBlockId;
                  return (
                    <div
                      key={blk.id}
                      data-testid={`canvas-block-${blk.id}`}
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
                            disabled={idx === 0}
                            onClick={() => handleMoveBlock(blk.id, -1)}
                            title={t(lang, "moveUp")}
                            className="rounded p-1 hover:bg-[#252932] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activePage.blocks.length - 1}
                            onClick={() => handleMoveBlock(blk.id, 1)}
                            title={t(lang, "moveDown")}
                            className="rounded p-1 hover:bg-[#252932] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateBlock(blk.id)}
                            title={t(lang, "duplicate")}
                            className="rounded p-1 hover:bg-[#252932]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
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
                            title={t(lang, "aiTranslateBlock")}
                            className="rounded p-1 text-[#60A5FA] hover:bg-[#252932]"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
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
                        onInlineEdit={(field, val) => handleInlineEdit(blk.id, field, val)}
                      />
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

              <div className="studio-scroll min-h-0 flex-1 p-4">
                {!selectedBlock ? (
                  <p className="text-xs text-[#9CA3AF]">{t(lang, "noBlockSelected")}</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="rounded-lg border border-[#272B33] bg-[#1E2128] p-3">
                      <div className="text-[11px] font-medium text-[#9CA3AF]">
                        {selectedBlock.type.toUpperCase()}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-[#F3F4F6]">
                        {selectedBlock.label[lang] || selectedBlock.label.ru}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
