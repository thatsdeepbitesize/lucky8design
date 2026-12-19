"use client";

import { MAX_LINE_QTY } from "@/lib/site";

interface QuantityStepperProps {
  value: number;
  onChange: (qty: number) => void;
  disabled?: boolean;
  label?: string;
}

export function QuantityStepper({ value, onChange, disabled = false, label = "Quantity" }: QuantityStepperProps) {
  const dec = () => onChange(Math.max(1, value - 1));
  const inc = () => onChange(Math.min(MAX_LINE_QTY, value + 1));

  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-center rounded-sm border border-line bg-alabaster ${disabled ? "opacity-50" : ""}`}
    >
      <button
        type="button"
        onClick={dec}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
        className="focus-ring h-12 w-12 text-lg text-ink hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <output aria-live="polite" className="price w-10 text-center text-base font-bold text-ink">
        {value}
      </output>
      <button
        type="button"
        onClick={inc}
        disabled={disabled || value >= MAX_LINE_QTY}
        aria-label="Increase quantity"
        className="focus-ring h-12 w-12 text-lg text-ink hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
