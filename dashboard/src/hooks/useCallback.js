import { useCallback } from 'react';

/**
 * Hook para criar callbacks otimizados com dependências
 * @param {Function} callback - Função callback
 * @param {Array} deps - Dependências do callback
 * @returns {Function} - Callback memoizado
 */
export const useOptimizedCallback = (callback, deps) => {
  return useCallback(callback, deps);
};

/**
 * Hook para criar handlers de eventos otimizados
 * @param {Function} handler - Função handler
 * @param {Array} deps - Dependências do handler
 * @returns {Function} - Handler memoizado
 */
export const useEventHandler = (handler, deps) => {
  return useOptimizedCallback(handler, deps);
};
