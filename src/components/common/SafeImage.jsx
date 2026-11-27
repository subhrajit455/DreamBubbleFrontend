import React, { useState, useEffect } from 'react';
import { CupSoda } from 'lucide-react';

/**
 * Renders an image URL safely, falling back to a themed Chicken Items cup icon placeholder
 * when the image URL is missing or fails to load.
 */
export default function SafeImage({
  src,
  alt = 'Dream Bubbles item',
  className = 'w-full h-full object-cover',
  placeholderClassName = '',
  iconClassName = 'w-9 h-9 text-[#9C7A2E]/75',
  loading = 'lazy',
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#F3EADB] text-[#9C7A2E] ${placeholderClassName || className
          }`}
      >
        <CupSoda className={iconClassName} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setHasError(true)}
    />
  );
}
