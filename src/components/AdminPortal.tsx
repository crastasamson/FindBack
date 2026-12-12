import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  HelpCircle,
  KeyRound,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AdminAccount,
  AdminRole,
  AppSettings,
  ItemReport,
  ModerationStatus,
} from '../types';
import { formatItemDateTime, formatShortDate } from '../utils/imageHelpers';
import { ItemVisual } from './ItemVisual';
import { ReportItemModal } from './ReportItemModal';
import { useToast } from './ToastContext';

interface AdminPortalProps {
  items: ItemReport[];
  admins: AdminAccount[];
  currentAdminId: string | null;
  settings: AppSettings;
  onLogin: (adminId: string) => void;
  onLogout: () => void;
  onAddOrUpdateItem: (
    data: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => void;
  onApproveItem: (id: string) => void;
  onRejectItem: (id: string) => void;
  onToggleResolved: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onRegisterAdmin: (admin: Omit<AdminAccount, 'id' | 'createdAt'>) => void;
  onRemoveAdmin: (id: string) => void;
  onToggleAutoApprove: (val: boolean) => void;
}

type AdminTab = 'queue' | 'items' | 'admins';

export function AdminPortal({
  items,
  admins,
  currentAdminId,
  settings,
  onLogin,
  onLogout,
  onAddOrUpdateItem,
  onApproveItem,
  onRejectItem,
  onToggleResolved,
  onDeleteItem,
  onRegisterAdmin,
  onRemoveAdmin,
  onToggleAutoApprove,
}: AdminPortalProps) {
  const { showToast } = useToast();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showHelperTooltip, setShowHelperTooltip] = useState(true);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('queue');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState<'All' | ModerationStatus>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Admin Item Editor Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemReport | null>(null);

  // Register New Admin form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('Moderator');

  const currentAdmin = useMemo(
    () => admins.find((a) => a.id === currentAdminId) || null,
    [admins, currentAdminId]
  );

  const metrics = useMemo(() => {
    const total = items.length;
    const pending = items.filter((i) => i.moderationStatus === 'Pending').length;
    const activeLost = items.filter(
      (i) => i.status === 'Lost' && i.moderationStatus === 'Approved'
    ).length;
    const activeFound = items.filter(
      (i) => i.status === 'Found' && i.moderationStatus === 'Approved'
    ).length;
    const resolved = items.filter((i) => i.moderationStatus === 'Resolved').length;
    return { total, pending, activeLost, activeFound, resolved };
  }, [items]);

  const pendingItems = useMemo(
    () =>
      items
        .filter((i) => i.moderationStatus === 'Pending')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [items]
  );

  const filteredAllItems = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return items
      .filter((item) => {
        if (adminStatusFilter !== 'All' && item.moderationStatus !== adminStatusFilter) {
          return false;
        }
        if (q) {
          const matches =
            item.itemName.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            item.location.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [items, adminSearch, adminStatusFilter]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const matched = admins.find(
      (a) =>
        a.email.toLowerCase() === loginEmail.trim().toLowerCase() &&
        a.password === loginPassword
    );
    if (!matched) {
      setLoginError('Invalid email or password. Check the demo credentials helper below.');
      return;
    }
    onLogin(matched.id);
    showToast(`Signed in as ${matched.name}`, 'success');
    setLoginPassword('');
  };

  const handleAdminCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    const email = newEmail.trim().toLowerCase();
    const password = newPassword.trim();

    if (!name || !email || !password) {
      showToast('Please fill in name, email, and password.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid admin email address.', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password should be at least 6 characters.', 'error');
      return;
    }
    if (admins.some((a) => a.email.toLowerCase() === email)) {
      showToast('An admin account with this email already exists.', 'error');
      return;
    }

    onRegisterAdmin({ name, email, password, role: newRole });
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewRole('Moderator');
  };

  // Unauthenticated View: Admin Login Portal
  if (!currentAdmin) {
    return (
      <section className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="liquid-glass-strong rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
              <KeyRound className="h-5 w-5" />
            </div>
            <button
              type="button"
              onClick={() => setShowHelperTooltip((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <HelpCircle className="h-4 w-4 text-[var(--primary)]" />
              <span>Demo Access</span>
            </button>
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            FindBack Admin Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in to moderate pending reports, manage listings, and register admins.
          </p>

          <AnimatePresence>
            {showHelperTooltip && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-4 rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-xs text-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">Pre-seeded Super Admin Credentials</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-700">
                      Email: admin@lostfound.com
                    </p>
                    <p className="font-mono text-[11px] text-slate-700">
                      Password: admin123
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail('admin@lostfound.com');
                      setLoginPassword('admin123');
                      setLoginError('');
                    }}
                    className="shrink-0 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[var(--primary-hover)]"
                  >
                    Auto-Fill
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            {loginError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {loginError}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@lostfound.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              className="h-11 w-full rounded-xl bg-[var(--primary)] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--primary-hover)]"
            >
              Sign In to Dashboard
            </motion.button>
          </form>
        </motion.div>
      </section>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Workspace Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-teal-700">
            Moderation &amp; Operations · {currentAdmin.role}
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Signed in as <span className="font-medium text-slate-800">{currentAdmin.name}</span> (
            {currentAdmin.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Auto-Approve Moderation Setting Toggle */}
          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 select-none">
            <input
              type="checkbox"
              checked={settings.autoApproveSubmissions}
              onChange={(e) => onToggleAutoApprove(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>Auto-approve new submissions</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setEditorOpen(true);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Verified Item</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 text-slate-500" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* 5 Summary Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="liquid-glass rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Total Reports</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.total}
          </p>
        </div>
        <div className="liquid-glass rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Pending Approval</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600 tabular-nums">
            {metrics.pending}
          </p>
        </div>
        <div className="liquid-glass rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Active Lost</p>
          <p className="mt-1 font-display text-2xl font-bold text-orange-600 tabular-nums">
            {metrics.activeLost}
          </p>
        </div>
        <div className="liquid-glass rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Active Found</p>
          <p className="mt-1 font-display text-2xl font-bold text-teal-700 tabular-nums">
            {metrics.activeFound}
          </p>
        </div>
        <div className="liquid-glass col-span-2 rounded-xl p-4 sm:col-span-1">
          <p className="text-xs font-medium text-slate-500">Resolved Items</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.resolved}
          </p>
        </div>
      </div>

      {/* Admin Workspace Tabs */}
      <div className="mt-7 flex items-center gap-2 overflow-x-auto border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('queue')}
          className={`relative min-h-[44px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'queue' ? 'text-[var(--primary)]' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Moderation Queue ({metrics.pending})</span>
          {activeTab === 'queue' && (
            <motion.span
              layoutId="admin-tab-bar"
              className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--primary)]"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('items')}
          className={`relative min-h-[44px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'items' ? 'text-[var(--primary)]' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Manage All Items ({metrics.total})</span>
          {activeTab === 'items' && (
            <motion.span
              layoutId="admin-tab-bar"
              className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--primary)]"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('admins')}
          className={`relative min-h-[44px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'admins' ? 'text-[var(--primary)]' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Manage Admins ({admins.length})</span>
          {activeTab === 'admins' && (
            <motion.span
              layoutId="admin-tab-bar"
              className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--primary)]"
            />
          )}
        </button>
      </div>

      {/* Tab 1: Moderation Queue */}
      {activeTab === 'queue' && (
        <div className="mt-6">
          {pendingItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <ShieldCheck className="h-9 w-9 text-teal-700" />
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                Moderation queue is clear
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                All submitted reports have been reviewed. New user reports will appear here unless
                auto-approve is enabled.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 sm:w-44 sm:shrink-0">
                    <ItemVisual
                      imageUrl={item.imageUrl}
                      itemName={item.itemName}
                      category={item.category}
                      color={item.color}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${
                          item.status === 'Lost'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {item.status === 'Lost' ? (
                          <AlertCircle className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {item.status}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {item.category} · {item.brand} · {item.color}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {item.itemName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      <span className="font-medium text-slate-800">{item.location}</span> ·{' '}
                      <span className="tabular-nums">{formatItemDateTime(item.dateTime)}</span>
                    </p>
                    {item.description && (
                      <p className="text-sm text-slate-600 line-clamp-2">{item.description}</p>
                    )}
                    <p className="text-xs text-slate-500">
                      Contact:{' '}
                      {[item.contactEmail, item.contactPhone].filter(Boolean).join(' · ')}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
                    <button
                      type="button"
                      onClick={() => onApproveItem(item.id)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      <Check className="h-4 w-4" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectItem(item.id)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <X className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Full CRUD Management */}
      {activeTab === 'items' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Filter items..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={adminStatusFilter}
                onChange={(e) =>
                  setAdminStatusFilter(e.target.value as 'All' | ModerationStatus)
                }
                aria-label="Filter by moderation status"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="All">All Moderation States</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Resolved">Resolved / Returned</option>
              </select>
            </div>
          </div>

          {/* Mobile Cards View (<md) */}
          <div className="space-y-3 md:hidden">
            {filteredAllItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <ItemVisual
                      imageUrl={item.imageUrl}
                      itemName={item.itemName}
                      category={item.category}
                      color={item.color}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          item.status === 'Lost'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          item.moderationStatus === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.moderationStatus === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {item.moderationStatus}
                      </span>
                    </div>
                    <h4 className="mt-1 font-display text-sm font-bold text-slate-900 truncate">
                      {item.itemName}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">
                      {item.location} · {formatShortDate(item.dateTime)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onToggleResolved(item.id)}
                    className="min-h-[38px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
                  >
                    {item.moderationStatus === 'Resolved' ? 'Reopen' : 'Mark Resolved'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setEditorOpen(true);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  {confirmDeleteId === item.id ? (
                    <div className="flex w-full items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteItem(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[38px] flex-1 rounded-xl bg-red-600 px-3 text-xs font-semibold text-white"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[38px] rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Delete ${item.itemName}`}
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {filteredAllItems.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
                No items match the current search or status filter.
              </div>
            )}
          </div>

          {/* Desktop Table View (md+) */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Location &amp; Date</th>
                    <th className="px-4 py-3">Moderation</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAllItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            <ItemVisual
                              imageUrl={item.imageUrl}
                              itemName={item.itemName}
                              category={item.category}
                              color={item.color}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[200px]">
                              {item.itemName}
                            </p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">
                              {item.category} · {item.brand}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${
                            item.status === 'Lost'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p className="font-medium text-slate-800 truncate max-w-[220px]">
                          {item.location}
                        </p>
                        <p className="tabular-nums text-slate-500">
                          {formatShortDate(item.dateTime)}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
                            item.moderationStatus === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.moderationStatus === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {item.moderationStatus}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleResolved(item.id)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                          >
                            {item.moderationStatus === 'Resolved' ? 'Reopen' : 'Mark Resolved'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${item.itemName}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteItem(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Delete ${item.itemName}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredAllItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                        No items match the current search or status filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Manage Admins (Multi-Admin Registration) */}
      {activeTab === 'admins' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Register New Admin Form */}
          <form
            onSubmit={handleAdminCreateSubmit}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <UserPlus className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Register New Admin
                </h3>
                <p className="text-xs text-slate-500">Grant dashboard and moderation access</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="new-admin-name" className="block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  id="new-admin-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Jordan Rivera"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-admin-email" className="block text-xs font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  id="new-admin-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="moderator@findback.org"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-admin-pass" className="block text-xs font-semibold text-slate-700">
                  Password *
                </label>
                <input
                  id="new-admin-pass"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-admin-role" className="block text-xs font-semibold text-slate-700">
                  Role *
                </label>
                <select
                  id="new-admin-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="Moderator">Moderator</option>
                  <option value="Support Admin">Support Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>

              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-[var(--primary)] text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                Register Admin Account
              </button>
            </div>
          </form>

          {/* Registered Admins Directory */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Authorized Administrators
                </h3>
                <p className="text-xs text-slate-500">
                  {admins.length} active {admins.length === 1 ? 'account' : 'accounts'}
                </p>
              </div>
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              {admins.map((admin) => {
                const isSelf = admin.id === currentAdmin.id;
                return (
                  <div
                    key={admin.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {admin.name}{' '}
                        {isSelf && (
                          <span className="text-xs font-medium text-teal-700">(Current Session)</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        {admin.email} · <span className="font-medium text-slate-700">{admin.role}</span> ·
                        Added {formatShortDate(admin.createdAt)}
                      </p>
                    </div>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => onRemoveAdmin(admin.id)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Admin Add / Edit Item Modal */}
      <ReportItemModal
        isOpen={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditingItem(null);
        }}
        onSubmitItem={onAddOrUpdateItem}
        editingItem={editingItem}
        isAdminMode={true}
      />
    </section>
  );
}
