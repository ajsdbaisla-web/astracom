import { useState, useEffect, useCallback } from 'react';
import './TestimonialSlider.css';

function TestimonialSlider({ testimonials = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const total = testimonials.length;

  const goTo = useCallback(
    (index) => {
      if (isTransitioning || total === 0) return;
      setIsTransitioning(true);
      setActiveIndex(((index % total) + total) % total);
      setTimeout(() => setIsTransitioning(false), 500);
    },
    [isTransitioning, total]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (total <= 1) return;
    const interval = setInterval(goNext, 5000);
    return () => clearInterval(interval);
  }, [goNext, total]);

  if (total === 0) return null;

  const getInitials = (name) =>
    name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const avatarColors = [
    '#6366f1',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
    '#14b8a6',
    '#f97316',
  ];

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`testimonial-slider__star ${i <= rating ? 'testimonial-slider__star--filled' : ''}`}
        >
          {i <= rating ? '★' : '☆'}
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="testimonial-slider">
      <div className="testimonial-slider__viewport">
        <button
          className="testimonial-slider__arrow testimonial-slider__arrow--left"
          onClick={goPrev}
          aria-label="Previous testimonial"
        >
          ‹
        </button>

        <div className="testimonial-slider__track">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className={`testimonial-slider__slide ${
                i === activeIndex ? 'testimonial-slider__slide--active' : ''
              }`}
            >
              <div className="testimonial-slider__card">
                <div className="testimonial-slider__quote-mark">"</div>

                <p className="testimonial-slider__quote">{t.quote}</p>

                <div className="testimonial-slider__stars">
                  {renderStars(t.rating)}
                </div>

                <div className="testimonial-slider__author">
                  <div
                    className="testimonial-slider__avatar"
                    style={{
                      backgroundColor: avatarColors[i % avatarColors.length],
                    }}
                  >
                    {getInitials(t.name)}
                  </div>
                  <div className="testimonial-slider__author-info">
                    <span className="testimonial-slider__name">{t.name}</span>
                    <span className="testimonial-slider__role">{t.role}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          className="testimonial-slider__arrow testimonial-slider__arrow--right"
          onClick={goNext}
          aria-label="Next testimonial"
        >
          ›
        </button>
      </div>

      <div className="testimonial-slider__dots">
        {testimonials.map((_, i) => (
          <button
            key={i}
            className={`testimonial-slider__dot ${
              i === activeIndex ? 'testimonial-slider__dot--active' : ''
            }`}
            onClick={() => goTo(i)}
            aria-label={`Go to testimonial ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default TestimonialSlider;
