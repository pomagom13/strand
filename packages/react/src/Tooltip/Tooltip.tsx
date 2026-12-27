import { cloneElement, useId, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './Tooltip.module.css';

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement<Record<string, unknown>>;
  placement?: 'top' | 'bottom';
  delay?: number;
  className?: string;
}

/**
 * Supplementary text only. The trigger keeps its own accessible name, and the
 * tooltip is wired with aria-describedby so it is read after the name, not
 * instead of it. Escape dismisses it without moving focus.
 */
export function Tooltip({ content, children, placement = 'top', delay = 400, className }: TooltipProps) {
  const id = `tooltip-${useId()}`;
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = (immediate = false) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), immediate ? 0 : delay);
  };

  const hide = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(false);
  };

  const trigger = cloneElement(children, {
    'aria-describedby': open ? id : undefined,
    onMouseEnter: () => show(),
    onMouseLeave: hide,
    onFocus: () => show(true),
    onBlur: hide,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        hide();
      }
    },
  });

  return (
    <span className={styles.wrap}>
      {trigger}
      {open ? (
        <span role="tooltip" id={id} className={cx(styles.tooltip, styles[placement], className)}>
          {content}
        </span>
      ) : null}
    </span>
  );
}
