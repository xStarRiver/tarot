"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Quote, X } from "lucide-react";

// ─── Real testimonial screenshots ─────────────────────────
// This page is the Google Ads landing page. Screenshots showing gambling or
// lottery slips, health/medical predictions, bank transfer details, or
// "guaranteed" results (2, 3, 11, 13, 16, 18, 19, 21, 24) are left out —
// they trigger Google's Misrepresentation / Gambling policies.
// WebP copies of the original .jpg screenshots (same pixels, ~60% smaller).
const testimonialImages = [
  { src: "/images/testimonials/1.webp", alt: "客戶反饋 — 續約成功，運輸業務擴展" },
  { src: "/images/testimonials/4.webp", alt: "客戶反饋 — 職場化解小人" },
  { src: "/images/testimonials/5.webp", alt: "客戶反饋 — 七年長期客戶" },
  { src: "/images/testimonials/6.webp", alt: "客戶反饋 — 佛牌諮詢" },
  { src: "/images/testimonials/7.webp", alt: "客戶反饋 — 擇日見客，業績提升" },
  { src: "/images/testimonials/8.webp", alt: "客戶反饋 — 客戶置業" },
  { src: "/images/testimonials/9.webp", alt: "客戶反饋 — 風水選樓" },
  { src: "/images/testimonials/10.webp", alt: "客戶反饋 — 客戶揀車開公司" },
  { src: "/images/testimonials/12.webp", alt: "客戶反饋 — 命格分析" },
  { src: "/images/testimonials/14.webp", alt: "客戶反饋 — 感情諮詢" },
  { src: "/images/testimonials/15.webp", alt: "客戶反饋 — 風水佈局" },
  { src: "/images/testimonials/17.webp", alt: "客戶反饋 — 財務糾紛分析" },
  { src: "/images/testimonials/20.webp", alt: "客戶反饋 — 招財豬好評" },
  { src: "/images/testimonials/22.webp", alt: "客戶反饋 — 識人不善化解" },
  { src: "/images/testimonials/23.webp", alt: "客戶反饋 — 豪宅風水睇樓" },
];

// Duplicate for infinite scroll
const duplicatedImages = [...testimonialImages, ...testimonialImages];

// Auto-scroll speed in px per millisecond (48px/s on any refresh rate)
const SCROLL_SPEED = 0.048;

type Testimonial = (typeof testimonialImages)[number];

export default function TestimonialsSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [zoomed, setZoomed] = useState<Testimonial | null>(null);
  const animationRef = useRef<number | null>(null);
  const scrollPosRef = useRef(0);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Touch / drag: pause while the visitor swipes, then resume from wherever
  // they left the strip instead of snapping back.
  const pauseForTouch = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    setIsPaused(true);
  };
  const resumeAfterTouch = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setIsPaused(false), 2500);
  };

  // preventScroll: the strip may have moved on while the screenshot was open
  const closeZoom = () => {
    setZoomed(null);
    openerRef.current?.focus({ preventScroll: true });
  };

  // Zoomed screenshot: lock the page behind it, move focus to the close
  // button and keep it there (one control), close with Escape.
  useEffect(() => {
    if (!zoomed) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setZoomed(null);
        openerRef.current?.focus({ preventScroll: true });
      } else if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [zoomed]);

  // Only animate while the strip is on screen
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-scroll: time-based, and wraps by exactly one set of screenshots so
  // the loop is seamless (also after a swipe past the halfway point).
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !inView || isPaused || zoomed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Pick up from the visitor's own swipe position
    scrollPosRef.current = container.scrollLeft;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0), 50);
      last = now;
      const first = container.children[0] as HTMLElement | undefined;
      const twin = container.children[testimonialImages.length] as HTMLElement | undefined;
      const period = first && twin ? twin.offsetLeft - first.offsetLeft : 0;
      scrollPosRef.current += dt * SCROLL_SPEED;
      if (period > 0) while (scrollPosRef.current >= period) scrollPosRef.current -= period;
      container.scrollLeft = scrollPosRef.current;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [inView, isPaused, zoomed]);

  return (
    <section className="relative py-16 sm:py-20" style={{ backgroundColor: "#08080C" }}>
      {/* Background */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(88,28,135,0.1), transparent 70%)",
        }}
      />

      <div className="relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 text-center px-4"
        >
          <div className="mb-4 flex justify-center">
            <div
              className="inline-flex items-center justify-center rounded-full p-3"
              style={{
                background: "linear-gradient(135deg, rgba(201,168,76,0.1), rgba(88,28,135,0.1))",
                border: "1px solid rgba(201,168,76,0.2)",
              }}
            >
              <Quote className="h-5 w-5" style={{ color: "#C9A84C" }} />
            </div>
          </div>

          <h2
            className="text-3xl font-bold sm:text-4xl lg:text-5xl"
            style={{ fontFamily: "'Noto Serif TC', serif", color: "#F5F5F7" }}
          >
            客戶
            <span
              style={{
                background: "linear-gradient(135deg, #F6D365, #C9A84C)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              真實反饋
            </span>
          </h2>

          <p
            className="mx-auto mt-3 max-w-md text-sm leading-relaxed sm:text-base"
            style={{ color: "#8B8B96", fontFamily: "'Noto Serif TC', serif" }}
          >
            超過 10,000 位客戶的真實體驗，<span className="inline-block">用心服務每一位有緣人</span>
          </p>

          {/* Source label — no self-awarded star rating (no third-party source) */}
          <div
            className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2"
            style={{
              background: "rgba(19,19,32,0.6)",
              border: "1px solid rgba(201,168,76,0.2)",
            }}
          >
            <MessageCircle className="h-3.5 w-3.5" style={{ color: "#C9A84C" }} />
            <span className="text-sm font-medium" style={{ color: "#C9A84C" }}>客戶對話截圖</span>
            <span className="text-xs" style={{ color: "#8B8B96" }}>WhatsApp / IG</span>
          </div>
        </motion.div>

        {/* Scrolling Slider — keyboard focus inside pauses it too, so a
            focused thumbnail doesn't slide away */}
        <div
          className="relative overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={(e) => {
            if ((e.target as HTMLElement).matches(":focus-visible")) setIsPaused(true);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsPaused(false);
          }}
        >
          {/* Fade edges */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-20 sm:w-32"
            style={{ background: "linear-gradient(to right, #08080C, transparent)" }}
          />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20 sm:w-32"
            style={{ background: "linear-gradient(to left, #08080C, transparent)" }}
          />

          {/* Scrollable container — swipeable on touch, auto-scrolls otherwise */}
          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
            style={{ scrollBehavior: "auto" }}
            onTouchStart={pauseForTouch}
            onTouchEnd={resumeAfterTouch}
          >
            {duplicatedImages.map((image, idx) => {
              // The second set only exists for the endless loop: clickable by
              // mouse and touch, but not a second tab stop / announcement.
              const isClone = idx >= testimonialImages.length;
              return (
                <button
                  type="button"
                  key={idx}
                  aria-label={`放大查看：${image.alt}`}
                  tabIndex={isClone ? -1 : undefined}
                  aria-hidden={isClone || undefined}
                  className="group relative flex-shrink-0 cursor-pointer overflow-hidden rounded-xl transition-transform duration-300 hover:scale-[1.03]"
                  style={{
                    width: "clamp(160px, 38vw, 280px)",
                    height: "clamp(220px, 52vw, 380px)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(19,19,32,0.5)",
                  }}
                  // A clone must not take focus (it is aria-hidden): skip the
                  // focus-on-click, and hand focus back to its real twin later.
                  onMouseDown={isClone ? (e) => e.preventDefault() : undefined}
                  onClick={(e) => {
                    openerRef.current = isClone
                      ? ((scrollRef.current?.children[idx - testimonialImages.length] as HTMLButtonElement | undefined) ?? null)
                      : e.currentTarget;
                    setZoomed(image);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.src}
                    alt={image.alt}
                    width={575}
                    height={1024}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />

                  {/* Hover overlay */}
                  <div
                    className="absolute inset-0 z-20 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{ background: "rgba(0,0,0,0.3)" }}
                  >
                    <div
                      className="rounded-full p-3"
                      style={{ background: "rgba(201,168,76,0.9)" }}
                    >
                      <svg aria-hidden="true" className="h-5 w-5 text-[#1A1A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Paused indicator — overlaid on the strip, so pausing doesn't push
              the rest of the page down */}
          <AnimatePresence>
            {isPaused && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs"
                  style={{ background: "rgba(8,8,12,0.85)", color: "#C9A84C", border: "1px solid rgba(201,168,76,0.3)" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  已暫停 · 點擊圖片放大
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-1 text-center text-[11px] text-[#8B8B96] sm:hidden">← 左右滑動 · 點擊放大 →</p>

        <p className="mx-auto mt-4 max-w-2xl px-4 text-center text-xs leading-relaxed" style={{ color: "#8B8B96" }}>
          ＊截圖只反映個別客戶的個人經驗，每人情況不同，結果因人而異，並不保證任何特定結果。
        </p>
      </div>

      {/* Zoom Modal */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={zoomed.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
            onClick={closeZoom}
          >
            {/* Close button — above the image, solid so it shows on light screenshots */}
            <button
              ref={closeRef}
              type="button"
              aria-label="關閉"
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 ring-1 ring-white/20 transition-colors hover:bg-black/80"
              style={{ color: "#F5F5F7" }}
              onClick={closeZoom}
            >
              <X className="h-6 w-6" />
            </button>

            {/* Zoomed image */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative max-h-[80svh] max-w-[90vw] overflow-hidden rounded-2xl"
              style={{
                border: "1px solid rgba(201,168,76,0.2)",
                boxShadow: "0 32px 64px rgba(0,0,0,0.5)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={zoomed.src}
                alt={zoomed.alt}
                className="h-auto max-h-[80svh] w-auto max-w-[90vw] object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
