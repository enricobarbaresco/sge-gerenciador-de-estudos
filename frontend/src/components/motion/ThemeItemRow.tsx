'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface ThemeItemRowProps {
  id: number;
  nome: string;
  concluido: boolean;
  onToggle: (id: number) => void;
  trabalhoCount?: number;
  provaCount?: number;
}

/**
 * ThemeItemRow (SGE Motion Component)
 * Implementa o Caso de Uso UC09 (Alternar Estado do Tema) com micro-interação tátil
 * no checkbox e transição suave do texto tachado (line-through).
 */
export const ThemeItemRow: React.FC<ThemeItemRowProps> = ({
  id,
  nome,
  concluido,
  onToggle,
  trabalhoCount = 0,
  provaCount = 0,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      onClick={() => onToggle(id)}
      className="group flex cursor-pointer items-center justify-between rounded-xl border border-slate-700/60 bg-slate-800/80 p-3.5 transition hover:border-slate-600 hover:bg-slate-800"
    >
      <div className="flex items-center gap-3">
        {/* Checkbox tátil com animação spring */}
        <motion.div
          className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
            concluido
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-600 bg-slate-900 group-hover:border-slate-500'
          }`}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
          animate={{ scale: concluido ? [0.85, 1.1, 1] : 1 }}
          transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
        >
          {concluido && (
            <svg
              className="h-3.5 w-3.5 stroke-current"
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </motion.div>

        {/* Título do Tema com transição suave de cor e tachado */}
        <span
          className={`text-sm font-medium transition-all duration-200 select-none ${
            concluido
              ? 'text-slate-500 line-through'
              : 'text-slate-100 group-hover:text-white'
          }`}
        >
          {nome}
        </span>
      </div>

      {/* Tags de Relacionamentos (RN04, RN05, RN06) */}
      <div className="flex items-center gap-2">
        {trabalhoCount > 0 && (
          <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-400">
            {trabalhoCount} trab.
          </span>
        )}
        {provaCount > 0 && (
          <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-400">
            {provaCount} prova
          </span>
        )}
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
            concluido
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
          }`}
        >
          {concluido ? 'Concluído' : 'Pendente'}
        </span>
      </div>
    </div>
  );
};

