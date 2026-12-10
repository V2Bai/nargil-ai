import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from './icons.tsx';

export type Choice<T extends string> = { value: T; label: string; direction?: 'ltr'; disabled?: boolean };

export function OptionSelect<T extends string>({ label, value, items, onChange, disabled = false, frame = false }: {
  label: string;
  value: T;
  items: readonly Choice<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  frame?: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<T | null>(null);
  const open = active !== null && !disabled;
  const selected = items.find(option => option.value === value);
  const available = items.filter(option => !option.disabled);
  const optionId = (index: number) => `${id}-item-${index}`;

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: MouseEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setActive(null);
    };
    document.addEventListener('click', dismiss, true);
    return () => document.removeEventListener('click', dismiss, true);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${id}-item-${items.findIndex(item => item.value === active)}`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, id, items, open]);

  function commit(option: Choice<T>) {
    if (disabled || option.disabled) return;
    onChange(option.value);
    setActive(null);
    control.current?.focus({ preventScroll: true });
  }

  function keydown(event: KeyboardEvent<HTMLButtonElement>) {
    const first = available[0]?.value;
    const last = available.at(-1)?.value;
    const current = available.findIndex(item => item.value === active);
    const start = available.some(item => item.value === value) ? value : first;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const index = Math.min(available.length - 1, Math.max(0, current + step));
        setActive((open ? available[index]?.value : start) ?? null);
        break;
      }
      case 'Home':
      case 'End':
        event.preventDefault();
        setActive((event.key === 'Home' ? first : last) ?? null);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!open) setActive(start ?? null);
        else if (available[current]) commit(available[current]);
        break;
      case 'Escape':
        if (!open) break;
        event.preventDefault();
        event.stopPropagation();
        setActive(null);
        break;
      case 'Tab':
        setActive(null);
        break;
    }
  }

  return <div className="option-select" ref={root}>
    <label id={`${id}-label`} htmlFor={id}>{label}</label>
    <button type="button" id={id} ref={control} role="combobox" aria-haspopup="listbox"
      aria-expanded={open} aria-controls={open ? `${id}-options` : undefined}
      aria-activedescendant={open ? optionId(items.findIndex(item => item.value === active)) : undefined}
      aria-labelledby={`${id}-label ${id}-value`}
      className="option-trigger" data-frame={frame || undefined} disabled={disabled || !available.length}
      onKeyDown={keydown} onClick={() => setActive(open ? null : available.some(item => item.value === value) ? value : available[0]?.value ?? null)}>
      <span id={`${id}-value`} dir={selected?.direction}>{selected?.label ?? '—'}</span><ChevronDown size={16} />
    </button>
    {open && <ul id={`${id}-options`} className="option-list" role="listbox" aria-labelledby={`${id}-label`}>
      {items.map((item, index) => <li key={item.value} id={optionId(index)} role="option"
        aria-selected={item.value === value} aria-disabled={item.disabled || undefined} data-value={item.value}
        data-active={item.value === active || undefined} onPointerMove={event => {
          if (event.pointerType === 'mouse' && !item.disabled) setActive(item.value);
        }} onPointerDown={event => event.preventDefault()} onClick={() => commit(item)}>
        <span dir={item.direction}>{item.label}</span>{item.value === value && <Check size={16} />}
      </li>)}
    </ul>}
  </div>;
}
