import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import {
  ItemCategory,
  ItemReport,
  ItemStatus,
  ModerationStatus,
} from '../types';
import { COLOR_PRESETS, ITEM_CATEGORIES } from '../data/seedData';
import { compressImageFileToBase64, getNowLocalInputValue } from '../utils/imageHelpers';
import { useToast } from './ToastContext';

interface ReportItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitItem: (
    data: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => void;
  defaultStatus?: ItemStatus;
  editingItem?: ItemReport | null;
  isAdminMode?: boolean;
  autoApproveEnabled?: boolean;
}

export function ReportItemModal({
  isOpen,
  onClose,
  onSubmitItem,
  defaultStatus = 'Lost',
  editingItem = null,
  isAdminMode = false,
  autoApproveEnabled = false,
}: ReportItemModalProps) {
  const { showToast } = useToast();

  const [status, setStatus] = useState<ItemStatus>(defaultStatus);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [brand, setBrand] = useState('');
  const [color, setColor] = useState('Black');
  const [customColor, setCustomColor] = useState('');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState(getNowLocalInputValue());
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [moderationStatus, setModerationStatus] = useState<ModerationStatus>('Pending');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingItem) {
      setStatus(editingItem.status);
      setItemName(editingItem.itemName);
      setCategory(editingItem.category);
      setBrand(editingItem.brand);
      const isPreset = COLOR_PRESETS.some(
        (c) => c.name.toLowerCase() === editingItem.color.toLowerCase()
      );
      if (isPreset) {
        setColor(editingItem.color);
        setCustomColor('');
      } else {
        setColor('Custom');
        setCustomColor(editingItem.color);
      }
      setLocation(editingItem.location);
      setDateTime(editingItem.dateTime || getNowLocalInputValue());
      setImageUrl(editingItem.imageUrl || '');
      setDescription(editingItem.description);
      setContactEmail(editingItem.contactEmail || '');
      setContactPhone(editingItem.contactPhone || '');
      setModerationStatus(editingItem.moderationStatus);
    } else {
      setStatus(defaultStatus);
      setItemName('');
      setCategory('Electronics');
      setBrand('');
      setColor('Black');
      setCustomColor('');
      setLocation('');
      setDateTime(getNowLocalInputValue());
      setImageUrl('');
      setDescription('');
      setContactEmail('');
      setContactPhone('');
      setModerationStatus(isAdminMode || autoApproveEnabled ? 'Approved' : 'Pending');
    }
  }, [isOpen, editingItem, defaultStatus, isAdminMode, autoApproveEnabled]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP).', 'error');
      return;
    }
    setIsUploadingImage(true);
    try {
      const compressed = await compressImageFileToBase64(file);
      setImageUrl(compressed);
    } catch {
      showToast('Could not process the selected image.', 'error');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const finalName = itemName.trim();
    const finalLocation = location.trim();
    const finalColor = color === 'Custom' ? customColor.trim() : color.trim();
    const email = contactEmail.trim();
    const phone = contactPhone.trim();

    if (!finalName) {
      setErrorMsg('Please enter the item name.');
      return;
    }
    if (!finalColor) {
      setErrorMsg('Please select or enter the item color.');
      return;
    }
    if (!finalLocation) {
      setErrorMsg('Please enter where the item was lost or found.');
      return;
    }
    if (!email && !phone) {
      setErrorMsg('Please provide at least an email address or a phone number so you can be contacted.');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const finalModeration: ModerationStatus = editingItem
      ? isAdminMode
        ? moderationStatus
        : editingItem.moderationStatus
      : isAdminMode || autoApproveEnabled
      ? 'Approved'
      : 'Pending';

    onSubmitItem(
      {
        status,
        itemName: finalName,
        category,
        brand: brand.trim() || 'Unbranded',
        color: finalColor,
        location: finalLocation,
        dateTime: dateTime || getNowLocalInputValue(),
        imageUrl: imageUrl || undefined,
        description: description.trim(),
        contactEmail: email || undefined,
        contactPhone: phone || undefined,
        moderationStatus: finalModeration,
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/80 bg-white/88 shadow-2xl backdrop-blur-2xl sm:rounded-2xl"
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-3 pb-1 sm:hidden">
              <div className="h-1.5 w-10 rounded-full bg-slate-300" />
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 sm:px-6 sm:py-4">
              <div>
                <h2
                  id="report-modal-title"
                  className="font-display text-lg font-bold text-slate-900 sm:text-xl"
                >
                  {editingItem
                    ? 'Edit Item Report'
                    : isAdminMode
                    ? 'Add Verified Item'
                    : 'Report Lost or Found Item'}
                </h2>
                {!editingItem && !isAdminMode && (
                  <p className="text-xs text-slate-500">
                    {autoApproveEnabled
                      ? 'Auto-approve is active — your listing will go live immediately.'
                      : 'Submissions enter the moderation queue before appearing publicly.'}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close form"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
                {errorMsg && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {errorMsg}
                  </div>
                )}

                {/* Status Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Report Type *
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
                    {(['Lost', 'Found'] as ItemStatus[]).map((option) => {
                      const active = status === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setStatus(option)}
                          className={`min-h-[42px] rounded-lg text-sm font-semibold transition-all ${
                            active
                              ? option === 'Lost'
                                ? 'bg-[var(--lost)] text-white shadow-sm'
                                : 'bg-[var(--found)] text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {option === 'Lost' ? 'I Lost Something' : 'I Found Something'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Item Name & Category */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="itemName" className="block text-xs font-semibold text-slate-700">
                      Item Name *
                    </label>
                    <input
                      id="itemName"
                      type="text"
                      required
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="e.g., iPhone 15 Pro, Blue Backpack"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="category" className="block text-xs font-semibold text-slate-700">
                      Category *
                    </label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ItemCategory)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      {ITEM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Brand & Color */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="brand" className="block text-xs font-semibold text-slate-700">
                        Brand
                      </label>
                      <button
                        type="button"
                        onClick={() => setBrand('Unbranded')}
                        className="text-[11px] font-medium text-teal-700 hover:underline"
                      >
                        Set Unbranded
                      </button>
                    </div>
                    <input
                      id="brand"
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder='e.g., Apple, Nike, or "Unbranded"'
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="color" className="block text-xs font-semibold text-slate-700">
                      Color *
                    </label>
                    <select
                      id="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      {COLOR_PRESETS.map((preset) => (
                        <option key={preset.name} value={preset.name}>
                          {preset.name}
                        </option>
                      ))}
                      <option value="Custom">Custom Color...</option>
                    </select>

                    {/* Quick visual color swatch selector */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {COLOR_PRESETS.slice(0, 8).map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          title={preset.name}
                          aria-label={`Select color ${preset.name}`}
                          onClick={() => setColor(preset.name)}
                          className={`h-6 w-6 rounded-full border transition-transform ${
                            color === preset.name
                              ? 'scale-110 ring-2 ring-teal-700 ring-offset-1 border-white'
                              : 'border-slate-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: preset.hex }}
                        />
                      ))}
                    </div>

                    {color === 'Custom' && (
                      <input
                        type="text"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        placeholder="Enter exact color (e.g., Teal & Silver)"
                        className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                {/* Location & DateTime */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="location" className="block text-xs font-semibold text-slate-700">
                      Location ({status === 'Lost' ? 'Where Lost' : 'Where Found'}) *
                    </label>
                    <input
                      id="location"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Central Station Platform 3"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="dateTime" className="block text-xs font-semibold text-slate-700">
                      Date &amp; Time *
                    </label>
                    <input
                      id="dateTime"
                      type="datetime-local"
                      required
                      value={dateTime}
                      onChange={(e) => setDateTime(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Image Upload with Instant Preview */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Photo Upload (Optional)
                  </label>
                  <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                    {imageUrl ? (
                      <div className="relative h-28 w-40 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img
                          src={imageUrl}
                          alt="Uploaded item preview"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          aria-label="Remove uploaded image"
                          className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900/80 text-white hover:bg-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : null}

                    <label className="flex min-h-[76px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-center transition-colors hover:border-teal-600 hover:bg-teal-50/30">
                      <ImagePlus className="h-5 w-5 text-teal-700" />
                      <span className="mt-1 text-xs font-semibold text-slate-700">
                        {isUploadingImage
                          ? 'Processing image...'
                          : imageUrl
                          ? 'Replace photo'
                          : 'Upload photo for instant preview'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        PNG, JPG or WebP · Fallback card shown if omitted
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-xs font-semibold text-slate-700">
                    Description &amp; Identifying Marks
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add scratches, stickers, case details, or contents that help confirm ownership..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                {/* Contact Info (Email OR Phone required) */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="text-xs font-semibold text-slate-800">
                    Contact Information (Provide Email or Phone, or both) *
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contactEmail" className="block text-xs text-slate-600">
                        Email Address
                      </label>
                      <input
                        id="contactEmail"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contactPhone" className="block text-xs text-slate-600">
                        Phone Number
                      </label>
                      <input
                        id="contactPhone"
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+1 (555) 012-3456"
                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Admin-only Moderation Status */}
                {isAdminMode && (
                  <div>
                    <label
                      htmlFor="moderationStatus"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Moderation Status
                    </label>
                    <select
                      id="moderationStatus"
                      value={moderationStatus}
                      onChange={(e) => setModerationStatus(e.target.value as ModerationStatus)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      <option value="Pending">Pending Approval</option>
                      <option value="Approved">Approved (Public)</option>
                      <option value="Resolved">Resolved / Claimed</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 pb-safe sm:px-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  className="min-h-[44px] flex-1 rounded-xl bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--primary-hover)] sm:flex-none"
                >
                  {editingItem ? 'Save Changes' : 'Submit Report'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
