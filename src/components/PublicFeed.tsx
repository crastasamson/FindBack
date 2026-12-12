import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowDownUp,
  Calendar,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ItemReport, ItemStatus } from '../types';
import { COLOR_PRESETS, ITEM_CATEGORIES } from '../data/seedData';
import { formatShortDate } from '../utils/imageHelpers';
import { ItemVisual } from './ItemVisual';

export type FeedTab = 'all' | 'lost' | 'found';

interface PublicFeedProps {
  items: ItemReport[];
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  onSelectItem: (item: ItemReport) => void;
  onOpenReportModal: (defaultStatus?: ItemStatus) => void;
}

export function PublicFeed({
  items,
  activeTab,
  onTabChange,
  onSelectItem,
  onOpenReportModal,
}: PublicFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [includeResolved, setIncludeResolved] = useState<boolean>(true);

  const publicItems = useMemo(() => {
    return items.filter((item) => {
      if (item.moderationStatus === 'Pending') return false;
      if (!includeResolved && item.moderationStatus === 'Resolved') return false;
      return true;
    });
  }, [items, includeResolved]);

  const counts = useMemo(
    () => ({
      all: publicItems.length,
      lost: publicItems.filter((i) => i.status === 'Lost').length,
      found: publicItems.filter((i) => i.status === 'Found').length,
    }),
    [publicItems]
  );

  const availableColors = useMemo(() => {
    const presetNames = COLOR_PRESETS.map((c) => c.name);
    const dynamic = Array.from(new Set(publicItems.map((i) => i.color).filter(Boolean)));
    return Array.from(new Set([...presetNames, ...dynamic]));
  }, [publicItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publicItems
      .filter((item) => {
        if (activeTab === 'lost' && item.status !== 'Lost') return false;
        if (activeTab === 'found' && item.status !== 'Found') return false;
        if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
        if (
          selectedColor !== 'All' &&
          !item.color.toLowerCase().includes(selectedColor.toLowerCase())
        ) {
          return false;
        }
        if (q) {
          const matches =
            item.itemName.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            item.color.toLowerCase().includes(q) ||
            item.location.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const resolvedDiff =
          Number(a.moderationStatus === 'Resolved') - Number(b.moderationStatus === 'Resolved');
        if (resolvedDiff !== 0) return resolvedDiff;
        const tA = new Date(a.createdAt).getTime();
        const tB = new Date(b.createdAt).getTime();
        return sortOrder === 'newest' ? tB - tA : tA - tB;
      });
  }, [publicItems, activeTab, selectedCategory, selectedColor, searchQuery, sortOrder]);

  const hasActiveFilters =
    activeTab !== 'all' ||
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedColor !== 'All';

  const resetFilters = () => {
    onTabChange('all');
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedColor('All');
  };

  return (
    <div id="feed-section" className="relative mx-auto -mt-12 w-full max-w-6xl px-4 sm:-mt-14 sm:px-6">
      {/* Overlapping Full-Width Search & Filter Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="liquid-glass-strong w-full min-w-0 rounded-2xl p-3.5 sm:p-4"
      >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 sm:left-4 sm:h-5 sm:w-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, brand, color or place"
              aria-label="Search lost and found items"
              className="h-11 w-full rounded-xl border border-white/90 bg-white/75 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs backdrop-blur-md transition-colors focus:border-sky-400 focus:bg-white focus:outline-none sm:h-12 sm:pl-12 sm:text-base"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Dropdown Filters: Category, Color, Status */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-10 w-full min-w-0 rounded-xl border border-white/90 bg-white/75 px-2.5 text-xs font-medium text-slate-800 backdrop-blur-md focus:border-sky-400 focus:bg-white focus:outline-none sm:w-44 sm:px-3 sm:text-sm"
            >
              <option value="All">All categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by color"
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="h-10 w-full min-w-0 rounded-xl border border-white/90 bg-white/75 px-2.5 text-xs font-medium text-slate-800 backdrop-blur-md focus:border-sky-400 focus:bg-white focus:outline-none sm:w-36 sm:px-3 sm:text-sm"
            >
              <option value="All">All colors</option>
              {availableColors.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={activeTab}
              onChange={(e) => onTabChange(e.target.value as FeedTab)}
              className="col-span-2 h-10 w-full min-w-0 rounded-xl border border-white/90 bg-white/75 px-2.5 text-xs font-medium text-slate-800 backdrop-blur-md focus:border-sky-400 focus:bg-white focus:outline-none sm:col-span-1 sm:w-36 sm:px-3 sm:text-sm"
            >
              <option value="all">All statuses</option>
              <option value="lost">Lost only</option>
              <option value="found">Found only</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="col-span-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-sky-50/80 px-3 text-xs font-semibold text-[var(--primary)] hover:bg-sky-100/80 sm:col-span-1 sm:w-auto sm:bg-transparent"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          {/* Horizontal Quick Category Chips */}
          <div className="mt-3 flex w-full min-w-0 gap-2 overflow-x-auto pb-1">
            {ITEM_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? 'All' : cat)}
                  className={`h-8 shrink-0 rounded-full border px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                    isSelected
                      ? 'border-sky-300 bg-sky-100/90 text-sky-900 shadow-2xs'
                      : 'liquid-pill text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
        </div>
      </motion.div>

      {/* Recent Reports Section Header & Sort */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 sm:mt-8">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Recent reports
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-500 select-none">
            <input
              type="checkbox"
              checked={includeResolved}
              onChange={(e) => setIncludeResolved(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[var(--primary)] focus:ring-[var(--primary)]"
            />
            <span>Include resolved</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'))}
          className="liquid-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-slate-700 transition-all hover:bg-white/90"
        >
          <ArrowDownUp className="h-3.5 w-3.5 text-slate-500" />
          <span>{sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}</span>
        </button>
      </div>

      {/* Interactive Filter Tabs (All items / Lost / Found) */}
      <div className="mt-3 flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1" role="tablist">
        {(
          [
            { id: 'all', label: 'All items', count: counts.all },
            { id: 'lost', label: 'Lost', count: counts.lost },
            { id: 'found', label: 'Found', count: counts.found },
          ] as { id: FeedTab; label: string; count: number }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'border-white/40 bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 text-white shadow-md shadow-sky-600/20'
                  : 'liquid-pill text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards Grid (1 -> 2 -> 3 -> 4 columns) */}
      {filteredItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"
        >
          <p className="font-display text-lg font-bold text-slate-900">
            No items match your search
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Try different keywords or clear the filters, or submit a new report.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenReportModal('Lost')}
              className="min-h-[42px] rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
            >
              Report an item
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item, idx) => {
            const isLost = item.status === 'Lost';
            const isResolved = item.moderationStatus === 'Resolved';

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.3,
                  delay: Math.min((idx % 4) * 0.05, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onSelectItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectItem(item);
                  }
                }}
                className={`group liquid-glass flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl transition-all duration-200 hover:bg-white/85 sm:rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                  isResolved ? 'opacity-80' : ''
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <ItemVisual
                    imageUrl={item.imageUrl}
                    itemName={item.itemName}
                    category={item.category}
                    color={item.color}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1 sm:top-3 sm:left-3 sm:gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs ${
                        isLost ? 'bg-[var(--lost)]' : 'bg-[var(--found)]'
                      }`}
                    >
                      {isLost ? (
                        <AlertCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      )}
                      <span>{item.status}</span>
                    </span>

                    {isResolved && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-900/90 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs">
                        <ShieldCheck className="h-3 w-3 text-teal-300 sm:h-3.5 sm:w-3.5" />
                        <span>Resolved</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-xs font-bold text-slate-900 transition-colors group-hover:text-[var(--primary)] line-clamp-1 sm:text-base">
                      {item.itemName}
                    </h3>

                    <p className="mt-0.5 text-[11px] font-medium text-slate-500 line-clamp-1 sm:mt-1 sm:text-xs">
                      <span>{item.category}</span>
                      <span aria-hidden="true" className="mx-1 text-slate-300 sm:mx-1.5">
                        ·
                      </span>
                      <span>{item.brand || 'Unbranded'}</span>
                    </p>
                  </div>

                  <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600 sm:mt-3.5 sm:space-y-1.5 sm:pt-3 sm:text-xs">
                    <div className="flex items-start gap-1 sm:gap-1.5">
                      <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-slate-400 sm:h-3.5 sm:w-3.5" />
                      <span className="line-clamp-1">{item.location}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        <Calendar className="h-3 w-3 shrink-0 text-slate-400 sm:h-3.5 sm:w-3.5" />
                        <span className="tabular-nums truncate">{formatShortDate(item.dateTime)}</span>
                      </div>
                      <span className="hidden font-semibold text-[var(--primary)] group-hover:underline sm:inline">
                        Details
                      </span>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
