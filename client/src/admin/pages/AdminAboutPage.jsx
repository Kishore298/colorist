import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import MediaField from '../components/MediaField.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';

export default function AdminAboutPage() {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();

  const { data: aboutRes, isLoading } = useQuery({
    queryKey: ['admin', 'about'],
    queryFn: () => apiRequest('/api/admin/about')
  });
  const { data: settingsRes } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => apiRequest('/api/admin/settings')
  });

  const [form, setForm] = useState(null);
  const [resumePdf, setResumePdf] = useState(null);
  const [dirty, setDirty] = useState(false);

  useUnsavedWarning(dirty);

  useEffect(() => {
    if (aboutRes?.about) {
      setForm(aboutRes.about);
      setDirty(false);
    }
  }, [aboutRes]);

  useEffect(() => {
    if (settingsRes?.settings) {
      setResumePdf(settingsRes.settings.resumePdf || null);
    }
  }, [settingsRes]);

  const saveMut = useMutation({
    mutationFn: async () => {
      await apiRequest('/api/admin/about', {
        method: 'PUT',
        body: {
          bio: form.bio,
          portrait: form.portrait?._id || null,
          competencies: form.competencies.filter(Boolean),
          tools: form.tools.filter(Boolean),
          education: form.education,
          languages: form.languages
        }
      });

      if (settingsRes?.settings) {
        const s = settingsRes.settings;
        await apiRequest('/api/admin/settings', {
          method: 'PUT',
          body: {
            ...s,
            heroVideo: s.heroVideo?._id || null,
            heroPoster: s.heroPoster?._id || null,
            resumePdf: resumePdf?._id || null,
            defaultSeo: {
              ...s.defaultSeo,
              ogImage: s.defaultSeo?.ogImage?._id || null
            }
          }
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'about'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      queryClient.invalidateQueries({ queryKey: ['public'] });
      setDirty(false);
      addToast({ tone: 'accent', title: 'About & toolkit updated' });
    },
    onError: (err) => addToast({ tone: 'error', title: err.message })
  });

  if (isLoading || !form) {
    return <p className="font-mono text-xs text-suite-muted">Loading profile...</p>;
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveMut.mutate();
      }}
      className="space-y-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-suite-hairline pb-5">
        <div>
          <p className="suite-micro-label">Profile CMS</p>
          <h1 className="font-display text-4xl font-light text-suite-text">
            About &amp; Toolkit
          </h1>
        </div>
        <button
          type="submit"
          disabled={saveMut.isPending}
          className="border border-suite-accent bg-suite-accent/20 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text"
        >
          {saveMut.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-5 border border-suite-hairline bg-suite-surface p-6">
          <div>
            <label className="suite-micro-label mb-2 block">Biography</label>
            <textarea
              rows={6}
              value={form.bio || ''}
              onChange={(e) => {
                setDirty(true);
                setForm({ ...form, bio: e.target.value });
              }}
              className="w-full border border-suite-hairline bg-suite-bg p-3 text-sm leading-relaxed text-suite-text"
            />
          </div>

          <MediaField
            label="Portrait Photo"
            value={form.portrait}
            onChange={(a) => {
              setDirty(true);
              setForm({ ...form, portrait: a });
            }}
            typeFilter="image"
          />

          <MediaField
            label="Downloadable Resume PDF"
            value={resumePdf}
            onChange={(a) => {
              setDirty(true);
              setResumePdf(a);
            }}
            typeFilter="pdf"
          />
        </div>

        <div className="space-y-6 border border-suite-hairline bg-suite-surface p-6">
          {/* Competencies */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="suite-micro-label">Core Competencies</span>
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setForm({ ...form, competencies: [...form.competencies, ''] });
                }}
                className="font-mono text-[10px] uppercase text-suite-accent"
              >
                + Add
              </button>
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {form.competencies.map((c, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={c}
                    onChange={(e) => {
                      setDirty(true);
                      const next = [...form.competencies];
                      next[idx] = e.target.value;
                      setForm({ ...form, competencies: next });
                    }}
                    className="flex-1 border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setDirty(true);
                      setForm({
                        ...form,
                        competencies: form.competencies.filter((_, i) => i !== idx)
                      });
                    }}
                    className="p-2 text-suite-muted hover:text-suite-paradeRed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tools */}
          <div className="space-y-2 border-t border-suite-hairline pt-4">
            <div className="flex items-center justify-between">
              <span className="suite-micro-label">Suite Tools</span>
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setForm({ ...form, tools: [...form.tools, ''] });
                }}
                className="font-mono text-[10px] uppercase text-suite-accent"
              >
                + Add
              </button>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {form.tools.map((t, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={t}
                    onChange={(e) => {
                      setDirty(true);
                      const next = [...form.tools];
                      next[idx] = e.target.value;
                      setForm({ ...form, tools: next });
                    }}
                    className="flex-1 border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setDirty(true);
                      setForm({
                        ...form,
                        tools: form.tools.filter((_, i) => i !== idx)
                      });
                    }}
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

      {/* Education & Languages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 border border-suite-hairline bg-suite-surface p-6">
          <div className="flex items-center justify-between">
            <span className="suite-micro-label">Education</span>
            <button
              type="button"
              onClick={() => {
                setDirty(true);
                setForm({
                  ...form,
                  education: [
                    ...form.education,
                    { degree: '', institution: '', location: '', period: '' }
                  ]
                });
              }}
              className="font-mono text-[10px] uppercase text-suite-accent"
            >
              + Add Education
            </button>
          </div>
          {form.education.map((edu, idx) => (
            <div key={idx} className="space-y-2 border border-suite-hairline bg-suite-bg p-3">
              <input
                type="text"
                value={edu.degree}
                placeholder="Degree / Diploma"
                onChange={(e) => {
                  setDirty(true);
                  const next = [...form.education];
                  next[idx] = { ...next[idx], degree: e.target.value };
                  setForm({ ...form, education: next });
                }}
                className="w-full border border-suite-hairline bg-suite-surface px-3 py-1.5 text-xs text-suite-text"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={edu.institution}
                  placeholder="Institution"
                  onChange={(e) => {
                    setDirty(true);
                    const next = [...form.education];
                    next[idx] = { ...next[idx], institution: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="col-span-2 border border-suite-hairline bg-suite-surface px-3 py-1.5 text-xs text-suite-text"
                />
                <input
                  type="text"
                  value={edu.period}
                  placeholder="2014–2017"
                  onChange={(e) => {
                    setDirty(true);
                    const next = [...form.education];
                    next[idx] = { ...next[idx], period: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="border border-suite-hairline bg-suite-surface px-3 py-1.5 text-xs text-suite-text"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 border border-suite-hairline bg-suite-surface p-6">
          <div className="flex items-center justify-between">
            <span className="suite-micro-label">Languages</span>
            <button
              type="button"
              onClick={() => {
                setDirty(true);
                setForm({
                  ...form,
                  languages: [...form.languages, { name: '', level: '' }]
                });
              }}
              className="font-mono text-[10px] uppercase text-suite-accent"
            >
              + Add Language
            </button>
          </div>
          {form.languages.map((lang, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={lang.name}
                placeholder="Tamil"
                onChange={(e) => {
                  setDirty(true);
                  const next = [...form.languages];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setForm({ ...form, languages: next });
                }}
                className="flex-1 border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
              />
              <input
                type="text"
                value={lang.level}
                placeholder="Native"
                onChange={(e) => {
                  setDirty(true);
                  const next = [...form.languages];
                  next[idx] = { ...next[idx], level: e.target.value };
                  setForm({ ...form, languages: next });
                }}
                className="flex-1 border border-suite-hairline bg-suite-bg px-3 py-2 text-xs text-suite-text"
              />
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setForm({
                    ...form,
                    languages: form.languages.filter((_, i) => i !== idx)
                  });
                }}
                className="p-2 text-suite-muted hover:text-suite-paradeRed"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
