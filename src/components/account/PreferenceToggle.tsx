"use client";

interface PreferenceToggleProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

/** Accessible switch row (role="switch"); Space/Enter toggle natively via <button>. */
export function PreferenceToggle({ id, label, description, checked, onChange }: PreferenceToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-sm font-bold text-ink">
          {label}
        </p>
        <p id={`${id}-desc`} className="mt-0.5 text-xs leading-relaxed text-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        onClick={() => onChange(!checked)}
        className={`focus-ring relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 ${
          checked ? "border-gold bg-gold" : "border-line bg-paper"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute left-0.5 top-0.5 h-4.5 w-4.5 rounded-full transition-transform duration-200 ${
            checked ? "translate-x-5 bg-obsidian" : "translate-x-0 bg-muted"
          }`}
        />
      </button>
    </div>
  );
}
