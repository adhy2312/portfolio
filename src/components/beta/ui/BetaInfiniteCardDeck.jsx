import React, { useEffect, useRef, useMemo } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

gsap.registerPlugin(Draggable);

function buildSeamlessLoop(items, spacing, animateFunc) {
  const overlap = Math.ceil(1 / spacing);
  const startTime = items.length * spacing + 0.5;
  const loopTime = (items.length + overlap) * spacing + 1;
  const rawSequence = gsap.timeline({ paused: true });
  const seamlessLoop = gsap.timeline({
    paused: true,
    repeat: -1,
    onRepeat() {
      if (this._time === this._dur) {
        this._tTime += this._dur - 0.01;
      }
    }
  });

  const l = items.length + overlap * 2;
  for (let i = 0; i < l; i++) {
    const index = i % items.length;
    const time = i * spacing;
    rawSequence.add(animateFunc(items[index]), time);
    if (i <= items.length) {
      seamlessLoop.add('label' + i, time);
    }
  }

  rawSequence.time(startTime);
  seamlessLoop
    .to(rawSequence, {
      time: loopTime,
      duration: loopTime - startTime,
      ease: 'none'
    })
    .fromTo(
      rawSequence,
      { time: overlap * spacing + 1 },
      {
        time: startTime,
        duration: startTime - (overlap * spacing + 1),
        immediateRender: false,
        ease: 'none'
      }
    );

  return seamlessLoop;
}

export function BetaInfiniteCardDeck({
  items = [],
  renderCard,
  cardWidth = 'min(340px, 78vw)',
  cardHeight = '320px',
  autoPlay = false,
  paused = false
}) {
  const galleryRef = useRef(null);
  const cardsListRef = useRef(null);
  const dragProxyRef = useRef(null);
  const scrubRef = useRef(null);
  const spacingRef = useRef(0.1);
  const scrollToOffsetRef = useRef(null);

  // Ensure enough cards for smooth seamlessLoop overlap (>= 10 items)
  const deckItems = useMemo(() => {
    if (!items || items.length === 0) return [];
    let arr = [...items];
    while (arr.length < 10) {
      arr = [...arr, ...items];
    }
    return arr;
  }, [items]);

  useEffect(() => {
    if (!cardsListRef.current || !dragProxyRef.current || deckItems.length === 0) return;

    const spacing = 0.1;
    spacingRef.current = spacing;
    const snapTime = gsap.utils.snap(spacing);

    let draggables = [];
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(cardsListRef.current.children);
      gsap.set(cards, { xPercent: 400, opacity: 0, scale: 0 });

      const animateFunc = (element) => {
        const tl = gsap.timeline();
        tl.fromTo(
          element,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, zIndex: 100, duration: 0.5, yoyo: true, repeat: 1, ease: 'power1.in', immediateRender: false }
        ).fromTo(
          element,
          { xPercent: 400 },
          { xPercent: -400, duration: 1, ease: 'none', immediateRender: false },
          0
        );
        return tl;
      };

      const seamlessLoop = buildSeamlessLoop(cards, spacing, animateFunc);
      const wrapTime = gsap.utils.wrap(0, seamlessLoop.duration());
      const playhead = { offset: 0 };

      const scrub = gsap.to(playhead, {
        offset: 0,
        onUpdate() {
          seamlessLoop.time(wrapTime(playhead.offset));
        },
        duration: 0.5,
        ease: 'power3',
        paused: true
      });
      scrubRef.current = scrub;

      const scrollToOffset = (offset) => {
        scrub.vars.offset = snapTime(offset);
        scrub.invalidate().restart();
      };
      scrollToOffsetRef.current = scrollToOffset;

      // Start centered on the first real card
      scrollToOffset(spacing * Math.floor(deckItems.length / 2));

      draggables = Draggable.create(dragProxyRef.current, {
        type: 'x',
        trigger: cardsListRef.current,
        onPress() {
          this.startOffset = scrub.vars.offset;
        },
        onDrag() {
          scrub.vars.offset = this.startOffset + (this.startX - this.x) * 0.0014;
          scrub.invalidate().restart();
        },
        onDragEnd() {
          scrollToOffset(scrub.vars.offset);
        }
      });
    }, galleryRef);

    return () => {
      draggables.forEach((d) => d && d.kill());
      ctx.revert();
    };
  }, [deckItems]);

  // Optional auto-advance that respects paused state and hidden tabs
  useEffect(() => {
    if (!autoPlay || paused || deckItems.length === 0) return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (scrubRef.current && scrollToOffsetRef.current) {
        scrollToOffsetRef.current(scrubRef.current.vars.offset + spacingRef.current);
      }
    }, 3600);
    return () => clearInterval(id);
  }, [autoPlay, paused, deckItems.length]);

  const handlePrev = () => {
    if (scrubRef.current && scrollToOffsetRef.current) {
      scrollToOffsetRef.current(scrubRef.current.vars.offset - spacingRef.current);
    }
  };

  const handleNext = () => {
    if (scrubRef.current && scrollToOffsetRef.current) {
      scrollToOffsetRef.current(scrubRef.current.vars.offset + spacingRef.current);
    }
  };

  if (deckItems.length === 0) return null;

  return (
    <div
      ref={galleryRef}
      style={{
        position: 'relative',
        width: '100%',
        height: `calc(${cardHeight} + 76px)`,
        overflow: 'hidden',
        userSelect: 'none'
      }}
    >
      <ul
        ref={cardsListRef}
        style={{
          position: 'absolute',
          width: cardWidth,
          maxWidth: '100%',
          height: cardHeight,
          top: 'calc(50% - 26px)',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          margin: 0,
          padding: 0,
          listStyle: 'none',
          cursor: 'grab'
        }}
      >
        {deckItems.map((item, idx) => (
          <li
            key={idx}
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              width: cardWidth,
              maxWidth: '100%',
              height: cardHeight,
              position: 'absolute',
              top: 0,
              left: 0
            }}
          >
            {renderCard(item, idx)}
          </li>
        ))}
      </ul>

      {/* Prev / Next Tactile Controls */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          maxWidth: '100%',
          zIndex: 120
        }}
      >
        <button
          type="button"
          onClick={handlePrev}
          className="beta-btn beta-btn--outline"
          style={{ padding: '6px 12px', fontSize: '0.68rem', borderRadius: '9999px' }}
          aria-label="Previous card"
        >
          <FiChevronLeft size={14} />
          <span>PREV</span>
        </button>

        <span className="beta-mono-dim" style={{ whiteSpace: 'nowrap', fontSize: '0.65rem' }}>
          DRAG OR STEP
        </span>

        <button
          type="button"
          onClick={handleNext}
          className="beta-btn beta-btn--primary"
          style={{ padding: '6px 12px', fontSize: '0.68rem', borderRadius: '9999px' }}
          aria-label="Next card"
        >
          <span>NEXT</span>
          <FiChevronRight size={14} />
        </button>
      </div>

      <div ref={dragProxyRef} style={{ visibility: 'hidden', position: 'absolute' }} />
    </div>
  );
}
