import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Formats a Date object as YYYY-MM-DD in local time.
function toYmd(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Formats a YYYY-MM-DD string into a short readable label (e.g. "Dec 14").
function shortLabel(ymd) {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// Displays an interactive date-range calendar popover with quick range presets.
export default function DateRangePicker({ dateFrom, dateTo, onChange }) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), 1); });
  const popRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => { if (popRef.current && !popRef.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => { document.removeEventListener('mousedown', onOutside); document.removeEventListener('keydown', onEsc); };
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: totalDays }, (_, i) => i + 1)];

  const applyPreset = (days) => {
    const start = new Date();
    const end = new Date(start.getTime() + days * 86400000);
    onChange(toYmd(start), toYmd(end));
    setOpen(false);
  };

  const handleDayClick = (ymd) => {
    if (!dateFrom || (dateFrom && dateTo)) return onChange(ymd, '');
    if (ymd < dateFrom) return onChange(ymd, dateFrom);
    onChange(dateFrom, ymd);
    setOpen(false);
  };

  const label = dateFrom && dateTo
    ? `${shortLabel(dateFrom)} – ${shortLabel(dateTo)}`
    : dateFrom ? `From ${shortLabel(dateFrom)}` : 'Any dates';

  return (
    <div ref={popRef} className="relative">
      <button type="button" onClick={() => setOpen((p) => !p)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-sm transition-colors duration-fast ease-smooth ${
          dateFrom ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300'
        }`}>
        <span className="inline-flex items-center gap-2 truncate"><Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />{label}</span>
        {dateFrom && (
          <span role="button" aria-label="Clear dates" onClick={(e) => { e.stopPropagation(); onChange('', ''); }} className="text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 space-y-3 animate-scale-in z-50">
          <div className="flex flex-wrap gap-1.5">
            {[{ l: 'Today', d: 0 }, { l: '7 Days', d: 7 }, { l: '30 Days', d: 30 }].map((p) => (
              <button key={p.l} type="button" onClick={() => applyPreset(p.d)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition-colors duration-fast ease-smooth">
                {p.l}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><ChevronLeft className="w-4 h-4" /></button>
            <span className="text-xs font-bold">{cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</span>
            <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><ChevronRight className="w-4 h-4" /></button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
            {DAYS.map((d, i) => <span key={i}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1 text-xs">
            {cells.map((day, idx) => {
              if (!day) return <span key={`e-${idx}`} />;
              const ymd = toYmd(new Date(year, month, day));
              const isEdge = ymd === dateFrom || ymd === dateTo;
              const inRange = dateFrom && dateTo && ymd > dateFrom && ymd < dateTo;
              return (
                <button key={ymd} type="button" onClick={() => handleDayClick(ymd)}
                  className={`h-8 rounded-lg font-medium transition-colors duration-fast ease-smooth ${
                    isEdge ? 'bg-indigo-700 text-white font-bold' : inRange ? 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}>
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
