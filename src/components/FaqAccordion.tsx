import { useState } from 'react';
import { Reveal } from './Reveal';

type FaqItem = { q: string; a: string };

type FaqAccordionProps = {
  items: FaqItem[];
  delayStep?: number;
};

export const FaqAccordion = ({ items, delayStep = 70 }: FaqAccordionProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="home-faq-list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const triggerId = `faq-trigger-${index}`;
        return (
          <Reveal key={item.q} delay={index * delayStep}>
            <div className={`home-faq-item ${isOpen ? 'home-faq-item--open' : ''}`}>
              <button
                id={triggerId}
                type="button"
                className="home-faq-trigger"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
              >
                <span>{item.q}</span>
                <span className="home-faq-plus" aria-hidden="true">
                  <img
                    src="/Website Icons/icons8-plus-96.png"
                    alt=""
                    className="home-faq-plus__img home-faq-plus__img--default"
                  />
                  <img
                    src="/Website Icons/icons8-plus-active-96.png"
                    alt=""
                    className="home-faq-plus__img home-faq-plus__img--active"
                  />
                </span>
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!isOpen}
                className={`home-faq-answer ${isOpen ? 'home-faq-answer--open' : ''}`}
              >
                <p>{item.a}</p>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
};
