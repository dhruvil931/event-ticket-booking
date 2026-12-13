import { useEffect, useRef, useState } from 'react';
import { IndianRupee, X } from 'lucide-react';

const MAX_CAP = 300;
const STEP = 5;

const PRESETS = [
  { label: 'Any', min: '', max: '' },
  { label: 'Free', min: '0', max: '0' },
  { label: 'Under ₹50', min: '0', max: '50' },
  { label: '₹50–₹100', min: '50', max: '100' },
  { label: '₹100–₹200', min: '100', max: '200' },
  { label: '₹200+', min: '200', max: '' },
];

// Displays a zero-typing price range popover with preset chips and a dual-thumb slider.
export default function PriceRangePicker({ minPrice, maxPrice, onChange }) {
  const [open, setOpen] = useState(false);
  const popRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => { if (popRef.current && !popRef.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => { document.removeEventListener('mousedown', onOutside); document.removeEventListener('keydown', onEsc); };
  }, []);

  const hasFilter = minPrice !== '' || maxPrice !== '';
  const minVal = minPrice === '' ? 0 : Math.min(MAX_CAP, Number(minPrice));
  const maxVal = maxPrice === '' ? MAX_CAP : Math.min(MAX_CAP, Number(maxPrice));
  const leftPct = (minVal / MAX_CAP) * 100;
  const widthPct = Math.max(0, ((maxVal - minVal) / MAX_CAP) * 100);

  let label = 'Any price';
  if (minPrice === '0' && maxPrice === '0') label = 'Free';
  else if (minPrice !== '' && maxPrice !== '') label = `₹${minPrice} – ₹${maxPrice}`;
  else if (minPrice !== '') label = `₹${minPrice}+`;
  else if (maxPrice !== '') label = `Up to ₹${maxPrice}`;

  return (
    <div ref={popRef} className="relative">
      <button type="button" onClick={() => setOpen((p) => !p)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-sm transition-colors duration-fast ease-smooth ${
          hasFilter ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300'
        }`}>
        <span className="inline-flex items-center gap-1.5 truncate"><IndianRupee className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />{label}</span>
        {hasFilter && (
          <span role="button" aria-label="Clear price" onClick={(e) => { e.stopPropagation(); onChange('', ''); }} className="text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 space-y-4 animate-scale-in z-50">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => {
              const active = minPrice === p.min && maxPrice === p.max;
              return (
                <button key={p.label} type="button" onClick={() => { onChange(p.min, p.max); setOpen(false); }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors duration-fast ease-smooth ${
                    active ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:text-white'
                  }`}>
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-500 dark:text-slate-400">Slide range</span>
              <span className="text-indigo-700 dark:text-indigo-400">₹{minVal} – {maxVal === MAX_CAP && maxPrice === '' ? `₹${MAX_CAP}+` : `₹${maxVal}`}</span>
            </div>

            <div className="relative h-6 flex items-center">
              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                <div style={{ left: `${leftPct}%`, width: `${widthPct}%` }} className="absolute top-0 bottom-0 bg-indigo-600 rounded-full" />
              </div>
              <input type="range" aria-label="Minimum price slider" min={0} max={MAX_CAP} step={STEP} value={minVal}
                onChange={(e) => onChange(String(Math.min(Number(e.target.value), maxVal)), maxPrice === '' ? String(MAX_CAP) : maxPrice)}
                className="dual-range absolute inset-0 w-full" />
              <input type="range" aria-label="Maximum price slider" min={0} max={MAX_CAP} step={STEP} value={maxVal}
                onChange={(e) => onChange(minPrice === '' ? '0' : minPrice, String(Math.max(Number(e.target.value), minVal)))}
                className="dual-range absolute inset-0 w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
