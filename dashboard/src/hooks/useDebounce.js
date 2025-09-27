import { useState, useEffect } from 'react';

/**
 * Hook para debounce de valores
 * @param {any} value - Valor para debounce
 * @param {number} delay - Delay em millisegundos
 * @returns {any} - Valor com debounce aplicado
 */
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Hook para debounce de funções
 * @param {Function} callback - Função para debounce
 * @param {number} delay - Delay em millisegundos
 * @param {Array} deps - Dependências da função
 * @returns {Function} - Função com debounce aplicado
 */
export const useDebouncedCallback = (callback, delay = 300, deps = []) => {
  const [debouncedCallback, setDebouncedCallback] = useState(() => callback);

  useEffect(() => {
    const debounced = performanceUtils.debounce(callback, delay);
    setDebouncedCallback(() => debounced);
  }, [callback, delay, ...deps]);

  return debouncedCallback;
};
