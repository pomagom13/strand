import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  hint?: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, hint, error, className, id, ...rest },
  ref,
) {
  const generated = useId();
  const checkboxId = id ?? `checkbox-${generated}`;
  const describedBy = [hint ? `${checkboxId}-hint` : null, error ? `${checkboxId}-error` : null]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={cx(styles.row, className)}>
      <span className={styles.control}>
        <input
          {...rest}
          ref={ref}
          id={checkboxId}
          type="checkbox"
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        <svg className={styles.tick} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2 6.2 4.6 8.8 10 3.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={styles.text}>
        <label className={styles.label} htmlFor={checkboxId}>
          {label}
        </label>
        {hint ? (
          <span className={styles.hint} id={`${checkboxId}-hint`}>
            {hint}
          </span>
        ) : null}
        {error ? (
          <span className={styles.error} id={`${checkboxId}-error`} role="alert">
            {error}
          </span>
        ) : null}
      </span>
    </div>
  );
});
