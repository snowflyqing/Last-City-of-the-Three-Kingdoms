import React, { useRef, useState } from 'react';
import { UI_TEXT } from '../game/i18n';
import { EventCard, Locale } from '../game/types';
import { PortraitSeal } from './InkArt';

interface MemorialCardProps {
  card: EventCard;
  turn: number;
  locale: Locale;
  isFinalCrisis: boolean;
  onPreviewChange: (side: 'left' | 'right' | null) => void;
  onChoose: (side: 'left' | 'right') => void;
}

const SWIPE_THRESHOLD = 72;

export function MemorialCard({
  card,
  turn,
  locale,
  isFinalCrisis,
  onPreviewChange,
  onChoose,
}: MemorialCardProps) {
  const t = UI_TEXT[locale];
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const portraitAccent =
    card.portrait === 'liu_bei'
      ? '#2f5a44'
      : card.portrait === 'sun_envoy'
        ? '#8a3a26'
        : card.portrait === 'doctor'
          ? '#35594f'
          : card.portrait === 'merchant' || card.portrait === 'gentry'
            ? '#8f6b32'
            : '#a82b20';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    startXRef.current = e.clientX;
    pointerIdRef.current = e.pointerId;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    const dx = Math.max(-150, Math.min(150, e.clientX - startXRef.current));
    setDragX(dx);
    if (dx < -22) {
      onPreviewChange('left');
    } else if (dx > 22) {
      onPreviewChange('right');
    } else {
      onPreviewChange(null);
    }
  };

  const finishDrag = (dx: number) => {
    setIsDragging(false);
    startXRef.current = null;
    pointerIdRef.current = null;
    if (dx <= -SWIPE_THRESHOLD) {
      setDragX(0);
      onPreviewChange(null);
      onChoose('left');
    } else if (dx >= SWIPE_THRESHOLD) {
      setDragX(0);
      onPreviewChange(null);
      onChoose('right');
    } else {
      setDragX(0);
      onPreviewChange(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (pointerIdRef.current !== null && e.currentTarget.hasPointerCapture(pointerIdRef.current)) {
      e.currentTarget.releasePointerCapture(pointerIdRef.current);
    }
    finishDrag(dragX);
  };

  const handlePointerCancel = () => {
    if (!isDragging) return;
    finishDrag(0);
  };

  const rotation = (dragX / 150) * 11;
  const activeSwipeSide: 'left' | 'right' | null =
    dragX <= -28 ? 'left' : dragX >= 28 ? 'right' : null;
  const stampOpacity = Math.min(1, Math.max(0, (Math.abs(dragX) - 20) / 56));

  return (
    <div className="relative flex w-full flex-1 flex-col items-center justify-center px-5 py-2">
      {/* Subtle stacked scroll behind active card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[328px] w-[88%] max-w-[376px] translate-y-2 rotate-[1.2deg] rounded-xl border border-[#8f7b58]/30 bg-[#e6d7b7]/85 shadow-md"
      />

      {/* Interactive draggable memorial card */}
      <div
        key={`${turn}-${card.id}`}
        data-testid="memorial-card"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        style={{
          transform: `translateX(${dragX}px) rotate(${rotation}deg)`,
          transition: isDragging ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          touchAction: 'pan-y',
        }}
        className={`memorial-card animate-card-enter relative flex min-h-[330px] w-full max-w-[386px] cursor-grab select-none flex-col items-center justify-between rounded-xl px-6 pt-5 pb-5 active:cursor-grabbing ${
          isFinalCrisis ? 'ring-2 ring-[#a82b20]/65' : ''
        }`}
      >
        {/* Delicate memorial corner brackets */}
        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#8f7b58]/40" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-[#8f7b58]/40" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[#8f7b58]/40" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[#8f7b58]/40" />

        {/* Top role kicker */}
        <div className="flex w-full items-center justify-between text-[11px] font-medium tracking-wide text-[#766855]">
          <span className="truncate">{card.role[locale]}</span>
          {isFinalCrisis && (
            <span className="font-bold tracking-wider text-[#a82b20] whitespace-nowrap">
              {t.crisisAlert}
            </span>
          )}
        </div>

        {/* Dynamic seal stamp overlay during drag */}
        {activeSwipeSide && (
          <div
            aria-hidden="true"
            style={{ opacity: stampOpacity }}
            className={`seal-stamp pointer-events-none absolute top-11 z-20 rounded-sm px-3 py-1 text-2xl font-bold tracking-widest ${
              activeSwipeSide === 'left'
                ? 'right-5 rotate-[10deg]'
                : 'left-5 -rotate-[10deg]'
            }`}
          >
            {activeSwipeSide === 'left'
              ? card.left.stamp[locale]
              : card.right.stamp[locale]}
          </div>
        )}

        {/* Portrait & speaker */}
        <div className="my-2 flex flex-col items-center">
          <PortraitSeal portrait={card.portrait} accentColor={portraitAccent} />
          <div className="mt-2.5 font-display text-lg font-bold tracking-wide text-[#1e1a16]">
            {card.speaker[locale]}
          </div>
        </div>

        {/* Concise event prompt with balanced line breaks */}
        <p
          className="font-display my-1 min-h-[60px] max-w-[320px] text-center text-[17.5px] leading-relaxed text-[#26201a]"
          style={{ textWrap: 'balance' }}
        >
          {card.text[locale]}
        </p>

        {/* Subtle non-duplicative swipe affordance */}
        <div className="mt-3 flex w-full items-center justify-center gap-2 border-t border-[#8f7b58]/22 pt-2.5 text-[11px] tracking-wide text-[#7c6d58]">
          <span aria-hidden="true">←</span>
          <span>{locale === 'zh' ? '左右拖拽或点下方按钮批阅' : 'Drag scroll or choose below'}</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>
    </div>
  );
}
