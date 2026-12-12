"use client";

import React, { useCallback, useRef, useState } from "react";
import { ALPHABET, normalizeShift } from "@/lib/crypto/caesar";
import { Minus, Plus, RotateCw } from "lucide-react";

interface CipherWheelProps {
  shift: number;
  onShiftChange: (shift: number) => void;
  activePlainIndex?: number | null;
  activeCipherIndex?: number | null;
  mode?: "encrypt" | "decrypt";
}

const STEP_ANGLE = 360 / 26;

export function CipherWheel({
  shift,
  onShiftChange,
  activePlainIndex = null,
  activeCipherIndex = null,
  mode = "encrypt",
}: CipherWheelProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [outerRotationDeg, setOuterRotationDeg] = useState(0);
  const [dragTarget, setDragTarget] = useState<"inner" | "outer" | null>(null);
  const dragStartRef = useRef<{
    startAngle: number;
    initialShift: number;
    initialOuterDeg: number;
  }>({ startAngle: 0, initialShift: 0, initialOuterDeg: 0 });

  const normalizedShift = normalizeShift(shift);
  const innerRotationDeg = outerRotationDeg - normalizedShift * STEP_ANGLE;

  const getPointerAngle = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  }, []);

  const handlePointerDown = (
    target: "inner" | "outer",
    e: React.PointerEvent<SVGGElement>
  ) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setDragTarget(target);
    dragStartRef.current = {
      startAngle: getPointerAngle(e.clientX, e.clientY),
      initialShift: normalizedShift,
      initialOuterDeg: outerRotationDeg,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragTarget) return;
    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    let delta = currentAngle - dragStartRef.current.startAngle;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;

    if (dragTarget === "inner") {
      const stepsDelta = Math.round(-delta / STEP_ANGLE);
      onShiftChange(normalizeShift(dragStartRef.current.initialShift + stepsDelta));
    } else {
      setOuterRotationDeg(dragStartRef.current.initialOuterDeg + delta);
    }
  };

  const handlePointerUp = () => {
    setDragTarget(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onShiftChange(normalizeShift(normalizedShift + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onShiftChange(normalizeShift(normalizedShift - 1));
    }
  };

  const letters = ALPHABET.split("");

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        tabIndex={0}
        role="slider"
        aria-label="Caesar cipher wheel shift selector"
        aria-valuemin={0}
        aria-valuemax={25}
        aria-valuenow={normalizedShift}
        aria-valuetext={`Shift ${normalizedShift}, A maps to ${ALPHABET[normalizedShift]}`}
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-[360px] rounded-2xl border border-slate-800/80 bg-slate-950/70 p-3 focus:outline-none"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 360 360"
          className="h-auto w-full touch-none select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Decorative concentric rings */}
          <circle
            cx="180"
            cy="180"
            r="164"
            fill="rgba(15, 23, 42, 0.7)"
            stroke="rgba(16, 185, 129, 0.25)"
            strokeWidth="1.5"
          />
          <circle
            cx="180"
            cy="180"
            r="122"
            fill="rgba(10, 16, 28, 0.92)"
            stroke="rgba(6, 182, 212, 0.35)"
            strokeWidth="1.5"
          />
          <circle
            cx="180"
            cy="180"
            r="74"
            fill="#070b12"
            stroke="rgba(245, 158, 11, 0.35)"
            strokeWidth="1.5"
          />

          {/* Outer Draggable Ring (Plaintext / Reference) */}
          <g
            transform={`rotate(${outerRotationDeg} 180 180)`}
            onPointerDown={(e) => handlePointerDown("outer", e)}
            className="cursor-grab active:cursor-grabbing"
          >
            <circle
              cx="180"
              cy="180"
              r="143"
              fill="none"
              stroke="transparent"
              strokeWidth="40"
            />
            {letters.map((letter, idx) => {
              const angleRad = ((idx * STEP_ANGLE - 90) * Math.PI) / 180;
              const x = 180 + 143 * Math.cos(angleRad);
              const y = 180 + 143 * Math.sin(angleRad);
              const isHighlighted = activePlainIndex === idx;
              return (
                <g key={`outer-${letter}`}>
                  {isHighlighted && (
                    <circle
                      cx={x}
                      cy={y}
                      r="13"
                      fill="rgba(16, 185, 129, 0.25)"
                      stroke="#10b981"
                      strokeWidth="1.5"
                    />
                  )}
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${-outerRotationDeg} ${x} ${y})`}
                    className={`font-mono text-[13px] font-bold ${
                      isHighlighted ? "fill-emerald-300" : "fill-slate-200"
                    }`}
                  >
                    {letter}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Inner Draggable Ring (Ciphertext) */}
          <g
            transform={`rotate(${innerRotationDeg} 180 180)`}
            onPointerDown={(e) => handlePointerDown("inner", e)}
            className="cursor-grab active:cursor-grabbing"
          >
            <circle
              cx="180"
              cy="180"
              r="98"
              fill="none"
              stroke="transparent"
              strokeWidth="42"
            />
            {letters.map((letter, idx) => {
              const angleRad = ((idx * STEP_ANGLE - 90) * Math.PI) / 180;
              const x = 180 + 98 * Math.cos(angleRad);
              const y = 180 + 98 * Math.sin(angleRad);
              const isHighlighted = activeCipherIndex === idx;
              return (
                <g key={`inner-${letter}`}>
                  {isHighlighted && (
                    <circle
                      cx={x}
                      cy={y}
                      r="12"
                      fill="rgba(6, 182, 212, 0.28)"
                      stroke="#06b6d4"
                      strokeWidth="1.5"
                    />
                  )}
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${-innerRotationDeg} ${x} ${y})`}
                    className={`font-mono text-[12px] font-bold ${
                      isHighlighted ? "fill-cyan-200" : "fill-cyan-400/90"
                    }`}
                  >
                    {letter}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Center Readout */}
          <text
            x="180"
            y="164"
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[10px] tracking-widest uppercase"
          >
            SHIFT (K)
          </text>
          <text
            x="180"
            y="190"
            textAnchor="middle"
            className="fill-amber-400 font-mono text-[28px] font-bold"
          >
            +{normalizedShift}
          </text>
          <text
            x="180"
            y="214"
            textAnchor="middle"
            className="fill-emerald-300 font-mono text-[11px]"
          >
            {mode === "encrypt"
              ? `A → ${ALPHABET[normalizedShift]}`
              : `${ALPHABET[normalizedShift]} → A`}
          </text>
        </svg>
        <p className="mt-1 text-center font-mono text-[11px] text-slate-400">
          Drag either ring or use Left/Right arrow keys
        </p>
      </div>

      {/* Tactile Fine Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onShiftChange(normalizeShift(normalizedShift - 1))}
          aria-label="Decrease Caesar shift"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-slate-500"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          Shift -1
        </button>
        <input
          type="range"
          min={0}
          max={25}
          value={normalizedShift}
          aria-label="Caesar shift slider"
          onChange={(e) => onShiftChange(Number(e.target.value))}
          className="w-36 accent-amber-400"
        />
        <button
          type="button"
          onClick={() => onShiftChange(normalizeShift(normalizedShift + 1))}
          aria-label="Increase Caesar shift"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-slate-500"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Shift +1
        </button>
        <button
          type="button"
          onClick={() => setOuterRotationDeg(0)}
          aria-label="Align outer ring to top"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono text-[11px] text-slate-400 hover:text-slate-200"
        >
          <RotateCw className="h-3 w-3" aria-hidden="true" />
          Align
        </button>
      </div>
    </div>
  );
}
