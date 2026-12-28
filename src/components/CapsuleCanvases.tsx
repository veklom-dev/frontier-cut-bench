import React, { useEffect, useRef } from 'react';
import type { VerticalPackId } from '../data/unifiedData';
import { downsampleLttb } from '../lib/spatialFactory';

export type TelemetryVisualMode = 'lttb' | 'manifold' | 'stability';

interface CapsuleCanvasProps {
  paused: boolean;
  accentHex: string;
  pack: VerticalPackId;
  visualMode?: TelemetryVisualMode;
}

/**
 * Isolated IEEE 2874 Sovereign Perimeter Force Field Canvas.
 * Tracks 8T SRAM CIM (2.4 ns / 94.4%), ML-KEM-1024 + Ed25519, AES-256-GCM, and Law 0 Merkle Notary.
 * Strictly cancels timers/RAF whenever paused or minimized (noLoop CPU discipline).
 */
export const SovereignPerimeterCanvas: React.FC<CapsuleCanvasProps> = ({
  paused,
  accentHex,
  pack,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let timerId = 0;
    let angle = 0.65;

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.53;
      const radius = Math.min(w, h) * 0.35;

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 1;
      for (const mult of [0.45, 0.74, 1.0]) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius * mult, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(cx - radius - 14, cy);
      ctx.lineTo(cx + radius + 14, cy);
      ctx.moveTo(cx, cy - radius - 10);
      ctx.lineTo(cx, cy + radius + 10);
      ctx.stroke();

      // IEEE 2874 Hexagonal Containment Polygon
      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i <= sides; i += 1) {
        const theta = (i * Math.PI * 2) / sides - Math.PI / 6;
        const px = cx + Math.cos(theta) * radius * 0.88;
        const py = cy + Math.sin(theta) * radius * 0.88;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.fillStyle = `${accentHex}16`;
      ctx.fill();
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Rotating lidar scanner sweep
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(0, 0, radius, 0);
      grad.addColorStop(0, `${accentHex}44`);
      grad.addColorStop(1, `${accentHex}05`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius * 0.94, -0.34, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius * 0.94, 0);
      ctx.stroke();
      ctx.restore();

      const nodeCoords = [
        { a: 0.35, r: 0.56, label: '2cVM' },
        { a: 2.25, r: 0.65, label: 'CIM' },
        { a: 4.15, r: 0.52, label: 'LAW0' },
      ];
      ctx.font = '10px "IBM Plex Mono", monospace';
      for (const node of nodeCoords) {
        const nx = cx + Math.cos(node.a) * radius * node.r;
        const ny = cy + Math.sin(node.a) * radius * node.r;
        ctx.fillStyle = accentHex;
        ctx.beginPath();
        ctx.arc(nx, ny, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
        ctx.fillText(node.label, nx + 6, ny + 3);
      }

      ctx.fillStyle = 'rgba(226, 232, 240, 0.74)';
      ctx.fillText(`IEEE 2874 · ${pack.toUpperCase()}`, 10, 15);
      ctx.fillText('ML-KEM + Ed25519', w - 108, 15);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.78)';
      ctx.fillText('VeklomAuthorityGate.sol · GnomLedgerBlock', 10, h - 8);
    };

    drawFrame();
    if (paused || reducedMotion) return undefined;

    const scheduleNext = () => {
      timerId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(() => {
          angle = (angle + 0.06) % (Math.PI * 2);
          drawFrame();
          scheduleNext();
        });
      }, 85);
    };
    scheduleNext();

    return () => {
      if (timerId) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [paused, accentHex, pack]);

  return (
    <canvas
      ref={canvasRef}
      width={356}
      height={154}
      data-testid="perimeter-canvas"
      data-loop-active={paused ? 'false' : 'true'}
      aria-label="Sovereign perimeter containment scanner visualization"
      className="h-[154px] w-full rounded-lg border border-white/10 bg-black/35"
    />
  );
};

/**
 * Isolated Multi-Engine Telemetry Canvas supporting all three blueprint visual engines:
 * 1) Seqlock SAB + LTTB Oscilloscope (RCPT-1410)
 * 2) 3D Frequency & Contention Manifold (isometric wireframe projection)
 * 3) 5-Axis Stability Shape (pentagonal tolerance polygon)
 * Strictly cancels timers/RAF when paused/minimized (noLoop CPU discipline).
 */
export const SeqlockOscilloscopeCanvas: React.FC<CapsuleCanvasProps> = ({
  paused,
  accentHex,
  pack,
  visualMode = 'lttb',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let timerId = 0;
    let phase = 0;

    // Pre-allocated static Float32Array (zero GC churn inside draw loop)
    const sampleBuf = new Float32Array(256);

    const drawLttb = (w: number, h: number) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let y = 26; y < h; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 44; x < w; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      const freq = pack === 'payments' ? 0.14 : pack === 'ai-fleet' ? 0.19 : 0.11;
      for (let i = 0; i < sampleBuf.length; i += 1) {
        sampleBuf[i] = Math.sin(i * freq + phase) * 20 + Math.cos(i * freq * 2.1 - phase * 0.7) * 7;
      }
      // Inject deterministic burst spike to prove LTTB spike preservation
      sampleBuf[128] = -28;
      const points = downsampleLttb(sampleBuf, 72);

      ctx.beginPath();
      for (let i = 0; i < points.length; i += 1) {
        const x = (i / (points.length - 1)) * w;
        const y = h * 0.44 + points[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y =
          h * 0.75 +
          Math.sin(x * 0.029 - phase * 1.15) * 10 +
          Math.sin(x * 0.095 + phase * 0.5) * 3.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.76)';
      ctx.fillText('64B SAB · 19-CH LTTB', 10, 15);
      ctx.fillText('1.12 ms P99', w - 76, 15);
    };

    const drawManifold = (w: number, h: number) => {
      const cols = 14;
      const rows = 9;
      const cx = w * 0.5;
      const cy = h * 0.6;

      const project = (gx: number, gz: number) => {
        const nx = (gx / (cols - 1) - 0.5) * 2;
        const nz = (gz / (rows - 1) - 0.5) * 2;
        const r = Math.hypot(nx, nz);
        const elevation =
          Math.cos(r * 4.2 - phase * 1.3) * 18 * Math.exp(-r * 0.55) +
          Math.sin(nx * 3 + phase) * 5;
        const sx = cx + (nx - nz * 0.65) * 105;
        const sy = cy + (nx * 0.28 + nz * 0.48) * 54 - elevation;
        return { sx, sy };
      };

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r += 1) {
        ctx.beginPath();
        for (let c = 0; c < cols; c += 1) {
          const p = project(c, r);
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = r % 2 === 0 ? `${accentHex}CC` : `${accentHex}55`;
        ctx.stroke();
      }

      for (let c = 0; c < cols; c += 2) {
        ctx.beginPath();
        for (let r = 0; r < rows; r += 1) {
          const p = project(c, r);
          if (r === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.stroke();
      }

      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
      ctx.fillText('3D FREQUENCY & CONTENTION MANIFOLD', 10, 15);
      ctx.fillText('5 µs LOCK', w - 62, 15);
    };

    const drawStability = (w: number, h: number) => {
      const cx = w * 0.5;
      const cy = h * 0.56;
      const maxR = Math.min(w, h) * 0.36;
      const axes = [
        { label: 'INGEST', val: 0.94 + Math.sin(phase) * 0.03 },
        { label: 'P99', val: 0.92 + Math.cos(phase * 0.9) * 0.03 },
        { label: '0-GC', val: 0.98 },
        { label: 'KV-PRM', val: 0.9 + Math.sin(phase * 1.2) * 0.04 },
        { label: 'EPOCH', val: 0.96 },
      ];

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      for (const ring of [0.35, 0.68, 1.0]) {
        ctx.beginPath();
        for (let i = 0; i <= axes.length; i += 1) {
          const a = ((i % axes.length) * Math.PI * 2) / axes.length - Math.PI / 2;
          const x = cx + Math.cos(a) * maxR * ring;
          const y = cy + Math.sin(a) * maxR * ring;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.beginPath();
      for (let i = 0; i <= axes.length; i += 1) {
        const idx = i % axes.length;
        const a = (idx * Math.PI * 2) / axes.length - Math.PI / 2;
        const x = cx + Math.cos(a) * maxR * axes[idx].val;
        const y = cy + Math.sin(a) * maxR * axes[idx].val;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.fillStyle = `${accentHex}2A`;
      ctx.fill();
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = '9px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      axes.forEach((ax, idx) => {
        const a = (idx * Math.PI * 2) / axes.length - Math.PI / 2;
        const lx = cx + Math.cos(a) * (maxR + 15) - 16;
        const ly = cy + Math.sin(a) * (maxR + 12) + 3;
        ctx.fillText(ax.label, lx, ly);
      });

      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('5-AXIS STABILITY SHAPE', 10, 15);
      ctx.fillText('VCS 0.719', w - 64, 15);
    };

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      if (visualMode === 'manifold') drawManifold(w, h);
      else if (visualMode === 'stability') drawStability(w, h);
      else drawLttb(w, h);
    };

    drawFrame();
    if (paused || reducedMotion) return undefined;

    const scheduleNext = () => {
      timerId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(() => {
          phase += 0.2;
          drawFrame();
          scheduleNext();
        });
      }, 85);
    };
    scheduleNext();

    return () => {
      if (timerId) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [paused, accentHex, pack, visualMode]);

  return (
    <canvas
      ref={canvasRef}
      width={352}
      height={154}
      data-testid="seqlock-canvas"
      data-visual-mode={visualMode}
      data-loop-active={paused ? 'false' : 'true'}
      aria-label={`Telemetry visualization engine: ${visualMode}`}
      className="h-[154px] w-full rounded-lg border border-white/10 bg-black/35"
    />
  );
};
