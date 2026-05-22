import './PricingTable.css';

function PricingTable({ plans = [] }) {
  return (
    <div className="pricing-table">
      <div className="pricing-table__grid">
        {plans.map((plan, i) => (
          <div
            key={i}
            className={`pricing-table__card ${
              plan.highlighted ? 'pricing-table__card--highlighted' : ''
            }`}
          >
            {plan.highlighted && (
              <div className="pricing-table__badge">MOST POPULAR</div>
            )}

            <div className="pricing-table__header">
              <h3 className="pricing-table__plan-name">{plan.name}</h3>
              <p className="pricing-table__description">{plan.description}</p>
            </div>

            <div className="pricing-table__price-block">
              <span className="pricing-table__price">{plan.price}</span>
              {plan.period && (
                <span className="pricing-table__period">/{plan.period}</span>
              )}
            </div>

            <ul className="pricing-table__features">
              {(plan.features || []).map((feature, j) => (
                <li key={j} className="pricing-table__feature">
                  <span className="pricing-table__check">✓</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              className={`pricing-table__cta ${
                plan.highlighted
                  ? 'pricing-table__cta--gradient'
                  : 'pricing-table__cta--outline'
              }`}
            >
              {plan.cta || 'Get Started'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PricingTable;
