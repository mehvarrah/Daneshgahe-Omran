import type { ReactNode } from 'react';

export function CourseTabs({
  label,
  items,
  active,
  onChange,
  className = '',
}: {
  label: string;
  items: { id: string; label: ReactNode }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <nav className={`ce-tabs ${className}`} aria-label={label} data-reader-chrome="hide">
      {items.map((item) => (
        <button
          key={item.id} data-ce-tab={item.id}
          type="button"
          aria-pressed={item.id === active}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
