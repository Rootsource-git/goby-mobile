/** Réponses de l'espace copropriétaire de l'API Goby (/owner/…). Montants en centimes de MAD. */

export interface OwnerMe {
  name: string;
  language: string;
  council: boolean;
  building: { id: string; code: string; name: string; city: string; sharesTotal: number };
  lot: { id: string; number: string; type: 'appartement' | 'parking' | 'commerce' | 'cave'; floor: string; shares: number; surface?: number; rooms?: number; garden?: number; terrace?: number; parking?: string; cellar?: string };
  syndic: { name: string | null };
  modules: { incidents: boolean; contacts: boolean };
}

export type CallStatus = 'paid' | 'partial' | 'unpaid';

export interface Account {
  balance: number;
  overdue: number;
  status: 'ok' | 'due' | 'late';
  year: { year: number; called: number; paid: number };
  /** Tout le solde dû, avec la référence de l'appel impayé le plus ancien. */
  next: { period: string; dueDate: string; amount: number; calls: number; reference: string | null } | null;
  calls: { period: string; dueDate: string; total: number; paid: number; due: number; status: CallStatus; late: boolean; reference: string | null }[];
  bank: { account: string | null; beneficiary: string };
}

export interface Expenses {
  total: number;
  months: { month: string; total: number }[];
  items: { id: string; date: string; amount: number; supplier: string; label: string; hasInvoice: boolean }[];
}

export type AnnouncementCategory = 'information' | 'travaux' | 'assemblee' | 'securite' | 'eau-electricite' | 'evenement' | 'charges';

export interface Announcement {
  id: string;
  category: AnnouncementCategory;
  title: string;
  body: string;
  publishedAt: string;
  machineTranslated: boolean;
  read: boolean;
}

export const INCIDENT_CATEGORIES = ['plomberie', 'electricite', 'ascenseur', 'parties-communes', 'nettoyage', 'securite', 'espaces-verts', 'nuisances', 'piscine', 'autre'] as const;
export type IncidentCategory = (typeof INCIDENT_CATEGORIES)[number];
export type IncidentStatus = 'new' | 'acknowledged' | 'scheduled' | 'resolved' | 'closed' | 'cancelled';

export interface Report {
  id: string;
  number: string;
  title: string;
  category: IncidentCategory;
  status: IncidentStatus;
  createdAt: string;
  updatedAt?: string;
  scheduledAt?: string | null;
}

export interface Contacts {
  emergency: { id: string; number: string; label: string }[];
  contacts: { id: string; name: string; category: string; role: string; phone: string | null; email: string | null; hours: string | null }[];
  syndic: { name: string | null };
}
