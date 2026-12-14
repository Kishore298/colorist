import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import MediaField from '../components/MediaField.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';

export default function AdminSettingsPage() {
  const { addToast, changePassword } = useAdmin();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => apiRequest('/api/admin/settings')
  });

  const [form, setForm] = useState(null);
  const [dirty, setDirty] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useUnsavedWarning(dirty);

  useEffect(() => {
    if (data?.settings) {
      setForm(data.settings);
      setDirty(false);
    }
  }, [data]);

  const saveMut = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/settings', { method: 'PUT', body: payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      queryClient.invalidateQueries({ queryKey: ['public'] });
      setDirty(false);
      addToast({ tone: 'accent', title: 'Site settings saved' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  const handleSave = (e) => {
    e.preventDefault();
    saveMut.mutate({
      ...form,
      heroVideo: form.heroVideo?._id || null,
      heroPoster: form.heroPoster?._id || null,
      resumePdf: form.resumePdf?._id || null,
      defaultSeo: {
        ...form.defaultSeo,
        ogImage: form.defaultSeo?.ogImage?._id || null
      }
    });
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      addToast({ tone: 'accent', title: 'Admin password updated' });
    } catch (err) {
      addToast({ tone: 'error', title: 'Password change failed', description: err.message });
    }
  };

  if (isLoading || !form) {
    return <p className="font-mono text-xs text-suite-muted">Loading settings...</p>;
  }

  return (
    <div className="space-y-10">
      <div className="border-b border-suite-hairline pb-5">
        <p className="suite-micro-label">Suite Configuration</p>
        <h1 className="font-display text-4xl font-light text-suite-text">
          Site Settings
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-8 border border-suite-hairline bg-suite-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="suite-micro-label mb-1 block">Contact Email</label>
            <input
              type="email"
              value={form.contact?.email || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({ ...form, contact: { ...form.contact, email: e.target.value } });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
          <div>
            <label className="suite-micro-label mb-1 block">Phone</label>
            <input
              type="text"
              value={form.contact?.phone || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({ ...form, contact: { ...form.contact, phone: e.target.value } });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
          <div>
            <label className="suite-micro-label mb-1 block">WhatsApp Number</label>
            <input
              type="text"
              value={form.contact?.whatsapp || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({ ...form, contact: { ...form.contact, whatsapp: e.target.value } });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
          <div>
            <label className="suite-micro-label mb-1 block">Location</label>
            <input
              type="text"
              value={form.contact?.location || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({ ...form, contact: { ...form.contact, location: e.target.value } });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
        </div>

        {/* Availability */}
        <div className="grid grid-cols-1 gap-4 border-t border-suite-hairline pt-6 sm:grid-cols-2">
          <div>
            <label className="suite-micro-label mb-1 block">Availability Status</label>
            <select
              value={form.availability?.status || 'available'}
              onChange={(e) => {
                setDirty(true);
                setForm({
                  ...form,
                  availability: { ...form.availability, status: e.target.value }
                });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
            >
              <option value="available">Available</option>
              <option value="limited">Limited Slots</option>
              <option value="booked">Booked</option>
            </select>
          </div>
          <div>
            <label className="suite-micro-label mb-1 block">Availability Badge Text</label>
            <input
              type="text"
              value={form.availability?.text || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({
                  ...form,
                  availability: { ...form.availability, text: e.target.value }
                });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
        </div>

        {/* Socials */}
        <div className="space-y-3 border-t border-suite-hairline pt-6">
          <div className="flex items-center justify-between">
            <span className="suite-micro-label">Social &amp; IMDb Links</span>
            <button
              type="button"
              onClick={() => {
                setDirty(true);
                setForm({
                  ...form,
                  socials: [...(form.socials || []), { platform: '', label: '', url: '' }]
                });
              }}
              className="font-mono text-[10px] uppercase text-suite-accent"
            >
              + Add Link
            </button>
          </div>
          {(form.socials || []).map((s, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-7">
              <input
                type="text"
                placeholder="Platform (IMDb)"
                value={s.platform}
                onChange={(e) => {
                  setDirty(true);
                  const next = [...form.socials];
                  next[idx] = { ...next[idx], platform: e.target.value };
                  setForm({ ...form, socials: next });
                }}
                className="border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text sm:col-span-2"
              />
              <input
                type="url"
                placeholder="https://..."
                value={s.url}
                onChange={(e) => {
                  setDirty(true);
                  const next = [...form.socials];
                  next[idx] = { ...next[idx], url: e.target.value };
                  setForm({ ...form, socials: next });
                }}
                className="border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text sm:col-span-4"
              />
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setForm({
                    ...form,
                    socials: form.socials.filter((_, i) => i !== idx)
                  });
                }}
                className="border border-suite-hairline p-2 text-suite-muted hover:text-suite-paradeRed"
              >
                <Trash2 className="mx-auto h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* SEO & Maintenance */}
        <div className="space-y-4 border-t border-suite-hairline pt-6">
          <div>
            <label className="suite-micro-label mb-1 block">Default SEO Title</label>
            <input
              type="text"
              value={form.defaultSeo?.title || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({
                  ...form,
                  defaultSeo: { ...form.defaultSeo, title: e.target.value }
                });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
          <div>
            <label className="suite-micro-label mb-1 block">Default SEO Description</label>
            <textarea
              rows={2}
              value={form.defaultSeo?.description || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({
                  ...form,
                  defaultSeo: { ...form.defaultSeo, description: e.target.value }
                });
              }}
              className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
            />
          </div>
          <MediaField
            label="Default OG Share Image"
            value={form.defaultSeo?.ogImage}
            onChange={(a) => {
              setDirty(true);
              setForm({ ...form, defaultSeo: { ...form.defaultSeo, ogImage: a } });
            }}
            typeFilter="image"
          />
          <label className="inline-flex items-center gap-2 font-mono text-xs text-suite-paradeRed">
            <input
              type="checkbox"
              checked={Boolean(form.maintenanceMode)}
              onChange={(e) => {
                setDirty(true);
                setForm({ ...form, maintenanceMode: e.target.checked });
              }}
            />
            <span>Enable Public Maintenance Mode (Admin stays accessible)</span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMut.isPending}
            className="border border-suite-accent bg-suite-accent/20 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text"
          >
            {saveMut.isPending ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Change password */}
      <form
        onSubmit={handlePasswordChange}
        className="max-w-lg space-y-4 border border-suite-hairline bg-suite-surface p-6"
      >
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-suite-accent">
          Change Admin Password
        </h2>
        <input
          type="password"
          required
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
        />
        <input
          type="password"
          required
          minLength={10}
          placeholder="New password (min 10 characters)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border border-suite-hairline bg-suite-bg px-3 py-2 text-sm text-suite-text"
        />
        <button
          type="submit"
          className="border border-suite-hairline bg-suite-bg px-5 py-2 font-mono text-[11px] uppercase text-suite-text hover:border-suite-accent"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
