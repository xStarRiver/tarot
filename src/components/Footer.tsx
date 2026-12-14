"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { TelegramIcon, InstagramIcon, YoutubeIcon } from "./BrandIcons";

const socialLinks = [
  {
    icon: WhatsAppIcon,
    label: "WhatsApp",
    href: "https://wa.me/85246476921",
  },
  {
    icon: TelegramIcon,
    label: "Telegram",
    href: "https://t.me/ami28283728",
  },
  {
    icon: InstagramIcon,
    label: "Instagram",
    href: "https://instagram.com/Thai_4646",
  },
  {
    icon: YoutubeIcon,
    label: "YouTube",
    href: "https://youtube.com/@Tarot_fox",
  },
];

const services = ["愛情占卜", "財運佈局", "生意決策", "擇日擇時", "風水佈局"];

export default function Footer() {
  // "/" and "/love" have their own #pricing section; the blog pages don't.
  const pathname = usePathname();
  const pricingHref = pathname === "/" || pathname === "/love" ? "#pricing" : "/#pricing";

  return (
    <footer
      className="relative overflow-hidden"
      style={{ borderTop: "1px solid #1F1F2E", background: "rgba(8,8,12,0.5)" }}
    >
      {/* Decorative Qimen chart watermark — wide screens only; below 1280px it
          sat behind the disclaimer text */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/qimen-chart.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute -bottom-6 -right-6 hidden w-72 select-none opacity-[0.08] xl:block"
        style={{ filter: "invert(1) hue-rotate(180deg)", mixBlendMode: "screen" }}
      />
      <div className="relative mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 md:px-12 lg:px-16">
        <div className="grid gap-12 md:grid-cols-3">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p
              className="text-2xl font-bold text-gradient-gold"
              style={{ fontFamily: "'Noto Serif TC', serif" }}
            >
              奇門遁甲
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#8B8B96]">無需八字。服務逾 10,000 位客戶。一對一私密諮詢，內容絕對保密。</p>
            {/* Contact — py-3 rows give each messenger its own finger-sized target */}
            <div className="mt-2 text-sm text-[#A1A1AA]">
              <p>
                WhatsApp:{" "}
                <a
                  href="https://wa.me/85246476921"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-3 text-[#C9A84C] transition-colors hover:text-[#E8D48B]"
                >
                  4647 6921
                </a>
              </p>
              <p>
                Telegram:{" "}
                <a
                  href="https://t.me/ami28283728"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-3 text-[#C9A84C] transition-colors hover:text-[#E8D48B]"
                >
                  @ami28283728
                </a>
              </p>
              <p>
                Instagram:{" "}
                <a
                  href="https://instagram.com/Thai_4646"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-3 text-[#C9A84C] transition-colors hover:text-[#E8D48B]"
                >
                  Thai_4646
                </a>
              </p>
            </div>
          </motion.div>

          {/* Services */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h2
              className="text-sm font-semibold uppercase tracking-wider text-[#F5F5F7]"
              style={{ fontFamily: "'Noto Serif TC', serif" }}
            >
              服務項目
            </h2>
            <ul className="mt-2">
              {services.map((item) => (
                <li key={item}>
                  <Link
                    href={pricingHref}
                    className="block py-3 text-sm text-[#8B8B96] transition-colors hover:text-[#C9A84C]"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Social & CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h2
              className="text-sm font-semibold uppercase tracking-wider text-[#F5F5F7]"
              style={{ fontFamily: "'Noto Serif TC', serif" }}
            >
              聯繫我們
            </h2>
            <div className="mt-5 flex gap-2.5">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[#6B6B76] transition-all duration-200 hover:text-[#C9A84C]"
                    style={{ border: "1px solid #1F1F2E", background: "rgba(19,19,32,0.5)" }}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>

            {/* Booking CTA */}
            <a
              href="https://wa.me/85246476921"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-6"
            >
              <WhatsAppIcon className="h-4 w-4" />
              立即預約
            </a>
          </motion.div>
        </div>

        {/* Bottom */}
        <div className="divider-gold mt-12" />
        <div className="mt-6 text-center">
          <p className="mx-auto mb-3 max-w-3xl text-xs leading-relaxed text-[#8B8B96]">
            免責聲明：所有玄學諮詢及佈局建議只供參考，不能取代醫療、法律、投資或其他專業意見；每人情況不同，結果因人而異，本服務並不保證任何特定結果。
          </p>
          <p className="text-xs text-[#8B8B96]">
            © {new Date().getFullYear()} Tarot INFT 奇門遁甲. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
