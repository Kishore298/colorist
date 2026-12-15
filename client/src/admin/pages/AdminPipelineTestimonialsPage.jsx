import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import AdminModal from '../components/AdminModal.jsx';
import SortableList from '../components/SortableList.jsx';

export default function AdminPipelineTestimonialsPage() {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();
  const [editingStep, setEditingStep] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);

  const { data: pipeRes } = useQuery({
    queryKey: ['admin', 'pipeline'],
    queryFn: () => apiRequest('/api/admin/pipeline')
  });
  const { data: quotesRes } = useQuery({
    queryKey: ['admin', 'testimonials'],
    queryFn: () => apiRequest('/api/admin/testimonials')
  });

  const steps = pipeRes?.steps || [];
  const testimonials = quotesRes?.items || [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'pipeline'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'testimonials'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const saveStepMut = useMutation({
    mutationFn: (payload) =>
      editingStep._id
        ? apiRequest(`/api/admin/pipeline/${editingStep._id}`, { method: 'PUT', body: payload })
        : apiRequest('/api/admin/pipeline', { method: 'POST', body: payload }),
    onSuccess: () => {
      invalidate();
      setEditingStep(null);
      addToast({ tone: 'accent', title: 'Pipeline step saved' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  const saveQuoteMut = useMutation({
    mutationFn: (payload) =>
      editingQuote._id
        ? apiRequest(`/api/admin/testimonials/${editingQuote._id}`, {
            method: 'PUT',
            body: payload
          })
        : apiRequest('/api/admin/testimonials', { method: 'POST', body: payload }),
    onSuccess: () => {
      invalidate();
      setEditingQuote(null);
      addToast({ tone: 'accent', title: 'Testimonial saved' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  return (
    <div className="space-y-12">
      {/* Pipeline */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-4">
          <div>
            <p className="suite-micro-label">Workflow Stages</p>
            <h1 className="font-display text-4xl font-light text-suite-text">
              DI Pipeline Steps
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setEditingStep({ title: '', description: '' })}
            className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/15 px-4 py-2 font-mono text-[11px] uppercase text-suite-text hover:bg-suite-accent/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Step</span>
          </button>
        </div>

        <SortableList
          items={steps}
          onReorder={async (next) => {
            queryClient.setQueryData(['admin', 'pipeline'], (old) => ({ ...old, steps: next }));
            await apiRequest('/api/admin/pipeline/reorder', {
              method: 'PATCH',
              body: { orderedIds: next.map((s) => s._id) }
            });
            invalidate();
          }}
          renderItem={(step, idx) => (
            <div className="flex items-center justify-between gap-4 border border-suite-hairline bg-suite-surface p-4">
              <div>
                <p className="font-display text-xl text-suite-text">
                  <span className="mr-2 font-mono text-xs text-suite-accent">
                    0{idx + 1}
                  </span>
                  {step.title}
                </p>
                <p className="text-xs text-suite-muted">{step.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStep(step)}
                  className="border border-suite-hairline px-3 py-1 font-mono text-[10px] uppercase text-suite-text hover:border-suite-accent"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete step?')) return;
                    await apiRequest(`/api/admin/pipeline/${step._id}`, { method: 'DELETE' });
                    invalidate();
                  }}
                  className="border border-suite-hairline p-2 text-suite-muted hover:text-suite-paradeRed"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        />
      </section>

      {/* Testimonials */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-4">
          <div>
            <p className="suite-micro-label">Collaborator Quotes</p>
            <h2 className="font-display text-3xl font-light text-suite-text">
              Testimonials
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingQuote({
                name: '',
                role: '',
                project: '',
                quote: '',
                status: 'published'
              })
            }
            className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/15 px-4 py-2 font-mono text-[11px] uppercase text-suite-text hover:bg-suite-accent/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Quote</span>
          </button>
        </div>

        {testimonials.length === 0 ? (
          <p className="border border-suite-hairline bg-suite-surface p-6 text-sm text-suite-muted">
            No collaborator quotes added yet. Add verified DOP or director quotes here when ready.
          </p>
        ) : (
          <SortableList
            items={testimonials}
            onReorder={async (next) => {
              queryClient.setQueryData(['admin', 'testimonials'], (old) => ({
                ...old,
                items: next
              }));
              await apiRequest('/api/admin/testimonials/reorder', {
                method: 'PATCH',
                body: { orderedIds: next.map((q) => q._id) }
              });
              invalidate();
            }}
            renderItem={(q) => (
              <div className="flex items-center justify-between gap-4 border border-suite-hairline bg-suite-surface p-4">
                <div>
                  <p className="text-sm italic text-suite-text">“{q.quote}”</p>
                  <p className="mt-1 font-mono text-[10px] uppercase text-suite-muted">
                    {q.name}
                    {q.role ? ` · ${q.role}` : ''}
                    {q.project ? ` · ${q.project}` : ''} · {q.status}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingQuote(q)}
                    className="border border-suite-hairline px-3 py-1 font-mono text-[10px] uppercase text-suite-text hover:border-suite-accent"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete quote?')) return;
                      await apiRequest(`/api/admin/testimonials/${q._id}`, {
                        method: 'DELETE'
                      });
                      invalidate();
                    }}
                    className="border border-suite-hairline p-2 text-suite-muted hover:text-suite-paradeRed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          />
        )}
      </section>

      <AdminModal
        open={Boolean(editingStep)}
        title={editingStep?._id ? 'Edit Pipeline Step' : 'New Pipeline Step'}
        onClose={() => setEditingStep(null)}
        submitLabel="Save Step"
        submitting={saveStepMut.isPending}
        maxWidthClass="max-w-lg"
        onSubmit={(e) => {
          e.preventDefault();
          saveStepMut.mutate({
            title: editingStep.title,
            description: editingStep.description
          });
        }}
      >
        {editingStep ? (
          <>
            <div>
              <label className="suite-micro-label mb-1.5 block">Stage Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Online conform"
                value={editingStep.title}
                onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })}
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
              />
            </div>
            <div>
              <label className="suite-micro-label mb-1.5 block">Description</label>
              <textarea
                rows={4}
                placeholder="Stage details..."
                value={editingStep.description}
                onChange={(e) =>
                  setEditingStep({ ...editingStep, description: e.target.value })
                }
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
              />
            </div>
          </>
        ) : null}
      </AdminModal>

      <AdminModal
        open={Boolean(editingQuote)}
        title={editingQuote?._id ? 'Edit Testimonial' : 'Add Testimonial'}
        onClose={() => setEditingQuote(null)}
        submitLabel="Save Quote"
        submitting={saveQuoteMut.isPending}
        maxWidthClass="max-w-lg"
        onSubmit={(e) => {
          e.preventDefault();
          saveQuoteMut.mutate({
            name: editingQuote.name,
            role: editingQuote.role,
            project: editingQuote.project,
            quote: editingQuote.quote,
            status: editingQuote.status
          });
        }}
      >
        {editingQuote ? (
          <>
            <div>
              <label className="suite-micro-label mb-1.5 block">Collaborator Name *</label>
              <input
                type="text"
                required
                placeholder="Name"
                value={editingQuote.name}
                onChange={(e) => setEditingQuote({ ...editingQuote, name: e.target.value })}
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="suite-micro-label mb-1.5 block">Role</label>
                <input
                  type="text"
                  placeholder="Cinematographer / Director"
                  value={editingQuote.role}
                  onChange={(e) => setEditingQuote({ ...editingQuote, role: e.target.value })}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                />
              </div>
              <div>
                <label className="suite-micro-label mb-1.5 block">Project</label>
                <input
                  type="text"
                  placeholder="Project title"
                  value={editingQuote.project}
                  onChange={(e) =>
                    setEditingQuote({ ...editingQuote, project: e.target.value })
                  }
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                />
              </div>
            </div>
            <div>
              <label className="suite-micro-label mb-1.5 block">Quote *</label>
              <textarea
                rows={4}
                required
                placeholder="Collaborator quote..."
                value={editingQuote.quote}
                onChange={(e) => setEditingQuote({ ...editingQuote, quote: e.target.value })}
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
              />
            </div>
            <div>
              <label className="suite-micro-label mb-1.5 block">Status</label>
              <select
                value={editingQuote.status}
                onChange={(e) =>
                  setEditingQuote({ ...editingQuote, status: e.target.value })
                }
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </>
        ) : null}
      </AdminModal>
    </div>
  );
}
