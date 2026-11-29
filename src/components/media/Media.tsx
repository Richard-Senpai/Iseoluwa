import Image from 'next/image';
import { TagList } from '@/components/ui/Tag';
import { cn } from '@/lib/utils';

export interface MediaProps {
  type?: 'placeholder' | 'image' | 'typographic';
  src?: string;
  alt: string;
  label?: string;
  aspectRatio?: '16/9' | '4/5' | '1/1' | 'natural';
  width?: number;
  height?: number;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  blurDataURL?: string;
  objectPosition?: string;
  sizes?: string;
  typographicTitle?: string;
  typographicTags?: string[];
  className?: string;
}

const ASPECT_CLASSES: Record<'16/9' | '4/5' | '1/1', string> = {
  '16/9': 'aspect-video',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
};

/**
 * Media component (Tech Stack Section 5.1, Design System Section 8, Brands Prompt Part 2.2):
 * - Renders `next/image` with `fill` and `object-cover` for fixed aspect frames (`16/9`, `4/5`, `1/1`).
 * - When `aspectRatio="natural"` (with `width` and `height`), renders `next/image` at its natural ratio,
 *   never cropped, with zero layout shift.
 * - When `type="typographic"` (for a brand before its images are uploaded), renders a calm typographic
 *   block: the brand name in Display L on `--surface` with the mono tags (never any placeholder text).
 */
export function Media({
  type = 'placeholder',
  src,
  alt,
  aspectRatio = '16/9',
  width,
  height,
  priority = false,
  loading,
  blurDataURL,
  objectPosition,
  sizes = '(max-width: 768px) 100vw, (max-width: 1600px) 90vw, 1600px',
  typographicTitle,
  typographicTags,
  className,
}: MediaProps) {
  if (type === 'image' && src) {
    if (aspectRatio === 'natural' && width && height) {
      return (
        <div
          data-testid="media-natural-frame"
          style={{ aspectRatio: `${width} / ${height}` }}
          className={cn(
            'relative w-full overflow-hidden rounded-card bg-surface',
            className,
          )}
        >
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            draggable={false}
            priority={priority}
            loading={priority ? undefined : loading}
            placeholder={blurDataURL ? 'blur' : 'empty'}
            blurDataURL={blurDataURL}
            sizes={sizes}
            className="h-auto w-full object-contain select-none"
          />
        </div>
      );
    }

    const fixedAspect = aspectRatio === 'natural' ? '16/9' : aspectRatio;
    return (
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-card bg-surface',
          ASPECT_CLASSES[fixedAspect],
          className,
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          draggable={false}
          priority={priority}
          loading={priority ? undefined : loading}
          placeholder={blurDataURL ? 'blur' : 'empty'}
          blurDataURL={blurDataURL}
          sizes={sizes}
          style={objectPosition ? { objectPosition } : undefined}
          className="object-cover select-none"
        />
      </div>
    );
  }

  const fallbackAspect = aspectRatio === 'natural' ? '16/9' : aspectRatio;

  if (type === 'typographic' || typographicTitle) {
    return (
      <div
        role="img"
        aria-label={alt}
        data-testid="brand-typographic-block"
        className={cn(
          'relative flex w-full flex-col justify-between overflow-hidden rounded-card border border-line bg-surface p-6 text-ink md:p-10',
          ASPECT_CLASSES[fallbackAspect],
          className,
        )}
      >
        <div className="my-auto">
          <span className="text-display-l block font-normal tracking-[-0.03em] text-ink">
            {typographicTitle ?? alt}
          </span>
        </div>
        {typographicTags && typographicTags.length > 0 && (
          <div className="border-t border-line pt-4">
            <TagList items={typographicTags} className="text-ink-muted" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden rounded-card border border-line bg-surface',
        ASPECT_CLASSES[fallbackAspect],
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 border border-dashed border-line/60"
      />
    </div>
  );
}
