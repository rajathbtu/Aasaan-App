import { Request, Response } from 'express';
import { popularServiceIds } from '../config/popularServices';
import { getReqLang, t } from '../utils/i18n';
import { getServiceIconUrl } from '../utils/imagekit';
import type { CachedService } from '../utils/serviceCache';
import { getServices } from '../utils/serviceCache';

function getPopularServices(services: CachedService[]): CachedService[] {
  const servicesById = new Map(services.map((service) => [service.id, service]));

  return popularServiceIds.flatMap((serviceId) => {
    const service = servicesById.get(serviceId);
    return service ? [service] : [];
  });
}

export async function listServices(req: Request, res: Response) {
  try {
    const items = (await getServices()).map((service) => ({
      ...service,
      iconUrl: getServiceIconUrl(service.id),
    }));
    res.json({
      services: items,
      popularServices: getPopularServices(items),
      updatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    const lang = getReqLang(req);
    res.status(500).json({ message: t(lang, 'services.fetchFailed'), error: err.message });
  }
}
