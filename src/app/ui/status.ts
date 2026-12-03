import type { IncidentCategory, IncidentStatus } from '../core/models';

/** Avancement d'un signalement, pour la barre de progression de l'accueil. */
export const REPORT_PROGRESS: Record<IncidentStatus, number> = { new: 0.25, acknowledged: 0.5, scheduled: 0.75, resolved: 1, closed: 1, cancelled: 1 };

/** Icône et couleur des catégories de signalement (maquette « Signaler un souci »). */
export const REPORT_CATEGORY: Record<IncidentCategory, { icon: string; tone: string }> = {
  plomberie: { icon: 'droplet', tone: 'blue' },
  electricite: { icon: 'zap', tone: 'amber' },
  ascenseur: { icon: 'arrow-up-down', tone: '' },
  nettoyage: { icon: 'sparkles', tone: 'mint' },
  securite: { icon: 'lock', tone: 'rose' },
  autre: { icon: 'ellipsis', tone: 'muted' },
  'parties-communes': { icon: 'door-open', tone: '' },
  'espaces-verts': { icon: 'leaf', tone: 'mint' },
  nuisances: { icon: 'volume-2', tone: 'amber' },
  piscine: { icon: 'waves', tone: 'blue' },
};

export function daysUntil(date: string, today = new Date().toISOString().slice(0, 10)): number {
  return Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
}
