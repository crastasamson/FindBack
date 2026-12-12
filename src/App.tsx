import { lazy, Suspense, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  INITIAL_ADMINS,
  INITIAL_ITEMS,
  INITIAL_SETTINGS,
} from './data/seedData';
import { useLocalStorage } from './hooks/useLocalStorage';
import { AdminAccount, AppSettings, ItemReport, ItemStatus } from './types';
import { ToastProvider, useToast } from './components/ToastContext';
import { AppView, Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HeroSection } from './components/HeroSection';
import { PublicFeed, FeedTab } from './components/PublicFeed';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FactsSpotlight } from './components/FactsSpotlight';
import { Footer } from './components/Footer';

const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
const ItemDetailModal = lazy(() =>
  import('./components/ItemDetailModal').then((m) => ({ default: m.ItemDetailModal }))
);
const ReportItemModal = lazy(() =>
  import('./components/ReportItemModal').then((m) => ({ default: m.ReportItemModal }))
);

function FindBackApp() {
  const [items, setItems] = useLocalStorage<ItemReport[]>('findback_items_v1', INITIAL_ITEMS);
  const [admins, setAdmins] = useLocalStorage<AdminAccount[]>('findback_admins_v1', INITIAL_ADMINS);
  const [settings, setSettings] = useLocalStorage<AppSettings>(
    'findback_settings_v1',
    INITIAL_SETTINGS
  );
  const [currentAdminId, setCurrentAdminId] = useLocalStorage<string | null>(
    'findback_admin_session_v1',
    null
  );

  const [activeView, setActiveView] = useState<AppView>('public');
  const [feedTab, setFeedTab] = useState<FeedTab>('all');
  const [selectedItem, setSelectedItem] = useState<ItemReport | null>(null);
  const [hasOpenedDetail, setHasOpenedDetail] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [hasOpenedReport, setHasOpenedReport] = useState(false);
  const [reportDefaultStatus, setReportDefaultStatus] = useState<ItemStatus>('Lost');

  const { showToast } = useToast();

  const metrics = useMemo(() => {
    const publicOnly = items.filter((i) => i.moderationStatus !== 'Pending');
    return {
      total: publicOnly.length,
      lost: publicOnly.filter((i) => i.status === 'Lost').length,
      found: publicOnly.filter((i) => i.status === 'Found').length,
      resolved: items.filter((i) => i.moderationStatus === 'Resolved').length,
    };
  }, [items]);

  const pendingCount = useMemo(
    () => items.filter((i) => i.moderationStatus === 'Pending').length,
    [items]
  );

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectItem = (item: ItemReport) => {
    setHasOpenedDetail(true);
    setSelectedItem(item);
  };

  const handleOpenReportModal = (defaultStatus: ItemStatus = 'Lost') => {
    setHasOpenedReport(true);
    setReportDefaultStatus(defaultStatus);
    setReportModalOpen(true);
  };

  const handleQuickFilterStatus = (status: ItemStatus) => {
    setFeedTab(status === 'Lost' ? 'lost' : 'found');
    scrollToSection('feed-section');
  };

  const handlePublicReportSubmit = (
    data: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const newItem: ItemReport = {
      ...data,
      id: `itm-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);

    if (newItem.moderationStatus === 'Pending') {
      showToast('Report submitted for review. An admin will approve it shortly.', 'success');
    } else {
      showToast('Report published directly to the feed.', 'success');
    }
  };

  const handleAdminAddOrUpdateItem = (
    data: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === existingId
            ? { ...item, ...data, updatedAt: new Date().toISOString() }
            : item
        )
      );
      showToast('Item report updated.', 'success');
    } else {
      const created: ItemReport = {
        ...data,
        id: `itm-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => [created, ...prev]);
      showToast('Verified item added to feed.', 'success');
    }
  };

  const handleApproveItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, moderationStatus: 'Approved', updatedAt: new Date().toISOString() }
          : item
      )
    );
    showToast('Item approved and published to feed.', 'success');
  };

  const handleRejectItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Pending report rejected and removed.', 'info');
  };

  const handleToggleResolved = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextStatus = target.moderationStatus === 'Resolved' ? 'Approved' : 'Resolved';
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, moderationStatus: nextStatus, updatedAt: new Date().toISOString() }
          : item
      )
    );
    showToast(
      nextStatus === 'Resolved'
        ? 'Item marked as Resolved / Returned.'
        : 'Item reopened on public feed.',
      'success'
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Item deleted permanently.', 'info');
  };

  const handleRegisterAdmin = (newAdmin: Omit<AdminAccount, 'id' | 'createdAt'>) => {
    const created: AdminAccount = {
      ...newAdmin,
      id: `adm-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAdmins((prev) => [...prev, created]);
    showToast('New admin registered.', 'success');
  };

  const handleRemoveAdmin = (id: string) => {
    const target = admins.find((a) => a.id === id);
    if (!target) return;
    if (target.role === 'Super Admin') {
      const superAdmins = admins.filter((a) => a.role === 'Super Admin');
      if (superAdmins.length <= 1) {
        showToast('Cannot remove the last remaining Super Admin.', 'error');
        return;
      }
    }
    setAdmins((prev) => prev.filter((a) => a.id !== id));
    showToast('Admin account removed.', 'info');
  };

  const handleToggleAutoApprove = (val: boolean) => {
    setSettings({ autoApproveSubmissions: val });
    showToast(
      val
        ? 'Auto-approve enabled for new public reports.'
        : 'Manual moderation enabled for new public reports.',
      'info'
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip pt-14 text-[var(--foreground)] sm:pt-16">
      <Header
        activeView={activeView}
        onNavigateView={setActiveView}
        onOpenReportModal={() => handleOpenReportModal('Lost')}
        onScrollToSection={scrollToSection}
      />

      <main className="flex-1">
        {activeView === 'public' ? (
          <>
            <HeroSection
              metrics={metrics}
              onOpenReportModal={handleOpenReportModal}
              onQuickFilterStatus={handleQuickFilterStatus}
            />
            <PublicFeed
              items={items}
              activeTab={feedTab}
              onTabChange={setFeedTab}
              onSelectItem={handleSelectItem}
              onOpenReportModal={handleOpenReportModal}
            />
            <HowItWorksSection />
            <div className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
              <FactsSpotlight />
            </div>
          </>
        ) : (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm font-medium text-slate-500">
                Loading Admin Portal...
              </div>
            }
          >
            <AdminPortal
              items={items}
              admins={admins}
              currentAdminId={currentAdminId}
              settings={settings}
              onLogin={(id) => setCurrentAdminId(id)}
              onLogout={() => {
                setCurrentAdminId(null);
                showToast('Signed out of Admin Portal.', 'info');
              }}
              onAddOrUpdateItem={handleAdminAddOrUpdateItem}
              onApproveItem={handleApproveItem}
              onRejectItem={handleRejectItem}
              onToggleResolved={handleToggleResolved}
              onDeleteItem={handleDeleteItem}
              onRegisterAdmin={handleRegisterAdmin}
              onRemoveAdmin={handleRemoveAdmin}
              onToggleAutoApprove={handleToggleAutoApprove}
            />
          </Suspense>
        )}
      </main>

      <Footer
        onNavigateView={setActiveView}
        onOpenReportModal={() => handleOpenReportModal('Lost')}
      />

      <MobileBottomNav
        activeView={activeView}
        pendingCount={pendingCount}
        onNavigateView={setActiveView}
        onOpenReportModal={() => handleOpenReportModal('Lost')}
        onScrollToSection={scrollToSection}
      />

      {hasOpenedDetail && (
        <Suspense fallback={null}>
          <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
        </Suspense>
      )}

      {hasOpenedReport && (
        <Suspense fallback={null}>
          <ReportItemModal
            isOpen={reportModalOpen}
            onClose={() => setReportModalOpen(false)}
            onSubmitItem={handlePublicReportSubmit}
            defaultStatus={reportDefaultStatus}
            isAdminMode={false}
            autoApproveEnabled={settings.autoApproveSubmissions}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <FindBackApp />
      </ToastProvider>
    </MotionConfig>
  );
}
