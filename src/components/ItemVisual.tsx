import { useState } from 'react';
import {
  Smartphone,
  Briefcase,
  KeyRound,
  FileBadge2,
  Shirt,
  PawPrint,
  Watch,
  Package,
} from 'lucide-react';
import { ItemCategory } from '../types';

interface ItemVisualProps {
  imageUrl?: string;
  itemName: string;
  category: ItemCategory;
  color?: string;
  className?: string;
}

const CATEGORY_ICON_MAP: Record<ItemCategory, typeof Package> = {
  Electronics: Smartphone,
  'Wallets & Bags': Briefcase,
  Keys: KeyRound,
  'Documents/IDs': FileBadge2,
  'Clothing & Accessories': Shirt,
  Pets: PawPrint,
  Jewelry: Watch,
  Other: Package,
};

const CATEGORY_SURFACE_MAP: Record<ItemCategory, string> = {
  Electronics: 'from-slate-100 via-slate-50 to-teal-50/60 text-slate-700',
  'Wallets & Bags': 'from-amber-50/70 via-stone-100 to-slate-100 text-amber-900/80',
  Keys: 'from-emerald-50/80 via-slate-100 to-stone-100 text-teal-800',
  'Documents/IDs': 'from-sky-50/80 via-slate-100 to-slate-50 text-sky-900/80',
  'Clothing & Accessories': 'from-stone-100 via-slate-50 to-zinc-100 text-stone-700',
  Pets: 'from-orange-50/70 via-amber-50/50 to-stone-100 text-orange-800',
  Jewelry: 'from-amber-50/90 via-stone-100 to-slate-100 text-amber-800',
  Other: 'from-slate-100 via-zinc-50 to-slate-100 text-slate-700',
};

export function ItemVisual({ imageUrl, itemName, category, color, className = '' }: ItemVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <img
        src={imageUrl}
        alt={`${itemName} (${category})`}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const Icon = CATEGORY_ICON_MAP[category] || Package;
  const surfaceGradient = CATEGORY_SURFACE_MAP[category] || CATEGORY_SURFACE_MAP.Other;

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br p-6 ${surfaceGradient} ${className}`}
      role="img"
      aria-label={`${itemName} illustration`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(15,23,42,0.12) 1px, transparent 0)',
          backgroundSize: '18px 18px',
        }}
      />
      <div className="relative flex flex-col items-center gap-2.5 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-900/10 bg-white/85 shadow-sm">
          <Icon className="h-7 w-7 stroke-[1.75]" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs font-semibold tracking-wide text-slate-800">{category}</p>
          {color && <p className="text-[11px] text-slate-500">{color}</p>}
        </div>
      </div>
    </div>
  );
}
