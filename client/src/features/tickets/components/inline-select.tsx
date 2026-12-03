"use client";

import { useState, useCallback } from "react";

interface InlineSelectProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  children: React.ReactNode;
}

export function InlineSelect<T extends string>({
  value,
  options,
  onChange,
  children,
}: InlineSelectProps<T>) {
  const [open, setOpen] = useState(false);

  const handleSelect = useCallback(
    (val: T) => {
      onChange(val);
      setOpen(false);
    },
    [onChange]
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="cursor-pointer rounded-sm hover:opacity-80 focus:outline-none"
      >
        {children}
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
          />
          <div className="absolute left-0 top-full z-50 mt-1 min-w-[140px] rounded-md border bg-popover p-1 shadow-md">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect(opt.value);
                }}
              >
                {value === opt.value && (
                  <span className="text-primary">✓</span>
                )}
                <span className={value === opt.value ? "" : "pl-4"}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
