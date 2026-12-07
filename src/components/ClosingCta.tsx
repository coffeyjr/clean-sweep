import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

type ClosingCtaProps = {
  kicker?: string;
  title: string;
  body: string;
  /** Two short selling points; the satisfaction guarantee is always added last. */
  points?: string[];
  to?: string;
};

const CheckIcon = () => (
  <svg className="closing-cta__check" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M6 10.3l2.6 2.5L14 7.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ClosingCta = ({
  kicker = 'Request service',
  title,
  body,
  points = ['Recurring or one-time', 'We bring the supplies'],
  to = '/book'
}: ClosingCtaProps) => (
  <section className="home-section">
    <div className="home-shell mx-auto max-w-6xl px-6 py-14">
      <Reveal>
        <div className="closing-cta">
          <p className="home-kicker closing-cta__kicker">{kicker}</p>
          <h2 className="closing-cta__title">{title}</h2>
          <p className="closing-cta__body">{body}</p>
          <div className="closing-cta__actions">
            <Link to={to} className="closing-cta__button">
              Request a cleaning
            </Link>
            <a href="tel:+14234701429" className="closing-cta__button closing-cta__button--ghost">
              Call (423) 470-1429
            </a>
          </div>
          <ul className="closing-cta__points">
            {[...points, '100% satisfaction guarantee'].map((point) => (
              <li key={point}>
                <CheckIcon />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  </section>
);
