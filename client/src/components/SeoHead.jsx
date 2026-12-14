import { Helmet } from 'react-helmet-async';

const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Chittacang Vijayadas',
  jobTitle: 'Senior DI Colorist',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Chennai',
    addressRegion: 'Tamil Nadu',
    addressCountry: 'IN'
  },
  sameAs: ['https://www.imdb.com/name/nm17608659/']
};

export default function SeoHead({
  title,
  description,
  path = '/',
  ogImage = '',
  includePersonSchema = false
}) {
  const origin =
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const canonical = origin ? `${origin}${path}` : path;
  const absoluteImage =
    ogImage && origin && !ogImage.startsWith('http') ? `${origin}${ogImage}` : ogImage;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {canonical ? <link rel="canonical" href={canonical} /> : null}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      {absoluteImage ? <meta property="og:image" content={absoluteImage} /> : null}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {absoluteImage ? <meta name="twitter:image" content={absoluteImage} /> : null}
      {includePersonSchema ? (
        <script type="application/ld+json">{JSON.stringify(PERSON_SCHEMA)}</script>
      ) : null}
    </Helmet>
  );
}
