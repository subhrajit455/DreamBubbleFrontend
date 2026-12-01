import React, { useEffect, useRef, useState } from 'react';

/**
 * Lightweight GPU-friendly floating ember particles (<= 32 particles).
 * Respects prefers-reduced-motion.
 */
export function EmberParticles({ count = 24, className = '' }) {
  const particles = React.useMemo(() => {
    const safeCount = Math.min(40, Math.max(4, count));
    return Array.from({ length: safeCount }, (_, i) => {
      const left = ((i * 37 + 13) % 94) + 3;
      const delay = ((i * 0.43) % 3.2).toFixed(2);
      const duration = (2.4 + ((i * 0.31) % 2.1)).toFixed(2);
      const size = i % 3 === 0 ? 4 : i % 2 === 0 ? 3 : 2;
      return { id: i, left, delay, duration, size };
    });
  }, [count]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            bottom: '-8px',
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `emberRise ${p.duration}s linear ${p.delay}s infinite`,
            boxShadow: '0 0 8px rgba(255, 154, 31, 0.9)',
          }}
          className="absolute rounded-full bg-gradient-to-t from-[#F57C00] to-[#FFD27D] opacity-0 will-change-transform motion-reduce:hidden"
        />
      ))}
    </div>
  );
}

/**
 * Looping chicken-in-fire video component with:
 * - IntersectionObserver (pauses when off-screen)
 * - prefers-reduced-motion support (shows poster only)
 * - Poster + CSS ember particle fallback if video is unavailable or loading
 */
export default function ChickenFireVideo({
  className = '',
  videoClassName = 'w-full h-full object-cover',
  showEmbers = true,
  emberCount = 22,
  poster = '/assets/video/chicken-fire-poster.jpg',
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    const target = containerRef.current;
    if (!videoEl || !target || reducedMotion || videoFailed) return;

    if (typeof IntersectionObserver === 'undefined') {
      videoEl.play?.().catch(() => {});
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!videoEl) return;
        if (entry.isIntersecting) {
          videoEl.play?.().catch(() => {});
        } else {
          videoEl.pause?.();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [reducedMotion, videoFailed]);

  const hasPositionClass = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <div
      ref={containerRef}
      className={`${hasPositionClass ? '' : 'relative'} overflow-hidden ${className}`}
    >
      {reducedMotion || videoFailed ? (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={videoClassName}
        />
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          onError={() => setVideoFailed(true)}
          className={videoClassName}
          aria-hidden="true"
        >
          <source src="/assets/video/chicken-fire.webm" type="video/webm" />
          <source src="/assets/video/chicken-fire.mp4" type="video/mp4" />
        </video>
      )}

      {showEmbers && !reducedMotion && <EmberParticles count={emberCount} />}
    </div>
  );
}
