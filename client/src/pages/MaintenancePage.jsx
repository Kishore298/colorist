import { Helmet } from 'react-helmet-async';
import TimecodeLabel from '../components/TimecodeLabel.jsx';

export default function MaintenancePage({ settings }) {
  const email = settings?.contact?.email || 'chittacang81@gmail.com';
  const phone = settings?.contact?.phone || '+91 81241 09885';

  return (
    <>
      <Helmet>
        <title>Suite Calibration in Progress | Chittacang Vijayadas</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="suite-container flex min-h-screen flex-col justify-center py-24">
        <div className="max-w-2xl space-y-6 border border-suite-hairline bg-suite-surface p-8 sm:p-12">
          <TimecodeLabel index="MAINT" timecode="00:00:00:00" label="Calibration Mode" />
          <h1 className="suite-display text-4xl sm:text-6xl">
            Suite under <em className="italic text-suite-accent">calibration</em>
          </h1>
          <p className="text-base leading-relaxed text-suite-muted">
            The portfolio is undergoing a scheduled update. For DI grading enquiries,
            restoration bookings, or theatrical DCP mastering, reach the suite directly.
          </p>
          <div className="flex flex-wrap gap-6 border-t border-suite-hairline pt-6 font-mono text-xs text-suite-text">
            <a href={`mailto:${email}`} className="hover:text-suite-accent">
              {email}
            </a>
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-suite-accent">
              {phone}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
