import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import "../Styles/Home.css";
import hero from "../assets/e/hero.png";
import Categories from "./Categories.jsx";
import TestimonialsSection from "./Testimonial.jsx";
import Newsletter from "../Components/Newsletter.jsx";
import womenImg from "../assets/e/01/women.png";
import menImg from "../assets/e/01/men.png";
import unisexImg from "../assets/e/01/uni.png";
import newImg from "../assets/e/01/new.png";
import giftImg from "../assets/e/01/gift.png";
import { useTranslation } from "react-i18next";
import { useSettings } from "../Context/SettingsContext.jsx";
import { getGenders } from "../Services/productService.js";
import { Link } from "react-router-dom";
const collections = [
  {
    img: womenImg,
    alt: "Jo Malone English Pear & Freesia",
    label: "collection1Label",
    title: "collection1Title",
    cta: "collection1Cta",
    href: "/shop?type=women",
  },
  {
    img: menImg,
    alt: "Dior Sauvage Eau de Parfum",
    label: "collection2Label",
    title: "collection2Title",
    cta: "collection2Cta",
    href: "/shop?type=men",
  },
  {
    img: giftImg,
    alt: "Chanel Chance Eau Tendre",
    label: "collection3Label",
    title: "collection3Title",
    cta: "collection3Cta",
    href: "/shop?filter=gifts",
  },
];

const marquee = [
  "marqueeFreeDelivery",
  "marqueeFreeDelivery",
  "marqueePerfumes",
  "marqueeEasyReturns",
  "marqueeExamplePrices",
];

const STORAGE_BASE_URL =
  "https://verdant-olive-crow-31.hostingersite.com/storage/";

const getStorageImage = (path) => (path ? `${STORAGE_BASE_URL}${path}` : "");

// Reusable Scroll Reveal Component
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const storySections = settings?.story_sections || [];
  const notesSection = storySections.find(
    (section) => section.type === "notes",
  );
  const darkSection = storySections.find((section) => section.type === "dark");
  const notesItems = Array.isArray(notesSection?.items)
    ? notesSection.items
    : [];
  const [genders, setGenders] = useState([]);

  useEffect(() => {
    const fetchGenders = async () => {
      try {
        const data = await getGenders();
        setGenders(data);
      } catch (error) {
        console.error("Failed to fetch genders:", error);
      }
    };

    fetchGenders();
  }, []);
  return (
    <main className="overflow-x-hidden text-[#2a1a1c]">
      {/* Hero */}
      <section
        className="
          relative isolate flex min-h-[475px] items-start
          overflow-hidden bg-[#fff7f8]
          sm:min-h-[500px]
          md:min-h-[540px] md:items-center
          lg:aspect-[2.38/1] lg:min-h-0
        "
      >
        {/* Animated Background Layer */}
        <div
          className={`
  animate-hero-bg
  ${i18n.language.startsWith("ar") ? "hero-bg-ar" : ""}
  absolute inset-0 -z-10 bg-cover bg-[position:right_center]
  after:pointer-events-none after:absolute after:inset-0
  after:bg-[linear-gradient(90deg,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.55)_40%,rgba(0,0,0,0.4)_100%)]
  md:bg-center md:after:content-none
`}
          style={{
            backgroundImage: `url(${
              settings?.cover_image
                ? getStorageImage(settings.cover_image)
                : hero
            })`,
          }}
        />

        <div
          className="
            relative z-10 mx-auto w-full max-w-[1945px]
            px-[30px] pt-[55px] pb-6
            sm:px-10 sm:pt-12
            md:px-[7.5%] md:py-0
          "
        >
          <div className="relative z-10 w-full md:max-w-[500px] lg:max-w-[46%]">
            <h1
              className="
                animate-fade-up font-script text-[clamp(50px,11.8vw,62px)]
                leading-[0.98] tracking-[-0.025em]
                md:text-[clamp(70px,8vw,130px)]
                md:leading-[0.95]
              "
            >
              {t("heroTitleLine1")}
              <br />
              <span className="ml-[0.25em]">{t("heroTitleLine2")}</span>
            </h1>

            <p
              className="
                animate-fade-up delay-100 mt-[22px] max-w-[430px]
                text-[18px] leading-[1.6]
                sm:text-[19px]
                md:mt-4 md:text-[15px] md:leading-relaxed
                lg:text-[clamp(13px,1.05vw,18px)]
              "
            >
              {settings?.tagline || t("heroDescription")}
            </p>

            <div
              className="
                animate-fade-up delay-200 mt-[38px] flex flex-col gap-3
                sm:mt-8
                md:flex-row md:flex-wrap
              "
            >
              <a
                href="/shop?filter=new"
                className="
                  flex h-[64px] w-full items-center justify-center
                  rounded-full bg-[#f4256b] px-6
                  text-[16px] font-semibold text-white
                  transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md
                  md:h-11 md:w-auto md:px-6 md:text-[13px]
                "
              >
                {t("shopNewArrivals")}
              </a>

              <a
                href="/shop"
                className="
                  flex h-[36px] w-full items-center justify-center
                  text-[16px] font-medium text-[#f4256b]
                  transition-all duration-300 hover:-translate-y-0.5 hover:opacity-80
                  md:h-10 md:w-auto md:rounded-full
                  md:border md:border-[#e6d6da]
                  md:bg-white/90 md:px-6 md:text-[13px]
                  md:text-[#2a1a1c]
                "
              >
                {t("exploreEdit")}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      {/* <div className="flex h-9 items-center overflow-hidden bg-[#f59ac0] sm:h-10">
        <div className="marquee-track flex shrink-0 whitespace-nowrap text-[10px] font-medium uppercase tracking-wider sm:text-[11px]">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="flex shrink-0 items-center"
              aria-hidden={k === 1}
            >
              {marquee.map((m, i) => (
                <span key={i} className="px-8 sm:px-12 md:px-16">
                  {t(m)}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div> */}

      {/* Categories */}
      {/* Categories */}
      <section className="bg-white px-5 py-10 sm:px-8 md:py-12">
        <div className="mx-auto grid max-w-[1300px] grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-3">
          {genders.map((gender, idx) => (
            <Reveal key={gender.id} delay={idx * 90}>
              <Link
                to={`/genders/${gender.id}`}
                className="group flex flex-col items-center"
              >
                <div className="flex h-[160px] w-full items-center justify-center sm:h-[200px] md:h-[240px]">
                  <img
                    src={gender.image}
                    alt={gender.name}
                    className="bottle-hover h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <span className="mt-3 font-serif text-[15px] transition-colors duration-300 group-hover:text-[#f4256b] sm:mt-4 sm:text-[16px]">
                  {t(gender.name.toLowerCase(), {
                    defaultValue: gender.name,
                  })}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Discover the notes */}
      {notesSection && (
        <section className="bg-[#fff1f6] px-5 py-12 sm:px-8 md:px-[7.5%] md:py-16">
          <div className="mx-auto grid max-w-[1945px] items-center gap-8 md:grid-cols-[1fr_1.05fr] md:gap-12">
            <Reveal>
              <h2 className="font-script text-[clamp(38px,5.2vw,96px)] leading-[0.95]">
                {notesSection.title}
              </h2>

              {notesSection.description && (
                <p className="mt-5 max-w-[28em] text-[13px] leading-relaxed sm:text-[14px]">
                  {notesSection.description}
                </p>
              )}

              <a
                href="/our-story"
                className="group mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium underline underline-offset-4 sm:text-[13px]"
              >
                {t("readOurStory")}{" "}
                <ArrowRight
                  size={13}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            </Reveal>

            <div className="flex flex-col gap-4 sm:gap-6 lg:gap-8">
              {notesItems.map((item, index) => (
                <Reveal key={`${item.name}-${index}`} delay={index * 120}>
                  <div className="overflow-hidden rounded-sm">
                    {item.image && (
                      <img
                        src={getStorageImage(item.image)}
                        alt={item.name || notesSection.title}
                        className="aspect-[3.6/1] w-full object-cover transition-transform duration-700 ease-out hover:scale-105 sm:aspect-[4.8/1] lg:aspect-[5.6/1]"
                        loading="lazy"
                      />
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {notesItems.length > 0 && (
            <div className="mx-auto mt-10 grid max-w-[1945px] gap-6 sm:grid-cols-3 md:mt-16 md:gap-8">
              {notesItems.map((item, index) => (
                <Reveal
                  key={`${item.name}-${index}`}
                  delay={index * 100}
                  className="border-t border-[#f3d4e0] pt-4 sm:border-none sm:pt-0"
                >
                  <h3 className="text-[13px] font-semibold sm:text-[14px]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 max-w-[28em] text-[12px] leading-relaxed text-[#4f383b] sm:text-[13px]">
                    {item.description}
                  </p>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      )}

      <Categories />

      {/* Secondary Banner (After dark) */}
      {darkSection && (
        <section
          className="
            relative isolate flex min-h-[440px] items-center overflow-hidden
            bg-[#fdf3f6]
            sm:min-h-[500px]
            lg:aspect-[2.38/1] lg:min-h-0
          "
        >
          {/* Background Image Layer */}
          <div
            className="absolute inset-0 z-0 bg-cover bg-[position:70%_center] md:bg-center"
            style={{
              backgroundImage: darkSection.image
                ? `url(${getStorageImage(darkSection.image)})`
                : "none",
              transform: `scaleX(${i18n.language.startsWith("ar") ? -1 : 1})`,
            }}
          />

          {/* Gradient Overlay */}
          <div
            className="
              pointer-events-none absolute inset-0 z-[1]
              bg-[linear-gradient(90deg,rgba(253,243,246,0.88)_0%,rgba(253,243,246,0.62)_45%,rgba(253,243,246,0.08)_100%)]
              md:hidden
            "
          />

          {/* Banner Content */}
          <div
            className="
              relative z-10 mx-auto w-full max-w-[1945px]
              px-5 pb-16 pt-16
              sm:px-8 sm:pb-16 sm:pt-20
              md:px-[7.5%] md:py-0
            "
          >
            <div className="max-w-[480px] sm:max-w-[540px] lg:max-w-[46%]">
              <h2
                className="
                  font-script text-[clamp(50px,11.8vw,66px)]
                  leading-[0.98]
                  md:text-[clamp(42px,6.4vw,118px)]
                  md:leading-[0.95]
                "
              >
                {darkSection.title}
              </h2>

              {darkSection.description && (
                <p
                  className="
                    mt-4 max-w-[26em]
                    text-[13px] leading-relaxed
                    sm:text-[15px]
                    lg:text-[clamp(13px,1.05vw,18px)] lg:leading-snug
                  "
                >
                  {darkSection.description}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="/shop?filter=new"
                  className="
                    rounded-full bg-[#f4256b]
                    px-6 py-3 text-center
                    text-[13px] font-semibold text-white
                    transition-all duration-300
                    hover:-translate-y-0.5 hover:opacity-90
                    sm:py-2.5
                    lg:text-[clamp(12px,0.9vw,15px)]
                  "
                >
                  {t("bannerButton")}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Collections */}
      {/* Collections */}
      <section className="bg-[#f8f4f0] px-5 py-12 sm:px-8 md:px-10 md:py-16">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
          {genders.map((gender, idx) => (
            <Reveal key={gender.id} delay={idx * 130}>
              <Link
                to={`/genders/${gender.id}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="flex h-[240px] w-full items-end justify-center sm:h-[270px] lg:h-[300px]">
                  <img
                    src={gender.image}
                    alt={gender.name}
                    className="bottle-hover max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <span className="font-mono-label mt-3 text-[10px] uppercase tracking-[0.08em] text-[#6d5457]">
                  {t(gender.name.toLowerCase(), {
                    defaultValue: gender.name,
                  })}
                </span>

                <span className="font-script mt-1 text-[26px] leading-tight sm:text-[28px]">
                  {t("exploreEdit")}
                </span>

                <span className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-medium underline underline-offset-4">
                  {t("shopNow")}
                  <span
                    className={`inline-block transition-transform duration-300 ${
                      i18n.language.startsWith("ar")
                        ? "group-hover:-translate-x-1"
                        : "group-hover:translate-x-1"
                    }`}
                  >
                    {i18n.language.startsWith("ar") ? "←" : "→"}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <TestimonialsSection />
      <Newsletter />
    </main>
  );
}
