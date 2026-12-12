import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Lightbulb, Pause, Play, Shuffle } from 'lucide-react';
import { LOST_FOUND_FACTS } from '../data/seedData';

export function FactsSpotlight() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * LOST_FOUND_FACTS.length));
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % LOST_FOUND_FACTS.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const currentFact = LOST_FOUND_FACTS[index];

  const stepFact = (delta: number) => {
    setAutoPlay(false);
    setIndex((prev) => (prev + delta + LOST_FOUND_FACTS.length) % LOST_FOUND_FACTS.length);
  };

  const handleShuffle = () => {
    if (LOST_FOUND_FACTS.length <= 1) return;
    let next = index;
    while (next === index) {
      next = Math.floor(Math.random() * LOST_FOUND_FACTS.length);
    }
    setIndex(next);
  };

  return (
    <motion.section
      id="facts-section"
      aria-label="Lost and found facts"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full w-full min-w-0 flex-col justify-between rounded-2xl border border-white/85 bg-gradient-to-br from-amber-50/80 via-white/75 to-orange-50/70 p-3.5 shadow-card backdrop-blur-xl"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100/90 text-amber-700">
          <Lightbulb className="h-4 w-4" />
        </span>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold tracking-wide text-amber-800/80 tabular-nums">
              Did you know? · {index + 1}/{LOST_FOUND_FACTS.length}
            </p>
            <span className="text-[11px] font-semibold text-amber-700 truncate">
              {currentFact.topic}
            </span>
          </div>

          <div className="mt-1 min-h-[3.5rem]">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentFact.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="text-[13px] font-medium leading-snug text-slate-700"
              >
                {currentFact.fact}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-amber-200/50 pt-1.5">
        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-100/70"
        >
          <Shuffle className="h-3 w-3" />
          <span>Random fact</span>
        </button>

        <div className="flex items-center gap-0.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => stepFact(-1)}
            aria-label="Previous fact"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-amber-100/70 hover:text-slate-900"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause facts' : 'Play facts'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-amber-100/70 hover:text-slate-900"
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => stepFact(1)}
            aria-label="Next fact"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-amber-100/70 hover:text-slate-900"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
