import { createContext, useContext, useId, useMemo, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './Tabs.module.css';

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
  orientation: 'horizontal' | 'vertical';
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) throw new Error(`${component} must be used inside <Tabs>`);
  return context;
}

export interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  children: ReactNode;
  className?: string;
}

export function Tabs({ value, onValueChange, orientation = 'horizontal', children, className }: TabsProps) {
  const baseId = useId();
  const context = useMemo(
    () => ({ value, setValue: onValueChange, baseId, orientation }),
    [value, onValueChange, baseId, orientation],
  );
  return (
    <TabsContext.Provider value={context}>
      <div className={cx(styles.tabs, styles[orientation], className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabList({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  const { orientation } = useTabs('TabList');
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = orientation === 'horizontal' ? ['ArrowRight', 'ArrowLeft'] : ['ArrowDown', 'ArrowUp'];
    if (![...keys, 'Home', 'End'].includes(event.key)) return;
    const tabs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []);
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else if (event.key === keys[0]) next = (index + 1) % tabs.length;
    else next = (index - 1 + tabs.length) % tabs.length;
    tabs[next]?.focus();
    tabs[next]?.click();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={cx(styles.list, className)}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}

export function Tab({ value, children }: { value: string; children: ReactNode }) {
  const { value: selected, setValue, baseId } = useTabs('Tab');
  const isSelected = selected === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-controls={`${baseId}-panel-${value}`}
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      className={cx(styles.tab, isSelected && styles.selected)}
      onClick={() => setValue(value)}
    >
      {children}
    </button>
  );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  const { value: selected, baseId } = useTabs('TabPanel');
  if (selected !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      tabIndex={0}
      className={styles.panel}
    >
      {children}
    </div>
  );
}
