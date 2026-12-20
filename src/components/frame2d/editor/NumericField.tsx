import { useState } from 'react';
import { normalizeNumber, parseFrameNumber } from './numbers';

interface NumericFieldProps {
  value: number | null;
  onChange: (value: number) => void;
  onClear?: () => void;
  min?: number;
  max?: number;
  step?: number | string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  label?: string;
}

// Keep partial decimals and signs local. One completed edit should take one undo.
export function NumericField({
  value,
  onChange,
  onClear,
  min,
  max,
  step,
  disabled,
  className,
  placeholder,
  label,
}: NumericFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const display = value == null ? '' : String(value);
  function commit() {
    if (draft === null) return;
    setDraft(null);
    if (!draft.trim() && onClear) {
      onClear();
      return;
    }
    const next = parseFrameNumber(draft, min, max);
    if (next !== null && next !== value) onChange(next);
  }
  return (
    <input
      type="text"
      inputMode="decimal"
      dir="ltr"
      disabled={disabled}
      value={draft ?? display}
      placeholder={placeholder}
      aria-label={label}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setDraft(normalizeNumber(event.target.value))}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          setDraft(null);
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          const increment = Number(step) || 1;
          const start = parseFrameNumber(draft ?? display) ?? value ?? 0;
          const next = start + (event.key === 'ArrowUp' ? increment : -increment);
          setDraft(String(parseFrameNumber(String(Math.round(next * 10000) / 10000), min, max) ?? start));
        } else if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}
