import { useState, useEffect, useCallback } from 'react';

const SLIDES = [
  { src: '/images/fengmian1.jpg', alt: '封面一' },
  { src: '/images/fengmian2.jpg', alt: '封面二' },
  { src: '/images/fengmian3.jpg', alt: '封面三' },
  { src: '/images/background.jpg', alt: '背景' },
];

const INTERVAL = 4000; // ms per slide

export default function ImageCarousel() {
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);

  const goTo = useCallback(
    (i: number) => {
      setPrev(current);
      setCurrent(i);
    },
    [current],
  );

  // Auto-advance
  useEffect(() => {
    const t = setInterval(() => {
      setPrev(current);
      setCurrent((c) => (c + 1) % SLIDES.length);
    }, INTERVAL);
    return () => clearInterval(t);
  }, [current]);

  return (
    <div className="relative w-full max-w-lg mx-auto lg:mx-0">
      {/* Image container */}
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden
                      border border-black/[0.06] shadow-lg">
        {SLIDES.map((slide, i) => {
          const isActive = i === current;
          const isLeaving = i === prev;

          return (
            <img
              key={i}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 w-full h-full object-cover
                          transition-all duration-700 ease-out
                          ${isActive ? 'opacity-100 scale-100 z-10' : ''}
                          ${isLeaving ? 'opacity-0 scale-105 z-0' : ''}
                          ${!isActive && !isLeaving ? 'opacity-0 scale-100 z-0' : ''}`}
            />
          );
        })}
      </div>

      {/* Navigation dots */}
      <div className="flex items-center justify-center gap-2 mt-4">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`rounded-full transition-all duration-300
                        ${i === current
                          ? 'w-6 h-2 bg-amber-500'
                          : 'w-2 h-2 bg-black/[0.12] hover:bg-black/[0.20]'
                        }`}
            aria-label={`第 ${i + 1} 张`}
          />
        ))}
      </div>
    </div>
  );
}
