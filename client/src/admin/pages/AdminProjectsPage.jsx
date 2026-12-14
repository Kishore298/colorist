import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Plus, RotateCcw, Star, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import MediaField from '../components/MediaField.jsx';
import MediaPickerModal from '../components/MediaPickerModal.jsx';
import SortableList from '../components/SortableList.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';

const CATEGORIES = [
  'Feature',
  'Restoration',
  'Web Series',
  'Music Video',
  'Commercial',
  'Short'
];

function slugifyClient(str = '') {
  return str
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function emptyProjectForm() {
  return {
    title: '',
    slug: '',
    category: 'Feature',
    language: '',
    year: '',
    role: 'DI Colorist',
    director: '',
    cinematographer: '',
    studio: '',
    formatDeliverables: '',
    synopsis: '',
    gradingNotes: '',
    poster: null,
    heroStill: null,
    gallery: [],
    videoAsset: null,
    previewClip: null,
    externalLinks: { imdb: '', youtube: '', other: [] },
    featured: false,
    status: 'draft',
    seo: { title: '', description: '', ogImage: null }
  };
}

export default function AdminProjectsPage() {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDeleted, setShowDeleted] = useState(false);

  const [editingId, setEditingId] = useState(null); // null = closed, 'new' = create, id = edit
  const [form, setForm] = useState(emptyProjectForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [galleryPickerOpen, setGalleryPickerOpen] = useState(false);

  useUnsavedWarning(Boolean(editingId) && dirty);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'projects', search, category, statusFilter, showDeleted],
    queryFn: () => {
      const p = new URLSearchParams();
      if (search.trim()) p.set('search', search.trim());
      if (category !== 'All') p.set('category', category);
      if (statusFilter !== 'all') p.set('status', statusFilter);
      if (showDeleted) p.set('includeDeleted', 'true');
      return apiRequest(`/api/admin/projects?${p.toString()}`);
    }
  });

  const projects = data?.projects || [];

  const openEditor = (proj) => {
    if (!proj) {
      setEditingId('new');
      setForm(emptyProjectForm());
      setSlugTouched(false);
      setDirty(false);
      return;
    }
    setEditingId(proj._id);
    setSlugTouched(true);
    setDirty(false);
    setForm({
      title: proj.title || '',
      slug: proj.slug || '',
      category: proj.category || 'Feature',
      language: proj.language || '',
      year: proj.year ?? '',
      role: proj.role || 'DI Colorist',
      director: proj.director || '',
      cinematographer: proj.cinematographer || '',
      studio: proj.studio || '',
      formatDeliverables: proj.formatDeliverables || '',
      synopsis: proj.synopsis || '',
      gradingNotes: proj.gradingNotes || '',
      poster: proj.poster || null,
      heroStill: proj.heroStill || null,
      gallery: proj.gallery || [],
      videoAsset: proj.videoAsset || null,
      previewClip: proj.previewClip || null,
      externalLinks: {
        imdb: proj.externalLinks?.imdb || '',
        youtube: proj.externalLinks?.youtube || '',
        other: proj.externalLinks?.other || []
      },
      featured: Boolean(proj.featured),
      status: proj.status || 'draft',
      seo: {
        title: proj.seo?.title || '',
        description: proj.seo?.description || '',
        ogImage: proj.seo?.ogImage || null
      }
    });
  };

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openEditor(null);
      setSearchParams({}, { replace: true });
    } else if (searchParams.get('edit') && projects.length > 0) {
      const target = projects.find((p) => p._id === searchParams.get('edit'));
      if (target) {
        openEditor(target);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, projects, setSearchParams]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingId === 'new'
        ? apiRequest('/api/admin/projects', { method: 'POST', body: payload })
        : apiRequest(`/api/admin/projects/${editingId}`, { method: 'PUT', body: payload }),
    onSuccess: () => {
      invalidateAll();
      setDirty(false);
      setEditingId(null);
      addToast({ tone: 'accent', title: 'Project saved' });
    },
    onError: (err) => {
      addToast({ tone: 'error', title: 'Save failed', description: err.message });
    }
  });

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      year: form.year === '' || form.year === null ? null : Number(form.year),
      poster: form.poster?._id || null,
      heroStill: form.heroStill?._id || null,
      gallery: (form.gallery || []).map((g) => g._id),
      videoAsset: form.videoAsset?._id || null,
      previewClip: form.previewClip?._id || null,
      seo: {
        ...form.seo,
        ogImage: form.seo?.ogImage?._id || null
      }
    };
    saveMutation.mutate(payload);
  };

  const toggleFeatured = async (proj) => {
    await apiRequest(`/api/admin/projects/${proj._id}/toggle-featured`, {
      method: 'PATCH'
    });
    invalidateAll();
  };

  const softDelete = async (proj) => {
    await apiRequest(`/api/admin/projects/${proj._id}`, { method: 'DELETE' });
    invalidateAll();
    addToast({
      title: `Moved "${proj.title}" to trash`,
      actionLabel: 'Undo',
      onAction: async () => {
        await apiRequest(`/api/admin/projects/${proj._id}/restore`, { method: 'POST' });
        invalidateAll();
        addToast({ tone: 'accent', title: `Restored "${proj.title}"` });
      }
    });
  };

  const restoreProject = async (proj) => {
    await apiRequest(`/api/admin/projects/${proj._id}/restore`, { method: 'POST' });
    invalidateAll();
    addToast({ tone: 'accent', title: `Restored "${proj.title}"` });
  };

  const handleReorder = async (nextItems) => {
    queryClient.setQueryData(
      ['admin', 'projects', search, category, statusFilter, showDeleted],
      (old) => ({ ...old, projects: nextItems })
    );
    await apiRequest('/api/admin/projects/reorder', {
      method: 'PATCH',
      body: { orderedIds: nextItems.map((p) => p._id) }
    });
    invalidateAll();
  };

  const updateField = (key, val) => {
    setDirty(true);
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === 'title' && !slugTouched) {
        next.slug = slugifyClient(val);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-5">
        <div>
          <p className="suite-micro-label">Filmography CMS</p>
          <h1 className="font-display text-4xl font-light text-suite-text">Projects</h1>
        </div>
        <button
          type="button"
          onClick={() => openEditor(null)}
          className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/25"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, language, DOP..."
          className="w-60 border border-suite-hairline bg-suite-surface px-3 py-2 text-xs text-suite-text focus:border-suite-accent focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-suite-hairline bg-suite-surface px-3 py-2 text-xs text-suite-text"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-suite-hairline bg-suite-surface px-3 py-2 text-xs text-suite-text"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <label className="inline-flex items-center gap-2 font-mono text-[11px] text-suite-muted">
          <input
            type="checkbox"
            checked={showDeleted}
            onChange={(e) => setShowDeleted(e.target.checked)}
          />
          <span>Show trash</span>
        </label>
      </div>

      {/* List */}
      {isLoading ? (
        <p className="font-mono text-xs text-suite-muted">Loading projects...</p>
      ) : projects.length === 0 ? (
        <p className="border border-suite-hairline bg-suite-surface p-8 text-center text-sm text-suite-muted">
          No projects match the current filter.
        </p>
      ) : (
        <SortableList
          items={projects}
          onReorder={handleReorder}
          renderItem={(proj) => (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-suite-hairline bg-suite-surface p-3.5">
              <div className="flex min-w-0 items-center gap-4">
                <div className="h-14 w-11 shrink-0 overflow-hidden border border-suite-hairline bg-suite-bg">
                  {proj.poster?.publicUrl ? (
                    <img
                      src={proj.poster.publicUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xl text-suite-text">
                      {proj.title}
                    </span>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        proj.status === 'published'
                          ? 'border-suite-paradeGreen/60 text-suite-paradeGreen'
                          : 'border-suite-hairline text-suite-muted'
                      }`}
                    >
                      {proj.status}
                    </span>
                    {proj.deletedAt ? (
                      <span className="border border-suite-paradeRed/60 px-2 py-0.5 font-mono text-[10px] uppercase text-suite-paradeRed">
                        Trashed
                      </span>
                    ) : null}
                  </div>
                  <p className="font-mono text-[11px] text-suite-muted">
                    {proj.category}
                    {proj.language ? ` · ${proj.language}` : ''} · {proj.role}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFeatured(proj)}
                  title="Toggle featured on Home"
                  className={`border p-2 ${
                    proj.featured
                      ? 'border-suite-accent text-suite-accent'
                      : 'border-suite-hairline text-suite-muted hover:text-suite-text'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${proj.featured ? 'fill-suite-accent' : ''}`} />
                </button>
                <a
                  href={`/work/${proj.slug}?preview=1`}
                  target="_blank"
                  rel="noreferrer"
                  title="Preview draft/live"
                  className="border border-suite-hairline p-2 text-suite-muted hover:border-suite-accent hover:text-suite-text"
                >
                  <Eye className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => openEditor(proj)}
                  className="border border-suite-hairline px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-suite-text hover:border-suite-accent"
                >
                  Edit
                </button>
                {proj.deletedAt ? (
                  <button
                    type="button"
                    onClick={() => restoreProject(proj)}
                    title="Restore"
                    className="border border-suite-hairline p-2 text-suite-accent"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => softDelete(proj)}
                    title="Move to trash"
                    className="border border-suite-hairline p-2 text-suite-muted hover:border-suite-paradeRed hover:text-suite-paradeRed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        />
      )}

      {/* Editor Modal */}
      {editingId ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-suite-bg/90 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleSave}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col border border-suite-hairline bg-suite-surface"
          >
            <div className="flex items-center justify-between border-b border-suite-hairline px-6 py-4">
              <h2 className="font-display text-2xl text-suite-text">
                {editingId === 'new' ? 'Create Project' : `Edit — ${form.title}`}
              </h2>
              <div className="flex items-center gap-3">
                {editingId !== 'new' && form.slug ? (
                  <a
                    href={`/work/${form.slug}?preview=1`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-suite-hairline px-3 py-1.5 font-mono text-[10px] uppercase text-suite-accent hover:border-suite-accent"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    if (dirty && !window.confirm('Discard unsaved changes?')) return;
                    setEditingId(null);
                  }}
                  className="text-suite-muted hover:text-suite-text"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="suite-micro-label mb-1.5 block">Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Slug *</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      updateField('slug', e.target.value);
                    }}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 font-mono text-xs text-suite-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="suite-micro-label mb-1.5 block">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Language</label>
                  <input
                    type="text"
                    value={form.language}
                    onChange={(e) => updateField('language', e.target.value)}
                    placeholder="Tamil / Telugu / Malayalam"
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Year</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => updateField('year', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => updateField('status', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="suite-micro-label mb-1.5 block">Role</label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => updateField('role', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Format / Deliverables</label>
                  <input
                    type="text"
                    value={form.formatDeliverables}
                    onChange={(e) => updateField('formatDeliverables', e.target.value)}
                    placeholder="ACEScct · DCI-P3 / Qube DCP / Rec.709"
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Director</label>
                  <input
                    type="text"
                    value={form.director}
                    onChange={(e) => updateField('director', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">Cinematographer (DOP)</label>
                  <input
                    type="text"
                    value={form.cinematographer}
                    onChange={(e) => updateField('cinematographer', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="suite-micro-label mb-1.5 block">Studio / Post House</label>
                  <input
                    type="text"
                    value={form.studio}
                    onChange={(e) => updateField('studio', e.target.value)}
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 font-mono text-xs text-suite-text">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => updateField('featured', e.target.checked)}
                    />
                    <span>Featured on Home Selected Work</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="suite-micro-label mb-1.5 block">Synopsis</label>
                <textarea
                  rows={3}
                  value={form.synopsis}
                  onChange={(e) => updateField('synopsis', e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
                />
              </div>

              <div>
                <label className="suite-micro-label mb-1.5 block">Grading Notes</label>
                <textarea
                  rows={3}
                  value={form.gradingNotes}
                  onChange={(e) => updateField('gradingNotes', e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <MediaField
                  label="Poster Image"
                  value={form.poster}
                  onChange={(a) => updateField('poster', a)}
                  typeFilter="image"
                />
                <MediaField
                  label="Hero Still (2.39:1)"
                  value={form.heroStill}
                  onChange={(a) => updateField('heroStill', a)}
                  typeFilter="image"
                />
                <MediaField
                  label="Project Video (Optional)"
                  value={form.videoAsset}
                  onChange={(a) => updateField('videoAsset', a)}
                  typeFilter="video"
                />
                <MediaField
                  label="Hover Preview Clip (Desktop, Optional)"
                  value={form.previewClip}
                  onChange={(a) => updateField('previewClip', a)}
                  typeFilter="video"
                />
              </div>

              {/* Stills Gallery */}
              <div className="space-y-3 border border-suite-hairline bg-suite-bg p-4">
                <div className="flex items-center justify-between">
                  <span className="suite-micro-label">Stills Gallery ({form.gallery.length})</span>
                  <button
                    type="button"
                    onClick={() => setGalleryPickerOpen(true)}
                    className="border border-suite-hairline px-3 py-1 font-mono text-[10px] uppercase text-suite-accent hover:border-suite-accent"
                  >
                    + Add Still
                  </button>
                </div>
                {form.gallery.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {form.gallery.map((g, idx) => (
                      <div key={g._id || idx} className="relative aspect-video border border-suite-hairline">
                        <img src={g.publicUrl} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              'gallery',
                              form.gallery.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute top-1 right-1 bg-suite-bg/85 p-1 text-suite-text hover:text-suite-paradeRed"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* External Links & SEO */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="suite-micro-label mb-1.5 block">IMDb URL</label>
                  <input
                    type="url"
                    value={form.externalLinks?.imdb || ''}
                    onChange={(e) =>
                      updateField('externalLinks', {
                        ...form.externalLinks,
                        imdb: e.target.value
                      })
                    }
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">YouTube URL</label>
                  <input
                    type="url"
                    value={form.externalLinks?.youtube || ''}
                    onChange={(e) =>
                      updateField('externalLinks', {
                        ...form.externalLinks,
                        youtube: e.target.value
                      })
                    }
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">SEO Title Override</label>
                  <input
                    type="text"
                    value={form.seo?.title || ''}
                    onChange={(e) =>
                      updateField('seo', { ...form.seo, title: e.target.value })
                    }
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
                <div>
                  <label className="suite-micro-label mb-1.5 block">SEO Description</label>
                  <input
                    type="text"
                    value={form.seo?.description || ''}
                    onChange={(e) =>
                      updateField('seo', { ...form.seo, description: e.target.value })
                    }
                    className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-suite-hairline px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="border border-suite-hairline px-4 py-2 font-mono text-[11px] uppercase text-suite-muted hover:text-suite-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="border border-suite-accent bg-suite-accent/20 px-6 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/30 disabled:opacity-50"
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>

          <MediaPickerModal
            open={galleryPickerOpen}
            onClose={() => setGalleryPickerOpen(false)}
            typeFilter="image"
            title="Add Still to Gallery"
            onSelect={(asset) => updateField('gallery', [...form.gallery, asset])}
          />
        </div>
      ) : null}
    </div>
  );
}
