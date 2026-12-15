import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import AdminModal from '../components/AdminModal.jsx';
import MediaField from '../components/MediaField.jsx';
import SortableList from '../components/SortableList.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';

export default function AdminShowreelsHomePage() {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();

  const { data: settingsRes } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => apiRequest('/api/admin/settings')
  });
  const { data: reelsRes } = useQuery({
    queryKey: ['admin', 'showreels'],
    queryFn: () => apiRequest('/api/admin/showreels')
  });

  const [homeForm, setHomeForm] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [editingReel, setEditingReel] = useState(null);

  useUnsavedWarning(dirty);

  useEffect(() => {
    if (settingsRes?.settings) {
      setHomeForm(settingsRes.settings);
      setDirty(false);
    }
  }, [settingsRes]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'showreels'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const saveHomeMut = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/settings', { method: 'PUT', body: payload }),
    onSuccess: () => {
      invalidate();
      setDirty(false);
      addToast({ tone: 'accent', title: 'Home hero & stats saved' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  const saveReelMut = useMutation({
    mutationFn: (payload) =>
      editingReel._id
        ? apiRequest(`/api/admin/showreels/${editingReel._id}`, {
            method: 'PUT',
            body: payload
          })
        : apiRequest('/api/admin/showreels', { method: 'POST', body: payload }),
    onSuccess: () => {
      invalidate();
      setEditingReel(null);
      addToast({ tone: 'accent', title: 'Showreel saved' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  const handleSaveHome = (e) => {
    e.preventDefault();
    if (!homeForm) return;
    saveHomeMut.mutate({
      ...homeForm,
      heroVideo: homeForm.heroVideo?._id || null,
      heroPoster: homeForm.heroPoster?._id || null,
      resumePdf: homeForm.resumePdf?._id || null,
      defaultSeo: {
        ...homeForm.defaultSeo,
        ogImage: homeForm.defaultSeo?.ogImage?._id || null
      }
    });
  };

  const reels = reelsRes?.items || [];

  const handleReorderReels = async (next) => {
    queryClient.setQueryData(['admin', 'showreels'], (old) => ({ ...old, items: next }));
    await apiRequest('/api/admin/showreels/reorder', {
      method: 'PATCH',
      body: { orderedIds: next.map((r) => r._id) }
    });
    invalidate();
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-suite-hairline pb-5">
        <p className="suite-micro-label">Hero &amp; Reels</p>
        <h1 className="font-display text-4xl font-light text-suite-text">
          Showreels &amp; Home
        </h1>
      </div>

      {/* Home Hero & Stats */}
      {homeForm ? (
        <form
          onSubmit={handleSaveHome}
          className="space-y-6 border border-suite-hairline bg-suite-surface p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-suite-hairline pb-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-suite-accent">
              Home Hero &amp; Intro Control
            </h2>
            <label className="inline-flex items-center gap-2 font-mono text-xs text-suite-text">
              <input
                type="checkbox"
                checked={Boolean(homeForm.introEnabled)}
                onChange={(e) => {
                  setDirty(true);
                  setHomeForm({ ...homeForm, introEnabled: e.target.checked });
                }}
              />
              <span>Enable 3.8s Opening Animation</span>
            </label>
          </div>

          <div>
            <label className="suite-micro-label mb-1.5 block">Tagline</label>
            <input
              type="text"
              value={homeForm.tagline || ''}
              onChange={(e) => {
                setDirty(true);
                setHomeForm({ ...homeForm, tagline: e.target.value });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <MediaField
                label="Hero Background Video (aim <= 5 MB)"
                value={homeForm.heroVideo}
                onChange={(a) => {
                  setDirty(true);
                  setHomeForm({ ...homeForm, heroVideo: a });
                }}
                typeFilter="video"
              />
            </div>
            <div className="space-y-6 lg:col-span-5">
              <MediaField
                label="Hero Fallback Poster Still"
                value={homeForm.heroPoster}
                onChange={(a) => {
                  setDirty(true);
                  setHomeForm({ ...homeForm, heroPoster: a });
                }}
                typeFilter="image"
                helper="Shown before video plays or under reduced motion."
              />

              {/* Stats counters neatly stacked on right */}
              <div className="space-y-3 border border-suite-hairline bg-suite-bg p-4">
                <div className="flex items-center justify-between">
                  <span className="suite-micro-label">Numbers Counters</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDirty(true);
                      setHomeForm({
                        ...homeForm,
                        stats: [...(homeForm.stats || []), { label: '', value: '' }]
                      });
                    }}
                    className="border border-suite-hairline px-2.5 py-1 font-mono text-[10px] uppercase text-suite-accent hover:border-suite-accent"
                  >
                    + Add Stat
                  </button>
                </div>
                <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                  {(homeForm.stats || []).map((st, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={st.value}
                        placeholder="9+"
                        onChange={(e) => {
                          setDirty(true);
                          const next = [...homeForm.stats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setHomeForm({ ...homeForm, stats: next });
                        }}
                        className="w-20 border border-suite-hairline bg-suite-surface px-3 py-2 text-xs text-suite-text"
                      />
                      <input
                        type="text"
                        value={st.label}
                        placeholder="Years Experience"
                        onChange={(e) => {
                          setDirty(true);
                          const next = [...homeForm.stats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setHomeForm({ ...homeForm, stats: next });
                        }}
                        className="min-w-0 flex-1 border border-suite-hairline bg-suite-surface px-3 py-2 text-xs text-suite-text"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setDirty(true);
                          setHomeForm({
                            ...homeForm,
                            stats: homeForm.stats.filter((_, i) => i !== idx)
                          });
                        }}
                        aria-label="Remove stat"
                        className="p-2 text-suite-muted hover:text-suite-paradeRed"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-suite-hairline pt-4">
            <button
              type="submit"
              disabled={saveHomeMut.isPending}
              className="border border-suite-accent bg-suite-accent/20 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/30"
            >
              {saveHomeMut.isPending ? 'Saving...' : 'Save Home Settings'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Showreels */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl text-suite-text">Showreels</h2>
            <p className="text-xs text-suite-muted">
              Displayed as short autoplaying clips in the Showreels section right above Selected Work.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingReel({
                title: '',
                videoAsset: null,
                poster: null,
                duration: '',
                isPrimary: reels.length === 0
              })
            }
            className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/15 px-4 py-2 font-mono text-[11px] uppercase text-suite-text hover:bg-suite-accent/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Showreel</span>
          </button>
        </div>

        <SortableList
          items={reels}
          onReorder={handleReorderReels}
          renderItem={(reel) => (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-suite-hairline bg-suite-surface p-4">
              <div className="flex items-center gap-3">
                {reel.isPrimary ? (
                  <Star className="h-4 w-4 fill-suite-accent text-suite-accent" />
                ) : null}
                <div>
                  <p className="font-display text-xl text-suite-text">{reel.title}</p>
                  <p className="font-mono text-[11px] text-suite-muted">
                    {reel.videoAsset?.originalName || 'No video uploaded'}
                    {reel.isPrimary ? ' · Primary' : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingReel(reel)}
                  className="border border-suite-hairline px-3 py-1.5 font-mono text-[10px] uppercase text-suite-text hover:border-suite-accent"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete showreel?')) return;
                    await apiRequest(`/api/admin/showreels/${reel._id}`, {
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
      </div>

      <AdminModal
        open={Boolean(editingReel)}
        title={editingReel?._id ? 'Edit Showreel' : 'Add Showreel'}
        onClose={() => setEditingReel(null)}
        submitLabel="Save Showreel"
        submitting={saveReelMut.isPending}
        onSubmit={(e) => {
          e.preventDefault();
          saveReelMut.mutate({
            title: editingReel.title,
            videoAsset: editingReel.videoAsset?._id || null,
            poster: editingReel.poster?._id || null,
            duration:
              editingReel.duration === '' || editingReel.duration === null
                ? editingReel.videoAsset?.duration || null
                : Number(editingReel.duration),
            isPrimary: Boolean(editingReel.isPrimary)
          });
        }}
      >
        {editingReel ? (
          <>
            <div>
              <label className="suite-micro-label mb-1.5 block">Showreel Name *</label>
              <input
                type="text"
                required
                value={editingReel.title}
                onChange={(e) => setEditingReel({ ...editingReel, title: e.target.value })}
                placeholder="e.g. Theatrical Grading Reel 2025"
                className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
              />
            </div>

            <MediaField
              label="Showreel Clip (MP4 / WebM)"
              value={editingReel.videoAsset}
              onChange={(a) =>
                setEditingReel({
                  ...editingReel,
                  videoAsset: a,
                  duration: a?.duration ?? editingReel.duration
                })
              }
              typeFilter="video"
            />

            <MediaField
              label="Poster Frame (Optional)"
              value={editingReel.poster}
              onChange={(a) => setEditingReel({ ...editingReel, poster: a })}
              typeFilter="image"
            />

            <label className="inline-flex items-center gap-2 font-mono text-xs text-suite-text">
              <input
                type="checkbox"
                checked={Boolean(editingReel.isPrimary)}
                onChange={(e) =>
                  setEditingReel({ ...editingReel, isPrimary: e.target.checked })
                }
              />
              <span>Feature first in Showreels section</span>
            </label>
          </>
        ) : null}
      </AdminModal>
    </div>
  );
}
