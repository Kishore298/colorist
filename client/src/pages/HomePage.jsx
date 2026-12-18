import { Suspense, lazy, useState } from 'react';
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
import ShowreelsSection from '../sections/ShowreelsSection.jsx';
import TestimonialsSection from '../sections/TestimonialsSection.jsx';
import AdsSection from '../sections/AdsSection.jsx';

const OpeningIntro = lazy(() => import('../components/OpeningIntro.jsx'));

export default function HomePage() {
  const { data, isLoading } = useHomeData();
  const { data: aboutRes } = useAboutData();
  const [introDismissed, setIntroDismissed] = useState(false);

  const settings = data?.settings || null;
  const showIntro = Boolean(settings && shouldPlayIntro(settings) && !introDismissed);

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
          <OpeningIntro onComplete={() => setIntroDismissed(true)} />
        </Suspense>
      ) : null}

      <HeroSection settings={settings} />

      {isLoading && !data ? (
        <div className="suite-container py-20 font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
          Calibrating suite...
        </div>
      ) : (
        <>
          <ShowreelsSection showreels={data?.showreels || []} />
          <SelectedWorkSection projects={data?.movieProjects || data?.featuredProjects || []} />
          <AdsSection projects={data?.adProjects || []} />
          <LookLabSection items={data?.lookLab || []} />
          <RestorationSpotlightSection
            projects={data?.restorationSpotlights || []}
            project={data?.restorationSpotlight || null}
          />
          <PipelineSection steps={data?.pipeline || []} />
          <NumbersToolkitSection
            stats={settings?.stats || []}
            tools={aboutRes?.about?.tools || []}
          />
          <TestimonialsSection testimonials={data?.testimonials || []} />
          <ContactCtaSection settings={settings} />
        </>
      )}
    </>
  );
}
