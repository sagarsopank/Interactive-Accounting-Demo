import React, { useRef, useState } from 'react';
import { Check, Copy, Crosshair, X } from 'lucide-react';
import { computeHotspotFromDrag, formatHotspotSnippet } from '../utils/demoEngine';
import type { HotspotRect } from '../types/demo';

interface HotspotPickerOverlayProps {
  onClose: () => void;
}

export const HotspotPickerOverlay: React.FC<HotspotPickerOverlayProps> = ({ onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [rect, setRect] = useState<HotspotRect | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-picker-hud="true"]')) {
      return;
    }
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const x = e.clientX - bounds.left;
    const y = e.clientY - bounds.top;
    setStartPoint({ x, y });
    setDragging(true);
    setCopied(false);
    setRect({ top: (y / bounds.height) * 100, left: (x / bounds.width) * 100, width: 0, height: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !startPoint) return;
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const next = computeHotspotFromDrag(
      startPoint.x,
      startPoint.y,
      e.clientX - bounds.left,
      e.clientY - bounds.top,
      bounds.width,
      bounds.height,
    );
    setRect(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleCopy = async () => {
    if (!rect) return;
    const snippet = formatHotspotSnippet(rect);
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: copy failed (e.g. non-secure context); leave snippet visible for manual copy.
    }
  };

  const snippetText = rect ? formatHotspotSnippet(rect) : '';

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="absolute inset-0 z-30 bg-[#0f172a]/12 cursor-crosshair select-none"
      data-testid="hotspot-picker-overlay"
    >
      {/* Drawn selection rectangle */}
      {rect && rect.width > 0.2 && rect.height > 0.2 && (
        <div
          style={{
            top: `${rect.top}%`,
            left: `${rect.left}%`,
            width: `${rect.width}%`,
            height: `${rect.height}%`,
          }}
          className="pointer-events-none absolute border-2 border-dashed border-rose-500 bg-rose-500/15"
        >
          <span className="absolute -top-5 left-0 font-mono text-[10px] font-semibold bg-rose-600 text-white px-1.5 py-0.5 rounded whitespace-nowrap tabular-nums">
            {rect.width.toFixed(1)}% × {rect.height.toFixed(1)}%
          </span>
        </div>
      )}

      {/* Floating coordinate readout HUD */}
      <div
        data-picker-hud="true"
        className="absolute top-3 right-3 bg-white border border-slate-300 shadow-lg rounded-xl px-3.5 py-2.5 flex items-center gap-3 text-[12px] text-slate-800 max-w-[92%]"
      >
        <div className="flex items-center gap-1.5 shrink-0 font-semibold text-rose-700">
          <Crosshair className="w-4 h-4" aria-hidden="true" />
          <span>Hotspot Picker</span>
        </div>

        <div className="h-4 w-px bg-slate-200 shrink-0" />

        {rect && rect.width > 0.2 ? (
          <code className="font-mono text-[11px] bg-slate-100 px-2 py-1 rounded text-slate-800 truncate max-w-[340px]">
            {snippetText}
          </code>
        ) : (
          <span className="text-slate-500 whitespace-nowrap">
            Click &amp; drag anywhere on the screen to capture % coordinates
          </span>
        )}

        {rect && rect.width > 0.2 && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0891b2] hover:bg-[#0e7490] text-white font-semibold text-[11px] whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Hotspot Picker Mode"
          className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
