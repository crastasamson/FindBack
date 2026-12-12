import { motion } from 'motion/react';
import { Camera, SearchCheck, HandHeart } from 'lucide-react';

const TIPS = [
  {
    title: 'Add a clear photo',
    description:
      'Reports with photos get matched much faster. Show distinctive stickers, cases, or marks.',
    icon: Camera,
    iconBg: 'bg-sky-500/15 text-sky-700 ring-1 ring-sky-200/80',
  },
  {
    title: 'Include exact details',
    description:
      'Add brand, color, and the specific station, café table, or building floor where it happened.',
    icon: SearchCheck,
    iconBg: 'bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-200/80',
  },
  {
    title: 'Verify before handover',
    description:
      'Ask claimants to confirm unique identifying details or lock-screen info before meeting in public.',
    icon: HandHeart,
    iconBg: 'bg-teal-500/15 text-teal-700 ring-1 ring-teal-200/80',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6">
      <div className="grid gap-4 md:grid-cols-3">
        {TIPS.map((tip, idx) => {
          const Icon = tip.icon;
          return (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -2 }}
              className="liquid-glass rounded-2xl p-5 transition-all hover:bg-white/85"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tip.iconBg}`}>
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                {tip.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{tip.description}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
