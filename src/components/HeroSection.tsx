"use client";

import { useRef } from "react";
import type { CSSProperties } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Gift } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { TelegramIcon } from "./BrandIcons";

// ─── Sector Fan Carousel ───────────────────────────────────
const allCardQuestions = [
  "佢有冇出軌／偷食嘅跡象？",
  "身邊有冇潛在嘅第三者？",
  "我哋仲有冇機會復合？",
  "下一個桃花幾時會出現？",
  "點樣佈局催旺正財同偏財運？",
  "另一半心裡面仲有冇我？",
  "呢段感情值唔值得繼續？",
  "我幾時可以升職加薪？",
  "邊個方位對我運勢最好？",
  "今年有冇意外桃花出現？",
];

// Fan pose per card: y/r below 640px, ys/rs from 640px. Set through CSS custom
// properties and breakpoints (not JS), so the server HTML already carries the
// right pose for the screen, the cards don't slide after hydration, and the
// hover lift only exists where a real mouse hovers.
const POSES = [
  { y: 60, r: -10, ys: 110, rs: -12 },
  { y: 28, r: -5, ys: 50, rs: -6 },
  { y: 0, r: 0, ys: 0, rs: 0 },
  { y: 28, r: 5, ys: 50, rs: 6 },
  { y: 60, r: 10, ys: 110, rs: 12 },
];

function CardCarousel() {
  const visibleCards = allCardQuestions.slice(0, 5);

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[3] translate-y-[32%] sm:translate-y-[15%] [@media(max-width:639px)_and_(max-height:640px)]:translate-y-1/2 lg:bottom-auto lg:top-[558px] [@media(min-width:1024px)_and_(min-height:860px)]:top-[max(647px,calc(50%+171px))] lg:translate-y-0 [@media(min-width:640px)_and_(max-height:500px)]:hidden">
      <div className="flex items-end justify-center">
        {visibleCards.map((question, idx) => (
          <div
            key={idx}
            className={`relative z-[var(--z)] origin-bottom transition-transform duration-300 [transform:translateY(var(--y))_rotate(var(--r))] hover:z-50 hover:[transform:translateY(calc(var(--y)_-_40px))_scale(1.05)] sm:[transform:translateY(var(--ys))_rotate(var(--rs))] sm:hover:[transform:translateY(calc(var(--ys)_-_40px))_scale(1.05)] ${
              idx === 0 || idx === 4 ? "hidden sm:block" : ""
            } ${idx === 2 || idx === 3 ? "-ml-[15px]" : ""} ${idx > 0 ? "sm:-ml-[25px]" : ""}`}
            style={
              {
                "--y": `${POSES[idx].y}px`,
                "--r": `${POSES[idx].r}deg`,
                "--ys": `${POSES[idx].ys}px`,
                "--rs": `${POSES[idx].rs}deg`,
                "--z": String(5 - Math.abs(idx - 2)),
              } as CSSProperties
            }
          >
            {/* Question text — on phones the two side tags wrap onto two lines,
                pinned to the card's inner edge, so they stay on screen */}
            <div
              className={`absolute -top-10 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg px-2 py-1 text-center sm:-top-12 sm:px-3 sm:py-1.5 ${
                idx === 1 || idx === 3 ? "max-sm:-top-13 max-sm:w-[5.5rem] max-sm:translate-x-0 max-sm:whitespace-normal" : ""
              } ${idx === 1 ? "max-sm:left-auto max-sm:right-0" : ""} ${idx === 3 ? "max-sm:left-0" : ""}`}
              style={{
                background: "rgba(10,0,26,0.88)",
                border: "1px solid rgba(168,85,247,0.35)",
                boxShadow: "0 4px 16px rgba(88,28,135,0.3)",
              }}
            >
              <p
                className="text-[11px] font-medium text-purple-200 max-sm:leading-snug sm:text-xs"
                style={{ fontFamily: "'Noto Serif TC', serif" }}
              >
                {question}
              </p>
            </div>

            {/* Card */}
            <div className="relative h-[220px] w-[150px] overflow-hidden rounded-xl shadow-2xl sm:h-[450px] sm:w-[300px] lg:h-[550px] lg:w-[370px] sm:rounded-2xl">
              <div
                className="absolute inset-0 rounded-xl sm:rounded-2xl z-10"
                style={{ border: "1px solid rgba(168,85,247,0.2)" }}
              />
              {/* sizes = the card HEIGHT: object-cover scales the square image to it */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/tarot-card.webp"
                srcSet="/images/tarot-card-512.webp 512w, /images/tarot-card-768.webp 768w, /images/tarot-card.webp 1024w"
                sizes="(min-width: 1024px) 550px, (min-width: 640px) 450px, 220px"
                width={1024}
                height={1024}
                fetchPriority="high"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Stats ─────────────────────────────────────────────────
// Static values: the old count-up rendered "0天 免費跟進" until 2.5s after load.
function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="text-xl font-bold text-gradient-gold sm:text-2xl md:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] uppercase tracking-wider text-[#8B8B96] sm:text-xs">{label}</p>
    </div>
  );
}

// ─── Main Hero ─────────────────────────────────────────────
// The entrance (.hero-rise in globals.css) is plain CSS with short staggered
// delays: the headline, prices and booking buttons paint with the server HTML
// instead of appearing 2+ seconds later, after React hydrates.
export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -80]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  return (
    // Short landscape phones (e.g. 667×375): the hero grows to fit its content
    // so the booking buttons can be scrolled to; the card fan is dropped.
    <section
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden [@media(min-width:640px)_and_(max-height:500px)]:h-auto [@media(min-width:640px)_and_(max-height:500px)]:pb-12"
      style={{ backgroundColor: "#08080C" }}
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/background.webp"
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      {/* Pink nebula glow */}
      <div
        className="pointer-events-none absolute z-[1]"
        style={{
          top: "15%",
          right: "-5%",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.12) 0%, rgba(219,39,119,0.05) 40%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Card Carousel */}
      <CardCarousel />

      {/* Content (upper half). Scroll fades it out; Reduce Motion keeps the
          fade but drops the parallax. */}
      <motion.div
        style={{ opacity, y, scale }}
        className="relative z-10 flex flex-col items-center px-4 pt-[84px] text-center *:shrink-0 sm:px-6 sm:pt-28 lg:pt-[max(96px,calc(50vh-400px))] motion-reduce:transform-none! [@media(min-width:640px)_and_(max-height:500px)]:opacity-100! [@media(min-width:640px)_and_(max-height:500px)]:transform-none!"
      >
        {/* Headline */}
        <h1
          className="hero-rise flex flex-wrap justify-center gap-x-3 gap-y-1 text-4xl font-bold leading-[1.1] sm:text-5xl md:text-6xl lg:text-7xl"
          style={{ fontFamily: "'Noto Serif TC', serif", letterSpacing: "0.03em", animationDelay: "0ms" }}
        >
          <span
            className="inline-block"
            style={{
              background: "linear-gradient(135deg, #F6D365 0%, #C9A84C 50%, #F6D365 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 20px rgba(201,168,76,0.3))",
            }}
          >
            時機分析
          </span>
          <span
            className="inline-block"
            style={{
              color: "#F5F5F7",
              textShadow: "0 0 40px rgba(255,255,255,0.15)",
            }}
          >
            無需八字
          </span>
        </h1>

        {/* Tagline */}
        <p
          className="hero-rise mt-3 max-w-xl text-[13px] leading-relaxed sm:mt-4 sm:text-base lg:mt-5 lg:text-lg"
          style={{
            fontFamily: "'Noto Serif TC', serif",
            color: "#C4C4CE",
            textShadow: "0 1px 2px rgba(0,0,0,0.4)",
            animationDelay: "60ms",
          }}
        >
          奇門遁甲・紫微斗數・西方塔羅 三重印證
          <br />
          推算復合／桃花吉日，拆解感情困局
        </p>

        {/* Price + booking: stacked on mobile, side by side on large screens */}
        <div className="flex w-full flex-col items-center lg:mt-8 lg:w-auto lg:flex-row lg:items-center lg:gap-8">
          {/* Price card */}
          <div
            className="hero-rise mt-4 w-full max-w-sm overflow-hidden rounded-2xl backdrop-blur-xl sm:mt-6 sm:max-w-md lg:mt-0 lg:w-[480px] lg:max-w-none"
            style={{
              border: "1px solid rgba(201,168,76,0.35)",
              background: "linear-gradient(160deg, rgba(19,19,32,0.82), rgba(40,20,60,0.72))",
              boxShadow: "0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)",
              animationDelay: "120ms",
            }}
          >
            <p
              className="pt-2.5 text-[11px] tracking-[0.15em] sm:pt-3 sm:text-xs"
              style={{ color: "#C9A84C", fontFamily: "'Noto Serif TC', serif" }}
            >
              任問 1 小時・無限提問
            </p>
            <div className="grid grid-cols-2 px-2 pb-2.5 pt-1.5 sm:pb-3">
              <div className="flex flex-col items-center">
                <span className="text-[11px] text-[#A1A1AA] sm:text-xs">線上諮詢</span>
                <p className="mt-1 leading-none">
                  <span className="text-2xl font-bold text-[#F5F5F7] sm:text-3xl lg:text-4xl">$1,388</span>
                  <span className="ml-0.5 text-[11px] text-[#8A8A96]">／小時</span>
                </p>
              </div>
              <div
                className="flex flex-col items-center"
                style={{ borderLeft: "1px solid rgba(201,168,76,0.2)" }}
              >
                <span className="text-[11px] text-[#A1A1AA] sm:text-xs">面對面諮詢</span>
                <p className="mt-1 leading-none">
                  <span className="text-2xl font-bold text-gradient-gold sm:text-3xl lg:text-4xl">$2,388</span>
                  <span className="ml-0.5 text-[11px] text-[#8A8A96]">／小時</span>
                </p>
              </div>
            </div>
            <p
              className="px-3 py-1.5 text-[11px] sm:py-2 sm:text-xs"
              style={{
                background: "rgba(201,168,76,0.1)",
                borderTop: "1px solid rgba(201,168,76,0.15)",
                color: "#E8D48B",
              }}
            >
              <Gift aria-hidden="true" className="mr-1 inline-block h-3.5 w-3.5 -translate-y-px align-middle" />
              面對面獨家送贈：泰國開運佛牌
            </p>
          </div>

          {/* CTA Buttons */}
          <div
            className="hero-rise mt-5 grid w-full max-w-sm grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:w-auto sm:max-w-none sm:justify-center sm:gap-4 lg:mt-0 lg:flex-col lg:gap-3"
            style={{ animationDelay: "180ms" }}
          >
            <a
              href="https://wa.me/85246476921"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_40px_rgba(201,168,76,0.35)] active:scale-[0.97] sm:px-8 sm:py-3.5 lg:px-10 lg:py-4 lg:text-base"
              style={{
                background: "linear-gradient(135deg, #C9A84C, #E8C84C, #C9A84C)",
                color: "#1A1A2E",
                boxShadow: "0 4px 20px rgba(201,168,76,0.25)",
              }}
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">立即</span> WhatsApp 預約
            </a>
            <a
              href="https://t.me/ami28283728"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_40px_rgba(0,136,204,0.35)] active:scale-[0.97] sm:px-8 sm:py-3.5 lg:px-10 lg:py-4 lg:text-base"
              style={{
                // Darker blue keeps the white label readable (4.7:1 vs 2.6:1)
                background: "linear-gradient(135deg, #006BA8, #0079BF, #006BA8)",
                color: "#FFFFFF",
                boxShadow: "0 4px 20px rgba(0,136,204,0.25)",
              }}
            >
              <TelegramIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">立即</span> Telegram 預約
            </a>
          </div>
        </div>

        {/* Plans link — the ::after pad gives it a finger-sized tap area
            without changing the layout */}
        <a
          href="#pricing"
          className="hero-rise group relative mt-3 inline-flex items-center gap-1 text-xs text-[#B8B8C4] underline-offset-4 transition-colors after:absolute after:-inset-x-2 after:-inset-y-2.5 after:content-[''] hover:text-[#E8D48B] hover:underline sm:mt-4 sm:text-sm"
          style={{ animationDelay: "240ms" }}
        >
          查看完整服務方案
          <svg aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </a>

        {/* Stats */}
        <div
          className="hero-rise mt-5 hidden items-center gap-3 sm:mt-6 sm:gap-8 md:gap-12 [@media(max-width:639px)_and_(min-height:820px)]:flex [@media(min-width:1024px)_and_(min-height:860px)]:flex lg:mt-8"
          style={{ animationDelay: "300ms" }}
        >
          <Stat value="10,000+" label="服務客戶" />
          <div className="h-8 w-px" style={{ background: "linear-gradient(to bottom, transparent, rgba(201,168,76,0.3), transparent)" }} />
          <Stat value="7天" label="免費跟進" />
        </div>
      </motion.div>
    </section>
  );
}
