/** Réponses de l'espace copropriétaire de l'API Goby (/owner/…). Montants en centimes de MAD. */

export interface OwnerMe {
  name: string;
  language: string;
  council: boolean;
  building: { id: string; code: string; name: string; city: string; sharesTotal: number };
  lot: { id: string; number: string; type: 'appartement' | 'parking' | 'commerce' | 'cave'; floor: string; shares: number; surface?: number; rooms?: number; garden?: number; terrace?: number; parking?: string; cellar?: string };
  syndic: { name: string | null };
  modules: { incidents: boolean; contacts: boolean; documents: boolean; agenda: boolean };
}

export type CallStatus = 'paid' | 'partial' | 'unpaid';

export interface Account {
  balance: number;
  overdue: number;
  status: 'ok' | 'due' | 'late';
  year: { year: number; called: number; paid: number };
  /** Tout le solde dû, avec la référence de l'appel impayé le plus ancien. */
  next: { period: string; dueDate: string; amount: number; calls: number; reference: string | null } | null;
  /** Virement déclaré dans l'application, en attente de réception. */
  declared: { amount: number; reference: string | null; declaredAt: string } | null;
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

export interface BuildingInfo {
  building: { name: string; city: string; lots: number; floors: number; elevators: number };
  finances: {
    year: number;
    /** Dépenses visibles de l'année et charges appelées sur la même année. */
    spent: number;
    called: number;
    /** Fonds de réserve appelé depuis le début, et sur le trimestre en cours. */
    reserve: { total: number; quarter: number };
    /** Postes les plus lourds ; `label` absent pour les rubriques fixes (traduites par l'application). */
    categories: { key: string; label: string | null; amount: number }[];
  };
}

export interface AgendaEvent {
  id: string;
  title: string;
  description: string | null;
  date: string;
  start: string | null;
  end: string | null;
  place: string | null;
}

export type DocumentCategory = 'reglement' | 'assemblee' | 'contrats' | 'assurance' | 'comptes' | 'travaux' | 'autre';

export interface SharedDoc {
  id: string;
  title: string;
  category: DocumentCategory;
  publishedAt: string;
  mime: string;
  size: number;
  hasArabic: boolean;
  isNew: boolean;
}

