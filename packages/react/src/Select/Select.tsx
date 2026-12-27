import { forwardRef, useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { Field, describedBy } from '../Field/Field';
import { cx } from '../utils/cx';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  labelHidden?: boolean;
  options: SelectOption[];
  placeholder?: string;
}

/**
 * A native <select>: the platform popup keeps type-ahead, touch and screen
 * reader behaviour that a custom listbox would have to rebuild badly.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, optional, labelHidden, options, placeholder, className, id, ...rest },
  ref,
) {
  const generated = useId();
  const selectId = id ?? `field-${generated}`;
  return (
    <Field
      id={selectId}
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      labelHidden={labelHidden}
      className={className}
    >
      <div className={styles.wrap}>
        <select
          {...rest}
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(selectId, hint, error)}
          className={styles.select}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <svg className={styles.chevron} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </Field>
  );
});
