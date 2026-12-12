import { Compass, PlusCircle, ShieldCheck } from 'lucide-react';
import { AppView } from './Header';

interface MobileBottomNavProps {
  activeView: AppView;
  pendingCount: number;
  onNavigateView: (view: AppView) => void;
  onOpenReportModal: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export function MobileBottomNav({
  activeView,
  pendingCount,
  onNavigateView,
  onOpenReportModal,
  onScrollToSection,
}: MobileBottomNavProps) {
  const handleSection = (id: string) => {
    if (activeView !== 'public') {
      onNavigateView('public');
      setTimeout(() => onScrollToSection(id), 80);
    } else {
      onScrollToSection(id);
    }
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-white/80 bg-white/75 backdrop-blur-2xl shadow-[0_-8px_24px_-12px_rgba(2,132,199,0.16)] pb-safe md:hidden"
    >
      <div className="grid h-14 grid-cols-3 items-center">
        <button
          type="button"
          onClick={() => handleSection('feed-section')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
            activeView === 'public' ? 'text-[var(--primary)]' : 'text-slate-500'
          }`}
        >
          <Compass className="h-5 w-5" />
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">Feed</span>
        </button>

        <button
          type="button"
          onClick={onOpenReportModal}
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[var(--primary)] transition-transform active:scale-95"
        >
          <PlusCircle className="h-5 w-5 stroke-[2.2]" />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">Report</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onNavigateView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
            activeView === 'admin' ? 'text-[var(--primary)]' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <ShieldCheck className="h-5 w-5" />
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white tabular-nums">
                {pendingCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">Admin</span>
        </button>
      </div>
    </nav>
  );
}
