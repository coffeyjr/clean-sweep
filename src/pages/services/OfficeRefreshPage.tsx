import { ServicePage, ServicePageProps } from '../../components/ServicePage';

const config: ServicePageProps = {
  seo: {
    title: 'Office & Commercial Cleaning in Greene County, TN',
    description: 'Professional office cleaning in Greeneville, TN. Desks, common areas, restrooms, and entryways kept client-ready on a schedule that works for your team.',
    path: '/services/office-refresh',
  },
  kicker: 'Office Refresh',
  headline: 'Polished workspaces that feel professional',
  subtitle:
    'Light commercial cleaning that keeps shared spaces, restrooms, and entryways client-ready — on whatever schedule works for your team.',
  bookingParam: 'Office%20Refresh',
  heroImage: {
    src: '/cleaning-pictures/622716550_122109863481206845_8420345369354552748_n.jpg',
    alt: 'Polished office-style living area after cleaning',
  },
  whyBandTitle: 'A workspace your team is proud of',
  features: [
    {
      title: 'Desks & common areas',
      copy: 'All surfaces wiped down, tidy reset throughout shared and work areas.',
      icon: '/Website Icons/icons8-office-96.png',
    },
    {
      title: 'Restrooms',
      copy: 'Toilets, sinks, mirrors, and floors cleaned and restocked.',
      icon: '/Website Icons/icons8-inspection-96.png',
    },
    {
      title: 'Floors',
      copy: 'Vacuumed and mopped throughout — including entry mats and high-traffic areas.',
      icon: '/Website Icons/icons8-vacuum-96.png',
    },
    {
      title: 'Trash & recycling',
      copy: 'All bins emptied and relined, common areas reset for the next workday.',
      icon: '/Website Icons/icons8-local-96.png',
    },
  ],
  stats: [
    ['2–4 hrs', 'Typical visit length'],
    ['Weekly / Bi-weekly', 'Most common schedule'],
    ['Supplies included', 'We bring everything'],
    ['5.0 ★', 'Customer rating'],
  ],
  addOnsTitle: 'Upgrade your service',
  addOns: ['Interior glass', 'Conference room reset', 'After-hours scheduling', 'Breakroom deep reset'],
  beforeYouBook: [
    { text: 'Share square footage and room count', icon: '/Website Icons/icons8-office-96.png' },
    { text: 'Confirm on-site contact and access hours', icon: '/Website Icons/icons8-person-96.png' },
    { text: 'List priority areas (lobby, restrooms, meeting rooms)', icon: '/Website Icons/icons8-inspection-96.png' },
  ],
  testimonial: {
    quote:
      'Our workspace always looks polished for clients, and the team notices the difference right away. Consistent, reliable, and easy to schedule around our hours.',
    name: 'Office Refresh Client',
    town: 'Greeneville, TN',
  },
  faqIntroText: 'Want to set up recurring office service?',
  faqs: [
    {
      q: 'Can office cleaning happen after business hours?',
      a: 'Yes. After-hours scheduling is available based on your preferred service window.',
    },
    {
      q: 'Do you bring supplies and equipment?',
      a: 'Yes. We bring core cleaning supplies unless you prefer site-specific products.',
    },
    {
      q: 'Can I request focus on restrooms or lobby areas?',
      a: 'Yes. Priority zones can be listed in your booking notes and included in your scope.',
    },
  ],
  ctaTitle: 'Keep your workspace client-ready',
  ctaBody:
    "Submit your request in minutes. We'll follow up within one business day to confirm your scope, access details, and preferred cadence.",
  ctaChips: [
    'Small offices & studios',
    'Weekly or bi-weekly',
    'Supplies included',
    'After-hours available',
  ],
  ctaImage: {
    src: '/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg',
    alt: 'Polished workspace after office cleaning',
  },
};

export const OfficeRefreshPage = () => <ServicePage {...config} />;
