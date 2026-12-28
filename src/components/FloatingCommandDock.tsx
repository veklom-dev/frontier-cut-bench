import React, { useRef, useState } from 'react';
import {
  Eraser,
  Hand,
  Pencil,
  Plus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  INK_COLORS,
  type CapsuleInstance,
  type CapsuleKind,
  type InkColorId,
} from '../lib/spatialFactory';

interface FloatingCommandDockProps {
  tool: 'move' | 'annotate';
  onToolChange: (tool: 'move' | 'annotate') => void;
  inkColor: InkColorId;
  onInkColorChange: (ink: InkColorId) => void;
  annotationCount: number;
  onClearAnnotations: () => void;
  capsules: CapsuleInstance[];
  onRestoreOrClone: (kind: CapsuleKind) => void;
  onResetLayout: () => void;
  onImportBlueprintText: (raw: string) => void;
  importError: string | null;
}

const SPAWN_CATALOG: Array<{ kind: CapsuleKind; label: string }> = [
  { kind: 'cap-apps-script', label: 'Partner Companion Bridge' },
  { kind: 'cap-ledger', label: 'REST / GET & Receipt Ledger' },
  { kind: 'cap-perimeter', label: 'Sovereign Perimeter Field' },
  { kind: 'cap-seqlock', label: 'Seqlock / Manifold / 5-Axis' },
  { kind: 'cap-lease-pqc', label: 'Dual-Lease, PQC & Governance' },
];

export const FloatingCommandDock: React.FC<FloatingCommandDockProps> = ({
  tool,
  onToolChange,
  inkColor,
  onInkColorChange,
  annotationCount,
  onClearAnnotations,
  capsules,
  onRestoreOrClone,
  onResetLayout,
  onImportBlueprintText,
  importError,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hiddenCount = capsules.filter((c) => c.hidden).length;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBlueprintText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="relative z-30 flex flex-col items-center lg:fixed lg:bottom-5 lg:left-1/2 lg:-translate-x-1/2">
      {menuOpen && (
        <div
          role="menu"
          aria-label="Spawn or restore spatial capsules"
          className="mb-2 w-72 rounded-xl border border-white/15 bg-[#0D1724] p-3 text-slate-100 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between px-1 text-xs font-medium text-slate-300">
            <span>Add or Restore Capsule</span>
            {hiddenCount > 0 && (
              <span className="font-mono text-emerald-300">{hiddenCount} hidden</span>
            )}
          </div>
          <div className="space-y-1">
            {SPAWN_CATALOG.map((item) => {
              const hiddenMatch = capsules.find((c) => c.kind === item.kind && c.hidden);
              return (
                <button
                  key={item.kind}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onRestoreOrClone(item.kind);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/10"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-emerald-300">
                    {hiddenMatch ? 'Restore' : 'Spawn'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {importError && (
        <div className="mb-2 rounded-lg border border-rose-400/40 bg-rose-950/90 px-3 py-1.5 text-xs text-rose-200">
          {importError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0B151D]/95 px-2.5 py-1.5 text-slate-100 shadow-2xl">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label="Add or restore capsule"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-400 px-3 text-xs font-semibold text-slate-950 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Capsule
        </button>

        <div className="h-5 w-px bg-white/12" aria-hidden="true" />

        <div role="group" aria-label="Canvas pointer tool" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToolChange('move')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tool === 'move' ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Hand className="h-3.5 w-3.5" aria-hidden="true" />
            Move
          </button>
          <button
            type="button"
            onClick={() => onToolChange('annotate')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tool === 'annotate' ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Annotate
          </button>
        </div>

        {tool === 'annotate' && (
          <>
            <div className="h-5 w-px bg-white/12" aria-hidden="true" />
            <div role="group" aria-label="Pencil ink color" className="flex items-center gap-1.5 px-1">
              {INK_COLORS.map((ink) => (
                <button
                  key={ink.id}
                  type="button"
                  onClick={() => onInkColorChange(ink.id)}
                  aria-label={`Select ${ink.name} ink`}
                  aria-pressed={inkColor === ink.id}
                  className={`h-5 w-5 rounded-full transition-transform ${
                    inkColor === ink.id ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0B151D]' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: ink.hex }}
                />
              ))}
            </div>
          </>
        )}

        {annotationCount > 0 && (
          <button
            type="button"
            onClick={onClearAnnotations}
            aria-label="Clear annotations"
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-amber-300 hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Clear ({annotationCount})
          </button>
        )}

        <div className="h-5 w-px bg-white/12" aria-hidden="true" />

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Import workspace blueprint JSON"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          Import
        </button>

        <button
          type="button"
          onClick={onResetLayout}
          aria-label="Reset drafting grid layout"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Grid
        </button>
      </div>
    </div>
  );
};
