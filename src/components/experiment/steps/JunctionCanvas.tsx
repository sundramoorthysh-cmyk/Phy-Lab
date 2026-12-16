import React, { useEffect, useRef } from 'react';
import { BiasMode, SimulationResult } from '../../../types/lab';

interface JunctionCanvasProps {
  biasMode: BiasMode;
  result: SimulationResult;
  temperatureK: number;
}

interface Carrier {
  x: number; // normalized 0..1 across crystal
  y: number; // normalized 0..1
  type: 'hole' | 'electron';
  vx: number;
  vy: number;
}

export const JunctionCanvas: React.FC<JunctionCanvasProps> = ({
  biasMode,
  result,
  temperatureK,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ biasMode, result, temperatureK });
  stateRef.current = { biasMode, result, temperatureK };

  const carriersRef = useRef<Carrier[]>([]);

  useEffect(() => {
    // Initialize 26 holes (left P-side) and 26 electrons (right N-side)
    const initial: Carrier[] = [];
    for (let i = 0; i < 26; i++) {
      initial.push({
        x: 0.05 + Math.random() * 0.36,
        y: 0.14 + Math.random() * 0.72,
        type: 'hole',
        vx: (Math.random() - 0.5) * 0.002,
        vy: (Math.random() - 0.5) * 0.002,
      });
    }
    for (let i = 0; i < 26; i++) {
      initial.push({
        x: 0.59 + Math.random() * 0.36,
        y: 0.14 + Math.random() * 0.72,
        type: 'electron',
        vx: (Math.random() - 0.5) * 0.002,
        vy: (Math.random() - 0.5) * 0.002,
      });
    }
    carriersRef.current = initial;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;

    const renderFrame = () => {
      const { biasMode: mode, result: res, temperatureK: temp } = stateRef.current;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, rect.width);
      const height = Math.max(210, rect.height);

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Compute normalized depletion width fraction (0.045..0.38 of crystal width)
      const depFraction = Math.min(0.4, Math.max(0.04, res.depletionWidthUm / 6.5));
      const junctionX = width * 0.5;
      const depHalfPx = (width * depFraction) / 2;
      const depLeft = junctionX - depHalfPx;
      const depRight = junctionX + depHalfPx;

      // Backgrounds for P-type and N-type regions
      ctx.fillStyle = '#eff6ff'; // subtle cool blue tint for P-region
      ctx.fillRect(0, 0, junctionX, height);
      ctx.fillStyle = '#f0fdfa'; // subtle teal tint for N-region
      ctx.fillRect(junctionX, 0, width - junctionX, height);

      // Depletion region shading
      ctx.fillStyle = res.isBreakdown ? 'rgba(220, 38, 38, 0.10)' : 'rgba(15, 41, 74, 0.08)';
      ctx.fillRect(depLeft, 0, depRight - depLeft, height);

      // Depletion boundary dashed lines
      ctx.strokeStyle = res.isBreakdown ? '#dc2626' : '#0f294a';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(depLeft, 28);
      ctx.lineTo(depLeft, height - 24);
      ctx.moveTo(depRight, 28);
      ctx.lineTo(depRight, height - 24);
      ctx.stroke();
      ctx.setLineDash([]);

      // Metallurgical junction center hairline
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(junctionX, 28);
      ctx.lineTo(junctionX, height - 24);
      ctx.stroke();

      // Fixed Space-Charge Ions inside Depletion Layer
      const rows = 4;
      const cols = Math.max(1, Math.min(4, Math.floor(depHalfPx / 20)));
      for (let r = 0; r < rows; r++) {
        const iy = 48 + (r / (rows - 1)) * (height - 96);
        for (let c = 0; c < cols; c++) {
          const offset = ((c + 0.5) / cols) * (depHalfPx - 6);
          // P-side fixed negative acceptor ions (-)
          const px = junctionX - offset;
          ctx.fillStyle = 'rgba(37, 99, 235, 0.18)';
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, iy, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1e3a8a';
          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('−', px, iy);

          // N-side fixed positive donor ions (+)
          const nx = junctionX + offset;
          ctx.fillStyle = 'rgba(13, 148, 136, 0.18)';
          ctx.strokeStyle = '#0d9488';
          ctx.beginPath();
          ctx.arc(nx, iy, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#115e59';
          ctx.fillText('+', nx, iy);
        }
      }

      // Electric Field vector E0 inside depletion zone (N -> P)
      if (depHalfPx > 14) {
        const ey = height * 0.5;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(depRight - 6, ey);
        ctx.lineTo(depLeft + 8, ey);
        ctx.stroke();
        // arrowhead pointing left (N -> P)
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(depLeft + 4, ey);
        ctx.lineTo(depLeft + 11, ey - 3.5);
        ctx.lineTo(depLeft + 11, ey + 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#334155';
        ctx.fillText('E_bi', junctionX, ey - 10);
      }

      // Carrier kinematics driven by real diode current & thermal agitation
      const absCurrentMa = Math.abs(res.diodeCurrentA) * 1000;
      const thermalJitter = 0.0008 * (temp / 300);
      const isConductingFwd = mode === 'forward' && absCurrentMa > 0.15;
      const flowSpeed = isConductingFwd
        ? Math.min(0.011, 0.0018 + Math.log1p(absCurrentMa) * 0.0022)
        : res.isBreakdown
        ? Math.min(0.012, 0.003 + Math.log1p(absCurrentMa) * 0.0025)
        : 0;

      const depLeftNorm = 0.5 - depFraction / 2;
      const depRightNorm = 0.5 + depFraction / 2;

      for (const c of carriersRef.current) {
        if (!prefersReduced) {
          c.vx += (Math.random() - 0.5) * thermalJitter;
          c.vy += (Math.random() - 0.5) * thermalJitter;
          c.vx *= 0.92;
          c.vy *= 0.92;

          if (c.type === 'hole') {
            if (isConductingFwd) {
              // Majority holes flow P -> N (left to right)
              c.x += flowSpeed + c.vx;
              if (c.x > 0.95) c.x = 0.04;
            } else if (res.isBreakdown) {
              // Avalanche carriers sweep across toward P-contact (right to left)
              c.x -= flowSpeed * 0.8 + c.vx;
              if (c.x < 0.04) c.x = 0.92;
            } else {
              // Confined to P-region outside depletion boundary
              c.x += c.vx;
              if (c.x < 0.04) c.x = 0.04;
              if (c.x > depLeftNorm - 0.02) c.x = depLeftNorm - 0.025;
            }
          } else {
            if (isConductingFwd) {
              // Majority electrons flow N -> P (right to left)
              c.x -= flowSpeed + c.vx;
              if (c.x < 0.05) c.x = 0.96;
            } else if (res.isBreakdown) {
              // Avalanche electrons sweep toward N-contact (left to right)
              c.x += flowSpeed * 0.8 + c.vx;
              if (c.x > 0.96) c.x = 0.08;
            } else {
              // Confined to N-region outside depletion boundary
              c.x += c.vx;
              if (c.x > 0.96) c.x = 0.96;
              if (c.x < depRightNorm + 0.02) c.x = depRightNorm + 0.025;
            }
          }

          c.y += c.vy;
          if (c.y < 0.16) c.y = 0.16;
          if (c.y > 0.84) c.y = 0.84;
        }

        const cx = c.x * width;
        const cy = c.y * height;

        if (c.type === 'hole') {
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 8px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('h', cx, cy + 0.5);
        } else {
          ctx.fillStyle = '#0f294a';
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#5eead4';
          ctx.font = '700 8px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('e', cx, cy + 0.5);
        }
      }

      // Labels Header & Footer
      ctx.fillStyle = '#1e3a8a';
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('P-Type (Holes)', 12, 16);

      ctx.fillStyle = '#115e59';
      ctx.textAlign = 'right';
      ctx.fillText('N-Type (Electrons)', width - 12, 16);

      ctx.fillStyle = res.isBreakdown ? '#b91c1c' : '#0f294a';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `W = ${res.depletionWidthUm.toFixed(2)} µm`,
        junctionX,
        height - 10
      );

      ctx.restore();
      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
      <div className="px-3.5 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-800">
          Microscopic P-N Junction Carrier & Depletion Layer View
        </span>
        <div className="flex items-center gap-3 text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" /> Holes (h⁺)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0f294a] inline-block" /> Electrons (e⁻)
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-[220px] block"
        aria-label="Live P-N junction semiconductor depletion layer and carrier diffusion simulation"
      />
    </div>
  );
};
