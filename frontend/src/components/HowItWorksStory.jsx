import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, QrCode, Search, ShieldCheck, Ticket } from 'lucide-react';

const STEPS = [
  { icon: Search, tag: 'STEP 01', title: 'Search & Filter Live Events', desc: 'Narrow down concerts, summits, sports, and theatre by venue, date window, or price slider.', badge: 'BROWSE', grad: 'from-[#0EA5E9] to-[#4F46E5]', tf: 'rotateY(-14deg) rotateX(6deg) scale(0.96)' },
  { icon: ShieldCheck, tag: 'STEP 02', title: 'Lock Seats Atomically', desc: 'Your ticket count is verified and decremented in one safe transaction with zero overselling.', badge: 'RESERVED', grad: 'from-[#4F46E5] to-[#7C3AED]', tf: 'rotateY(0deg) rotateX(0deg) scale(1)' },
  { icon: CheckCircle2, tag: 'STEP 03', title: 'Flip & Scan QR Entry Pass', desc: 'Access your animated 3D pass anytime, print a PDF ticket, or export an .ics calendar invite.', badge: 'QR READY', grad: 'from-[#10B981] to-[#4F46E5]', tf: 'rotateY(14deg) rotateX(5deg) scale(1.03)' },
];

// Displays sticky 3D ticket storytelling driven by IntersectionObserver as users scroll through steps.
export default function HowItWorksStory() {
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIdx(Number(entry.target.dataset.step));
        }
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: 0.2 }
    );
    stepRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const current = STEPS[activeIdx] || STEPS[0];
  const CurrentIcon = current.icon;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 lg:sticky lg:top-28 perspective-1000">
        <div className="space-y-4">
          <h2 className="section-title font-extrabold">How StagePass Works</h2>
          <p className="text-sm text-[var(--text-muted)]">Scroll through each step to watch your digital pass take shape.</p>
          <div
            style={{ transform: current.tf }}
            className={`preserve-3d transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] rounded-2xl bg-gradient-to-br ${current.grad} p-6 text-white shadow-lifted border border-white/20`}
          >
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/85">
              <span>{current.tag}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-950/35 text-[#FBBF24]">{current.badge}</span>
            </div>
            <div className="my-6 flex items-center gap-4">
              <span className="p-3.5 rounded-2xl bg-white/15 border border-white/20"><CurrentIcon className="w-7 h-7" /></span>
              <div>
                <p className="text-xl font-extrabold">{current.title}</p>
                <p className="text-xs text-white/80 mt-0.5 font-num">PASS · STAGEPASS-2026</p>
              </div>
            </div>
            <div className="pt-4 border-t border-dashed border-white/30 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5"><Ticket className="w-4 h-4 text-[#FBBF24]" /> Instant Confirmation</span>
              <QrCode className="w-5 h-5 opacity-90" />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = activeIdx === idx;
          return (
            <button
              key={step.tag}
              type="button"
              data-step={idx}
              ref={(el) => { stepRefs.current[idx] = el; }}
              onClick={() => setActiveIdx(idx)}
              className={`w-full text-left rounded-2xl p-6 border transition-[transform,border-color,box-shadow] duration-200 ${
                isActive ? 'bg-[var(--surface)] border-[var(--primary)] shadow-medium translate-x-1' : 'bg-[var(--surface)]/70 border-[var(--border)] opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className={`p-3 rounded-xl shrink-0 ${isActive ? 'brand-gradient text-white shadow-soft' : 'bg-[var(--surface-2)] text-[var(--primary)]'}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold tracking-wider uppercase text-[var(--primary)]">{step.tag}</span>
                  <h3 className="text-lg font-bold text-[var(--text)]">{step.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{step.desc}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
