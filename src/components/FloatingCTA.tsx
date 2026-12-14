"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { TelegramIcon, InstagramIcon } from "./BrandIcons";

// Phones: a slim booking bar that slides up once the hero's own buttons have
// scrolled away, so the price and the booking action are always one tap away
// without covering content the way a stack of floating buttons does.
function MobileBookingBar() {
  const [visible, setVisible] = useState(false);
  // "/" and "/love" each have their own #pricing section: stay on the page
  // (a hash-only href also keeps ?gclid=… in the URL). Elsewhere go home.
  const pathname = usePathname();
  const pricingHref = pathname === "/" || pathname === "/love" ? "#pricing" : "/#pricing";

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-50 sm:hidden"
            style={{
              background: "rgba(10,10,16,0.92)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              borderTop: "1px solid rgba(201,168,76,0.2)",
              boxShadow: "0 -8px 30px rgba(0,0,0,0.4)",
              paddingBottom: "env(safe-area-inset-bottom)",
            }}
          >
            <div className="flex items-center gap-2.5 px-4 py-2.5">
              <Link href={pricingHref} className="mr-auto leading-tight">
                <span className="block text-xs text-[#8A8A96]">線上諮詢 · 1 小時</span>
                <span className="text-lg font-bold text-gradient-gold">$1,388</span>
                <span className="ml-0.5 text-[11px] text-[#8A8A96]">起</span>
              </Link>
              <a
                href="https://t.me/ami28283728"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram 預約"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-[0.97]"
                style={{ background: "linear-gradient(135deg, #0077B5, #0088cc)" }}
              >
                <TelegramIcon className="h-5 w-5" />
              </a>
              <a
                href="https://wa.me/85246476921"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-transform active:scale-[0.97]"
                style={{
                  background: "linear-gradient(135deg, #C9A84C, #E8C84C, #C9A84C)",
                  color: "#1A1A2E",
                  boxShadow: "0 4px 16px rgba(201,168,76,0.25)",
                }}
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp 預約
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Keeps the bar from covering the end of the page */}
      <div className="h-20 sm:hidden" aria-hidden="true" />
    </>
  );
}

export default function FloatingCTA() {
  return (
    <>
      <MobileBookingBar />
      <div className="fixed bottom-6 right-6 z-50 hidden flex-col gap-2.5 sm:flex">
        {/* Instagram */}
        <motion.a
          href="https://instagram.com/Thai_4646"
          target="_blank"
          rel="noopener noreferrer"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 3, type: "spring", stiffness: 200 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg transition-shadow"
          style={{
            background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF, #515BD4)",
            boxShadow: "0 4px 20px rgba(221, 42, 123, 0.3)",
          }}
          aria-label="Instagram 聯繫"
        >
          <InstagramIcon className="h-5 w-5 text-white" />
        </motion.a>

        {/* Telegram */}
        <motion.a
          href="https://t.me/ami28283728"
          target="_blank"
          rel="noopener noreferrer"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 3.1, type: "spring", stiffness: 200 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg transition-shadow"
          style={{
            background: "linear-gradient(135deg, #0077B5, #0088cc)",
            boxShadow: "0 4px 20px rgba(0, 136, 204, 0.3)",
          }}
          aria-label="Telegram 聯繫"
        >
          <TelegramIcon className="h-5 w-5 text-white" />
        </motion.a>

        {/* WhatsApp */}
        <motion.a
          href="https://wa.me/85246476921"
          target="_blank"
          rel="noopener noreferrer"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 3.2, type: "spring", stiffness: 200 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="animate-pulse-wa flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg transition-shadow"
          style={{
            background: "linear-gradient(135deg, #25D366, #128C7E)",
            boxShadow: "0 4px 20px rgba(37, 211, 102, 0.3)",
          }}
          aria-label="WhatsApp 聯繫"
        >
          <WhatsAppIcon className="h-5 w-5 text-white" />
        </motion.a>
      </div>
    </>
  );
}
