import { useEffect, useRef, useState } from "react";
import { Tag, Leaf, RotateCcw, Users, Gift, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import "../index.css";

import { useSettings } from "../Context/SettingsContext.jsx";

const IMAGE_BASE_URL =
  "https://verdant-olive-crow-31.hostingersite.com/storage";

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

const highlightIcons = [Tag, Leaf, RotateCcw];
const ideaIcons = [Users, Gift, Clock];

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

function StoryImage({ path, alt, className }) {
  const imageUrl = getImageUrl(path);

  if (!imageUrl) return null;

  return <img src={imageUrl} alt={alt || ""} className={className} />;
}

// Navbar and Footer come from <Layout />, so they are not rendered here.
export default function OurStory() {
  const { t } = useTranslation();
  const { settings } = useSettings();

  const storySections = settings?.story_sections || [];

  // Get each section by its API key.
  const storySection = storySections.find(
    (section) => section.key === "story_2",
  );

  const selectionSection = storySections.find(
    (section) => section.key === "selection_2",
  );

  const destinationSection = storySections.find(
    (section) => section.key === "destination_2",
  );

  const ideasSection = storySections.find(
    (section) => section.key === "ideas_2",
  );

  const detailsSection = storySections.find(
    (section) => section.key === "details_2",
  );

  const selectionItems = selectionSection?.items || [];
  const ideaItems = ideasSection?.items || [];
  const detailItems = detailsSection?.items || [];
  const destinationDescriptions = destinationSection?.descriptions || [];

  return (
    <main className="overflow-x-hidden text-[#2a1a1c]">
      {/* Iconic brands */}
      <section className="bg-[#fbf8f4]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-12 md:px-[7%] lg:grid-cols-[48fr_42fr] lg:gap-[8%] lg:py-[5.5%]">
          <div className="order-2 lg:order-1">
            <h1 className="animate-fade-up font-script text-[clamp(40px,4.6vw,84px)] leading-[1.05]">
              {storySection?.title}
            </h1>

            <p className="animate-fade-up delay-100 mt-6 max-w-[27em] text-[13px] leading-[1.6] md:text-[14px]">
              {storySection?.description}
            </p>
          </div>

          <div className="animate-fade-up delay-200 order-1 overflow-hidden rounded-[40px] lg:order-2">
            <StoryImage
              path={storySection?.image}
              alt={storySection?.title}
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
              path={selectionSection?.image}
              alt={selectionSection?.title}
              className="aspect-square w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </Reveal>

          <div>
            <Reveal>
              <h2 className="font-script text-[clamp(36px,3.9vw,72px)] leading-[1.25]">
                {selectionSection?.title}
              </h2>

              <p className="mt-5 max-w-[34em] text-[13px] leading-[1.6] text-[#3a2a2d] md:text-[14px]">
                {selectionSection?.description}
              </p>
            </Reveal>

            <div className="mt-6 grid grid-cols-3 gap-4">
              {selectionItems.map((item, i) => {
                const Icon = highlightIcons[i % highlightIcons.length];

                return (
                  <Reveal key={`${item.name}-${i}`} delay={i * 110}>
                    <div className="font-mono-label flex items-center gap-1.5 text-[8px] uppercase tracking-wide text-[#8a3b2a] md:text-[9px]">
                      <Icon size={11} strokeWidth={1.5} className="shrink-0" />
                      <span>{item.name}</span>
                    </div>

                    <p className="font-mono-label mt-2 text-[12px] md:text-[14px]">
                      {item.description}
                    </p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Many brands, one destination */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-6 px-6 py-12 md:grid-cols-2 md:gap-10 md:px-[7%] lg:py-[3.5%]">
          <Reveal>
            <h2 className="font-script text-[clamp(38px,4vw,72px)] leading-[1.1]">
              {destinationSection?.title}
            </h2>
          </Reveal>

          <Reveal
            delay={140}
            className="max-w-[30em] text-[12px] leading-[1.45] text-[#2a1a1c] md:text-[13px]"
          >
            {destinationDescriptions.map((description, i) => (
              <p key={i} className={i > 0 ? "mt-4" : ""}>
                {description}
              </p>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Original. Imported. Carefully Curated. */}
      <section className="bg-[#fff6f8]">
        <div className="mx-auto max-w-[1440px] px-6 py-10 md:px-[7%] lg:py-[3.5%]">
          <Reveal>
            <p className="font-script text-[clamp(26px,2.7vw,50px)] leading-tight text-[#f4256b]">
              {ideasSection?.title}
            </p>

            <p className="mt-3 max-w-[34em] text-[12px] text-[#6b5b5e] md:text-[13px]">
              {ideasSection?.description}
            </p>
          </Reveal>

          <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_1.15fr] lg:mt-12">
            <Reveal variant="scale" className="flex justify-center">
              <StoryImage
                path={ideasSection?.image}
                alt={ideasSection?.title}
                className="h-[240px] w-auto object-contain md:h-[clamp(240px,20vw,340px)]"
              />
            </Reveal>

            <div>
              <Reveal>
                <h3 className="font-serif text-[clamp(28px,2.9vw,52px)] font-medium leading-[1.05] text-[#5a4a4d]">
                  {ideasSection?.title}
                </h3>
              </Reveal>

              <ul className="mt-6 space-y-4">
                {ideaItems.map((item, i) => {
                  const Icon = ideaIcons[i % ideaIcons.length];

                  return (
                    <Reveal key={`${item.name}-${i}`} delay={i * 120}>
                      <li className="group flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f4256b] text-[#f4256b] transition-colors duration-300 group-hover:bg-[#f4256b] group-hover:text-white">
                          <Icon size={12} strokeWidth={1.5} />
                        </span>

                        <div>
                          <p className="font-serif text-[17px] leading-tight">
                            {item.name}
                          </p>

                          <p className="mt-1 text-[10px] text-[#6b5b5e]">
                            {item.description}
                          </p>
                        </div>
                      </li>
                    </Reveal>
                  );
                })}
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
              {detailsSection?.title}
            </h2>

            {detailsSection?.description && (
              <p className="mt-3 text-center text-[12px] text-[#6b5b5e]">
                {detailsSection.description}
              </p>
            )}
          </Reveal>

          <div className="mt-8 grid gap-12 sm:grid-cols-3 sm:gap-6 lg:mt-12">
            {detailItems.map((item, i) => (
              <Reveal
                key={`${item.name}-${i}`}
                delay={i * 130}
                className="group mx-auto w-full max-w-[380px]"
              >
                <div className="flex h-[260px] items-center justify-center overflow-hidden">
                  <StoryImage
                    path={item.image}
                    alt={item.name}
                    className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <p className="font-mono-label mt-5 text-[8px] uppercase tracking-wide text-[#f4256b]">
                  {item.name}
                </p>

                <p className="mt-2 text-[10px] text-[#6b5b5e]">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
