import { Preference } from '../models/Preference.js';

const normalize = (value = '') => String(value).trim().toLowerCase();

const toSet = (values = []) => {
  return new Set(values.map((value) => normalize(value)).filter(Boolean));
};

const tokenizeArticle = (article = {}) => {
  return toSet([
    article.title,
    article.summary,
    article.description,
    article.category,
    ...(article.tags || [])
  ]);
};

const overlapCount = (articleTerms, preferredTerms) => {
  let score = 0;

  for (const term of preferredTerms) {
    for (const articleTerm of articleTerms) {
      if (articleTerm.includes(term) || term.includes(articleTerm)) {
        score += 1;
        break;
      }
    }
  }

  return score;
};

const getArticleDate = (article = {}) => {
  return new Date(article.publishedAt || article.createdAt || Date.now()).getTime();
};

const getReadHistoryCategories = (readArticleIds, articles) => {
  return toSet(
    articles
      .filter((article) => readArticleIds.has(String(article._id)))
      .map((article) => article.category)
  );
};

export const rankArticles = async (articles = [], user = null) => {
  const preference = user ? await Preference.findOne({ userId: user._id }) : null;
  const interestTerms = toSet([...(user?.interests || []), ...(preference?.favoriteTopics || [])]);
  const preferredCategories = toSet(preference?.categories || []);
  const savedArticleIds = new Set((user?.savedArticles || []).map((id) => String(id)));
  const likedArticleIds = new Set((user?.likedArticles || []).map((id) => String(id)));
  const readArticleIds = new Set((user?.readArticles || []).map((id) => String(id)));
  const readCategories = getReadHistoryCategories(readArticleIds, articles);
  const now = Date.now();

  return [...articles]
    .map((article) => {
      const articleObject = article.toObject ? article.toObject() : article;
      const ageHours = Math.max(1, (now - getArticleDate(articleObject)) / (1000 * 60 * 60));
      const recencyScore = 35 / Math.log2(ageHours + 2);
      const popularityScore =
        Math.log1p(articleObject.views || 0) * 2 +
        Math.log1p(articleObject.likes || 0) * 8 +
        Math.log1p(articleObject.bookmarks || 0) * 10;
      const trendingScore = articleObject.isTrending ? 18 : 0;
      const articleTerms = tokenizeArticle(articleObject);
      const category = normalize(articleObject.category);
      const interestScore = overlapCount(articleTerms, interestTerms) * 10;
      const preferredCategoryScore = preferredCategories.has(category) ? 16 : 0;
      const readHistoryScore = readCategories.has(category) && !readArticleIds.has(String(articleObject._id)) ? 6 : 0;
      const bookmarkScore = savedArticleIds.has(String(articleObject._id)) ? 12 : 0;
      const likedScore = likedArticleIds.has(String(articleObject._id)) ? 8 : 0;
      const alreadyReadPenalty = readArticleIds.has(String(articleObject._id)) ? -14 : 0;

      return {
        ...articleObject,
        rankingScore:
          recencyScore +
          popularityScore +
          trendingScore +
          interestScore +
          preferredCategoryScore +
          readHistoryScore +
          bookmarkScore +
          likedScore +
          alreadyReadPenalty
      };
    })
    .sort((a, b) => {
      if (b.rankingScore !== a.rankingScore) {
        return b.rankingScore - a.rankingScore;
      }

      return getArticleDate(b) - getArticleDate(a);
    });
};

export const recommendationService = {
  isEnabled: true,
  rankArticles
};
