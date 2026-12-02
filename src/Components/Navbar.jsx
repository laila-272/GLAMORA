
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, User, ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { useAuth } from "../Context/AuthContext";
import { useTranslation } from "react-i18next";
import Logo from "../assets/logo.png";
import { useCart } from "../Context/CartContext.jsx";
import { useSettings } from "../Context/SettingsContext.jsx";
import { getGenders } from "../Services/productService.js";
import AnnouncementBar from './AnnouncementBar';
const announcements = [
  { key: "freeDelivery", align: "text-left" },
  { key: "easyReturns", align: "text-center" },
  { key: "cashOnDelivery", align: "text-right" },
  { key: "cashOnDelivery", align: "text-right" },
];

const megaColumns = [
  {
    title: "Clothing",
    items: [
      { label: "All women", href: "#women" },
      { label: "Tops & T-shirts", href: "#women-tops" },
      { label: "Shirts & Blouses", href: "#women-shirts" },
      { label: "Dresses", href: "#women-dresses" },
      { label: "Skirts", href: "#women-skirts" },
      { label: "Trousers & Shorts", href: "#women-trousers" },
      { label: "Knitwear", href: "#women-knitwear" },
      { label: "Outerwear", href: "#women-outerwear" },
    ],
  },
  {
    title: "By fabric",
    items: [
      { label: "Cotton", href: "#fabric-cotton" },
      { label: "Linen", href: "#fabric-linen" },
      { label: "Organic cotton", href: "#fabric-organic-cotton" },
      { label: "Knit", href: "#fabric-knit" },
    ],
  },
  {
    title: "Featured",
    items: [
      { label: "New arrivals", href: "#new", accent: true },
      { label: "Everyday basics", href: "#basics" },
      { label: "The soft structure edit", href: "#soft-structure" },
      { label: "The linen edit", href: "#the-linen-edit" },
    ],
  },
];

const iconButton = "p-1.5 text-ink hover:text-terracotta";

const linkBase =
  "font-inter text-[14px] lg:text-[15px] text-[#625E57] transition-colors duration-200 hover:text-black";

const linkActive =
  "font-inter text-[14px] lg:text-[15px] font-semibold text-[#f4256b]";

const matches = (pathname, to) =>
  pathname === to || pathname.startsWith(`${to}/`);

const getLinkLabel = (link, t) => {
  if (link.isGender) {
    return t(link.label.toLowerCase(), {
      defaultValue: link.label,
    });
  }

  return t(link.label);
};

function MegaMenu({ id }) {
  return (
    <div id={id} className="absolute inset-x-0 top-full z-40 border-t bg-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-3 gap-8 px-8 pb-10 pt-8 lg:grid-cols-[repeat(3,minmax(0,220px))] lg:gap-20 lg:px-[6.3%]">
        {megaColumns.map((col) => (
          <section key={col.title} aria-labelledby={`${id}-${col.title}`}>
            <h3
              id={`${id}-${col.title}`}
              className="mb-4 text-[10px] font-medium uppercase tracking-[0.16em] text-[#625E57]"
            >
              {col.title}
            </h3>

            <ul className="space-y-3">
              {col.items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={`text-[13px] font-medium transition-colors hover:text-[#C65A3A] ${
                      item.accent ? "text-terracotta" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function MobileMenu({ id, onClose, isActiveLink, links }) {
  const { t } = useTranslation();
  const [womenOpen, setWomenOpen] = useState(false);
  const womenId = useId();

  return (
    <nav
      id={id}
      aria-label="Mobile"
      className="absolute inset-x-0 top-full z-40 max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-line bg-white md:hidden"
    >
      <ul className="px-5 py-2 text-[14px]">
        {links.map((l) => (
          <li
            key={l.isGender ? `gender-${l.genderId}` : l.label}
            className="border-line/70 last:border-0"
          >
            {l.mega ? (
              <>
                <button
                  type="button"
                  aria-expanded={womenOpen}
                  aria-controls={womenId}
                  onClick={() => setWomenOpen((o) => !o)}
                  className="flex w-full items-center justify-between py-3.5"
                >
                  {getLinkLabel(l, t)}

                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    className={womenOpen ? "rotate-180" : ""}
                    aria-hidden="true"
                  />
                </button>

                {womenOpen && (
                  <div id={womenId} className="pb-4">
                    {megaColumns.map((col) => (
                      <div key={col.title} className="mt-3 first:mt-0">
                        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-mist">
                          {col.title}
                        </p>

                        <ul className="space-y-2.5 pl-1">
                          {col.items.map((item) => (
                            <li key={item.label}>
                              <a
                                href={item.href}
                                onClick={onClose}
                                className={`text-[13px] ${
                                  item.accent ? "text-terracotta" : "text-ink"
                                }`}
                              >
                                {item.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : l.to ? (
              <Link
                to={l.to}
                onClick={onClose}
                className={`block py-3.5 ${
                  isActiveLink(l) ? "font-semibold text-[#f4256b]" : ""
                }`}
              >
                {getLinkLabel(l, t)}
              </Link>
            ) : (
              <a href={l.href} onClick={onClose} className="block py-3.5">
                {getLinkLabel(l, t)}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Navbar() {
  const { t, i18n } = useTranslation();

  const [mega, setMega] = useState({ open: false, pinned: false });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [genders, setGenders] = useState([]);

  const rootRef = useRef(null);
  const megaId = useId();
  const mobileId = useId();

  const location = useLocation();
  const { pathname } = location;

  const { cartCount } = useCart();
  const { isAuthenticated, openAuth } = useAuth();
  const { settings } = useSettings();

  const storeLogo = settings?.logo
    ? `https://verdant-olive-crow-31.hostingersite.com/storage/${settings.logo}`
    : Logo;

  const storeName = settings?.name || "GLAMORA";

  const currentLanguage = i18n.language;

  useEffect(() => {
    let isMounted = true;

    const fetchGenders = async () => {
      try {
        const data = await getGenders();

        if (isMounted) {
          setGenders(data);
        }
      } catch (error) {
        console.error("Failed to fetch genders:", error);
      }
    };

    fetchGenders();

    return () => {
      isMounted = false;
    };
  }, []);

  const links = [
    { label: "shopAll", to: "/shop" },

    ...genders.map((gender) => ({
      label: gender.name,
      genderId: gender.id,
      isGender: true,
      to: `/genders/${gender.id}`,
    })),

    { label: "brands", to: "/brands" },
    { label: "ourStory", to: "/our-story" },
  ];

  const isActiveLink = (link) => {
    if (link.to === "/shop") {
      return pathname === "/shop";
    }

    if (link.isGender) {
      return pathname === `/genders/${link.genderId}`;
    }

    return matches(pathname, link.to);
  };

  const closeAll = useCallback(() => {
    setMega({ open: false, pinned: false });
    setMobileOpen(false);
  }, []);

  const toggleLanguage = () => {
    const newLanguage = currentLanguage.startsWith("en") ? "ar" : "en";

    i18n.changeLanguage(newLanguage);

    localStorage.setItem("glamora-language", newLanguage);
    window.dispatchEvent(new Event("languageChanged"));
  };

  useEffect(() => {
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        closeAll();
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") closeAll();
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [closeAll]);

  useEffect(() => {
    closeAll();
  }, [pathname, closeAll]);

  const hoverOpen = () =>
    setMega((m) => (m.open ? m : { open: true, pinned: false }));

  const hoverClose = () =>
    setMega((m) => (m.pinned ? m : { open: false, pinned: false }));

  const toggleClick = () =>
    setMega((m) =>
      m.open && m.pinned
        ? { open: false, pinned: false }
        : { open: true, pinned: true },
    );

  return (
    <header ref={rootRef} id="top" className="sticky top-0 z-50">
      {/* Announcement bar */}
      {/* <div dir="ltr" className="overflow-hidden bg-[#1D1D1B] text-white">
        <div className="announcement-track flex h-8 w-max items-center">
          {[0, 1].map((group) => (
            <ul key={group} className="flex shrink-0 items-center">
              {announcements.map((a, i) => (
                <li
                  key={`${group}-${i}`}
                  className="shrink-0 whitespace-nowrap px-20 text-sm sm:px-24 sm:text-base"
                >
                  {t(a.key)}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div> */}
<AnnouncementBar/>
      {/* Main bar + mega menu */}
      <div className="relative" onMouseLeave={hoverClose}>
        <div className="border-line bg-white">
          <div className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:h-16 lg:px-[6.3%]">
            {/* Left */}
            <div className="flex items-center">
              <button
                type="button"
                className={`${iconButton} -ml-1.5 md:hidden`}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                aria-controls={mobileId}
                onClick={() => setMobileOpen((o) => !o)}
              >
                {mobileOpen ? (
                  <X size={20} strokeWidth={1.5} />
                ) : (
                  <Menu size={20} strokeWidth={1.5} />
                )}
              </button>

              <nav aria-label="Primary" className="hidden md:block">
                <ul className="flex items-center gap-3.5 lg:gap-7">
                  {links.map((l) => (
                    <li
                      key={l.isGender ? `gender-${l.genderId}` : l.label}
                      onMouseEnter={
                        l.mega
                          ? hoverOpen
                          : () => setMega({ open: false, pinned: false })
                      }
                    >
                      {l.mega ? (
                        <button
                          type="button"
                          aria-expanded={mega.open}
                          aria-controls={megaId}
                          aria-haspopup="true"
                          onClick={toggleClick}
                          className={`${linkBase} py-5 ${
                            mega.open ? "text-terracotta" : ""
                          }`}
                        >
                          {getLinkLabel(l, t)}
                        </button>
                      ) : l.to ? (
                        <Link
                          to={l.to}
                          className={`${
                            isActiveLink(l) ? linkActive : linkBase
                          } block py-5`}
                        >
                          {getLinkLabel(l, t)}
                        </Link>
                      ) : (
                        <a href={l.href} className={`${linkBase} block py-5`}>
                          {getLinkLabel(l, t)}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Center: Logo */}
            <Link to="/" aria-label={storeName} className="justify-self-center">
              <img
                src={storeLogo}
                alt={storeName}
                className="h-8 w-auto object-contain"
              />
            </Link>

            {/* Right: Icons */}
            <div className="flex items-center justify-end gap-1 sm:gap-2.5">
              <Link to="/search" aria-label="Search" className={iconButton}>
                <Search size={18} strokeWidth={1.5} />
              </Link>

              {isAuthenticated ? (
                <Link to="/account" aria-label="Account" className={iconButton}>
                  <User size={18} strokeWidth={1.5} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={openAuth}
                  aria-label="Sign in"
                  className={iconButton}
                >
                  <User size={18} strokeWidth={1.5} />
                </button>
              )}

              <Link
                to="/cart"
                aria-label={`Shopping bag${cartCount ? `, ${cartCount} items` : ""}`}
                className={`${iconButton} relative -mr-1.5 md:mr-0`}
              >
                <ShoppingBag size={18} strokeWidth={1.5} />

                {cartCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f32970] px-1 text-[9px] font-medium leading-none text-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={
                  currentLanguage.startsWith("en")
                    ? "Switch to Arabic"
                    : "Switch to English"
                }
                className="inline-flex h-7 items-center px-1.5 text-[11px] font-medium tracking-wider text-neutral-600 transition-colors hover:text-neutral-950 active:scale-95"
              >
                {currentLanguage.startsWith("en") ? "AR" : "EN"}
              </button>
            </div>
          </div>
        </div>

        {mega.open && (
          <div className="hidden md:block">
            <MegaMenu id={megaId} />
          </div>
        )}

        {mobileOpen && (
          <MobileMenu
            id={mobileId}
            onClose={closeAll}
            isActiveLink={isActiveLink}
            links={links}
          />
        )}
      </div>
    </header>
  );
}
