import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';

export default function AdminEnquiriesPage() {
  const { addToast, setUnreadEnquiries } = useAdmin();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'enquiries', statusFilter, search],
    queryFn: () => {
      const p = new URLSearchParams();
      if (statusFilter !== 'all') p.set('status', statusFilter);
      if (search.trim()) p.set('search', search.trim());
      return apiRequest(`/api/admin/enquiries?${p.toString()}`);
    }
  });

  useEffect(() => {
    if (typeof data?.unreadCount === 'number') {
      setUnreadEnquiries(data.unreadCount);
    }
  }, [data?.unreadCount, setUnreadEnquiries]);

  const enquiries = data?.enquiries || [];

  const updateMut = useMutation({
    mutationFn: ({ id, body }) =>
      apiRequest(`/api/admin/enquiries/${id}`, { method: 'PATCH', body }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'enquiries'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      if (selected && res?.enquiry?._id === selected._id) {
        setSelected(res.enquiry);
      }
      addToast({ tone: 'accent', title: 'Enquiry updated' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  const handleSelect = (item) => {
    setSelected(item);
    setNotes(item.notes || '');
    if (item.status === 'new') {
      updateMut.mutate({ id: item._id, body: { status: 'read' } });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    await apiRequest(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (selected?._id === id) setSelected(null);
    queryClient.invalidateQueries({ queryKey: ['admin', 'enquiries'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    addToast({ title: 'Enquiry deleted' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-5">
        <div>
          <p className="suite-micro-label">Live Studio Desk</p>
          <h1 className="font-display text-4xl font-light text-suite-text">
            Enquiries Inbox
          </h1>
        </div>
        <a
          href="/api/admin/enquiries/export/csv"
          className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {['all', 'new', 'read', 'replied', 'archived'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] ${
              statusFilter === st
                ? 'border-suite-accent bg-suite-accent/15 text-suite-text'
                : 'border-suite-hairline text-suite-muted hover:text-suite-text'
            }`}
          >
            {st}
          </button>
        ))}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, message..."
          className="ml-auto w-60 border border-suite-hairline bg-suite-surface px-3 py-1.5 text-xs text-suite-text"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {isLoading ? (
            <p className="font-mono text-xs text-suite-muted">Loading inbox...</p>
          ) : enquiries.length === 0 ? (
            <p className="border border-suite-hairline bg-suite-surface p-8 text-center text-sm text-suite-muted">
              No enquiries found.
            </p>
          ) : (
            enquiries.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => handleSelect(item)}
                className={`block w-full border p-4 text-left transition-colors ${
                  selected?._id === item._id
                    ? 'border-suite-accent bg-suite-raised'
                    : 'border-suite-hairline bg-suite-surface hover:border-suite-text/30'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl text-suite-text">{item.name}</span>
                  <span
                    className={`font-mono text-[10px] uppercase ${
                      item.status === 'new' ? 'text-suite-accent' : 'text-suite-muted'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-suite-muted">
                  {item.projectType || 'General'} ·{' '}
                  {new Date(item.createdAt).toLocaleString()}
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-suite-text/80">
                  {item.message}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="space-y-6 border border-suite-hairline bg-suite-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-suite-hairline pb-4">
                <div>
                  <h2 className="font-display text-3xl text-suite-text">{selected.name}</h2>
                  <p className="font-mono text-xs text-suite-accent">
                    <a href={`mailto:${selected.email}`} className="hover:underline">
                      {selected.email}
                    </a>
                    {selected.phone ? ` · ${selected.phone}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      updateMut.mutate({
                        id: selected._id,
                        body: { status: e.target.value }
                      })
                    }
                    className="border border-suite-hairline bg-suite-bg px-3 py-1.5 font-mono text-xs text-suite-text"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected._id)}
                    aria-label="Delete enquiry"
                    className="border border-suite-hairline p-2 text-suite-muted hover:text-suite-paradeRed"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="suite-micro-label">Project Brief ({selected.projectType || 'N/A'})</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-suite-text">
                  {selected.message}
                </p>
              </div>

              <div className="space-y-2 border-t border-suite-hairline pt-4">
                <label className="suite-micro-label block">Internal Studio Notes</label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Schedule availability, quote notes, follow-up date..."
                  className="w-full border border-suite-hairline bg-suite-bg p-3 text-sm text-suite-text"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateMut.mutate({ id: selected._id, body: { notes } })
                  }
                  className="border border-suite-accent bg-suite-accent/20 px-4 py-2 font-mono text-[11px] uppercase text-suite-text"
                >
                  Save Notes
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-suite-hairline bg-suite-surface p-10 text-center text-sm text-suite-muted">
              Select an enquiry from the list to inspect details and update its status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
