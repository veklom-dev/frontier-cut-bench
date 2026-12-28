import React from 'react';
import { Activity, Download, Shield } from 'lucide-react';
import { VERTICAL_PACKS, type VerticalPackId } from '../data/unifiedData';
import {
  DRAFTING_THEMES,
  OPERATOR_TIERS,
  type DraftingGridThemeId,
  type OperatorTierId,
} from '../lib/spatialFactory';

interface CommandTopBarProps {
  tier: OperatorTierId;
  onTierChange: (tier: OperatorTierId) => void;
  pack: VerticalPackId;
  onPackChange: (pack: VerticalPackId) => void;
  theme: DraftingGridThemeId;
  onThemeChange: (theme: DraftingGridThemeId) => void;
  mode: 'studio' | 'watch';
  onModeChange: (mode: 'studio' | 'watch') => void;
  systemEpoch: number;
  activePhaseLabel: string;
  onOpenGovernance: () => void;
  onExportBlueprint: () => void;
}

export const CommandTopBar: React.FC<CommandTopBarProps> = ({
  tier,
  onTierChange,
  pack,
  onPackChange,
  theme,
  onThemeChange,
  mode,
  onModeChange,
  systemEpoch,
  activePhaseLabel,
  onOpenGovernance,
  onExportBlueprint,
}) => {
  const themeSpec = DRAFTING_THEMES[theme];

  return (
    <header
      className={`sticky top-0 z-40 h-14 md:h-16 border-b ${themeSpec.borderClass}`}
      style={{ backgroundColor: `${themeSpec.baseHex}F5` }}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6">
        {/* Zone 1: Clean single-line brand wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <Shield className="h-4 w-4 shrink-0" style={{ color: themeSpec.accentHex }} aria-hidden="true" />
          <span className={`font-display text-base md:text-lg font-semibold tracking-tight whitespace-nowrap ${themeSpec.textPrimaryClass}`}>
            Veklom Command
          </span>
        </div>

        {/* Zone 2: 28-Second 3-Click Onboarding Controls (1. Role Tier -> 2. Pack/Grid -> 3. Flip to Live) */}
        <nav
          aria-label="Workstation controls"
          className="hidden lg:flex items-center gap-2 min-w-0"
        >
          <select
            aria-label="Operator role tier"
            value={tier}
            onChange={(e) => onTierChange(e.target.value as OperatorTierId)}
            className={`h-9 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 text-xs font-medium ${themeSpec.textPrimaryClass} focus:outline-none focus:ring-2 focus:ring-emerald-400/60`}
          >
            {Object.values(OPERATOR_TIERS).map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-slate-100">
                {t.shortLabel}
              </option>
            ))}
          </select>

          <select
            aria-label="Vertical pack"
            value={pack}
            onChange={(e) => onPackChange(e.target.value as VerticalPackId)}
            className={`h-9 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 text-xs font-medium ${themeSpec.textPrimaryClass} focus:outline-none focus:ring-2 focus:ring-emerald-400/60`}
          >
            {VERTICAL_PACKS.map((p) => (
              <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Drafting grid theme"
            value={theme}
            onChange={(e) => onThemeChange(e.target.value as DraftingGridThemeId)}
            className={`h-9 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 text-xs font-medium ${themeSpec.textPrimaryClass} focus:outline-none focus:ring-2 focus:ring-emerald-400/60`}
          >
            {Object.values(DRAFTING_THEMES).map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-slate-100">
                {t.name}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Operational mode"
            className={`flex items-center rounded-lg border ${themeSpec.borderClass} bg-black/25 p-0.5`}
          >
            <button
              type="button"
              onClick={() => onModeChange('watch')}
              className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'watch'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : `${themeSpec.textMutedClass} hover:text-white`
              }`}
            >
              Watch Mode
            </button>
            <button
              type="button"
              onClick={() => onModeChange('studio')}
              className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'studio'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : `${themeSpec.textMutedClass} hover:text-white`
              }`}
            >
              Studio (120m)
            </button>
          </div>
        </nav>

        {/* Zone 3: Live Epoch Readout + Runtime/Relay & Blueprint Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className={`hidden xl:flex items-center gap-1.5 text-xs font-mono tabular-nums ${themeSpec.textMutedClass} whitespace-nowrap`}>
            <span>Epoch {systemEpoch}</span>
            <span aria-hidden="true">/</span>
            <span className={themeSpec.textPrimaryClass}>{activePhaseLabel}</span>
          </div>

          <button
            type="button"
            onClick={onExportBlueprint}
            aria-label="Export workspace blueprint JSON"
            className={`hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 text-xs font-medium ${themeSpec.textPrimaryClass} hover:bg-white/10 transition-colors whitespace-nowrap shrink-0`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </button>

          <button
            type="button"
            onClick={onOpenGovernance}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-400 px-3 text-xs font-semibold text-slate-950 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            Runtime &amp; Relay
          </button>
        </div>
      </div>
    </header>
  );
};
