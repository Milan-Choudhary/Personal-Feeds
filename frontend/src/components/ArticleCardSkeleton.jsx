const ArticleCardSkeleton = () => {
  return (
    <article className="article-card article-card-skeleton" aria-hidden="true">
      <div className="skeleton-media skeleton" />
      <div className="article-body">
        <div className="skeleton-row">
          <span className="skeleton skeleton-pill" />
          <span className="skeleton skeleton-meta" />
        </div>
        <span className="skeleton skeleton-title" />
        <span className="skeleton skeleton-line" />
        <span className="skeleton skeleton-line short" />
        <div className="article-card-footer">
          <span className="skeleton skeleton-meta" />
          <span className="skeleton skeleton-meta narrow" />
        </div>
      </div>
    </article>
  );
};

export default ArticleCardSkeleton;
