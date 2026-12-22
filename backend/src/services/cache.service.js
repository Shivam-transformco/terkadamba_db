import cache from '../config/cache.js';

export const clearAllCache = () => {
  cache.flushAll();
};

export const clearCacheByPattern = (pattern) => {
  const keys = cache.keys();
  keys.forEach((key) => {
    if (key.includes(pattern)) {
      cache.del(key);
    }
  });
};

export const getCacheStats = () => {
  return cache.getStats();
};
