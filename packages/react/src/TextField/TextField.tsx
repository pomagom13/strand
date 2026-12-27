import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { Field, describedBy } from '../Field/Field';
import { cx } from '../utils/cx';
import styles from './TextField.module.css';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  labelHidden?: boolean;
  size?: 'sm' | 'md';
  leadingIcon?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, optional, labelHidden, size = 'md', leadingIcon, className, id, ...rest },
  ref,
) {
  const generated = useId();
  const inputId = id ?? `field-${generated}`;
  return (
    <Field
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      labelHidden={labelHidden}
      className={className}
    >
      <div className={cx(styles.wrap, leadingIcon ? styles.withIcon : undefined)}>
        {leadingIcon ? (
          <span className={styles.icon} aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(inputId, hint, error)}
          className={cx(styles.input, styles[size], leadingIcon ? styles.inputWithIcon : undefined)}
        />
      </div>
    </Field>
  );
});
