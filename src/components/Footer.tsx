import { AppView } from './Header';
import { FindBackLogo } from './FindBackLogo';

interface FooterProps {
  onNavigateView: (view: AppView) => void;
  onOpenReportModal: () => void;
}

export function Footer({ onNavigateView, onOpenReportModal }: FooterProps) {
  return (
    <footer className="border-t border-white/80 bg-white/55 backdrop-blur-xl pb-20 md:pb-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div>
          <FindBackLogo size="sm" />
          <p className="mt-1.5 text-xs text-slate-500">
            Community for Lost &amp; Found · Reuniting lost belongings safely.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => {
              onNavigateView('public');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-slate-900"
          >
            Public Feed
          </button>
          <button type="button" onClick={onOpenReportModal} className="hover:text-slate-900">
            Report an Item
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigateView('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-slate-900"
          >
            Admin Dashboard
          </button>
        </div>
      </div>
    </footer>
  );
}
