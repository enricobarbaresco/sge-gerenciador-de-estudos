'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface ProgressRingProps {
  /** Percentual de progresso de 0 a 100 */
  progress: number;
  /** Diâmetro do anel em pixels (padrão: 64px) */
  size?: number;
  /** Espessura do traço do anel (padrão: 5px) */
  strokeWidth?: number;
  /** Se deve exibir o texto numérico centralizado */
  showText?: boolean;
  className?: string;
}

/**
 * ProgressRing (SGE Motion Component)
 * Implementa visualmente os percentuais matemáticos P(C) e P(D) das Views do SGE
 * com animação suave de traço SVG (stroke-dashoffset), adaptado a prefers-reduced-motion.
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 64,
  strokeWidth = 5,
  showText = true,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Dimensões geométricas do círculo SVG
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;

  // Garante limite entre 0% e 100%
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const targetOffset = circumference * (1 - clampedProgress / 100);

  // Derivação de cor conforme a regra RN15
  const getProgressColor = () => {
    if (clampedProgress === 0) return '#334155'; // Slate-700 (trilha inativa)
    if (clampedProgress < 100) return '#6366F1'; // Indigo-500 (em andamento)
    return '#10B981'; // Emerald-500 (concluído)
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clampedProgress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Progresso: ${clampedProgress.toFixed(1)}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Trilha de fundo estática (Slate-700) */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#334155"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
        />

        {/* Arco de progresso animado */}
        {clampedProgress > 0 && (
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            stroke={getProgressColor()}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset: shouldReduceMotion ? targetOffset : targetOffset,
              stroke: getProgressColor(),
            }}
            transition={{
              duration: shouldReduceMotion ? 0.05 : 0.6,
              ease: [0.34, 1.56, 0.64, 1], // Spring easing suave do SGE
            }}
          />
        )}
      </svg>

      {/* Rótulo de texto centralizado em fonte monoespaçada */}
      {showText && (
        <span className="absolute font-mono text-xs font-bold text-white tracking-tighter select-none">
          {Math.round(clampedProgress)}%
        </span>
      )}
    </div>
  );
};

