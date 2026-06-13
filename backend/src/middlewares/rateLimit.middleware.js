const requestCounts = new Map();

const CLEANUP_INTERVAL = 60 * 1000;
const WINDOW_MS = 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [key, data] of requestCounts) {
    if (now - data.windowStart > WINDOW_MS * 2) {
      requestCounts.delete(key);
    }
  }
}, CLEANUP_INTERVAL);

export function rateLimit({ windowMs = WINDOW_MS, max = 60, message = "Too many requests. Please try again later." } = {}) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();

    let entry = requestCounts.get(key);

    if (!entry || now - entry.windowStart > windowMs) {
      entry = { count: 1, windowStart: now };
      requestCounts.set(key, entry);
      return next();
    }

    entry.count++;

    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        statusCode: 429,
        message,
        errors: [],
        data: null,
      });
    }

    next();
  };
}
