import { motion } from 'motion/react';
import {
  Camera,
  CheckCircle2,
  HandHeart,
  Search,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import { ItemStatus } from '../types';

interface HeroSectionProps {
  metrics: {
    total: number;
    lost: number;
    found: number;
    resolved: number;
  };
  onOpenReportModal: (defaultStatus?: ItemStatus) => void;
  onQuickFilterStatus: (status: ItemStatus) => void;
}

export function HeroSection({
  metrics,
  onOpenReportModal,
  onQuickFilterStatus,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/75 bg-hero text-slate-900">
      {/* Liquid Aurora Ambient Pools */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-sky-300/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-teal-300/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-0 h-56 w-56 rounded-full bg-indigo-300/35 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 pt-6 pb-20 sm:gap-8 sm:px-6 sm:pt-12 sm:pb-24 md:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        {/* Left Column: Bold Headline + Clickable Liquid Metric Cards */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0"
        >
          <div className="liquid-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-sky-900">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
            <span>Community for Lost &amp; Found</span>
          </div>

          <h1
            className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:mt-4 sm:text-5xl lg:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            Bring lost things{' '}
            <span className="bg-gradient-to-r from-sky-600 via-blue-600 to-teal-600 bg-clip-text text-transparent">
              back home.
            </span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:mt-4 sm:text-lg">
            Search what your community has found, or post what you lost in under a minute.
          </p>

          <div className="mt-5 grid max-w-md grid-cols-2 gap-3 sm:mt-6">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={() => onQuickFilterStatus('Lost')}
              className="liquid-glass rounded-2xl p-3.5 text-left transition-all hover:bg-white/80 sm:p-4"
            >
              <p className="font-display text-2xl font-extrabold text-[var(--lost)] tabular-nums">
                {metrics.lost}
              </p>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">Lost reports</p>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={() => onQuickFilterStatus('Found')}
              className="liquid-glass rounded-2xl p-3.5 text-left transition-all hover:bg-white/80 sm:p-4"
            >
              <p className="font-display text-2xl font-extrabold text-[var(--found)] tabular-nums">
                {metrics.found}
              </p>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">Found items</p>
            </motion.button>
          </div>
        </motion.div>

        {/* Right Column: Liquid Glass "What happened?" Action Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0"
        >
          <div className="liquid-glass-strong rounded-3xl p-5">
            <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              What happened?
            </p>

            <div className="mt-3 grid gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={() => onOpenReportModal('Lost')}
                className="group liquid-glass flex items-center gap-3.5 rounded-2xl p-4 text-left text-slate-900 transition-all hover:bg-white/90"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/15 to-amber-500/20 text-[var(--lost)] ring-1 ring-orange-200/70">
                  <Search className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-bold text-slate-900 sm:text-base">
                    I lost something
                  </span>
                  <span className="block text-xs text-slate-500 sm:text-sm">
                    Post a report in a minute
                  </span>
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={() => onOpenReportModal('Found')}
                className="group liquid-glass flex items-center gap-3.5 rounded-2xl p-4 text-left text-slate-900 transition-all hover:bg-white/90"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/15 to-emerald-500/20 text-[var(--found)] ring-1 ring-teal-200/70">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-bold text-slate-900 sm:text-base">
                    I found something
                  </span>
                  <span className="block text-xs text-slate-500 sm:text-sm">
                    Help it get back to its owner
                  </span>
                </span>
              </motion.button>
            </div>

            <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              {[
                { icon: Camera, label: '1. Report', color: 'text-sky-600' },
                { icon: SearchCheck, label: '2. Match', color: 'text-indigo-600' },
                { icon: HandHeart, label: '3. Reunite', color: 'text-teal-600' },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.label}
                    className="liquid-pill rounded-xl p-2.5 text-slate-700"
                  >
                    <Icon className={`mx-auto h-4 w-4 ${step.color}`} />
                    <span className="mt-1 block font-semibold">{step.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
