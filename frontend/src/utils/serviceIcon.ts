import type { ComponentProps } from 'react';
import SvgIcon, { isRegisteredIcon } from '../assets/icons';

type SvgIconName = ComponentProps<typeof SvgIcon>['name'];

/** Fallback artwork when a request/service carries no icon. */
export const FALLBACK_SERVICE_ICON: SvgIconName = 'wrench';

/**
 * Artwork key for a catalogue service row — comes straight from the services
 * master (`icon` column, synced from Aasaan_Services_Master.csv) so the icon
 * travels with the same data as the service name/category — no frontend
 * keyword mapping. Empty means "no approved artwork": callers render their
 * generic fallback.
 */
export const getServiceIcon = (service?: { icon?: string | null } | null): string | null => {
  const icon = service?.icon;
  if (!icon) return null;
  /* Remote artwork passes through untouched; a key the registry cannot
     render (stale DB/offline-cache values that predate the registry, or
     typos) resolves to `null` so callers show their generic fallback icon
     instead of a blank space. */
  if (isIconUrl(icon)) return icon;
  return isRegisteredIcon(icon) ? icon : null;
};

/**
 * Artwork key for a work request. The backend resolves it from the services
 * master at read time (`serviceIcon` on every request payload); legacy
 * payloads, unknown services or keys the registry cannot render fall back
 * to the wrench.
 */
export const getRequestServiceIcon = (
  request?: { serviceIcon?: string | null } | null,
): SvgIconName => {
  const icon = request?.serviceIcon;
  if (!icon) return FALLBACK_SERVICE_ICON;
  if (isIconUrl(icon)) return icon as SvgIconName;
  return isRegisteredIcon(icon) ? (icon as SvgIconName) : FALLBACK_SERVICE_ICON;
};

/**
 * True when a request's `serviceIcon` carries its own artwork URL rather
 * than an artwork URL. Shared by the boost, created and details screens so
 * the URL/key distinction is decided in exactly one place.
 */
export const isIconUrl = (value: unknown): value is string =>
  typeof value === 'string' && /^(https?:|data:)/.test(value);
