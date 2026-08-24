import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['MONGO_URI', 'JWT_SECRET'];

requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`[env] Missing ${key}. Add it to backend/.env before starting the server.`);
  }
});

export const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/personal-feed',
  jwtSecret: process.env.JWT_SECRET || 'development-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  publicNewsFeeds:
    process.env.PUBLIC_NEWS_FEEDS ||
    'https://feeds.bbci.co.uk/news/technology/rss.xml,https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml,https://www.theverge.com/rss/index.xml,https://www.sciencedaily.com/rss/top/technology.xml',
  publicNewsRefreshMinutes: Number(process.env.PUBLIC_NEWS_REFRESH_MINUTES || 30),
  publicNewsRetentionDays: Number(process.env.PUBLIC_NEWS_RETENTION_DAYS || 5),
  publicNewsFetchTimeoutMs: Number(process.env.PUBLIC_NEWS_FETCH_TIMEOUT_MS || 8000),
  nodeEnv: process.env.NODE_ENV || 'development'
};
