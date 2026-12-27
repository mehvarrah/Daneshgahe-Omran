/**
 * Standardized image loading, priority, and intrinsic dimension attributes
 * for Civil Engineering Digital University photographic assets.
 *
 * Ensures consistent aspect ratios (zero CLS), async off-main-thread decoding,
 * high fetchPriority for above-the-fold LCP heroes, and native lazy loading
 * for below-the-fold figures and studio cards.
 */

export type ImageRole = 'hero' | 'above_fold_figure' | 'below_fold_figure' | 'card' | 'lightbox';

export type ImageAspectPreset = 'panorama_16_9' | 'engineering_4_3';

export interface ImageIntrinsicDims {
  width: number;
  height: number;
}

export const IMAGE_INTRINSIC_DIMS: Record<ImageAspectPreset, ImageIntrinsicDims> = {
  /** Campus panorama, hero photography, studio banners, and Chopra engineering plates */
  panorama_16_9: { width: 1376, height: 768 },
  /** Mechanics lab and faculty lesson 4:3 engineering figures */
  engineering_4_3: { width: 1200, height: 896 },
};

export interface ImageDeliveryAttrs {
  width: number;
  height: number;
  loading: 'eager' | 'lazy';
  decoding: 'async';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function getImageDeliveryAttrs(
  role: ImageRole,
  preset: ImageAspectPreset = 'engineering_4_3'
): ImageDeliveryAttrs {
  const { width, height } = IMAGE_INTRINSIC_DIMS[preset];
  switch (role) {
    case 'hero':
      return { width, height, loading: 'eager', decoding: 'async', fetchPriority: 'high' };
    case 'above_fold_figure':
      return { width, height, loading: 'eager', decoding: 'async', fetchPriority: 'auto' };
    case 'lightbox':
      return { width, height, loading: 'eager', decoding: 'async', fetchPriority: 'high' };
    case 'card':
      return { width, height, loading: 'lazy', decoding: 'async', fetchPriority: 'low' };
    case 'below_fold_figure':
    default:
      return { width, height, loading: 'lazy', decoding: 'async', fetchPriority: 'low' };
  }
}

export function isOptimizedImageFormat(src: string): boolean {
  const clean = src.split('?')[0].split('#')[0].toLowerCase();
  return clean.endsWith('.webp') || clean.endsWith('.avif') || clean.endsWith('.svg');
}
