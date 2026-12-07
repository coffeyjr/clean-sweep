import { ServicePage, ServicePageProps } from '../../components/ServicePage';

const config: ServicePageProps = {
  seo: {
    title: 'Standard House Cleaning in Greene County, TN',
    description: 'Weekly and bi-weekly house cleaning in Greeneville, TN. Kitchens, bathrooms, floors, and living areas kept consistently clean between visits. Eco-friendly supplies included.',
    path: '/services/standard-clean',
  },
  kicker: 'Standard Clean',
  badge: { text: 'Most popular', className: 'border-accent-200 bg-accent-50 text-accent-deep' },
  headline: 'Reliable upkeep for busy schedules',
  subtitle:
    'Designed for routine upkeep. We keep kitchens, baths, and living areas consistently refreshed between visits — so your home always feels cared for.',
  bookingParam: 'Standard%20Clean',
  heroImage: {
    src: '/cleaning-pictures/622586180_122109863535206845_4916570674263455330_n.jpg',
    alt: 'Kitchen surfaces cleaned during standard service',
  },
  whyBandTitle: 'Every room, every time',
  features: [
    {
      title: 'Bedrooms & living areas',
      copy: 'All surfaces dusted, furniture wiped, floors vacuumed throughout.',
      icon: '/Website Icons/icons8-sofa-96.png',
    },
    {
      title: 'Bathrooms',
      copy: 'Toilet, shower/tub, sinks, mirrors, and floors — sanitized and detailed.',
      icon: '/Website Icons/icons8-inspection-96.png',
    },
    {
      title: 'Kitchen',
      copy: 'Counters wiped, appliance exteriors cleaned, floors vacuumed and mopped.',
      icon: '/Website Icons/icons8-home-96.png',
    },
    {
      title: 'Tailored to you',
      copy: 'Pet counts, product sensitivities, and access notes captured before every visit.',
      icon: '/Website Icons/icons8-person-96.png',
    },
  ],
  stats: [
    ['2–3 hrs', 'Typical visit length'],
    ['Weekly / Bi-weekly', 'Most common schedule'],
    ['72 hrs', 'Typical scheduling notice'],
    ['5.0 ★', 'Customer rating'],
  ],
  addOnsTitle: 'Customize your visit',
  addOns: ['Inside Oven', 'Inside Fridge', 'Interior Windows', 'Laundry Fold', 'Pet Hair Treatment'],
  beforeYouBook: [
    { text: 'Share pet counts and home access notes', icon: '/Website Icons/icons8-person-96.png' },
    { text: 'Note any product sensitivities', icon: '/Website Icons/icons8-eco-96.png' },
    { text: 'Choose your preferred day and time window', icon: '/Website Icons/icons8-calendar-96.png' },
  ],
  testimonial: {
    quote:
      'Our home stays fresh week to week, and the kitchen and bathrooms always look spotless. Having the same team who knows our preferences makes a huge difference.',
    name: 'Standard Clean Client',
    town: 'Greeneville, TN',
  },
  faqIntroText: 'Ready to get started with recurring service?',
  faqs: [
    {
      q: 'How often should I schedule a standard clean?',
      a: "Most recurring clients schedule weekly or bi-weekly visits to keep the home consistently maintained between visits.",
    },
    {
      q: 'Do I need to be home during the cleaning?',
      a: "Not required. You can provide entry instructions ahead of time and we'll follow your access notes exactly.",
    },
    {
      q: 'Can I add inside oven or fridge cleaning?',
      a: 'Yes — those are available as add-ons and can be included when we review your service request.',
    },
  ],
  ctaTitle: 'Ready for a consistently clean home?',
  ctaBody:
    "Submit your request in minutes. We'll follow up within one business day to confirm your schedule, scope, and preferences.",
  ctaChips: [
    'Weekly or bi-weekly visits',
    'Eco-friendly supplies included',
    'Preferences saved visit to visit',
    'Same dependable team',
  ],
  ctaImage: {
    src: '/cleaning-pictures/619536859_122109863397206845_4754482213750700177_n.jpg',
    alt: 'Kitchen after standard cleaning service',
  },
};

export const StandardCleanPage = () => <ServicePage {...config} />;
