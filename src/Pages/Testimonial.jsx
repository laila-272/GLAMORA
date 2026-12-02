import { useEffect, useRef, useState } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../Services/api.js";
import { useTranslation } from "react-i18next";

export default function TestimonialsSection() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith("ar");

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);
  const touchStartX = useRef(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError(false);

        const { data } = await api.get("/reviews");

        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  useEffect(() => {
    const updateCardsPerView = () => {
      if (window.innerWidth < 768) {
        setCardsPerView(1);
      } else {
        setCardsPerView(3);
      }
    };

    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);

    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const maxIndex = Math.max(0, reviews.length - cardsPerView);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }

    touchStartX.current = null;
  };

  const totalPages = Math.max(1, reviews.length - cardsPerView + 1);

  return (
    <section
      aria-labelledby="testimonials-title"
      className="overflow-hidden bg-white py-10 sm:py-12 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 md:px-10 lg:px-16 xl:px-[120px]">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="testimonials-title"
            className="font-serif text-[28px] leading-tight tracking-tight sm:text-3xl lg:text-[clamp(28px,2.7vw,40px)]"
          >
            {t("testimonialsTitle")}
          </h2>

          {!loading && !error && reviews.length > cardsPerView && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                aria-label={t("previousReviews")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d8bfc5] text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-30"
              >
                {isArabic ? (
                  <ChevronRight size={16} />
                ) : (
                  <ChevronLeft size={16} />
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex >= maxIndex}
                aria-label={t("nextReviews")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d8bfc5] text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-30"
              >
                {isArabic ? (
                  <ChevronLeft size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-ink/50">
            {t("loadingReviews")}
          </p>
        ) : error ? (
          <p className="py-12 text-center text-sm text-red-500">
            {t("loadReviewsError")}
          </p>
        ) : reviews.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink/50">
            {t("noReviews")}
          </p>
        ) : (
          <div className="mt-6 lg:mt-8">
            <div
              className="overflow-hidden"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <ul
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(${isArabic ? "" : "-"}${currentIndex * (100 / cardsPerView)}%)`,
                }}
              >
                {reviews.map((review, index) => (
                  <li
                    key={`${review.id}-${index}`}
                    style={{ width: `${100 / cardsPerView}%` }}
                    className="flex min-w-0 shrink-0 px-2 first:pl-0 last:pr-0 lg:px-3"
                  >
                    <figure className="flex min-h-[260px] w-full flex-1 flex-col border border-dashed border-[#d8bfc5] p-5 sm:min-h-[280px] sm:p-6 lg:min-h-[320px] lg:p-7 xl:p-8">
                      <div
                        className="flex shrink-0 gap-0.5"
                        role="img"
                        aria-label={t("starRating", {
                          rating: review.rating,
                        })}
                      >
                        {Array.from({
                          length: Math.max(
                            0,
                            Math.min(5, Number(review.rating) || 0),
                          ),
                        }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            strokeWidth={0}
                            fill="#C6A15B"
                            aria-hidden="true"
                          />
                        ))}
                      </div>

                      <blockquote className="mt-4 whitespace-pre-line break-words text-[16px] leading-relaxed text-ink sm:text-[17px] md:text-base lg:mt-6 lg:text-[clamp(16px,1.35vw,21px)]">
                        &ldquo;{review.comment}&rdquo;
                      </blockquote>

                      <figcaption className="mt-auto pt-6 text-[11px] font-medium uppercase leading-relaxed tracking-[0.06em] text-ink sm:text-xs">
                        {review.name} · {review.product}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>

            {reviews.length > cardsPerView && (
              <div className="mt-5 flex items-center justify-center gap-1.5">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={t("goToSlide", {
                      number: idx + 1,
                    })}
                    className={`h-1.5 rounded-full transition-all ${
                      currentIndex === idx ? "w-5 bg-ink" : "w-1.5 bg-[#d8bfc5]"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
