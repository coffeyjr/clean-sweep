import { ServicePage, ServicePageProps } from '../../components/ServicePage';

const config: ServicePageProps = {
  seo: {
    title: 'Move-In / Move-Out Cleaning in Greene County, TN',
    description: 'Handoff-ready move-in and move-out cleaning in Greeneville, TN. Cabinets, appliances, bathrooms, and every corner spotless for new occupants or a final walkthrough.',
    path: '/services/move-in-out',
  },
  kicker: 'Move In / Out',
  badge: { text: 'Perfect for landlords & realtors', className: 'border-indigo-200 bg-indigo-100 text-indigo-800' },
  headline: 'A handoff-ready clean for transitions',
  subtitle:
    'Ideal for move-ins, move-outs, and turnovers when a home must be spotless and ready for new occupants or a final walkthrough.',
  bookingParam: 'Move%20In%2FOut',
  heroImage: {
    src: '/cleaning-pictures/624574362_122109863673206845_2934742125102456133_n.jpg',
    alt: 'Entryway and handoff-ready finish for move-out cleaning',
  },
  whyBandTitle: 'Every corner, handoff-ready',
  features: [
    {
      title: 'Cabinets & drawers',
      copy: 'All cabinets and drawers wiped inside and out, ready for the next occupant.',
      icon: '/Website Icons/icons8-home-96.png',
    },
    {
      title: 'Walls, doors & baseboards',
      copy: 'Spot-cleaned throughout — doors, frames, baseboards, and scuff marks addressed.',
      icon: '/Website Icons/icons8-inspection-96.png',
    },
    {
      title: 'Floors scrubbed',
      copy: 'Vacuumed, mopped, and edges detailed so floors are move-in ready.',
      icon: '/Website Icons/icons8-vacuum-96.png',
    },
    {
      title: 'Handoff ready',
      copy: 'Complete turnover clean configured to meet walkthrough and listing standards.',
      icon: '/Website Icons/icons8-check-96.png',
    },
  ],
  stats: [
    ['4–6 hrs', 'Typical visit length'],
    ['Turnovers + listings', 'Most common use'],
    ['Utilities must be on', 'Day-of requirement'],
    ['5.0 ★', 'Customer rating'],
  ],
  addOnsTitle: 'Complete the turnover',
  addOns: ['Inside oven + fridge', 'Interior windows', 'Garage sweep-out', 'Porch entry reset'],
  beforeYouBook: [
    { text: 'Confirm move date and occupancy timing', icon: '/Website Icons/icons8-calendar-96.png' },
    { text: 'Note utility status (power/water) for cleaning day', icon: '/Website Icons/icons8-inspection-96.png' },
    { text: 'Share lockbox or access instructions for turnover', icon: '/Website Icons/icons8-person-96.png' },
  ],
  testimonial: {
    quote:
      'The home was truly handoff-ready for our final walkthrough. Huge help during a tight move timeline — every cabinet, floor, and surface was spotless.',
    name: 'Move In/Out Client',
    town: 'Greeneville, TN',
  },
  faqIntroText: 'Need to schedule around a move date?',
  faqs: [
    {
      q: 'Can this be scheduled before a final walkthrough?',
      a: 'Yes — move in/out visits are commonly scheduled before handoff or showing appointments.',
    },
    {
      q: 'Do utilities need to be on for service?',
      a: 'Yes. Water and electricity should be available so all cleaning tasks can be completed properly.',
    },
    {
      q: 'Can you clean empty homes and rentals?',
      a: 'Absolutely. This service is designed for vacant homes, rentals, and listing turnover prep.',
    },
  ],
  ctaTitle: 'Ready to make your move stress-free?',
  ctaBody:
    "Submit your request in minutes. We'll follow up within one business day to confirm timing, access details, and your full service scope.",
  ctaChips: [
    'Move-in or move-out',
    'Rental turnovers',
    'Listing walkthrough prep',
    'Vacant homes welcome',
  ],
  ctaImage: {
    src: '/cleaning-pictures/624574362_122109863673206845_2934742125102456133_n.jpg',
    alt: 'Entryway after move-out cleaning',
  },
};

export const MoveInOutPage = () => <ServicePage {...config} />;
