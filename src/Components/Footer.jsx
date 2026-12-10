import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Mail, Phone, MessageCircle, Globe, ChevronDown } from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { useSettings } from "../Context/SettingsContext.jsx";
import { getGenders } from "../Services/productService.js";
import logo from "../assets/logo.png";

const footerColumns = [
  {
    title: "footerHelp",
    links: [
      { label: "footerYourBag", href: "/cart", translated: true },
      {
        label: "footerDeliveryReturns",
        href: "/delivery-returns",
        translated: true,
      },
    ],
  },
  {
    title: "footerBrand",
    links: [
      { label: "footerOurStory", href: "/our-story", translated: true },
      // { label: "footerContact", href: "/contact", translated: true },
    ],
  },
];

const genderTranslationKeys = {
  women: "footerWomen",
  men: "footerMen",
  unisex: "unisex",
};

export default function Footer() {
  const { t } = useTranslation();
  const { settings } = useSettings();

  const [openColumn, setOpenColumn] = useState(null);
  const [genders, setGenders] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const fetchGenders = async () => {
      try {
        const data = await getGenders();

        if (isMounted && Array.isArray(data)) {
          setGenders(data);
        }
      } catch (error) {
        console.error("Failed to fetch footer genders:", error);
      }
    };

    fetchGenders();

    return () => {
      isMounted = false;
    };
  }, []);

  const shopColumn = {
    title: "footerShop",
    links: genders.map((gender) => ({
      label: gender.name,
      href: `/genders/${gender.id}`,
    })),
  };

  const columns = [shopColumn, ...footerColumns];

  const footerSection = settings?.story_sections?.find(
    (section) => section.key === "footer_3",
  );

  const copyrightSection = settings?.story_sections?.find(
    (section) => section.key === "footer_4",
  );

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
    "group inline-flex items-center gap-1 text-xs text-[#BDB9B5] transition-all duration-200 ltr:hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-white hover:underline hover:underline-offset-4 focus-visible:text-white focus-visible:outline-none sm:text-sm";

  const logoUrl = settings?.logo
    ? settings.logo.startsWith("http")
      ? settings.logo
      : `https://verdant-olive-crow-31.hostingersite.com/storage/${settings.logo}`
    : logo;

  return (
    <footer className="bg-[#21131C] px-5 py-10 text-[#F7F4EF] sm:px-8 sm:py-12 lg:px-16 lg:pt-14">
      <div className="mx-auto max-w-7xl">
        {/* Footer Content */}
        <div className="grid grid-cols-1 gap-y-2 md:grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr] md:gap-8 lg:grid-cols-[1.7fr_0.8fr_0.8fr_0.7fr]">
          {/* Brand */}
          <div className="pb-6 md:pb-0">
            <a
              href="/"
              aria-label={t("footerHome")}
              className="inline-flex items-center justify-start transition-opacity duration-300 hover:opacity-80"
            >
              <img
                src={logoUrl}
                alt={t("footerLogoAlt")}
                className="h-auto w-[135px] max-w-full object-contain sm:w-[155px] lg:w-[165px]"
              />
            </a>

            <h3 className="mt-4 text-lg font-medium leading-snug sm:mt-5 sm:text-xl lg:text-2xl">
              {footerSection?.title || t("footerTagline")}
            </h3>

            <p className="mt-3 max-w-md text-xs leading-6 text-[#BDB9B5] sm:text-sm">
              {footerSection?.description || t("footerDescription")}
            </p>

            {/* Contact & Social Icons */}
            {actionLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                {actionLinks.map(({ label, href, external, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    aria-label={label}
                    title={label}
                    className="group flex h-9 w-9 items-center justify-center rounded-full border border-[#55514D] text-[#BDB9B5] transition-all duration-200 hover:border-[#F7F4EF]/60 hover:bg-white/10 hover:text-white focus-visible:border-white focus-visible:text-white focus-visible:outline-none sm:h-10 sm:w-10"
                  >
                    <Icon
                      size={16}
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
                className="border-b border-white/15 py-3.5 md:border-0 md:py-0"
              >
                <button
                  type="button"
                  onClick={() => setOpenColumn(isOpen ? null : column.title)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between text-start md:pointer-events-none md:cursor-default"
                >
                  <h4 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7F4EF]/90">
                    {t(column.title)}
                  </h4>

                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`text-[#BDB9B5] transition-transform duration-300 md:hidden ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-in-out md:mt-5 md:grid-rows-[1fr] md:opacity-100 ${
                    isOpen
                      ? "mt-3 grid-rows-[1fr] opacity-100"
                      : "mt-0 grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <ul className="space-y-2.5 overflow-hidden sm:space-y-3">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <a href={link.href} className={footerNavLinkClass}>
                          <span>
                            {link.translated ? t(link.label) : link.label}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Bar */}
        <div className="mt-7 flex items-center text-start md:mt-16 md:border-t md:border-white/15 md:pt-5">
          {copyrightSection?.description && (
            <p className="text-[10px] text-[#A9A5A1]">
              {copyrightSection.description}
            </p>
          )}
          <p className="text-[11px] text-[#A9A5A1]">
            {copyrightSection?.title}
          </p>
        </div>
      </div>
    </footer>
  );
}
