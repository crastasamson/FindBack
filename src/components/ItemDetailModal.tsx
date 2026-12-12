import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { ItemReport } from '../types';
import { formatItemDateTime } from '../utils/imageHelpers';
import { ItemVisual } from './ItemVisual';
import { useToast } from './ToastContext';

interface ItemDetailModalProps {
  item: ItemReport | null;
  onClose: () => void;
}

export function ItemDetailModal({ item, onClose }: ItemDetailModalProps) {
  const [showContact, setShowContact] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const { showToast } = useToast();

  const handleCopy = async (text: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      showToast(`${field === 'email' ? 'Email' : 'Phone number'} copied to clipboard`, 'info');
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      showToast('Copy not supported on this browser', 'error');
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              setShowContact(false);
              onClose();
            }}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
          />

          {/* Modal / Bottom Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-detail-title"
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/80 bg-white/85 shadow-2xl backdrop-blur-2xl sm:rounded-2xl"
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-3 pb-1 sm:hidden">
              <div className="h-1.5 w-10 rounded-full bg-slate-300" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    item.status === 'Lost'
                      ? 'bg-[var(--lost)] text-white'
                      : 'bg-[var(--found)] text-white'
                  }`}
                >
                  {item.status === 'Lost' ? (
                    <AlertCircle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  <span>{item.status} Item</span>
                </span>

                {item.moderationStatus === 'Resolved' && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Resolved / Claimed</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowContact(false);
                  onClose();
                }}
                aria-label="Close detail dialog"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100">
                <div className="aspect-[16/10] w-full">
                  <ItemVisual
                    imageUrl={item.imageUrl}
                    itemName={item.itemName}
                    category={item.category}
                    color={item.color}
                  />
                </div>
              </div>

              <div className="mt-5">
                <h2
                  id="item-detail-title"
                  className="font-display text-2xl font-bold tracking-tight text-slate-900"
                >
                  {item.itemName}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {item.category} · {item.brand || 'Unbranded'} · {item.color}
                </p>
              </div>

              {/* Key Attributes Grid */}
              <div className="mt-5 grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {item.status === 'Lost' ? 'Last Seen Location' : 'Found Location'}
                    </p>
                    <p className="text-sm font-medium text-slate-900">{item.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Date &amp; Time</p>
                    <p className="text-sm font-medium text-slate-900 tabular-nums">
                      {formatItemDateTime(item.dateTime)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Brand &amp; Color</p>
                    <p className="text-sm font-medium text-slate-900">
                      {item.brand || 'Unbranded'} — {item.color}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                  Identifying Details
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {item.description || 'No additional description provided.'}
                </p>
              </div>

              {/* Contact / Claim Reveal Section */}
              <AnimatePresence>
                {showContact && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.2 }}
                    className="mt-5 rounded-xl border border-teal-200 bg-teal-50/70 p-4"
                  >
                    <p className="text-xs font-semibold text-teal-900">
                      Reporter Contact Details
                    </p>
                    <p className="mt-0.5 text-xs text-teal-800/80">
                      Verify specific identifying marks or contents before arranging a safe public
                      meetup.
                    </p>

                    <div className="mt-3 space-y-2.5">
                      {item.contactEmail && (
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-teal-200/80 bg-white px-3.5 py-2.5">
                          <a
                            href={`mailto:${item.contactEmail}`}
                            className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-slate-900 hover:text-teal-700"
                          >
                            <Mail className="h-4 w-4 shrink-0 text-teal-700" />
                            <span className="truncate">{item.contactEmail}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.contactEmail!, 'email')}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {copiedField === 'email' ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-teal-700" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {item.contactPhone && (
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-teal-200/80 bg-white px-3.5 py-2.5">
                          <a
                            href={`tel:${item.contactPhone}`}
                            className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-slate-900 tabular-nums hover:text-teal-700"
                          >
                            <Phone className="h-4 w-4 shrink-0 text-teal-700" />
                            <span className="truncate">{item.contactPhone}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.contactPhone!, 'phone')}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {copiedField === 'phone' ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-teal-700" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Action Bar */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 pb-safe sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setShowContact(false);
                  onClose();
                }}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowContact((v) => !v)}
                className="min-h-[44px] flex-1 rounded-xl bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--primary-hover)] sm:flex-none"
              >
                {showContact
                  ? 'Hide Contact Info'
                  : item.status === 'Lost'
                  ? 'I Found This — Contact Owner'
                  : 'Contact / Claim Item'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
