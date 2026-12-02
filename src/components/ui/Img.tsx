import { useState, type ImgHTMLAttributes } from 'react';
import { brand } from '@/config/brand';
import { srcSetFromUrl } from '@/data/photos';

/**
 * Image with lazy loading and a graceful branded fallback when the file is missing.
 * Remote Unsplash photos get a responsive srcset automatically (pass `sizes`).
 */
export const Img = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
  sizes,
  ...rest
}: ImgHTMLAttributes<HTMLImageElement>) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span role="img" aria-label={alt} className={`flex items-center justify-center ${className}`}>
        <img src={brand.logo.markPng} alt="" className="h-1/2 w-auto opacity-30" />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      srcSet={rest.srcSet ?? (sizes ? srcSetFromUrl(src) : undefined)}
      sizes={sizes}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
