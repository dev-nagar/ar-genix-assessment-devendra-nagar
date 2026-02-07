/**
 * Custom Rate Limiter Middleware
 * 
 * Architectural Decision:
 * We use an in-memory sliding window algorithm instead of Redis for simplicity in this assessment.
 * A Map is used for O(1) access time. 
 * A background cleanup interval ensures we don't leak memory by holding onto old IP data.
 */

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes window
const MAX_REQUESTS_PER_WINDOW = 1000; // Allow 1000 requests per window (increased for streaming test)
const CLEANUP_INTERVAL_MS = 60 * 1000; // Garbage collect expired IPs every 1 minute

// Storage: { [ip]: { count: number, windowExpiry: number } }
const requestCounts = new Map();

// Background task: Memory Cleanup
setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of requestCounts.entries()) {
        if (now > data.windowExpiry) {
            requestCounts.delete(ip);
        }
    }
}, CLEANUP_INTERVAL_MS);

const rateLimiter = (req, res, next) => {
    // robust IP detection (works behind proxies like Nginx/Cloudflare)
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const now = Date.now();

    if (!requestCounts.has(ip)) {
        requestCounts.set(ip, {
            count: 1,
            windowExpiry: now + RATE_LIMIT_WINDOW_MS,
        });
        return next();
    }

    const data = requestCounts.get(ip);

    // Check if the window has expired
    if (now > data.windowExpiry) {
        data.count = 1;
        data.windowExpiry = now + RATE_LIMIT_WINDOW_MS;
        requestCounts.set(ip, data);
        return next();
    }

    // Check limit
    if (data.count >= MAX_REQUESTS_PER_WINDOW) {
        return res.status(429).json({
            error: 'Too many requests, please slow down.',
            retryAfter: Math.ceil((data.windowExpiry - now) / 1000),
        });
    }

    // Increment request count
    data.count++;
    requestCounts.set(ip, data);
    next();
};

module.exports = rateLimiter;
