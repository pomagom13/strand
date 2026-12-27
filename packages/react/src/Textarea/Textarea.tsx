import { forwardRef, useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { Field, describedBy } from '../Field/Field';
import { cx } from '../utils/cx';
import styles from './Textarea.module.css';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  labelHidden?: boolean;
  /** Shows a live character count under the field. */
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, optional, labelHidden, showCount = false, className, id, rows = 4, maxLength, value, ...rest },
  ref,
) {
  const generated = useId();
  const textareaId = id ?? `field-${generated}`;
  const length = typeof value === 'string' ? value.length : 0;
  return (
    <Field
      id={textareaId}
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      labelHidden={labelHidden}
      className={className}
    >
      <textarea
        {...rest}
        ref={ref}
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(textareaId, hint, error)}
        className={cx(styles.textarea)}
      />
      {showCount && maxLength ? (
        <p className={styles.count} aria-live="polite">
          {length} / {maxLength}
        </p>
      ) : null}
    </Field>
  );
});
