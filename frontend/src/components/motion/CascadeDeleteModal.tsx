'use client';

import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

export interface CascadeDependencies {
  disciplinas: number;
  temas: number;
  trabalhos: number;
  provas: number;
}

export interface CascadeDeleteModalProps {
  isOpen: boolean;
  entityName: string;
  entityType?: 'Curso' | 'Disciplina' | 'Perfil';
  dependencies: CascadeDependencies;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

/**
 * CascadeDeleteModal (SGE Motion Component)
 * Implementa rigorosamente as regras RN01 e RN02 (Confirmação Explícita e Aviso de Consequências).
 * Utiliza AnimatePresence para saída fluida e transições com curvas físicas do Design System.
 */
export const CascadeDeleteModal: React.FC<CascadeDeleteModalProps> = ({
  isOpen,
  entityName,
  entityType = 'Curso',
  dependencies,
  onClose,
  onConfirm,
  isDeleting = false,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Variantes de animação com respeito a acessibilidade
  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.94,
      y: shouldReduceMotion ? 0 : 8,
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.05 : 0.25,
        ease: [0.34, 1.56, 0.64, 1] as const, // Spring easing
      },
    },
    exit: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.96,
      transition: { duration: 0.15, ease: 'easeIn' as const },
    },
  };

  const listItemVariants = {
    hidden: { opacity: 0, x: -6 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: shouldReduceMotion ? 0 : i * 0.05 + 0.1,
        duration: 0.2,
      },
    }),
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop escurecido com desfoque */}
          <motion.div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
          />

          {/* Container do Modal */}
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-desc"
            className="relative z-10 w-full max-w-md rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-2xl shadow-black/50"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Cabeçalho de Alerta */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-xl border border-rose-500/20 text-rose-500">
                ⚠️
              </div>
              <div>
                <h3 id="modal-title" className="text-base font-bold text-white tracking-tight">
                  Confirmar Exclusão de {entityType}?
                </h3>
                <p className="text-xs text-slate-400">Regras RN01 e RN02 • Exclusão em Cascata</p>
              </div>
            </div>

            {/* Painel de Consequências (RN02) */}
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-slate-900/90 p-4 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400 block">
                Aviso de Consequências (RN02):
              </span>
              <p id="modal-desc" className="text-xs text-slate-300">
                A remoção de <strong className="text-white font-semibold">"{entityName}"</strong> excluirá permanentemente em cascata:
              </p>

              <ul className="space-y-1.5 text-xs text-slate-300 font-medium pt-1">
                <motion.li custom={0} variants={listItemVariants} initial="hidden" animate="visible" className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                  <span><strong>{dependencies.disciplinas}</strong> Disciplinas vinculadas</span>
                </motion.li>
                <motion.li custom={1} variants={listItemVariants} initial="hidden" animate="visible" className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                  <span><strong>{dependencies.temas}</strong> Temas programáticos</span>
                </motion.li>
                <motion.li custom={2} variants={listItemVariants} initial="hidden" animate="visible" className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                  <span><strong>{dependencies.trabalhos}</strong> Trabalhos avaliativos</span>
                </motion.li>
                <motion.li custom={3} variants={listItemVariants} initial="hidden" animate="visible" className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                  <span><strong>{dependencies.provas}</strong> Provas agendadas</span>
                </motion.li>
              </ul>
            </div>

            <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
              Esta ação é definitiva e não pode ser revertida conforme a integridade relacional do banco (<code className="text-slate-300">ON DELETE CASCADE</code>).
            </p>

            {/* Ações */}
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700/50 hover:text-white transition disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isDeleting}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                {isDeleting ? 'Excluindo...' : 'Sim, Excluir em Cascata'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

