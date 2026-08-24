import { env } from '../config/env.js';
import { Article } from '../models/Article.js';
import { logger } from '../utils/logger.js';

const defaultImage =
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1000&q=80';

let lastRefreshAt = 0;
let activeRefresh = null;

const decodeEntities = (value = '') => {
  return value
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
};

const stripHtml = (value = '') => {
  return decodeEntities(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const getTagValue = (item, tagName) => {
  const match = item.match(new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i'));
  return match ? decodeEntities(match[1]) : '';
};

const getTagAttribute = (item, tagName, attributeName) => {
  const match = item.match(new RegExp(`<${tagName}[^>]*\\s${attributeName}=["']([^"']+)["'][^>]*>`, 'i'));
  return match ? decodeEntities(match[1]) : '';
};

const getSourceName = (xml, fallbackUrl) => {
  const title = getTagValue(xml, 'title');

  if (title) {
    return stripHtml(title).slice(0, 80);
  }

  try {
    return new URL(fallbackUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'Public News';
  }
};

const parseRssItems = (xml, feedUrl) => {
  const source = getSourceName(xml, feedUrl);
  const itemMatches = [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((match) => match[0]);

  return itemMatches.map((item) => {
    const title = stripHtml(getTagValue(item, 'title'));
    const sourceUrl = (getTagValue(item, 'link') || getTagValue(item, 'guid')).trim();
    const rawDescription =
      getTagValue(item, 'description') || getTagValue(item, 'content:encoded') || getTagValue(item, 'summary');
    const description = stripHtml(rawDescription).slice(0, 320);
    const category = stripHtml(getTagValue(item, 'category')) || 'News';
    const publishedAt = new Date(getTagValue(item, 'pubDate') || getTagValue(item, 'published') || Date.now());
    const image =
      getTagAttribute(item, 'media:content', 'url') ||
      getTagAttribute(item, 'media:thumbnail', 'url') ||
      getTagAttribute(item, 'enclosure', 'url') ||
      defaultImage;
    const author =
      stripHtml(getTagValue(item, 'dc:creator') || getTagValue(item, 'author')) || source;
    const tags = [...item.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/gi)]
      .map((match) => stripHtml(match[1]))
      .filter(Boolean)
      .slice(0, 8);

    const safePublishedAt = Number.isNaN(publishedAt.getTime()) ? new Date() : publishedAt;

    return {
      source,
      sourceUrl,
      title,
      description,
      summary: description || title,
      markdownContent: description
        ? `${description}\n\nRead the original public article: ${sourceUrl}`
        : `Read the original public article: ${sourceUrl}`,
      content: description
        ? `${description}\n\nRead the original public article: ${sourceUrl}`
        : `Read the original public article: ${sourceUrl}`,
      category,
      tags,
      image,
      author,
      publishedAt: safePublishedAt,
      readingTime: Math.max(1, Math.ceil(`${title} ${description}`.split(/\s+/).filter(Boolean).length / 220)),
      language: 'en',
      isFeatured: false,
      isTrending: Date.now() - safePublishedAt.getTime() < 24 * 60 * 60 * 1000
    };
  });
};

const fetchFeed = async (feedUrl) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.publicNewsFetchTimeoutMs);

  try {
    const response = await fetch(feedUrl, {
      headers: {
        accept: 'application/rss+xml, application/xml, text/xml'
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Feed returned ${response.status}`);
    }

    return parseRssItems(await response.text(), feedUrl);
  } finally {
    clearTimeout(timeout);
  }
};

const upsertArticles = async (articles) => {
  const validArticles = articles.filter((article) => article.title && article.sourceUrl);

  if (!validArticles.length) {
    return 0;
  }

  const operations = validArticles.map((article) => ({
    updateOne: {
      filter: { sourceUrl: article.sourceUrl },
      update: {
        $setOnInsert: {
          source: article.source,
          sourceUrl: article.sourceUrl,
          markdownContent: article.markdownContent,
          content: article.content,
          language: article.language,
          isFeatured: article.isFeatured,
          owner: article.owner,
          createdAt: article.publishedAt
        },
        $set: {
          title: article.title,
          description: article.description,
          summary: article.summary,
          image: article.image,
          publishedAt: article.publishedAt,
          category: article.category,
          tags: article.tags,
          author: article.author,
          readingTime: article.readingTime,
          isTrending: article.isTrending
        }
      },
      upsert: true
    }
  }));

  const result = await Article.bulkWrite(operations, { ordered: false });
  return result.upsertedCount || 0;
};

const removeExpiredPublicArticles = async () => {
  const cutoff = new Date(Date.now() - env.publicNewsRetentionDays * 24 * 60 * 60 * 1000);

  const result = await Article.deleteMany({
    owner: null,
    sourceUrl: { $exists: true, $ne: '' },
    publishedAt: { $lt: cutoff }
  });

  return result.deletedCount || 0;
};

export const refreshPublicArticles = async ({ force = false } = {}) => {
  const refreshInterval = env.publicNewsRefreshMinutes * 60 * 1000;

  if (!force && Date.now() - lastRefreshAt < refreshInterval) {
    return { skipped: true, imported: 0 };
  }

  if (activeRefresh) {
    return activeRefresh;
  }

  activeRefresh = (async () => {
    const feedUrls = env.publicNewsFeeds
      .split(',')
      .map((feedUrl) => feedUrl.trim())
      .filter(Boolean);

    const feedResults = await Promise.allSettled(feedUrls.map(fetchFeed));
    const articles = feedResults.flatMap((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      }

      logger.warn(`Unable to refresh public feed ${feedUrls[index]}: ${result.reason.message}`);
      return [];
    });

    const imported = await upsertArticles(articles);
    const removed = await removeExpiredPublicArticles();
    lastRefreshAt = Date.now();
    activeRefresh = null;

    return { skipped: false, imported, removed };
  })().catch((error) => {
    activeRefresh = null;
    logger.warn(`Unable to refresh public news feed: ${error.message}`);
    return { skipped: false, imported: 0, error: error.message };
  });

  return activeRefresh;
};
