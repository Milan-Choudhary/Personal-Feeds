import { BookOpen, Clock3, UserRound, UsersRound } from 'lucide-react';

const StatsBar = ({ stats }) => {
  const items = [
    { label: 'Reading time', value: `${stats.readingTime} min`, icon: Clock3 },
    { label: 'Followers', value: stats.followers, icon: UsersRound },
    { label: 'Following', value: stats.following, icon: UserRound },
    { label: 'Created articles', value: stats.createdArticles, icon: BookOpen }
  ];

  return (
    <section className="stats-bar" aria-label="Your stats">
      <p className="stats-bar-title">Your stats</p>
      <div className="stats-list">
        {items.map(({ label, value, icon: Icon }) => (
          <div className="stat-item" key={label}>
            <Icon size={16} aria-hidden="true" />
            <span>
              <strong>{value}</strong>
              <small>{label}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StatsBar;
