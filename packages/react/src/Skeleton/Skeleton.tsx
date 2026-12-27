import { cx } from '../utils/cx';
import styles from './Skeleton.module.css';

export interface SkeletonProps {
  width?: string;
  height?: string;
  radius?: 'xs' | 'sm' | 'md' | 'full';
  className?: string;
}

/**
 * A loading placeholder. Hidden from assistive technology: the region that is
 * loading should carry its own aria-busy and status text, so a screen reader
 * is not read a row of meaningless boxes.
 */
export function Skeleton({ width = '100%', height = '12px', radius = 'sm', className }: SkeletonProps) {
  return (
    <span
      className={cx(styles.skeleton, styles[`radius-${radius}`], className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
