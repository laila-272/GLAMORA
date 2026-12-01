import { useEffect, useRef, useState } from "react";
import { Tag, Leaf, RotateCcw, Users, Gift, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import "../index.css";

import perfumes from "../assets/perfumes.png";
import perfumes1 from "../assets/perfumes1.png";
import perfume1 from "../assets/1.png";
import perfume2 from "../assets/2.png";
import perfume3 from "../assets/3.png";
import notes1 from "../assets/notes1.png";
import notes2 from "../assets/notes2.png";
import notes3 from "../assets/notes3.png";

import { useSettings } from "../Context/SettingsContext.jsx";

const IMAGE_BASE_URL =
  "https://gallant-lightyellow-raccoon-71.hostingersite.com/storage";

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

const highlights = [
  { icon: Tag, label: "storySizeLabel", value: "storySizeValue" },
  { icon: Leaf, label: "storyFamiliesLabel", value: "storyFamiliesValue" },
  { icon: RotateCcw, label: "storyReturnsLabel", value: "storyReturnsValue" },
];

const ideas = [
  {
    icon: Users,
    title: "storyIdea1Title",
    text: "storyIdea1Text",
  },
  {
    icon: Gift,
    title: "storyIdea2Title",
    text: "storyIdea2Text",
  },
  {
    icon: Clock,
    title: "storyIdea3Title",
    text: "storyIdea3Text",
  },
];

const notesImgs = [notes1, notes2, notes3];

const details = [
  {
    label: "storyDetail1Label",
    text: "storyDetail1Text",
    img: perfume3,
    alt: "Dior Sauvage",
  },
  {
    label: "storyDetail2Label",
    text: "storyDetail2Text",
    notes: true,
  },
  {
    label: "storyDetail3Label",
    text: "storyDetail3Text",
    img: perfume2,
    alt: "Dior J'adore",
  },
];

function Reveal({ children, delay = 0, variant = "up", className = "" }) {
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

  const baseClass = variant === "scale" ? "reveal-scale" : "reveal";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${baseClass} ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

function StoryImage({ path, fallback, alt, className }) {
  const [imageSrc, setImageSrc] = useState(getImageUrl(path) || fallback);

  useEffect(() => {
    setImageSrc(getImageUrl(path) || fallback);
  }, [path, fallback]);

  return (
    <img
      src={imageSrc}
      alt={alt}
      onError={() => {
        if (imageSrc !== fallback) {
          setImageSrc(fallback);
        }
      }}
      className={className}
    />
  );
}

// Navbar and Footer come from <Layout />, so they are not rendered here.
export default function OurStory() {
  const { t } = useTranslation();
  const { settings } = useSettings();

  const storySections = settings?.story_sections || [];

  console.log("Our Story Settings:", settings);
  console.log("Story Image Path:", storySections[0]?.image);
  console.log("Story Image URL:", getImageUrl(storySections[0]?.image));

  return (
    <main className="overflow-x-hidden text-[#2a1a1c]">
      {/* Iconic brands */}
      <section className="bg-[#fbf8f4]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-12 md:px-[7%] lg:grid-cols-[48fr_42fr] lg:gap-[8%] lg:py-[5.5%]">
          <div className="order-2 lg:order-1">
            <h1 className="animate-fade-up font-script text-[clamp(40px,4.6vw,84px)] leading-[1.05]">
              {storySections[0]?.title || (
                <>
                  {t("storyHeroTitleLine1")}
                  <br />
                  {t("storyHeroTitleLine2")}
                </>
              )}
            </h1>

            <p className="animate-fade-up delay-100 mt-6 max-w-[27em] text-[13px] leading-[1.6] md:text-[14px]">
              {storySections[0]?.content || t("storyHeroDescription")}
            </p>
          </div>

          <div className="animate-fade-up delay-200 order-1 overflow-hidden rounded-[40px] lg:order-2">
            <StoryImage
              path={storySections[0]?.image || settings?.cover_image}
              fallback={perfumes1}
              alt={t("storyHeroImageAlt")}
              className="aspect-[0.97/1] w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
        </div>
      </section>

      {/* Fragrance information */}
      <section className="bg-gradient-to-r from-[#efeff0] via-[#fbf8f9] to-[#fffafc]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-12 md:px-[7%] lg:grid-cols-[1fr_1.05fr] lg:gap-[6%] lg:py-[3.5%]">
          <Reveal variant="scale" className="overflow-hidden rounded-[45px]">
            <StoryImage
              path={storySections[1]?.image}
              fallback={perfumes}
              alt={t("storyFragranceImageAlt")}
              className="aspect-square w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </Reveal>

          <div>
            <Reveal>
              <h2 className="font-script text-[clamp(36px,3.9vw,72px)] leading-[1.25]">
                {storySections[1]?.title || (
                  <>
                    {t("storyFragranceTitleLine1")}
                    <br className="hidden md:block" />
                    {t("storyFragranceTitleLine2")}
                  </>
                )}
              </h2>

              <p className="mt-5 max-w-[34em] text-[13px] leading-[1.6] text-[#3a2a2d] md:text-[14px]">
                {storySections[1]?.content ||
                  t("storyFragranceDescription")}{" "}
              </p>
            </Reveal>

            <div className="mt-6 grid grid-cols-3 gap-4">
              {highlights.map(({ icon: Icon, label, value }, i) => (
                <Reveal key={label} delay={i * 110}>
                  <div className="font-mono-label flex items-center gap-1.5 text-[8px] uppercase tracking-wide text-[#8a3b2a] md:text-[9px]">
                    <Icon size={11} strokeWidth={1.5} className="shrink-0" />
                    <span>{t(label)}</span>
                  </div>

                  <p className="font-mono-label mt-2 text-[12px] md:text-[14px]">
                    {t(value)}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Many brands, one destination */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-6 px-6 py-12 md:grid-cols-2 md:gap-10 md:px-[7%] lg:py-[3.5%]">
          <Reveal>
            <h2 className="font-script text-[clamp(38px,4vw,72px)] leading-[1.1]">
              {t("storyDestinationTitleLine1")}
              <br />
              {t("storyDestinationTitleLine2")}
            </h2>
          </Reveal>

          <Reveal
            delay={140}
            className="max-w-[30em] text-[12px] leading-[1.45] text-[#2a1a1c] md:text-[13px]"
          >
            <p>{t("storyDestinationDescription")}</p>
            <p className="mt-4">{t("storyDestinationLine2")}</p>
            <p className="mt-4">{t("storyDestinationLine3")}</p>
          </Reveal>
        </div>
      </section>

      {/* Original. Imported. Thoughtfully selected. */}
      <section className="bg-[#fff6f8]">
        <div className="mx-auto max-w-[1440px] px-6 py-10 md:px-[7%] lg:py-[3.5%]">
          <Reveal>
            <p className="font-script text-[clamp(26px,2.7vw,50px)] leading-tight text-[#f4256b]">
              {t("storySelectionHeading")}
            </p>
          </Reveal>

          <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_1.15fr] lg:mt-12">
            <Reveal variant="scale" className="flex justify-center">
              <img
                src={perfume1}
                alt="Chanel Coco Mademoiselle"
                className="animate-float-slow h-[240px] w-auto object-contain md:h-[clamp(240px,20vw,340px)]"
              />
            </Reveal>

            <div>
              <Reveal>
                <h3 className="font-serif text-[clamp(28px,2.9vw,52px)] font-medium leading-[1.05] text-[#5a4a4d]">
                  {t("storyIdeasHeadingLine1")}
                  <br className="hidden lg:block" />
                  {t("storyIdeasHeadingLine2")}
                </h3>
              </Reveal>

              <ul className="mt-6 space-y-4">
                {ideas.map(({ icon: Icon, title, text }, i) => (
                  <Reveal key={title} delay={i * 120}>
                    <li className="group flex items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f4256b] text-[#f4256b] transition-colors duration-300 group-hover:bg-[#f4256b] group-hover:text-white">
                        <Icon size={12} strokeWidth={1.5} />
                      </span>

                      <div>
                        <p className="font-serif text-[17px] leading-tight">
                          {t(title)}
                        </p>

                        <p className="mt-1 text-[10px] text-[#6b5b5e]">
                          {t(text)}
                        </p>
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Details are the luxury */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-6 py-12 md:px-[7%] lg:py-[3.5%]">
          <Reveal>
            <h2 className="text-center font-script text-[clamp(30px,2.9vw,54px)] leading-tight">
              {t("storyDetailsHeading")}
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-12 sm:grid-cols-3 sm:gap-6 lg:mt-12">
            {details.map((d, i) => (
              <Reveal
                key={d.label}
                delay={i * 130}
                className="group mx-auto w-full max-w-[380px]"
              >
                <div className="flex h-[260px] items-center justify-center">
                  {d.notes ? (
                    <div className="flex h-full w-full flex-col gap-2.5">
                      {notesImgs.map((src, idx) => (
                        <div
                          key={idx}
                          className="min-h-0 flex-1 overflow-hidden"
                        >
                          <img
                            src={src}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <img
                      src={d.img}
                      alt={d.alt}
                      className="bottle-hover max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}
                </div>

                <p className="font-mono-label mt-5 text-[8px] uppercase tracking-wide text-[#f4256b]">
                  {t(d.label)}
                </p>

                <p className="mt-2 text-[10px] text-[#6b5b5e]">{t(d.text)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
