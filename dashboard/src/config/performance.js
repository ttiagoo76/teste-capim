// Performance configuration and utilities

export const PERFORMANCE_CONFIG = {
  // Debounce delay for search inputs
  SEARCH_DEBOUNCE_DELAY: 300,
  
  // Throttle delay for scroll events
  SCROLL_THROTTLE_DELAY: 100,
  
  // Lazy loading threshold
  LAZY_LOADING_THRESHOLD: 0.1,
  
  // Cache TTL for API calls (in milliseconds)
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes
  
  // Maximum retry attempts for failed requests
  MAX_RETRY_ATTEMPTS: 3,
  
  // Retry delay (in milliseconds)
  RETRY_DELAY: 1000
};

export const PERFORMANCE_FEATURES = {
  // Enable/disable performance features
  ENABLE_MEMOIZATION: true,
  ENABLE_LAZY_LOADING: true,
  ENABLE_DEBOUNCING: true,
  ENABLE_CACHING: true,
  ENABLE_RETRY: true
};

// Performance monitoring utilities
export const performanceUtils = {
  /**
   * Measure function execution time
   * @param {Function} fn - Function to measure
   * @param {string} name - Name for the measurement
   * @returns {any} - Function result
   */
  measure: (fn, name) => {
    if (process.env.NODE_ENV === 'development') {
      const start = performance.now();
      const result = fn();
      const end = performance.now();
      console.log(`${name} took ${end - start} milliseconds`);
      return result;
    }
    return fn();
  },

  /**
   * Debounce function
   * @param {Function} func - Function to debounce
   * @param {number} delay - Delay in milliseconds
   * @returns {Function} - Debounced function
   */
  debounce: (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
  },

  /**
   * Throttle function
   * @param {Function} func - Function to throttle
   * @param {number} delay - Delay in milliseconds
   * @returns {Function} - Throttled function
   */
  throttle: (func, delay) => {
    let lastCall = 0;
    return (...args) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        return func.apply(null, args);
      }
    };
  }
};
