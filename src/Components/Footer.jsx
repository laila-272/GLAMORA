import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Mail, Phone, MessageCircle, Globe } from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { useSettings } from "../Context/SettingsContext.jsx";
import logo from "../assets/logo.png";

const columns = [
  {
    title: "footerShop",
    links: [
      { label: "footerWomen", href: "#women" },
      { label: "footerMen", href: "#men" },
      { label: "footerKids", href: "#kids" },
      { label: "footerNewArrivals", href: "#new" },
    ],
  },
  {
    title: "footerHelp",
    links: [
      { label: "footerYourBag", href: "/cart" },
      { label: "footerDeliveryReturns", href: "/delivery-returns" },
      { label: "footerSizeGuide", href: "#size-guide" },
    ],
  },
  {
    title: "footerBrand",
    links: [
      { label: "footerOurStory", href: "/our-story" },
      { label: "footerMaterials", href: "#materials" },
      { label: "footerContact", href: "/contact" },
    ],
  },
];

export default function Footer() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const [openColumn, setOpenColumn] = useState(null);

  const actionLinks = [
    settings?.instagram && {
      label: "Instagram",
      href: settings.instagram,
      external: true,
      Icon: FaInstagram,
    },
    settings?.facebook && {
      label: "Facebook",
      href: settings.facebook,
      external: true,
      Icon: FaFacebookF,
    },
    settings?.website && {
      label: "Website",
      href: settings.website,
      external: true,
      Icon: Globe,
    },
    settings?.email && {
      label: settings.email,
      href: `mailto:${settings.email}`,
      external: false,
      Icon: Mail,
    },
    settings?.phone && {
      label: settings.phone,
      href: `tel:${settings.phone}`,
      external: false,
      Icon: Phone,
    },
    settings?.whatsapp && {
      label: "WhatsApp",
      href: `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`,
      external: true,
      Icon: MessageCircle,
    },
  ].filter(Boolean);

  const footerNavLinkClass =
    "group inline-flex items-center gap-1 text-xs text-[#BDB9B5] transition-all duration-200 hover:translate-x-1 hover:text-white hover:underline hover:underline-offset-4 focus-visible:text-white focus-visible:outline-none sm:text-sm";

  const logoUrl = settings?.logo
    ? settings.logo.startsWith("http")
      ? settings.logo
      : `https://gallant-lightyellow-raccoon-71.hostingersite.com/storage/${settings.logo}`
    : logo;

  return (
    <footer className="bg-[#21131C] px-5 py-10 text-[#F7F4EF] sm:px-8 sm:py-12 lg:px-[7.7%] lg:pt-14">
      {/* Footer Content */}
      <div className="mt-0 grid grid-cols-1 gap-y-7 sm:grid-cols-4 sm:gap-6 lg:grid-cols-[1.7fr_0.8fr_0.8fr_0.7fr] lg:gap-8">
        {/* Brand */}
        <div className="col-span-1">
          <a
            href="/"
            aria-label={t("footerHome")}
            className="mt-2 inline-flex items-center justify-start transition-opacity duration-300 hover:opacity-80"
          >
            <img
              src={logoUrl}
              alt={t("footerLogoAlt")}
              className="h-auto w-[145px] max-w-full object-contain sm:w-[165px]"
            />
          </a>

          <h3 className="mt-4 text-lg sm:mt-5 sm:text-xl lg:text-2xl">
            {t("footerTagline")}
          </h3>

          <p className="mt-3 max-w-sm text-xs leading-6 text-[#BDB9B5] sm:text-sm">
            {t("footerDescription")}
          </p>

          {/* Contact & Social Icons */}
          {actionLinks.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {actionLinks.map(({ label, href, external, Icon }) => (
                <a
                  key={label}
                  href={href}
                  {...(external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  aria-label={label}
                  title={label}
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-[#55514D] text-[#BDB9B5] transition-all duration-200 hover:border-[#F7F4EF]/60 hover:bg-white/10 hover:text-white focus-visible:border-white focus-visible:text-white focus-visible:outline-none"
                >
                  <Icon
                    size={17}
                    className="transition-transform duration-200 group-hover:scale-105"
                  />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Footer Links */}
        {columns.map((column) => {
          const isOpen = openColumn === column.title;

          return (
            <div
              key={column.title}
              className="border-b border-[#55514D] pb-4 sm:border-0 sm:pb-0"
            >
              <button
                type="button"
                onClick={() => setOpenColumn(isOpen ? null : column.title)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between text-left sm:cursor-default"
              >
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F7F4EF] sm:text-[11px]">
                  {t(column.title)}
                </h4>

                <span
                  aria-hidden="true"
                  className="text-lg leading-none sm:hidden"
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              <ul
                className={`grid transition-all duration-300 sm:grid-rows-[1fr] sm:opacity-100 ${
                  isOpen
                    ? "mt-4 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0 sm:mt-5"
                }`}
              >
                <li className="overflow-hidden">
                  <ul className="space-y-3">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <a href={link.href} className={footerNavLinkClass}>
                          <span>{t(link.label)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              </ul>
            </div>
          );
        })}
      </div>

      {/* Bottom Bar */}
      <div className="mt-10 border-t border-[#55514D] pt-5 sm:mt-14 lg:mt-[65px]">
        <p className="text-[10px] text-[#A9A5A1] sm:text-[11px]">
          © {new Date().getFullYear()} {settings?.name || "GLAMORA"}.{" "}
          {t("footerCopyright")}{" "}
        </p>
      </div>
    </footer>
  );
}
