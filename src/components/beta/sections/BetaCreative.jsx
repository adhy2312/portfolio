import React from 'react';
import Photography from '../../Photography';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';

export function BetaCreative({ embedded = false }) {
  const body = (
    <div className="beta-photography-embed">
      <Photography />
    </div>
  );

  if (embedded) return body;

  return (
    <section id="creative" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="07"
          topic="CREATIVE DIRECTION"
          rule="PHOTOGRAPHY & DESIGN VIEWFINDER"
          titleWhite="Photography &"
          titleOrange="Design."
          subtitle="Interactive rangefinder viewfinder & design inspector powered by Sanity CMS and ImageKit."
        />
        {body}
      </div>
    </section>
  );
}
