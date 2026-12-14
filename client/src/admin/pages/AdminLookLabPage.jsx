import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import MediaField from '../components/MediaField.jsx';
import SortableList from '../components/SortableList.jsx';

export default function AdminLookLabPage() {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'look-lab'],
    queryFn: () => apiRequest('/api/admin/look-lab')
  });

  const { data: projectsData } = useQuery({
    queryKey: ['admin', 'projects', 'mini'],
    queryFn: () => apiRequest('/api/admin/projects')
  });

  const items = data?.items || [];
  const projects = projectsData?.projects || [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'look-lab'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const saveMut = useMutation({
    mutationFn: (payload) =>
      editing._id
        ? apiRequest(`/api/admin/look-lab/${editing._id}`, { method: 'PUT', body: payload })
        : apiRequest('/api/admin/look-lab', { method: 'POST', body: payload }),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      addToast({ tone: 'accent', title: 'Look Lab comparison saved' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  const handleSave = (e) => {
    e.preventDefault();
    saveMut.mutate({
      title: editing.title,
      project: editing.project || null,
      beforeImage: editing.beforeImage?._id || null,
      afterImage: editing.afterImage?._id || null,
      beforeLabel: editing.beforeLabel || 'Source',
      afterLabel: editing.afterLabel || 'Final Grade',
      caption: editing.caption || '',
      status: editing.status || 'draft'
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this Look Lab comparison?')) return;
    await apiRequest(`/api/admin/look-lab/${id}`, { method: 'DELETE' });
    invalidate();
    addToast({ title: 'Look Lab item deleted' });
  };

  const handleReorder = async (next) => {
    queryClient.setQueryData(['admin', 'look-lab'], (old) => ({ ...old, items: next }));
    await apiRequest('/api/admin/look-lab/reorder', {
      method: 'PATCH',
      body: { orderedIds: next.map((i) => i._id) }
    });
    invalidate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-5">
        <div>
          <p className="suite-micro-label">Before / After Comparisons</p>
          <h1 className="font-display text-4xl font-light text-suite-text">Look Lab</h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              project: '',
              beforeImage: null,
              afterImage: null,
              beforeLabel: 'Source',
              afterLabel: 'Final Grade',
              caption: '',
              status: 'published'
            })
          }
          className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Comparison</span>
        </button>
      </div>

      {isLoading ? (
        <p className="font-mono text-xs text-suite-muted">Loading comparisons...</p>
      ) : (
        <SortableList
          items={items}
          onReorder={handleReorder}
          renderItem={(item) => (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-suite-hairline bg-suite-surface p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl text-suite-text">{item.title}</span>
                  <span className="border border-suite-hairline px-2 py-0.5 font-mono text-[10px] uppercase text-suite-muted">
                    {item.status}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-suite-muted">
                  {item.beforeLabel} → {item.afterLabel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...item,
                      project: item.project?._id || ''
                    })
                  }
                  className="border border-suite-hairline px-3 py-1.5 font-mono text-[10px] uppercase text-suite-text hover:border-suite-accent"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="border border-suite-hairline p-2 text-suite-muted hover:text-suite-paradeRed"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        />
      )}

      {editing ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-suite-bg/90 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl space-y-5 border border-suite-hairline bg-suite-surface p-6"
          >
            <div className="flex items-center justify-between border-b border-suite-hairline pb-3">
              <h2 className="font-display text-2xl text-suite-text">Look Lab Entry</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-suite-muted" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="suite-micro-label mb-1 block">Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
                />
              </div>
              <div>
                <label className="suite-micro-label mb-1 block">Linked Project (optional)</label>
                <select
                  value={editing.project}
                  onChange={(e) => setEditing({ ...editing, project: e.target.value })}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                >
                  <option value="">None</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="suite-micro-label mb-1 block">Before Label</label>
                <input
                  type="text"
                  value={editing.beforeLabel}
                  onChange={(e) => setEditing({ ...editing, beforeLabel: e.target.value })}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                />
              </div>
              <div>
                <label className="suite-micro-label mb-1 block">After Label</label>
                <input
                  type="text"
                  value={editing.afterLabel}
                  onChange={(e) => setEditing({ ...editing, afterLabel: e.target.value })}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <MediaField
                label="Before Still (Source / Log)"
                value={editing.beforeImage}
                onChange={(a) => setEditing({ ...editing, beforeImage: a })}
                typeFilter="image"
              />
              <MediaField
                label="After Still (Final Grade)"
                value={editing.afterImage}
                onChange={(a) => setEditing({ ...editing, afterImage: a })}
                typeFilter="image"
              />
            </div>

            <div>
              <label className="suite-micro-label mb-1 block">Caption</label>
              <input
                type="text"
                value={editing.caption}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                className="border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>

              <button
                type="submit"
                disabled={saveMut.isPending}
                className="border border-suite-accent bg-suite-accent/20 px-6 py-2 font-mono text-[11px] uppercase text-suite-text"
              >
                {saveMut.isPending ? 'Saving...' : 'Save Comparison'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
