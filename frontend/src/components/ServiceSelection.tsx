import React, { useEffect, useMemo, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { getServices } from '../api';
import { offlineCacheKey, readOfflineCache, writeOfflineCache } from '../utils/offlineCache';

export type Service = {
  id: string;
  name: string;
  category: string;
  alias?: string[];
  tags?: string[];
  /** Approved artwork key from the services master (empty = generic fallback). */
  icon?: string;
  color?: string;
};

export const useServiceCatalog = (userId: string | null | undefined, animateRefresh = false) => {
  const [services, setServices] = useState<Service[] | null>(null);
  const [query, setQuery] = useState('');
  const [servicesError, setServicesError] = useState<unknown | null>(null);
  const servicesCacheKey = userId ? offlineCacheKey('services', userId) : null;

  const refreshInBackground = async () => {
    try {
      const data = await getServices();
      const incoming = data.services as Service[];
      const changed = JSON.stringify(services || []) !== JSON.stringify(incoming);
      if (changed) {
        if (animateRefresh) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setServices(incoming);
        if (servicesCacheKey) await writeOfflineCache(servicesCacheKey, incoming);
      }
      setServicesError(null);
    } catch (error) {
      setServicesError(error);
    }
  };

  useEffect(() => {
    (async () => {
      if (servicesCacheKey) {
        const cached = await readOfflineCache<Service[]>(servicesCacheKey);
        if (cached) setServices(cached);
      }
      refreshInBackground();
    })();
  }, [servicesCacheKey]);

  const grouped = useMemo(() => {
    const map: Record<string, Service[]> = {};
    (services || []).forEach(service => {
      if (!map[service.category]) map[service.category] = [];
      map[service.category].push(service);
    });
    return map;
  }, [services]);

  const filtered = useMemo(() => {
    if (!query.trim()) return grouped;
    const lower = query.trim().toLowerCase();
    const matchesQuery = (service: Service) =>
      service.name.toLowerCase().includes(lower) ||
      (Array.isArray(service.alias) && service.alias.some(alias => alias.toLowerCase().includes(lower))) ||
      (Array.isArray(service.tags) && service.tags.some(tag => tag.toLowerCase().includes(lower)));
    const map: Record<string, Service[]> = {};
    Object.keys(grouped).forEach(category => {
      const matches = grouped[category].filter(matchesQuery);
      if (matches.length) map[category] = matches;
    });
    return map;
  }, [grouped, query]);

  return { services, query, setQuery, filtered, servicesError, refreshInBackground };
};
