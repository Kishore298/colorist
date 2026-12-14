import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import SeoHead from '../components/SeoHead.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { useSiteSettings } from '../hooks/usePublicApi.js';
import { apiRequest } from '../lib/api.js';
import { SUITE_EASE } from '../lib/tokens.js';

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email'),
  phone: z.string().trim().optional(),
  projectType: z.string().trim().min(1, 'Select a project type'),
  message: z.string().trim().min(10, 'Share a few project details (min 10 characters)'),
  company: z.string().optional() // honeypot
});

const PROJECT_TYPES = [
  'Feature Film',
  'Classic Film Restoration',
  'Web Series',
  'Music Video',
  'Commercial / Ad',
  'Short Film',
  'DCP / Deliverable Finishing'
];

export default function ContactPage() {
  const { data: settings } = useSiteSettings();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      projectType: 'Feature Film',
      message: '',
      company: ''
    }
  });

  const email = settings?.contact?.email || 'chittacang81@gmail.com';
  const phone = settings?.contact?.phone || '+91 81241 09885';
  const whatsappRaw = (settings?.contact?.whatsapp || '+918124109885').replace(/[^\d]/g, '');
  const location = settings?.contact?.location || 'Chennai, India';
  const socials =
    settings?.socials?.length > 0
      ? settings.socials
      : [{ platform: 'IMDb', label: 'IMDb Profile', url: 'https://www.imdb.com/name/nm17608659/' }];

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await apiRequest('/api/enquiries', {
        method: 'POST',
        body: values
      });
      setSubmitted(true);
      reset();
    } catch (err) {
      setServerError(err.message || 'Unable to submit enquiry. Please try again.');
    }
  };

  return (
    <>
      <SeoHead
        title="Enquire | Chittacang Vijayadas — DI Colorist Chennai"
        description="Book DI colour grading, film restoration, Qube DCP mastering, or remote grading sessions with Chittacang Vijayadas in Chennai."
        path="/contact"
      />

      <section className="suite-container py-16 sm:py-24">
        <div className="suite-grid gap-y-14">
          <div className="col-span-4 space-y-8 sm:col-span-8 lg:col-span-5">
            <TimecodeLabel index="04" timecode="00:00:00:00" label="Studio Desk" />
            <h1 className="suite-display text-5xl sm:text-7xl">
              Book the <em className="italic text-suite-accent">suite</em>
            </h1>
            <p className="text-base leading-relaxed text-suite-muted">
              Available for theatrical features, classic film restorations, web series,
              and music videos in Chennai. <strong className="font-normal text-suite-text">Remote grading sessions</strong> are available worldwide.
            </p>

            <div className="space-y-4 border-y border-suite-hairline py-6 font-mono text-xs">
              <div>
                <span className="block uppercase tracking-[0.18em] text-suite-muted">Email</span>
                <a href={`mailto:${email}`} className="mt-1 inline-block text-suite-text hover:text-suite-accent">
                  {email}
                </a>
              </div>
              <div>
                <span className="block uppercase tracking-[0.18em] text-suite-muted">Phone</span>
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="mt-1 inline-block text-suite-text hover:text-suite-accent">
                  {phone}
                </a>
              </div>
              <div>
                <span className="block uppercase tracking-[0.18em] text-suite-muted">Location</span>
                <span className="mt-1 inline-block text-suite-text">{location}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${whatsappRaw}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-suite-accent/70 bg-suite-accent/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/25"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>

              {socials.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
                >
                  <span>{s.label || s.platform}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:pl-10">
            <div className="border border-suite-hairline bg-suite-surface p-6 sm:p-10">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: SUITE_EASE }}
                  className="space-y-5 py-8"
                >
                  <CheckCircle2 className="h-9 w-9 text-suite-accent" />
                  <h2 className="suite-display text-4xl">Enquiry logged in the suite</h2>
                  <p className="text-sm leading-relaxed text-suite-muted">
                    Thank you for reaching out. Your project brief has been sent directly
                    to Chittacang’s studio desk.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="border border-suite-hairline px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
                  >
                    Send another enquiry
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
                  {/* Honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="enquiry-company">Company</label>
                    <input
                      id="enquiry-company"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      {...register('company')}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enquiry-name" className="suite-micro-label mb-2 block">
                        Name *
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        {...register('name')}
                        className="w-full border border-suite-hairline bg-suite-bg px-4 py-3 text-sm text-suite-text placeholder:text-suite-muted/60 focus:border-suite-accent focus:outline-none"
                        placeholder="Director / Producer / DOP"
                      />
                      {errors.name ? (
                        <p className="mt-1.5 font-mono text-[11px] text-suite-paradeRed">
                          {errors.name.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="enquiry-email" className="suite-micro-label mb-2 block">
                        Email *
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        {...register('email')}
                        className="w-full border border-suite-hairline bg-suite-bg px-4 py-3 text-sm text-suite-text placeholder:text-suite-muted/60 focus:border-suite-accent focus:outline-none"
                        placeholder="you@studio.com"
                      />
                      {errors.email ? (
                        <p className="mt-1.5 font-mono text-[11px] text-suite-paradeRed">
                          {errors.email.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enquiry-phone" className="suite-micro-label mb-2 block">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        {...register('phone')}
                        className="w-full border border-suite-hairline bg-suite-bg px-4 py-3 text-sm text-suite-text placeholder:text-suite-muted/60 focus:border-suite-accent focus:outline-none"
                        placeholder="+91 ..."
                      />
                    </div>

                    <div>
                      <label htmlFor="enquiry-type" className="suite-micro-label mb-2 block">
                        Project Type *
                      </label>
                      <select
                        id="enquiry-type"
                        {...register('projectType')}
                        className="w-full border border-suite-hairline bg-suite-bg px-4 py-3 text-sm text-suite-text focus:border-suite-accent focus:outline-none"
                      >
                        {PROJECT_TYPES.map((pt) => (
                          <option key={pt} value={pt}>
                            {pt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-message" className="suite-micro-label mb-2 block">
                      Project Brief &amp; Timeline *
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={5}
                      {...register('message')}
                      className="w-full border border-suite-hairline bg-suite-bg px-4 py-3 text-sm text-suite-text placeholder:text-suite-muted/60 focus:border-suite-accent focus:outline-none"
                      placeholder="Camera format, runtime, deliverables (DCP / OTT / HDR), target schedule..."
                    />
                    {errors.message ? (
                      <p className="mt-1.5 font-mono text-[11px] text-suite-paradeRed">
                        {errors.message.message}
                      </p>
                    ) : null}
                  </div>

                  {serverError ? (
                    <p role="alert" className="font-mono text-xs text-suite-paradeRed">
                      {serverError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full border border-suite-accent bg-suite-accent/20 px-6 py-4 font-mono text-xs uppercase tracking-[0.2em] text-suite-text transition-colors hover:bg-suite-accent/30 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Sending to suite...' : 'Submit enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
