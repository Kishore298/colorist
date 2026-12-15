import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Film, Inbox, Plus, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../lib/api.js';

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: () => apiRequest('/api/admin/overview')
  });

  if (isLoading) {
    return (
      <div className="font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
        Loading suite telemetry...
      </div>
    );
  }

  const c = data?.counts || {};
  const storage = data?.storage || {};

  const cards = [
    { label: 'Published Projects', value: c.publishedProjects ?? 0, sub: `${c.draftProjects ?? 0} drafts` },
    { label: 'Unread Enquiries', value: c.unreadEnquiries ?? 0, sub: `${c.totalEnquiries ?? 0} total` },
    { label: 'Media Assets', value: c.mediaCount ?? 0, sub: formatBytes(storage.usedBytes) },
    { label: 'Look Lab & Reels', value: `${c.lookLabCount ?? 0} / ${c.showreelCount ?? 0}`, sub: 'Comparisons / Showreels' }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-5">
        <div>
          <p className="suite-micro-label">Suite Telemetry</p>
          <h1 className="font-display text-4xl font-light text-suite-text">Overview</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/projects?new=1"
            className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </Link>
          <Link
            to="/admin/showreels"
            className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Manage Showreels</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="border border-suite-hairline bg-suite-surface p-5"
          >
            <p className="suite-micro-label">{card.label}</p>
            <p className="mt-2 font-display text-4xl font-light text-suite-text">
              {card.value}
            </p>
            <p className="mt-1 font-mono text-[11px] text-suite-muted">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-suite-hairline bg-suite-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-suite-text">
              <Film className="h-4 w-4 text-suite-accent" />
              <span>Recently Edited Projects</span>
            </h2>
            <Link to="/admin/projects" className="font-mono text-[10px] uppercase text-suite-accent">
              View all <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-suite-hairline">
            {(data?.recentProjects || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm text-suite-text">{p.title}</p>
                  <p className="font-mono text-[10px] uppercase text-suite-muted">
                    {p.category} · {p.status}
                  </p>
                </div>
                <Link
                  to={`/admin/projects?edit=${p._id}`}
                  className="font-mono text-[10px] uppercase text-suite-accent hover:underline"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-suite-hairline bg-suite-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-suite-text">
              <Inbox className="h-4 w-4 text-suite-accent" />
              <span>Latest Enquiries</span>
            </h2>
            <Link to="/admin/enquiries" className="font-mono text-[10px] uppercase text-suite-accent">
              Open inbox <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
          {(data?.recentEnquiries || []).length === 0 ? (
            <p className="py-6 text-sm text-suite-muted">No enquiries received yet.</p>
          ) : (
            <div className="divide-y divide-suite-hairline">
              {data.recentEnquiries.map((eq) => (
                <div key={eq._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-suite-text">{eq.name}</p>
                    <p className="font-mono text-[10px] uppercase text-suite-muted">
                      {eq.projectType || 'General'} · {eq.status}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-suite-muted">
                    {new Date(eq.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
