import type { ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './Field.module.css';

export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  /** Keeps the label for assistive technology but hides it visually. */
  labelHidden?: boolean;
  className?: string;
  children: ReactNode;
}

export function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

/**
 * Shared label, hint and error scaffolding. Every form control in Strand uses
 * it so the aria-describedby wiring and error announcement cannot drift apart.
 */
export function Field({
  id,
  label,
  hint,
  error,
  optional = false,
  labelHidden = false,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cx(styles.field, className)}>
      <div className={styles.labelRow}>
        <label className={cx(styles.label, labelHidden && styles.visuallyHidden)} htmlFor={id}>
          {label}
        </label>
        {optional ? <span className={styles.optional}>Optional</span> : null}
      </div>
      {children}
      {hint && !error ? (
        <p className={styles.hint} id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
