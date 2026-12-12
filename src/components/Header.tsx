import { motion } from 'motion/react';
import { FindBackLogo } from './FindBackLogo';

export type AppView = 'public' | 'admin';

interface HeaderProps {
  activeView: AppView;
  onNavigateView: (view: AppView) => void;
  onOpenReportModal: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export function Header({
  activeView,
  onNavigateView,
  onOpenReportModal,
  onScrollToSection,
}: HeaderProps) {
  const handleNavJump = (sectionId: string) => {
    if (activeView !== 'public') {
      onNavigateView('public');
      setTimeout(() => onScrollToSection(sectionId), 80);
    } else {
      onScrollToSection(sectionId);
    }
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-white/75 bg-white/65 backdrop-blur-xl shadow-[inset_0_-1px_0_rgba(255,255,255,0.6),0_6px_24px_-12px_rgba(2,132,199,0.14)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6">
        {/* Zone 1: Custom FindBack Logo Lockup */}
        <button
          type="button"
          onClick={() => {
            onNavigateView('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="FindBack home"
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
        >
          <FindBackLogo />
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleNavJump('feed-section')}
            className={`relative py-1 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 ${
              activeView === 'public' ? 'text-slate-900 font-semibold' : ''
            }`}
          >
            Browse Items
            {activeView === 'public' && (
              <motion.span
                layoutId="nav-underline"
                className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-gradient-to-r from-sky-600 to-teal-600"
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavJump('how-it-works')}
            className="py-1 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Tips
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigateView('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`relative py-1 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 ${
              activeView === 'admin' ? 'text-slate-900 font-semibold' : ''
            }`}
          >
            Admin Portal
            {activeView === 'admin' && (
              <motion.span
                layoutId="nav-underline"
                className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-gradient-to-r from-sky-600 to-teal-600"
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary liquid action button */}
        <div className="flex items-center shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={onOpenReportModal}
            className="min-h-[40px] rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-sky-600/20 ring-1 ring-white/40 transition-all hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 whitespace-nowrap shrink-0 sm:px-5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Report Item
          </motion.button>
        </div>
      </div>
    </header>
  );
}
