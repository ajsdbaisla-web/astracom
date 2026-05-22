import './FeatureCard.css';

function FeatureCard({ icon, title, description, delay = 0 }) {
  return (
    <div
      className="feature-card"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="feature-card__icon" role="img" aria-hidden="true">
        {icon}
      </span>
      <h3 className="feature-card__title">{title}</h3>
      <p className="feature-card__description">{description}</p>
    </div>
  );
}

export default FeatureCard;
