import { useEffect, useState } from 'react';

export type SkinId = 'strand' | 'ledger' | 'signal';

export const SKINS: Array<{ id: SkinId; label: string }> = [
  { id: 'strand', label: 'Strand' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'signal', label: 'Signal' },
];

const STORAGE_KEY = 'strand.skin';

function readSkin(): SkinId {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'strand' || saved === 'ledger' || saved === 'signal') return saved;
  } catch {
    // private mode, storage disabled: fall through to the default
  }
  return 'ledger';
}

/**
 * The active identity lives on <html data-skin>, so every token override and
 * structural rule in the skin stylesheet follows from one attribute. The choice
 * is remembered. Ledger is the default; the original look is still one click away.
 */
export function useSkin() {
  const [skin, setSkin] = useState<SkinId>(() => {
    const initial = readSkin();
    // Set before the first render so the default identity paints immediately
    // instead of flashing an unstyled frame.
    document.documentElement.dataset.skin = initial;
    return initial;
  });

  useEffect(() => {
    document.documentElement.dataset.skin = skin;
    try {
      window.localStorage.setItem(STORAGE_KEY, skin);
    } catch {
      // remembering is a nicety, not a requirement
    }
  }, [skin]);

  return [skin, setSkin] as const;
}

export function SkinSwitcher({ skin, onChange }: { skin: SkinId; onChange: (next: SkinId) => void }) {
  return (
    <div className="skin-switcher">
      <div className="skin-switch" role="group" aria-label="Visual direction">
        {SKINS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="skin-switch__option"
            aria-pressed={skin === item.id}
            onClick={() => onChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="skin-select">
        <span className="visually-hidden">Visual direction</span>
        <select value={skin} onChange={(event) => onChange(event.target.value as SkinId)}>
          {SKINS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
