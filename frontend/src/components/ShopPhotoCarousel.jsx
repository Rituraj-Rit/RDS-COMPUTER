import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Store } from 'lucide-react';

// Add, remove, or reorder local shop photos in frontend/public/images/
export const SHOP_PHOTOS = [
  { src: '/images/shop-1.jpg', alt: 'RDS COMPUTER showroom interior and laptop display' },
  { src: '/images/shop-2.jpg', alt: 'RDS COMPUTER desktop systems and custom PCs' },
  { src: '/images/shop-3.jpg', alt: 'RDS COMPUTER monitors, printers, and peripherals' },
  { src: '/images/shop-4.jpg', alt: 'RDS COMPUTER service and repair counter' },
  { src: '/images/shop-5.jpg', alt: 'RDS COMPUTER accessories and storefront' },
];

const AUTOPLAY_INTERVAL_MS = 5000;

export default function ShopPhotoCarousel() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [failedMap, setFailedMap] = useState({});
  const touchStartX = useRef(null);
  const mouseStartX = useRef(null);

  const total = SHOP_PHOTOS.length;

  const goTo = useCallback(
    (nextIndex, dir = 1) => {
      setDirection(dir);
      setIndex(((nextIndex % total) + total) % total);
    },
    [total]
  );

  const nextSlide = useCallback(() => {
    goTo(index + 1, 1);
  }, [goTo, index]);

  const prevSlide = useCallback(() => {
    goTo(index - 1, -1);
  }, [goTo, index]);

  useEffect(() => {
    if (paused || total <= 1) return undefined;
    const timer = setInterval(nextSlide, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, total, index, nextSlide]);

  function handleTouchStart(e) {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) nextSlide();
    else prevSlide();
  }

  function handleMouseDown(e) {
    mouseStartX.current = e.clientX;
  }

  function handleMouseUp(e) {
    if (mouseStartX.current === null) return;
    const delta = e.clientX - mouseStartX.current;
    mouseStartX.current = null;
    if (Math.abs(delta) < 50) return;
    if (delta < 0) nextSlide();
    else prevSlide();
  }

  const current = SHOP_PHOTOS[index];
  const isMissing = Boolean(failedMap[current.src]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        mouseStartX.current = null;
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      role="region"
      aria-roledescription="carousel"
      aria-label="RDS COMPUTER shop photo gallery"
      className="group relative w-full select-none overflow-hidden rounded-3xl border border-white/15 bg-[#070f22] shadow-[0_24px_60px_-15px_rgba(2,6,23,0.85)]"
    >
      {/* Fixed-ratio stage to prevent layout shift */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050a18]">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current.src}
            custom={direction}
            initial={{ x: direction > 0 ? '100%' : '-100%' }}
            animate={{ x: '0%' }}
            exit={{ x: direction > 0 ? '-100%' : '100%' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full"
          >
            {!isMissing ? (
              <img
                src={current.src}
                alt={current.alt}
                onError={() => setFailedMap((prev) => ({ ...prev, [current.src]: true }))}
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0b1836] via-[#071128] to-[#040814] p-6 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-2xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300 shadow-glow">
                  <Store size={26} />
                </div>
                <p className="mt-4 font-display text-base font-bold text-white sm:text-lg">
                  RDS COMPUTER Showroom
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Add photo at <code className="text-cyan-300">frontend/public{current.src}</code>
                </p>
              </div>
            )}

            {/* Subtle bottom gradient for dot/button legibility */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#040814]/85 via-[#040814]/30 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Previous / Next Controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous shop photo"
              className="absolute top-1/2 left-3 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#040814]/70 text-white backdrop-blur-md transition-all hover:border-cyan-400/60 hover:bg-blue-600/80 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next shop photo"
              className="absolute top-1/2 right-3 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#040814]/70 text-white backdrop-blur-md transition-all hover:border-cyan-400/60 hover:bg-blue-600/80 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* Pagination Dots */}
        {total > 1 && (
          <div className="absolute inset-x-0 bottom-3.5 z-20 flex items-center justify-center gap-2">
            {SHOP_PHOTOS.map((photo, i) => {
              const active = i === index;
              return (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                  aria-label={`View shop photo ${i + 1}`}
                  aria-current={active ? 'true' : 'false'}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-6 bg-cyan-400 shadow-[0_0_10px_#22d3ee]'
                      : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
