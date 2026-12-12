export type ItemStatus = 'Lost' | 'Found';

export type ModerationStatus = 'Pending' | 'Approved' | 'Resolved';

export type ItemCategory =
  | 'Electronics'
  | 'Wallets & Bags'
  | 'Keys'
  | 'Documents/IDs'
  | 'Clothing & Accessories'
  | 'Pets'
  | 'Jewelry'
  | 'Other';

export interface ItemReport {
  id: string;
  status: ItemStatus;
  itemName: string;
  category: ItemCategory;
  brand: string;
  color: string;
  location: string;
  dateTime: string;
  imageUrl?: string;
  description: string;
  contactEmail?: string;
  contactPhone?: string;
  moderationStatus: ModerationStatus;
  createdAt: string;
  updatedAt?: string;
}

export type AdminRole = 'Super Admin' | 'Moderator' | 'Support Admin';

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  createdAt: string;
}

export interface AppSettings {
  autoApproveSubmissions: boolean;
}

export interface LostFoundFact {
  id: string;
  topic: string;
  statHighlight: string;
  fact: string;
  sourceNote: string;
}
