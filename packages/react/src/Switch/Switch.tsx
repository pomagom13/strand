import { forwardRef, useId } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../utils/cx';
import styles from './Switch.module.css';

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'role'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  /** Renders the label beside the control. Off means label is for assistive tech only. */
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

/**
 * A two-state control. Built on <button role="switch"> so Space and Enter both
 * toggle it for free, and the accessible name comes from the label text.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { checked, onCheckedChange, label, showLabel = true, size = 'md', className, disabled, ...rest },
  ref,
) {
  const labelId = `switch-label-${useId()}`;
  return (
    <span className={cx(styles.wrap, className)}>
      <button
        {...rest}
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={showLabel ? undefined : label}
        aria-labelledby={showLabel ? labelId : undefined}
        disabled={disabled}
        className={cx(styles.track, styles[size], checked && styles.checked)}
        onClick={() => onCheckedChange(!checked)}
      >
        <span className={styles.thumb} aria-hidden="true" />
      </button>
      {showLabel ? (
        <span className={styles.label} id={labelId}>
          {label}
        </span>
      ) : null}
    </span>
  );
});
