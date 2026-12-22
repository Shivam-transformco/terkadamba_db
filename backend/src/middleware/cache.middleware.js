import cache from '../config/cache.js';
import crypto from 'crypto';

const generateKey = (req) => {
  const query = JSON.stringify(req.query || {});
  const hash = crypto.createHash('md5').update(query).digest('hex');
  return `${req.originalUrl.split('?')[0]}:${hash}`;
};

export const cacheMiddleware = (ttl = 300) => {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    const key = generateKey(req);
    const cached = cache.get(key);

    if (cached) {
      return res.status(200).json(cached);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, body, ttl);
      }
      return originalJson(body);
    };

    next();
  };
};

export const invalidateCache = (patterns) => {
  const keys = cache.keys();
  keys.forEach((key) => {
    if (patterns.some((pattern) => key.startsWith(pattern))) {
      cache.del(key);
    }
  });
};
