import { Suspense, lazy, useEffect, useState } from 'react';
import SeoHead from '../components/SeoHead.jsx';
import { useAboutData, useHomeData } from '../hooks/usePublicApi.js';
import { shouldPlayIntro } from '../lib/media.js';
import ContactCtaSection from '../sections/ContactCtaSection.jsx';
import HeroSection from '../sections/HeroSection.jsx';
import LookLabSection from '../sections/LookLabSection.jsx';
import NumbersToolkitSection from '../sections/NumbersToolkitSection.jsx';
import PipelineSection from '../sections/PipelineSection.jsx';
import RestorationSpotlightSection from '../sections/RestorationSpotlightSection.jsx';
import SelectedWorkSection from '../sections/SelectedWorkSection.jsx';
import TestimonialsSection from '../sections/TestimonialsSection.jsx';

const OpeningIntro = lazy(() => import('../components/OpeningIntro.jsx'));
const ShowreelModal = lazy(() => import('../components/ShowreelModal.jsx'));

export default function HomePage() {
  const { data, isLoading } = useHomeData();
  const { data: aboutRes } = useAboutData();
  const [reelOpen, setReelOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(() => shouldPlayIntro(null));

  const settings = data?.settings || null;

  useEffect(() => {
    if (settings && settings.introEnabled === false) {
      setShowIntro(false);
    }
  }, [settings]);

  const seoTitle =
    settings?.defaultSeo?.title ||
    'Chittacang Vijayadas — Senior DI Colorist | Chennai';
  const seoDesc =
    settings?.defaultSeo?.description ||
    'Senior DI Colorist based in Chennai grading theatrical feature films, classic film restorations, web series and music videos across Tamil, Telugu and Malayalam cinema.';

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDesc}
        path="/"
        ogImage={
          settings?.defaultSeo?.ogImage?.publicUrl ||
          settings?.heroPoster?.publicUrl ||
          ''
        }
        includePersonSchema
      />

      {showIntro ? (
        <Suspense fallback={null}>
          <OpeningIntro
            heroPosterUrl={settings?.heroPoster?.publicUrl || ''}
            onComplete={() => setShowIntro(false)}
          />
        </Suspense>
      ) : null}

      <HeroSection settings={settings} onOpenShowreel={() => setReelOpen(true)} />

      {isLoading && !data ? (
        <div className="suite-container py-20 font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
          Calibrating suite...
        </div>
      ) : (
        <>
          <SelectedWorkSection projects={data?.featuredProjects || []} />
          <LookLabSection items={data?.lookLab || []} />
          <RestorationSpotlightSection project={data?.restorationSpotlight || null} />
          <PipelineSection steps={data?.pipeline || []} />
          <NumbersToolkitSection
            stats={settings?.stats || []}
            tools={aboutRes?.about?.tools || []}
          />
          <TestimonialsSection testimonials={data?.testimonials || []} />
          <ContactCtaSection settings={settings} />
        </>
      )}

      {reelOpen ? (
        <Suspense fallback={null}>
          <ShowreelModal
            open={reelOpen}
            onClose={() => setReelOpen(false)}
            showreel={data?.primaryShowreel || null}
            fallbackPoster={settings?.heroPoster || null}
          />
        </Suspense>
      ) : null}
    </>
  );
}
