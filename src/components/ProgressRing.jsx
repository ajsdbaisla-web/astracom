import { useState, useEffect, useRef } from 'react';
import './ProgressRing.css';

function ProgressRing({
  value = 0,
  max = 100,
  size = 120,
  strokeWidth = 8,
  color,
  label = '',
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ringRef = useRef(null);

  const percentage = Math.min(Math.round((value / max) * 100), 100);

  // Determine color based on percentage thresholds if not explicitly provided
  const resolvedColor =
    color || (percentage >= 75 ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444');

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = isVisible
    ? circumference - (percentage / 100) * circumference
    : circumference;

  useEffect(() => {
    const el = ringRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="progress-ring" ref={ringRef}>
      <div
        className="progress-ring__svg-wrapper"
        style={{ width: size, height: size }}
      >
        <svg
          className="progress-ring__svg"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
        >
          {/* Background track */}
          <circle
            className="progress-ring__track"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            className="progress-ring__progress"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke={resolvedColor}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              filter: `drop-shadow(0 0 6px ${resolvedColor}50)`,
            }}
          />
        </svg>

        <div className="progress-ring__value">
          <span
            className="progress-ring__percentage"
            style={{ color: resolvedColor }}
          >
            {percentage}
          </span>
          <span className="progress-ring__percent-sign">%</span>
        </div>
      </div>

      {label && <p className="progress-ring__label">{label}</p>}
    </div>
  );
}

export default ProgressRing;
