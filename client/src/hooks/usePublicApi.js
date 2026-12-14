import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api.js';

export function useSiteSettings() {
  return useQuery({
    queryKey: ['public', 'settings'],
    queryFn: () => apiRequest('/api/public/settings').then((d) => d?.settings || null),
    staleTime: 60 * 1000
  });
}

export function useHomeData() {
  return useQuery({
    queryKey: ['public', 'home'],
    queryFn: () => apiRequest('/api/public/home')
  });
}

export function useProjects(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'All') {
    params.set('category', filters.category);
  }
  if (filters.language && filters.language !== 'All') {
    params.set('language', filters.language);
  }
  if (filters.featured) {
    params.set('featured', 'true');
  }
  const qs = params.toString();
  return useQuery({
    queryKey: ['public', 'projects', qs],
    queryFn: () => apiRequest(`/api/public/projects${qs ? `?${qs}` : ''}`)
  });
}

export function useProjectDetail(slug, preview = false) {
  return useQuery({
    queryKey: ['public', 'project', slug, preview],
    queryFn: () =>
      apiRequest(
        `/api/public/projects/${encodeURIComponent(slug)}${preview ? '?preview=1' : ''}`
      ),
    enabled: Boolean(slug)
  });
}

export function useAboutData() {
  return useQuery({
    queryKey: ['public', 'about'],
    queryFn: () => apiRequest('/api/public/about')
  });
}
