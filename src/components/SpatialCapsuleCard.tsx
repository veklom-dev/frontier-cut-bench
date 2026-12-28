import React, { useRef } from 'react';
import {
  Copy,
  GripHorizontal,
  Link2,
  Lock,
  Maximize2,
  Minimize2,
  Repeat2,
  X,
} from 'lucide-react';
import {
  canDeleteOrHideCapsule,
  type CapsuleInstance,
  type DraftingGridTheme,
} from '../lib/spatialFactory';

interface SpatialCapsuleCardProps {
  capsule: CapsuleInstance;
  themeSpec: DraftingGridTheme;
  isDesktop: boolean;
  isDragging: boolean;
  tool: 'move' | 'annotate';
  wireSourceId: string | null;
  onWirePortClick: (capsuleId: string) => void;
  onStartDrag: (capsuleId: string, clientX: number, clientY: number) => void;
  onFlipSlot: (capsuleId: string) => void;
  onToggleMinimize: (capsuleId: string) => void;
  onClone: (capsuleId: string) => void;
  onHide: (capsuleId: string) => void;
  onContextMenu: (e: React.MouseEvent, capsuleId: string) => void;
  children: React.ReactNode;
}

export const SpatialCapsuleCard: React.FC<SpatialCapsuleCardProps> = ({
  capsule,
  themeSpec,
  isDesktop,
  isDragging,
  tool,
  wireSourceId,
  onWirePortClick,
  onStartDrag,
  onFlipSlot,
  onToggleMinimize,
  onClone,
  onHide,
  onContextMenu,
  children,
}) => {
  const longPressTimerRef = useRef<number | null>(null);
  const canRemove = canDeleteOrHideCapsule(capsule);
  const isWireOrigin = wireSourceId === capsule.id;

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleHeaderPointerDown = (e: React.PointerEvent) => {
    if (!isDesktop || tool !== 'move' || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    onStartDrag(capsule.id, e.clientX, e.clientY);
  };

  // ~0.3s long-press grab anywhere on card body (excluding interactive inputs/buttons)
  const handleBodyPointerDown = (e: React.PointerEvent) => {
    if (!isDesktop || tool !== 'move' || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select, textarea, a, pre')) return;
    const startX = e.clientX;
    const startY = e.clientY;
    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      onStartDrag(capsule.id, startX, startY);
      longPressTimerRef.current = null;
    }, 300);
  };

  const positionStyle: React.CSSProperties | undefined = isDesktop
    ? {
        position: 'absolute',
        left: capsule.x,
        top: capsule.y,
        width: capsule.width,
        height: capsule.minimized ? 52 : capsule.height,
        zIndex: isDragging ? 35 : capsule.zone === 1 ? 18 : 12,
      }
    : undefined;

  return (
    <section
      data-testid={`capsule-${capsule.id}`}
      data-zone={capsule.zone}
      data-slot={capsule.slot}
      data-minimized={capsule.minimized ? 'true' : 'false'}
      aria-label={capsule.title}
      onContextMenu={(e) => onContextMenu(e, capsule.id)}
      onPointerDown={handleBodyPointerDown}
      onPointerUp={clearLongPress}
      onPointerLeave={clearLongPress}
      onPointerCancel={clearLongPress}
      style={positionStyle}
      className={`flex flex-col overflow-hidden rounded-xl border ${
        isWireOrigin ? 'border-amber-400 ring-2 ring-amber-400/50' : themeSpec.borderClass
      } ${themeSpec.surfaceClass} transition-shadow ${
        isDragging ? 'ring-2 ring-emerald-400/70 shadow-2xl' : 'shadow-lg'
      } ${!isDesktop ? 'w-full' : ''}`}
    >
      {/* Single-row Capsule Header */}
      <div
        onPointerDown={handleHeaderPointerDown}
        className={`flex h-[52px] shrink-0 items-center justify-between gap-2 border-b ${
          capsule.minimized ? 'border-transparent' : themeSpec.borderClass
        } px-3.5 select-none ${isDesktop && tool === 'move' ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <GripHorizontal
            className={`h-3.5 w-3.5 shrink-0 ${themeSpec.textMutedClass}`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2 className={`truncate font-display text-sm font-semibold leading-tight ${themeSpec.textPrimaryClass}`}>
              {capsule.title}
            </h2>
            <div className={`flex items-center gap-1.5 text-[11px] leading-none mt-0.5 ${themeSpec.textMutedClass}`}>
              {capsule.zone === 1 ? (
                <span className="inline-flex items-center gap-1 text-amber-300/90">
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  Zone 1 · Pinned
                </span>
              ) : (
                <span>Zone {capsule.zone}</span>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono">Slot {capsule.slot}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isDesktop && (
            <button
              type="button"
              onClick={() => onWirePortClick(capsule.id)}
              aria-label={`Wire orthogonal bus for ${capsule.title}`}
              title={
                isWireOrigin
                  ? 'Select a destination capsule to pin orthogonal bus'
                  : wireSourceId
                    ? 'Click to complete orthogonal bus wire'
                    : 'Wire orthogonal bus to another capsule'
              }
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                isWireOrigin
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : wireSourceId
                    ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200 hover:bg-emerald-400/25'
                    : `${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:bg-white/10 hover:text-white`
              }`}
            >
              <Link2 className="h-3 w-3" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onFlipSlot(capsule.id)}
            aria-label={`Flip Slot A/B for ${capsule.title}`}
            title="Flip Slot A / Slot B"
            className={`inline-flex h-7 items-center gap-1 rounded-md border ${themeSpec.borderClass} bg-black/25 px-2 text-[11px] font-mono ${themeSpec.textPrimaryClass} hover:bg-white/10 transition-colors whitespace-nowrap`}
          >
            <Repeat2 className="h-3 w-3" aria-hidden="true" />
            {capsule.slot}
          </button>

          <button
            type="button"
            onClick={() => onClone(capsule.id)}
            aria-label={`Clone ${capsule.title}`}
            title="Clone capsule"
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:bg-white/10 hover:text-white transition-colors`}
          >
            <Copy className="h-3 w-3" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onToggleMinimize(capsule.id)}
            aria-label={`${capsule.minimized ? 'Expand' : 'Minimize'} ${capsule.title}`}
            title={capsule.minimized ? 'Expand capsule' : 'Minimize capsule (noLoop)'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:bg-white/10 hover:text-white transition-colors`}
          >
            {capsule.minimized ? (
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Minimize2 className="h-3 w-3" aria-hidden="true" />
            )}
          </button>

          {canRemove && (
            <button
              type="button"
              onClick={() => onHide(capsule.id)}
              aria-label={`Hide ${capsule.title}`}
              title="Hide capsule"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:bg-rose-500/20 hover:text-rose-200 transition-colors`}
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Capsule Content Body */}
      {!capsule.minimized && (
        <div className="flex-1 overflow-y-auto p-3.5 text-xs">{children}</div>
      )}
    </section>
  );
};
