"use client";

import { COUNTRIES, type Country } from "@/lib/enquiry-validation";

// Country code picker for phone fields. Shows a compact "IN +91" with a
// chevron; the real control is a native <select> laid over it, so phones get
// their own picker and screen readers announce the full country name.
export default function CountryCodeSelect({
  value,
  onChange,
  id,
  className = "",
}: {
  value: Country;
  onChange: (c: Country) => void;
  id?: string;
  className?: string;
}) {
  return (
    <span className={`relative inline-flex shrink-0 items-center gap-1.5 ${className}`}>
      <span aria-hidden className="text-[0.8em] font-medium tracking-[0.04em] opacity-55">
        {value.iso}
      </span>
      <span aria-hidden className="tabular-nums">+{value.dial}</span>
      <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 opacity-50" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 4.5l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <select
        id={id}
        aria-label="Country code"
        value={value.iso}
        onChange={(e) => onChange(COUNTRIES.find((c) => c.iso === e.target.value) ?? value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        {COUNTRIES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.name} (+{c.dial})
          </option>
        ))}
      </select>
    </span>
  );
}
