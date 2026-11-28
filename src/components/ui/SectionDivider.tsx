import { cn } from '@/lib/utils';

export interface SectionDividerProps {
  className?: string;
}

/**
 * Quiet hairline divider (`1px solid var(--line)`) that separates sections
 * cleanly so separator styling can be updated in a single place.
 */
export function SectionDivider({ className }: SectionDividerProps) {
  return (
    <hr
      aria-hidden="true"
      className={cn('m-0 w-full border-0 border-t border-line', className)}
    />
  );
}
