type IconProps = {
  className?: string;
};

export const SparkleIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 4.5l1.7 3.8 3.8 1.7-3.8 1.7L12 15.5l-1.7-3.8-3.8-1.7 3.8-1.7L12 4.5z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M18.5 4.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7.7-1.6z" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const CheckIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6.5 12.5L10 16L17.5 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const WindowIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4.5" y="5" width="15" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 5v14M4.5 12h15" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const FridgeIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="7" y="3.5" width="10" height="17" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M7 11.5h10" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10 7.5h2M10 14.5h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const KitchenIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="11" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6.5 11V7.5h11V11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="7.5" y="13" width="5" height="3" rx="1" stroke="currentColor" strokeWidth="1.4" />
    <path d="M14.5 13h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const BathroomIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6.5 9.5h9a4 4 0 014 4v3.5H6.5z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6 7h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M9 7V5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="15.5" cy="15" r="1.1" fill="currentColor" />
  </svg>
);

export const VacuumIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="8" cy="18" r="2.6" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6 15l3-6h6l3 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 14h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const DustIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5.5 15.5l5-5 3.5 3.5-5 5H5.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M14.5 7.5l3 3M16.5 5.5l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="6.5" cy="9" r="0.9" fill="currentColor" />
    <circle cx="5" cy="11.5" r="0.7" fill="currentColor" />
  </svg>
);

export const BedIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="11" width="16" height="6" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6 11V8.5h6V11" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4 17v3M20 17v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const TrimIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="6" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4 16h16v3H4z" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const CabinetIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 4.5V19.5" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="9.5" cy="12" r="0.8" fill="currentColor" />
    <circle cx="14.5" cy="12" r="0.8" fill="currentColor" />
  </svg>
);

export const DoorIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="7" y="4.5" width="10" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="14.5" cy="12" r="0.9" fill="currentColor" />
  </svg>
);

export const DeskIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="8" width="14" height="4" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 12v6M17 12v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const CounterIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="7" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6 11v7M18 11v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const RestroomIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5.5" y="5" width="7" height="4.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5.5 10.5h11v3.2c0 2.6-2.1 4.8-4.8 4.8H10" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M16.5 12.5h1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const LaundryIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="15" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="9.2" cy="7.8" r="0.9" fill="currentColor" />
    <circle cx="12.3" cy="7.8" r="0.9" fill="currentColor" />
  </svg>
);

export const LeafIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 14c0-5.5 6-8.5 14-9-0.5 8-3.5 14-9 14-3 0-5-2-5-5z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 14c2-1 4-3 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const CalendarIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="6" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 9.5h16" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8 4v4M16 4v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const HomeIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 11.5l8-6 8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 10.5V19h10v-8.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const TruckIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 7h11v9H3z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M14 10h4.5L21 13v3h-7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="7" cy="18" r="1.8" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="17" cy="18" r="1.8" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const KeyIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="8.5" cy="12.5" r="3.2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M11.5 12.5h8v2.5h-2v2h-2v-2h-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const BroomIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 20h8l6-6-4-4-6 6v4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M14 10l2-2 4 4-2 2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const MopIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 20h8l-2-4H8l-2 4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M10 4l4 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const SprayIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 7h6l2 3v8H7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9 4h5v3H9z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M16 6h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const ShieldIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const PawIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="7.5" cy="9" r="1.6" fill="currentColor" />
    <circle cx="12" cy="8" r="1.6" fill="currentColor" />
    <circle cx="16.5" cy="9" r="1.6" fill="currentColor" />
    <path d="M6.5 17c0-2.2 2.4-4 5.5-4s5.5 1.8 5.5 4-2.4 3.5-5.5 3.5S6.5 19.2 6.5 17z" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const NoteIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8 9h8M8 12h8M8 15h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const StarIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4.5l2.2 4.6 5.1.6-3.8 3.6 1 5.1-4.5-2.4-4.5 2.4 1-5.1-3.8-3.6 5.1-.6L12 4.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const BuildingIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="6" y="4.5" width="12" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M9 8h2M13 8h2M9 12h2M13 12h2M9 16h2M13 16h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const UsersIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="16" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4.5 18c.6-2.6 2.8-4 4.5-4s3.9 1.4 4.5 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M13.5 18c.3-1.8 1.8-3 3.5-3 1 0 2 .4 2.5 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const TrashIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 7h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M9 7V5h6v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="7" y="7" width="10" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10 11v5M14 11v5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const TargetIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </svg>
);

export const ChecklistIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8.5 9.2l1.2 1.2 2.6-2.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8.5 14.2l1.2 1.2 2.6-2.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.5 9h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M13.5 14h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const PlusIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const InfoIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 10v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="7.5" r="1" fill="currentColor" />
  </svg>
);

export const ClockIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const MapPinIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 21s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="11" r="2.2" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const QuestionIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M9.8 9.6c.3-1.2 1.3-2 2.7-2 1.6 0 2.8 1 2.8 2.4 0 1.1-.6 1.8-1.6 2.3-.9.4-1.4 1-1.4 2v.3"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="12" cy="16.8" r="1" fill="currentColor" />
  </svg>
);
