"use client";
import type { Shade } from "@/lib/data";
export default function Shades({ shades, value, onChange }: { shades: Shade[]; value: string; onChange: (s: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[15px] font-semibold">Shade: {value}</legend>
      <div className="flex flex-wrap gap-2.5">{shades.map((s) => (
        <label key={s.name} title={s.name} className="cursor-pointer"><input type="radio" name="shade" className="peer sr-only" checked={value === s.name} onChange={() => onChange(s.name)} aria-label={s.name} />
          <span className="block h-14 w-10 rounded-full transition-all duration-300 hover:-translate-y-1 peer-checked:-translate-y-1 peer-checked:shadow-[0_0_0_3px_#fff,0_0_0_6px_#5c1233] peer-focus-visible:shadow-[0_0_0_3px_#fff,0_0_0_6px_#c2305f]" style={{ background: s.hex }} /></label>))}</div>
    </fieldset>
  );
}
