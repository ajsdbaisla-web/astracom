import { useRef, useState, useEffect, useCallback } from 'react';
import './StatsCounter.css';

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function StatsCounter({ stats }) {
  const sectionRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [currentValues, setCurrentValues] = useState(
    () => stats.map(() => 0)
  );

  const animateCounters = useCallback(() => {
    const duration = 2000;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);

      setCurrentValues(
        stats.map((stat) => Math.round(eased * stat.value))
      );

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }, [stats]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            animateCounters();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [hasAnimated, animateCounters]);

  return (
    <div className="stats-counter" ref={sectionRef}>
      {stats.map((stat, index) => {
        const isStillCounting =
          hasAnimated && currentValues[index] < stat.value;

        return (
          <div
            key={stat.label}
            className={`stats-counter__card${hasAnimated ? ' stats-counter__card--visible' : ''}`}
            style={{ animationDelay: `${index * 120}ms` }}
          >
            <div
              className={`stats-counter__value${isStillCounting ? ' stats-counter__value--counting' : ''}`}
            >
              {currentValues[index].toLocaleString()}
              {stat.suffix || ''}
            </div>
            <div className="stats-counter__label">{stat.label}</div>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCounter;
