"use client";

import { useEffect, useRef, useState } from "react";

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface GapTrack {
  left: number;
  top: number;
  width: number;
  height: number;
  orientation: "col" | "row";
}

interface GapOverlayData {
  childBoxes: RectBox[];
  colGaps: GapTrack[];
  rowGaps: GapTrack[];
}

interface DevToolsGapGridProps {
  showGap: boolean;
  gapPx: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const GAP_HATCH =
  "repeating-linear-gradient(-45deg, rgba(168,85,247,0.34) 0px, rgba(168,85,247,0.34) 4px, rgba(168,85,247,0.10) 4px, rgba(168,85,247,0.10) 8px)";

function computeGapOverlay(gridEl: HTMLDivElement): GapOverlayData {
  const gridRect = gridEl.getBoundingClientRect();
  const childElements = Array.from(gridEl.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement
  );

  const childBoxes: RectBox[] = childElements
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left - gridRect.left,
        top: r.top - gridRect.top,
        right: r.right - gridRect.left,
        bottom: r.bottom - gridRect.top,
        width: r.width,
        height: r.height,
      };
    })
    .filter((b) => b.width > 0 && b.height > 0);

  if (childBoxes.length < 2) {
    return { childBoxes, colGaps: [], rowGaps: [] };
  }

  // Группируем дочерние элементы в строки по пересечению по вертикали
  const sortedByTop = [...childBoxes].sort((a, b) => a.top - b.top || a.left - b.left);
  const rows: Array<{ minTop: number; maxBottom: number; items: RectBox[] }> = [];

  for (const box of sortedByTop) {
    const existingRow = rows.find(
      (row) =>
        Math.abs(row.minTop - box.top) <= 8 ||
        (box.top < row.maxBottom - 2 && box.bottom > row.minTop + 2)
    );
    if (existingRow) {
      existingRow.items.push(box);
      existingRow.minTop = Math.min(existingRow.minTop, box.top);
      existingRow.maxBottom = Math.max(existingRow.maxBottom, box.bottom);
    } else {
      rows.push({ minTop: box.top, maxBottom: box.bottom, items: [box] });
    }
  }

  rows.sort((a, b) => a.minTop - b.minTop);

  // Вертикальные коридоры column-gap между соседними элементами строки
  const colGaps: GapTrack[] = [];
  for (const row of rows) {
    const ordered = [...row.items].sort((a, b) => a.left - b.left);
    for (let i = 0; i < ordered.length - 1; i += 1) {
      const cur = ordered[i];
      const next = ordered[i + 1];
      const gapW = next.left - cur.right;
      if (gapW >= 1) {
        const left = cur.right;
        const top = row.minTop;
        const bottom = row.maxBottom;
        const match = colGaps.find(
          (g) => Math.abs(g.left - left) <= 2 && Math.abs(g.width - gapW) <= 2
        );
        if (match) {
          const newTop = Math.min(match.top, top);
          const newBottom = Math.max(match.top + match.height, bottom);
          match.top = newTop;
          match.height = newBottom - newTop;
        } else {
          colGaps.push({
            left,
            top,
            width: gapW,
            height: bottom - top,
            orientation: "col",
          });
        }
      }
    }
  }

  // Горизонтальные коридоры row-gap между соседними строками
  const rowGaps: GapTrack[] = [];
  for (let i = 0; i < rows.length - 1; i += 1) {
    const rowA = rows[i];
    const rowB = rows[i + 1];
    const gapH = rowB.minTop - rowA.maxBottom;
    if (gapH >= 1) {
      rowGaps.push({
        left: 0,
        top: rowA.maxBottom,
        width: gridRect.width,
        height: gapH,
        orientation: "row",
      });
    }
  }

  return { childBoxes, colGaps, rowGaps };
}

export function DevToolsGapGrid({
  showGap,
  gapPx,
  className,
  style,
  children,
}: DevToolsGapGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [overlay, setOverlay] = useState<GapOverlayData>({
    childBoxes: [],
    colGaps: [],
    rowGaps: [],
  });

  useEffect(() => {
    if (!showGap) return;
    const el = gridRef.current;
    if (!el) return;

    const measure = () => {
      setOverlay(computeGapOverlay(el));
    };

    measure();
    const rafId = requestAnimationFrame(measure);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(el);
      for (const child of Array.from(el.children)) {
        ro.observe(child);
      }
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [showGap, gapPx, className, style]);

  return (
    <div className="relative">
      <div ref={gridRef} className={className} style={style}>
        {children}
      </div>

      {showGap && (
        <div
          data-testid="devtools-overlay"
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30"
        >
          {/* Тонкая пунктирная обводка самих элементов (без заливки) */}
          {overlay.childBoxes.map((b, idx) => (
            <div
              key={`cell-${idx}`}
              style={{
                left: `${b.left}px`,
                top: `${b.top}px`,
                width: `${b.width}px`,
                height: `${b.height}px`,
                border: "1px dashed rgba(168, 85, 247, 0.5)",
              }}
              className="absolute"
            />
          ))}

          {/* Вертикальные коридоры column-gap */}
          {overlay.colGaps.map((g, idx) => (
            <div
              key={`col-${idx}`}
              data-testid="devtools-gap-track"
              style={{
                left: `${g.left}px`,
                top: `${g.top}px`,
                width: `${g.width}px`,
                height: `${g.height}px`,
                backgroundImage: GAP_HATCH,
                borderLeft: "1px dashed #A855F7",
                borderRight: "1px dashed #A855F7",
              }}
              className="absolute flex items-center justify-center"
            >
              <div className="relative flex w-full items-center justify-center">
                <span className="h-[1.5px] w-full bg-[#A855F7]" />
                <span className="font-mono-num absolute whitespace-nowrap rounded bg-[#9333EA] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                  {Math.round(g.width)}px
                </span>
              </div>
            </div>
          ))}

          {/* Горизонтальные коридоры row-gap */}
          {overlay.rowGaps.map((g, idx) => (
            <div
              key={`row-${idx}`}
              data-testid="devtools-gap-track"
              style={{
                left: `${g.left}px`,
                top: `${g.top}px`,
                width: `${g.width}px`,
                height: `${g.height}px`,
                backgroundImage: GAP_HATCH,
                borderTop: "1px dashed #A855F7",
                borderBottom: "1px dashed #A855F7",
              }}
              className="absolute flex items-center justify-center"
            >
              <div className="relative flex h-full items-center justify-center">
                <span className="w-[1.5px] h-full bg-[#A855F7]" />
                <span className="font-mono-num absolute whitespace-nowrap rounded bg-[#9333EA] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                  {Math.round(g.height)}px
                </span>
              </div>
            </div>
          ))}

          {/* Fallback-бейдж, если в сетке всего 1 элемент */}
          {overlay.colGaps.length === 0 && overlay.rowGaps.length === 0 && (
            <span className="font-mono-num absolute right-0 -top-6 whitespace-nowrap rounded bg-[#9333EA] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              gap: {gapPx}px
            </span>
          )}
        </div>
      )}
    </div>
  );
}
