import { ServicePage, ServicePageProps } from '../../components/ServicePage';

const config: ServicePageProps = {
  seo: {
    title: 'Deep House Cleaning in Greene County, TN',
    description: 'Top-to-bottom deep cleaning in Greeneville, TN. Baseboards, inside appliances, detailed bathrooms and kitchens — ideal for seasonal resets and first-time visits.',
    path: '/services/deep-clean',
  },
  kicker: 'Deep Clean',
  badge: { text: 'Recommended', className: 'border-emerald-200 bg-emerald-100 text-emerald-800' },
  headline: 'A detailed reset for every room',
  subtitle:
    'Best for seasonal resets or first-time visits when you want every room detailed beyond routine upkeep — inside and out.',
  bookingParam: 'Deep%20Clean',
  heroImage: {
    src: '/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg',
    alt: 'Bathroom detail after deep cleaning',
  },
  whyBandTitle: 'Top to bottom, inside and out',
  features: [
    {
      title: 'Baseboards & trim',
      copy: 'Baseboards, doors, sliding doors, and window sills detailed throughout.',
      icon: '/Website Icons/icons8-inspection-96.png',
    },
    {
      title: 'Deep scrub bathrooms',
      copy: 'Showers, tubs, exhaust fans, and high-touch surfaces scrubbed and sanitized.',
      icon: '/Website Icons/icons8-local-96.png',
    },
    {
      title: 'Kitchen & appliances',
      copy: 'Oven hood, cabinet exteriors, inside oven, and refrigerator fully cleaned.',
      icon: '/Website Icons/icons8-home-96.png',
    },
    {
      title: 'High-detail dusting',
      copy: 'Ceiling fans, high spots, and interior windows cleaned to detail-level finish.',
      icon: '/Website Icons/icons8-vacuum-96.png',
    },
  ],
  stats: [
    ['3–5 hrs', 'Typical visit length'],
    ['Seasonal resets', 'Most common use'],
    ['First-time clean', 'Ideal starting point'],
    ['5.0 ★', 'Customer rating'],
  ],
  addOnsTitle: 'Go even deeper',
  addOns: ['Cabinet interiors', 'Interior windows', 'Inside appliance detail', 'Extra fan detail'],
  beforeYouBook: [
    { text: 'Tell us priority areas needing extra detail', icon: '/Website Icons/icons8-inspection-96.png' },
    { text: 'Let us know if appliances are included', icon: '/Website Icons/icons8-home-96.png' },
    { text: 'Share access notes for fans, windows, or upper trim', icon: '/Website Icons/icons8-calendar-96.png' },
  ],
  testimonial: {
    quote:
      "The deep clean made the whole house feel brand new, especially the bathrooms and baseboards. It's the reset we needed before starting regular service.",
    name: 'Deep Clean Client',
    town: 'Greeneville, TN',
  },
  faqIntroText: 'Ready to schedule your deep clean?',
  faqs: [
    {
      q: 'How is a deep clean different from a standard clean?',
      a: 'A deep clean targets detailed areas like baseboards, doors, ceiling fans, and appliance interiors that are not part of routine upkeep.',
    },
    {
      q: 'How long does a deep clean usually take?',
      a: 'Most deep cleans run around 3–5 hours depending on home size and level of buildup.',
    },
    {
      q: 'Is a deep clean good before events or holidays?',
      a: "Yes — it's ideal before hosting or when you want a full reset before recurring maintenance begins.",
    },
  ],
  ctaTitle: 'Ready for a top-to-bottom reset?',
  ctaBody:
    "Submit your request in minutes. We'll follow up within one business day to confirm scope, priority areas, and scheduling.",
  ctaChips: [
    'Seasonal or first-time clean',
    'Top-to-bottom detail work',
    'Appliance interiors included',
    'Inside oven + fridge',
  ],
  ctaImage: {
    src: '/cleaning-pictures/623175908_122109863589206845_3046129577679144930_n.jpg',
    alt: 'Bedroom after deep cleaning service',
  },
};

export const DeepCleanPage = () => <ServicePage {...config} />;
