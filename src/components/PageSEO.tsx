import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'Rise & Shine Housekeeping';
const BASE_URL = 'https://www.riseandshinetn.com';
const DEFAULT_IMAGE = `${BASE_URL}/rise-and-shine-logo-1024.png`;

type PageSEOProps = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  structuredData?: object | object[];
};

export const PageSEO = ({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
  imageAlt = `${SITE_NAME} logo`,
  noindex = false,
  structuredData,
}: PageSEOProps) => {
  const canonical = `${BASE_URL}${path}`;
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
  const schemas = structuredData
    ? Array.isArray(structuredData)
      ? structuredData
      : [structuredData]
    : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:image:width" content="1024" />
      <meta property="og:image:height" content="1024" />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {/* Structured data */}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

/* ── Shared structured data schemas ─────────────────────────────────── */

export const LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  '@id': 'https://www.riseandshinetn.com/#business',
  name: 'Rise & Shine Housekeeping',
  url: 'https://www.riseandshinetn.com',
  telephone: '+14234701429',
  email: 'hello@riseandshinetn.com',
  image: 'https://www.riseandshinetn.com/rise-and-shine-logo-1024.png',
  priceRange: '$$',
  currenciesAccepted: 'USD',
  paymentAccepted: 'Cash, Check',
  areaServed: [
    { '@type': 'City', name: 'Greeneville', containedInPlace: { '@type': 'State', name: 'Tennessee' } },
    { '@type': 'City', name: 'Johnson City', containedInPlace: { '@type': 'State', name: 'Tennessee' } },
    { '@type': 'County', name: 'Greene County', containedInPlace: { '@type': 'State', name: 'Tennessee' } },
    { '@type': 'County', name: 'Washington County', containedInPlace: { '@type': 'State', name: 'Tennessee' } },
  ],
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '17:00',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '5.0',
    bestRating: '5',
    worstRating: '1',
    ratingCount: '50',
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Cleaning Services',
    itemListElement: [
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Standard Clean', url: 'https://www.riseandshinetn.com/services/standard-clean' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Deep Clean', url: 'https://www.riseandshinetn.com/services/deep-clean' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Move In / Out Cleaning', url: 'https://www.riseandshinetn.com/services/move-in-out' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Office Refresh', url: 'https://www.riseandshinetn.com/services/office-refresh' } },
    ],
  },
};

export const makeServiceSchema = (name: string, description: string, url: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: 'House Cleaning',
  name,
  description,
  url,
  provider: {
    '@type': 'HomeAndConstructionBusiness',
    name: 'Rise & Shine Housekeeping',
    url: 'https://www.riseandshinetn.com',
  },
  areaServed: {
    '@type': 'County',
    name: 'Greene County',
    containedInPlace: { '@type': 'State', name: 'Tennessee' },
  },
  offers: {
    '@type': 'Offer',
    availability: 'https://schema.org/InStock',
    url: 'https://www.riseandshinetn.com/book',
  },
});

export const makeFaqSchema = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
