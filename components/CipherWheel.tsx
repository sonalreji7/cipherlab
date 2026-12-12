"use client";

import React, { useCallback, useRef, useState } from "react";
import { ALPHABET, normalizeShift } from "@/lib/crypto/caesar";
import { useTheme } from "@/lib/theme";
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
  const { theme } = useTheme();
  const isDark = theme === "dark";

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
        className="relative w-full max-w-[360px] rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm focus:outline-none dark:border-slate-800/80 dark:bg-slate-950/75 transition-colors"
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
            fill={isDark ? "rgba(15, 23, 42, 0.8)" : "rgba(241, 245, 255, 0.95)"}
            stroke={isDark ? "rgba(129, 140, 248, 0.35)" : "rgba(79, 70, 229, 0.35)"}
            strokeWidth="1.5"
          />
          <circle
            cx="180"
            cy="180"
            r="122"
            fill={isDark ? "rgba(10, 15, 29, 0.96)" : "rgba(255, 255, 255, 0.98)"}
            stroke={isDark ? "rgba(45, 212, 191, 0.42)" : "rgba(13, 148, 136, 0.38)"}
            strokeWidth="1.5"
          />
          <circle
            cx="180"
            cy="180"
            r="74"
            fill={isDark ? "#070910" : "#f8fafc"}
            stroke={isDark ? "rgba(251, 191, 36, 0.4)" : "rgba(217, 119, 6, 0.35)"}
            strokeWidth="1.5"
          />

          {/* Outer Draggable Ring (Plaintext / Reference) */}
          <g
            style={{
              transform: `rotate(${outerRotationDeg}deg)`,
              transformOrigin: "180px 180px",
              transition: dragTarget === "outer" ? "none" : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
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
                      fill={isDark ? "rgba(129, 140, 248, 0.25)" : "rgba(79, 70, 229, 0.16)"}
                      stroke={isDark ? "#818cf8" : "#4f46e5"}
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
                      isHighlighted
                        ? "fill-indigo-700 dark:fill-indigo-300"
                        : "fill-slate-800 dark:fill-slate-200"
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
            style={{
              transform: `rotate(${innerRotationDeg}deg)`,
              transformOrigin: "180px 180px",
              transition: dragTarget === "inner" ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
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
                      fill={isDark ? "rgba(45, 212, 191, 0.28)" : "rgba(13, 148, 136, 0.18)"}
                      stroke={isDark ? "#2dd4bf" : "#0d9488"}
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
                      isHighlighted
                        ? "fill-teal-800 dark:fill-teal-200"
                        : "fill-teal-700 dark:fill-teal-300/90"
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
            className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px] tracking-widest uppercase"
          >
            SHIFT (K)
          </text>
          <text
            x="180"
            y="190"
            textAnchor="middle"
            className="fill-amber-600 dark:fill-amber-400 font-mono text-[28px] font-bold"
          >
            +{normalizedShift}
          </text>
          <text
            x="180"
            y="214"
            textAnchor="middle"
            className="fill-indigo-700 dark:fill-indigo-300 font-mono text-[11px] font-semibold"
          >
            {mode === "encrypt"
              ? `A → ${ALPHABET[normalizedShift]}`
              : `${ALPHABET[normalizedShift]} → A`}
          </text>
        </svg>
        <p className="mt-1 text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">
          Drag either ring or use Left/Right arrow keys
        </p>
      </div>

      {/* Tactile Fine Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onShiftChange(normalizeShift(normalizedShift - 1))}
          aria-label="Decrease Caesar shift"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 transition hover:border-slate-400 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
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
          className="w-36 accent-amber-500 dark:accent-amber-400"
        />
        <button
          type="button"
          onClick={() => onShiftChange(normalizeShift(normalizedShift + 1))}
          aria-label="Increase Caesar shift"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 transition hover:border-slate-400 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Shift +1
        </button>
        <button
          type="button"
          onClick={() => setOuterRotationDeg(0)}
          aria-label="Align outer ring to top"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-600 transition hover:text-slate-900 active:scale-95 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <RotateCw className="h-3 w-3" aria-hidden="true" />
          Align
        </button>
      </div>
    </div>
  );
}
