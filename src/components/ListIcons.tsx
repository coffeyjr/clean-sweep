import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBed,
  faBroom,
  faBrush,
  faBullseye,
  faClipboardCheck,
  faDoorOpen,
  faInfoCircle,
  faKey,
  faLeaf,
  faMapPin,
  faPaw,
  faRuler,
  faShield,
  faSink,
  faSprayCanSparkles,
  faTable,
  faTableColumns,
  faToilet,
  faTruck,
  faUsers,
  faWindowMaximize,
  faBoxesStacked
} from '@fortawesome/free-solid-svg-icons';
import {
  faBuilding as faBuildingRegular,
  faCalendar as faCalendarRegular,
  faCheckCircle as faCheckCircleRegular,
  faClock as faClockRegular,
  faHouse as faHouseRegular,
  faLightbulb as faLightbulbRegular,
  faNoteSticky as faNoteStickyRegular,
  faPlusSquare as faPlusSquareRegular,
  faQuestionCircle as faQuestionCircleRegular,
  faStar as faStarRegular,
  faTrashCan as faTrashCanRegular
} from '@fortawesome/free-regular-svg-icons';

type IconProps = {
  className?: string;
};

export const SparkleIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 4.5l1.8 4.1 4.1 1.8-4.1 1.8-1.8 4.1-1.8-4.1-4.1-1.8 4.1-1.8L12 4.5z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M18.6 4.4l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7.7-1.6z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const CheckIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faCheckCircleRegular} className={className} aria-hidden="true" />
);

export const WindowIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faWindowMaximize} className={className} aria-hidden="true" />
);

export const FridgeIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="7" y="4" width="10" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 11.5h10" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10 7.5h2M10 14.5h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const KitchenIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faSink} className={className} aria-hidden="true" />
);

export const BathroomIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faToilet} className={className} aria-hidden="true" />
);

export const VacuumIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="8" cy="18" r="2.6" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6 15l3-6h6l3 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 14h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const DustIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faBrush} className={className} aria-hidden="true" />
);

export const BedIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faBed} className={className} aria-hidden="true" />
);

export const TrimIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faRuler} className={className} aria-hidden="true" />
);

export const CabinetIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faBoxesStacked} className={className} aria-hidden="true" />
);

export const DoorIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faDoorOpen} className={className} aria-hidden="true" />
);

export const DeskIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faTableColumns} className={className} aria-hidden="true" />
);

export const CounterIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faTable} className={className} aria-hidden="true" />
);

export const RestroomIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faToilet} className={className} aria-hidden="true" />
);

export const LaundryIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="9.2" cy="7.8" r="0.9" fill="currentColor" />
    <circle cx="12.3" cy="7.8" r="0.9" fill="currentColor" />
  </svg>
);

export const LeafIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faLeaf} className={className} aria-hidden="true" />
);

export const CalendarIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faCalendarRegular} className={className} aria-hidden="true" />
);

export const HomeIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faHouseRegular} className={className} aria-hidden="true" />
);

export const TruckIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faTruck} className={className} aria-hidden="true" />
);

export const KeyIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faKey} className={className} aria-hidden="true" />
);

export const BroomIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faBroom} className={className} aria-hidden="true" />
);

export const MopIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 20h8l-2-4H8l-2 4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M10 4l4 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const SprayIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faSprayCanSparkles} className={className} aria-hidden="true" />
);

export const ShieldIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faShield} className={className} aria-hidden="true" />
);

export const PawIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faPaw} className={className} aria-hidden="true" />
);

export const NoteIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faNoteStickyRegular} className={className} aria-hidden="true" />
);

export const StarIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faStarRegular} className={className} aria-hidden="true" />
);

export const BuildingIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faBuildingRegular} className={className} aria-hidden="true" />
);

export const UsersIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faUsers} className={className} aria-hidden="true" />
);

export const TrashIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faTrashCanRegular} className={className} aria-hidden="true" />
);

export const TargetIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faBullseye} className={className} aria-hidden="true" />
);

export const ChecklistIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faClipboardCheck} className={className} aria-hidden="true" />
);

export const PlusIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faPlusSquareRegular} className={className} aria-hidden="true" />
);

export const InfoIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faLightbulbRegular} className={className} aria-hidden="true" />
);

export const ClockIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faClockRegular} className={className} aria-hidden="true" />
);

export const MapPinIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faMapPin} className={className} aria-hidden="true" />
);

export const QuestionIcon = ({ className }: IconProps) => (
  <FontAwesomeIcon icon={faQuestionCircleRegular} className={className} aria-hidden="true" />
);
