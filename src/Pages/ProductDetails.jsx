import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Heart,
  Minus,
  Plus,
  Share2,
  Star,
  CheckCircle2,
  ShoppingBag,
  AlertCircle,
} from "lucide-react";

import { getProducts } from "../Services/productService.js";
import api from "../Services/api.js";
import { useCart } from "../Context/CartContext";
import { useAccount } from "../Context/AccountContext.jsx";
import ProductPrice from "./ProductPrice.jsx";

const IMAGE_BASE_URL = "https://verdant-olive-crow-31.hostingersite.com";

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

const TABS = ["notes", "brand", "care"];

const formatReviewDate = (date, language) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString(
    language === "ar" ? "ar-EG" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );
};

function ProductReviews({ product }) {
  const { i18n } = useTranslation();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const sliderRef = useRef(null);

  const slideReviews = (direction) => {
    const slider = sliderRef.current;
    if (!slider) return;

    const firstCard = slider.querySelector("article");
    if (!firstCard) return;

    const sliderStyles = window.getComputedStyle(slider);
    const gap = Number.parseFloat(sliderStyles.columnGap) || 0;
    const cardWidth = firstCard.getBoundingClientRect().width + gap;

    slider.scrollBy({
      left: direction * cardWidth,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (reviews.length < 2) return;

    const slider = sliderRef.current;
    if (!slider) return;

    const autoSlide = window.setInterval(() => {
      const firstCard = slider.querySelector("article");
      if (!firstCard) return;

      const sliderStyles = window.getComputedStyle(slider);
      const gap = Number.parseFloat(sliderStyles.columnGap) || 0;
      const cardWidth = firstCard.getBoundingClientRect().width + gap;

      slider.scrollBy({
        left: cardWidth,
        behavior: "smooth",
      });
    }, 5000);

    return () => window.clearInterval(autoSlide);
  }, [reviews.length]);

  const handleReviewsScroll = () => {
    const slider = sliderRef.current;
    if (!slider || reviews.length < 2) return;

    const halfWidth = slider.scrollWidth / 2;

    if (slider.scrollLeft >= halfWidth) {
      slider.scrollLeft -= halfWidth;
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/reviews");

        const responseData = response.data;

        const allReviews = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData?.data)
            ? responseData.data
            : Array.isArray(responseData?.reviews)
              ? responseData.reviews
              : Array.isArray(responseData?.data?.data)
                ? responseData.data.data
                : [];

        const productReviews = allReviews.filter((review) => {
          const reviewProductId = review.product_id ?? review.product?.id;

          if (reviewProductId != null) {
            return String(reviewProductId) === String(product.id);
          }

          const reviewProductName =
            typeof review.product === "string"
              ? review.product
              : review.product?.name || review.product_name;

          return (
            reviewProductName?.trim().toLowerCase() ===
            product.name?.trim().toLowerCase()
          );
        });

        if (!cancelled) {
          setReviews(productReviews);
        }
      } catch (err) {
        console.error("Failed to fetch product reviews:", err);

        if (!cancelled) {
          setError("Unable to load reviews. Please try again later.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [product.id, product.name]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0,
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  return (
    <section className="mt-12 border-t border-[#eae7e9] pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-[26px] font-medium leading-tight">
            Customer Reviews
          </h2>

          <p className="mt-2 text-[11px] text-[#888087]">
            What customers say about {product.name}
          </p>
        </div>

        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <Star size={17} fill="#f72568" className="text-[#f72568]" />

            <span className="text-[17px] font-semibold">{averageRating}</span>

            <span className="text-[10px] text-[#888087]">
              ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-10 text-center text-[11px] text-[#888087]">
          Loading reviews...
        </div>
      ) : error ? (
        <p role="alert" className="py-8 text-center text-[11px] text-[#f72568]">
          {error}
        </p>
      ) : reviews.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-[#fff5f8] px-5 py-10 text-center">
          <Star
            size={25}
            strokeWidth={1.2}
            className="mx-auto text-[#d7a5b6]"
          />

          <p className="mt-3 font-serif text-[18px]">No Reviews Yet</p>

          <p className="mt-2 text-[11px] text-[#888087]">
            Be the first to share your experience with this fragrance.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="mb-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => slideReviews(-1)}
              aria-label="Previous reviews"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#eae7e9] text-[#292329] transition-colors hover:border-[#f72568] hover:text-[#f72568]"
            >
              <span aria-hidden="true">←</span>
            </button>

            <button
              type="button"
              onClick={() => slideReviews(1)}
              aria-label="Next reviews"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#eae7e9] text-[#292329] transition-colors hover:border-[#f72568] hover:text-[#f72568]"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div
            ref={sliderRef}
            dir="ltr"
            onScroll={handleReviewsScroll}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:w-0"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {[...reviews, ...reviews].map((review, index) => {
              const customerName =
                review.name ||
                review.user?.name ||
                review.customer_name ||
                "Customer";

              return (
                <article
                  key={`${review.id}-${index}`}
                  dir={i18n.language?.startsWith("ar") ? "rtl" : "ltr"}
                  className="w-[85%] min-w-[85%] snap-start rounded-2xl border border-[#f1e8ec] bg-white p-5 sm:w-[60%] sm:min-w-[60%] lg:w-[calc(50%-8px)] lg:min-w-[calc(50%-8px)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-semibold text-[#292329]">
                        {customerName}
                      </p>

                      <p className="mt-1 text-[9px] text-[#888087]">
                        {formatReviewDate(review.created_at, i18n.language)}
                      </p>
                    </div>

                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          size={13}
                          strokeWidth={1.5}
                          fill={
                            index < Number(review.rating)
                              ? "#f72568"
                              : "transparent"
                          }
                          className={
                            index < Number(review.rating)
                              ? "text-[#f72568]"
                              : "text-[#d8cdd2]"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 text-[11px] leading-[1.8] text-[#4a424a]">
                    {review.comment}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default function ProductDetails() {
  const { t } = useTranslation();
  const { productId } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);

        // Keep the existing products request so inactive products
        // continue to display exactly as before.
        const products = await getProducts();

        const foundProduct = products.find(
          (item) => String(item.id) === String(productId),
        );

        if (!foundProduct) {
          if (!cancelled) {
            setError(t("productDetails.productNotFound"));
          }
          return;
        }

        // Try to get the latest product details, including stock.
        // If this request fails, keep displaying the product
        // returned by getProducts instead of showing a load error.
        let finalProduct = foundProduct;

        try {
          const detailsResponse = await api.get(`/products/${productId}`);

          const detailsProduct =
            detailsResponse.data?.data?.product ||
            detailsResponse.data?.data ||
            detailsResponse.data?.product ||
            detailsResponse.data;

          if (
            detailsProduct &&
            String(detailsProduct.id) === String(productId)
          ) {
            finalProduct = {
              ...foundProduct,
              ...detailsProduct,
            };
          }
        } catch (detailsError) {
          console.warn(
            "Could not fetch additional product details:",
            detailsError,
          );
        }

        if (!cancelled) {
          setProduct(finalProduct);
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);

        if (!cancelled) {
          setError(t("productDetails.loadError"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [productId, t]);

  if (loading) {
    return (
      <main className="mx-auto max-w-[1240px] px-6 py-16 text-center">
        {t("productDetails.loading")}
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-[1240px] px-6 py-16 text-center">
        <p className="font-serif text-2xl">
          {error || t("productDetails.productNotFound")}
        </p>

        <Link
          to="/shop"
          className="mt-3 inline-block text-[12px] text-[#f32970] underline"
        >
          {t("productDetails.backToShop")}
        </Link>
      </main>
    );
  }

  return <Details key={product.id} product={product} />;
}

function Details({ product: p }) {
  const { t, i18n } = useTranslation();

  const isArabic = i18n.language?.startsWith("ar");

  // Check stock only when the backend actually sends a valid stock value.
  const hasStock =
    p.stock !== undefined &&
    p.stock !== null &&
    p.stock !== "" &&
    Number.isFinite(Number(p.stock));

  const stock = hasStock ? Math.max(0, Number(p.stock)) : null;

  // Keep the existing inactive behavior and add the stock condition.
  const isSoldOut = p.is_active === false || (hasStock && stock <= 0);

  const images = Array.isArray(p.images) ? p.images : [];

  const gallery = images
    .filter((image) => image.is_active)
    .sort((a, b) => {
      if (a.purpose === "main") return -1;
      if (b.purpose === "main") return 1;
      return 0;
    });

  const ingredients = Array.isArray(p.ingredients)
    ? [...p.ingredients].sort(
        (a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0),
      )
    : [];

  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("notes");
  const [notice, setNotice] = useState("");
  const [added, setAdded] = useState(false);

  const { isSaved, toggleSaved } = useAccount();
  const wish = isSaved(p.id);

  const { addToCart: addLine, cartItems } = useCart();
  const navigate = useNavigate();

  // Get the quantity of this product already in the cart.
  const existingCartItem = cartItems.find(
    (item) => String(item.product_id) === String(p.id),
  );

  const alreadyInCartQty = Number(existingCartItem?.qty) || 0;

  // Calculate how many additional pieces can still be added.
  const remainingStock = hasStock
    ? Math.max(0, stock - alreadyInCartQty)
    : null;

  const categoryLabel = typeof p.type === "string" ? p.type : "";

  const circleBtn =
    "flex h-9 w-9 items-center justify-center rounded-full border border-[#eae7e9] text-[#292329] transition-colors hover:border-[#f32970] hover:text-[#f32970]";

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice("");
      setAdded(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [notice]);

 const showStockLimitMessage = () => {
   setNotice(
     t("productDetails.stockLimit", {
       stock,
       alreadyInCart: alreadyInCartQty,
       remaining: remainingStock,
     }),
   );
   setAdded(false);
 };

  const increaseQuantity = () => {
    if (hasStock && qty >= remainingStock) {
      showStockLimitMessage();
      return;
    }

    setNotice("");
    setAdded(false);

    setQty((currentQty) =>
      hasStock ? Math.min(currentQty + 1, remainingStock) : currentQty + 1,
    );
  };

  const addToCart = async () => {
    if (isSoldOut) return;

    if (hasStock && qty > remainingStock) {
      showStockLimitMessage();
      return;
    }

    setNotice("");
    setAdded(false);

    const addedSuccessfully = await addLine(p.id, {
      qty,
      stock,
    });

    if (!addedSuccessfully) {
      // Recheck the cart in case its quantity changed.
      setNotice(
        t("productDetails.stockOrAddError", {
          stock,
        }),
      );
      return;
    }

    setNotice(
      t("productDetails.addedToBag", {
        qty,
        name: p.name,
      }),
    );
    setAdded(true);
  };

  const buyNow = async () => {
    if (isSoldOut) return;

    if (hasStock && qty > remainingStock) {
      showStockLimitMessage();
      return;
    }

    setNotice("");
    setAdded(false);

    const addedSuccessfully = await addLine(p.id, {
      qty,
      stock,
    });

    if (addedSuccessfully) {
      navigate("/checkout");
    } else {
      setNotice(
        t("productDetails.stockOrAddError", {
          stock,
        }),
      );
    }
  };

  const share = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: p.name,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setNotice(t("productDetails.linkCopied"));
        setAdded(false);
      }
    } catch {
      // Share dismissed.
    }
  };

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-16 pt-3 text-[#292329] md:px-6">
      <nav
        className="text-[10px] text-[#888087]"
        aria-label={t("productDetails.breadcrumb")}
      >
        <Link to="/" className="hover:underline">
          {t("productDetails.home")}
        </Link>

        {categoryLabel && (
          <>
            {" / "}
            <Link
              to={`/shop?type=${encodeURIComponent(categoryLabel.toLowerCase())}`}
              className="hover:underline"
            >
              {categoryLabel}
            </Link>
          </>
        )}

        {" / "}
        <span>{p.name}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="relative flex h-[360px] items-center justify-center md:h-[clamp(420px,42vw,620px)]">
            {gallery[active]?.path && (
              <img
                src={getImageUrl(gallery[active].path)}
                alt={gallery[active].alt_text ?? p.name}
                className={`max-h-full max-w-full object-contain transition-all duration-300 ${
                  isSoldOut ? "opacity-50" : ""
                }`}
              />
            )}

            {isSoldOut && (
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#f0d5e0] bg-[#faedf2]/95 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#a8798e] shadow-sm">
                {t("productDetails.soldOut")}
              </span>
            )}
          </div>

          <div className="mt-4 flex items-end gap-3">
            {gallery.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={t("productDetails.viewImage", {
                  number: index + 1,
                })}
                aria-pressed={index === active}
                className={`flex aspect-[0.88/1] w-[64px] items-center justify-center rounded-xl border bg-white p-1.5 md:w-[84px] ${
                  index === active ? "border-[#f32970]" : "border-[#eae7e9]"
                }`}
              >
                <img
                  src={getImageUrl(image.path)}
                  alt={image.alt_text ?? p.name}
                  className="max-h-full max-w-full object-contain"
                />
              </button>
            ))}

            <span className="ml-auto text-[8px] text-[#888087]">
              {p.brand?.name}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="max-w-[460px]">
          <h1 className="font-serif text-[34px] font-medium leading-tight md:text-[40px]">
            {p.name}
          </h1>

          <ProductPrice
            originalPrice={p.original_price}
            salePrice={p.sale_price}
            className="mt-3"
          />

          <p className="mt-4 text-[12px] leading-[1.55] text-[#3a323a]">
            {p.description}
          </p>

          <hr className="my-5 border-[#eae7e9]" />

          <p className="text-[10px]">
            {t("productDetails.family")}:{" "}
            {p.family?.name || t("productDetails.notAvailable")}
          </p>

          <p className="mt-5 text-[10px]">
            {t("productDetails.volume")}:{" "}
            {p.size || t("productDetails.notAvailable")}
          </p>

          <p className="mt-5 text-[10px]">
            {t("productDetails.type")}:{" "}
            {categoryLabel || t("productDetails.notAvailable")}
          </p>

          <p className="mt-5 text-[10px]">
            {t("stock")}: {stock ?? "N/A"}
          </p>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex h-9 w-[104px] items-center justify-between rounded-full border border-[#eae7e9] px-3">
              <button
                type="button"
                aria-label={t("productDetails.decreaseQuantity")}
                disabled={isSoldOut}
                onClick={() => {
                  setQty((q) => Math.max(1, q - 1));
                  setNotice("");
                  setAdded(false);
                }}
              >
                <Minus size={11} />
              </button>

              <span className="text-[12px]" aria-live="polite">
                {qty}
              </span>

              <button
                type="button"
                aria-label={t("productDetails.increaseQuantity")}
                disabled={isSoldOut}
                onClick={increaseQuantity}
              >
                <Plus size={11} />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                aria-label={t("productDetails.wishlist")}
                aria-pressed={wish}
                onClick={() => toggleSaved(p.id)}
                className={circleBtn}
              >
                <Heart
                  size={13}
                  className={wish ? "fill-[#f32970] text-[#f32970]" : ""}
                />
              </button>

              <button
                type="button"
                aria-label={t("productDetails.share")}
                onClick={share}
                className={circleBtn}
              >
                <Share2 size={13} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={addToCart}
            disabled={isSoldOut}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#292329] bg-white text-[10px] font-semibold uppercase tracking-[1.5px] text-[#292329] transition-all duration-300 hover:border-[#f32970] hover:bg-[#fff7fa] hover:text-[#f32970] disabled:cursor-not-allowed disabled:border-[#eae7e9] disabled:bg-[#f5f3f4] disabled:text-[#888087] disabled:hover:border-[#eae7e9] disabled:hover:bg-[#f5f3f4] disabled:hover:text-[#888087]"
          >
            <ShoppingBag size={15} strokeWidth={1.6} />
            {t("productDetails.addToCart")}
          </button>

          <button
            type="button"
            onClick={buyNow}
            disabled={isSoldOut}
            className="mt-2.5 h-11 w-full rounded-full bg-[#f32970] text-[10px] font-semibold uppercase tracking-[1.5px] text-white transition-all duration-300 hover:bg-[#d91e60] disabled:cursor-not-allowed disabled:bg-[#bdb8bb] disabled:hover:bg-[#bdb8bb]"
          >
            {t("productDetails.buyNow")}
          </button>

          {/* Add to Cart Feedback */}
          {notice && (
            <div
              role="status"
              aria-live="polite"
              dir={isArabic ? "rtl" : "ltr"}
              className={`mt-4 flex items-center gap-3 rounded-2xl border p-4 shadow-[0_5px_20px_rgba(41,35,41,0.04)] animate-[fadeIn_0.3s_ease-out] ${
                added
                  ? "border-[#eadde3] bg-[#fff8fa]"
                  : "border-[#f3d5df] bg-[#fff5f8]"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  added ? "bg-[#f5e7ed]" : "bg-[#fce5ed]"
                }`}
              >
                {added ? (
                  <CheckCircle2
                    size={21}
                    strokeWidth={1.6}
                    className="text-[#bd7893]"
                  />
                ) : (
                  <AlertCircle
                    size={20}
                    strokeWidth={1.6}
                    className="text-[#f32970]"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#292329]">
                  {added
                    ? isArabic
                      ? "تمت الإضافة إلى حقيبتك بنجاح"
                      : "Successfully added to your bag"
                    : isArabic
                      ? "تعذرت إضافة المنتج"
                      : "Unable to add this item"}
                </p>

                <p className="mt-1 text-[10px] leading-[1.7] text-[#887b83]">
                  {notice}
                </p>
              </div>

              {added && (
                <Link
                  to="/cart"
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#292329] px-3 py-2 text-[9px] font-medium text-white transition-colors hover:bg-[#f32970]"
                >
                  <ShoppingBag size={12} />
                  {t("productDetails.viewCart")}
                </Link>
              )}
            </div>
          )}

          <hr className="my-4 border-[#eae7e9]" />

          <div className="flex items-center gap-3">
            <h2 className="font-serif text-[16px] font-semibold">
              {t("productDetails.notesAndCare")}
            </h2>

            <div className="flex gap-1.5">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  aria-pressed={tab === item}
                  className={`h-6 rounded-full border px-3 text-[9px] font-medium ${
                    tab === item
                      ? "border-[#1d1418] bg-[#1d1418] text-white"
                      : "border-[#eae7e9] bg-white"
                  }`}
                >
                  {t(`productDetails.tabs.${item}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 text-[10px] leading-[1.8] text-[#3a323a]">
            {tab === "notes" && (
              <>
                <p>
                  {t("productDetails.keyNotes")}:{" "}
                  {p.notes || t("productDetails.notAvailable")}
                </p>

                {ingredients.length > 0 && (
                  <div className="mt-5">
                    <h3 className="mb-3 text-[11px] font-semibold">
                      {isArabic ? "المكونات" : "Ingredients"}
                    </h3>

                    <div className="flex flex-wrap gap-2">
                      {ingredients.map((ingredient) => {
                        const ingredientName = isArabic
                          ? ingredient.name_ar ||
                            ingredient.name ||
                            ingredient.name_en
                          : ingredient.name_en ||
                            ingredient.name ||
                            ingredient.name_ar;

                        if (!ingredientName) return null;

                        return (
                          <span
                            key={ingredient.id}
                            className="rounded-full border border-[#eadde3] bg-[#fff8fa] px-3 py-1.5 text-[10px] text-[#4a424a]"
                          >
                            {ingredientName}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <p className="mt-3 text-[8px] leading-[1.5] text-[#888087]">
                  {t("productDetails.careInstructions")}
                </p>
              </>
            )}

            {tab === "brand" && (
              <p>{p.brand?.name || t("productDetails.notAvailable")}</p>
            )}

            {tab === "care" && <p>{t("productDetails.careInstructions")}</p>}
          </div>

          <hr className="my-4 border-[#eae7e9]" />

          <h2 className="font-serif text-[16px] font-semibold">
            {t("productDetails.deliveryReturns")}
          </h2>

          <p className="mt-2 text-[10px] leading-[1.5] text-[#3a323a]">
            {t("productDetails.deliveryDescription")}
          </p>

          <Link
            to="/delivery-returns"
            className="mt-3 inline-block text-[10px] underline underline-offset-2"
          >
            {t("productDetails.readDeliveryReturns")}
          </Link>
        </div>
      </div>

      {/* Customer Reviews */}
      <ProductReviews product={p} />
    </main>
  );
}
