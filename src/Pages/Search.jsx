import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, Search as SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { getProducts, searchProducts } from "../Services/productService.js";

import { useAccount } from "../Context/AccountContext";
import { egp } from "../Context/CartContext";
import "../Styles/Home.css";

function getProductImage(product) {
  const images = product.images || [];

  return (
    images.find((image) => image.is_active && image.purpose === "main") ||
    images.find((image) => image.is_active) ||
    images[0]
  );
}

function getProductPrice(product) {
  return Number(product.sale_price ?? product.original_price);
}

function ProductCard({ product, t }) {
  const { isSaved, toggleSaved } = useAccount();

  const liked = isSaved(product.id);
  const image = getProductImage(product);
  const isSoldOut = product.is_active === false;

  return (
    <article className="relative">
      <button
        type="button"
        onClick={() => toggleSaved(product.id)}
        aria-pressed={liked}
        aria-label={
          liked
            ? `Remove ${product.name} from saved scents`
            : `Save ${product.name}`
        }
        className="absolute right-0 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#fff0f4]"
      >
        <Heart
          size={13}
          className={liked ? "fill-[#f72568] text-[#f72568]" : "text-[#f72568]"}
        />
      </button>

      <Link to={`/product/${product.id}`} className="block">
        <div className="relative flex h-[260px] items-end justify-center px-4 pt-8 md:h-[340px]">
          {image?.path ? (
            <div className="relative flex h-[260px] items-end justify-center px-4 pt-8 md:h-[340px]">
              {image?.path && (
                <img
                  src={image.path}
                  alt={image.alt_text || product.name}
                  loading="lazy"
                  className={`max-h-full max-w-full object-contain ${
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
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#f8f5f6] text-[11px] text-[#888087]">
              Image unavailable
            </div>
          )}

          {isSoldOut && (
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#f0d5e0] bg-[#faedf2]/95 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#a8798e] shadow-sm">
              {t("productDetails.soldOut")}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-serif text-[16px] font-semibold leading-tight">
          {product.name}
        </h3>

        <p className="mt-1.5 text-[10px] text-[#888087]">
          {product.brand?.name}
          {product.family?.name && ` · ${product.family.name}`}
          {product.size && ` · ${product.size}`}
        </p>

        <p className="mt-2 text-[12px] font-semibold">
          {egp(getProductPrice(product))}
        </p>
      </Link>
    </article>
  );
}

function SearchEmptyState({ query, t }) {
  return (
    <div className="flex flex-col items-center px-4 pb-10 pt-4 text-center">
      <div className="relative flex h-[114px] w-[114px] items-center justify-center rounded-full bg-[#fff6f9]">
        <SearchIcon size={58} strokeWidth={1.7} className="text-[#a99da3]" />

        <span className="absolute left-[43px] top-[49px] h-[4px] w-[17px] rounded-full bg-[#f72568]" />
      </div>

      <h2 className="mt-2 font-serif text-[20px] font-medium text-[#30252c]">
        {t("searchPage.emptyTitle")}
      </h2>

      <p className="mt-2 max-w-[340px] text-[11px] leading-[1.7] text-[#777078]">
        {t("searchPage.emptyDescription", { query })}
      </p>

      <Link
        to="/shop"
        className="mt-4 inline-flex h-[36px] min-w-[136px] items-center justify-center rounded-full bg-[#f72568] px-6 text-[11px] font-medium text-white transition-colors hover:bg-[#df1758]"
      >
        {t("searchPage.browse")}
      </Link>
    </div>
  );
}

export default function Search() {
  const { t } = useTranslation();

  const [params, setParams] = useSearchParams();

  const query = (params.get("q") || "").trim();

  const [input, setInput] = useState(query);
  const [products, setProducts] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recommendedLoading, setRecommendedLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchRecommended = async () => {
      try {
        setRecommendedLoading(true);

        const data = await getProducts();

        if (active) {
          setRecommended(data.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to fetch recommended products:", err);
      } finally {
        if (active) {
          setRecommendedLoading(false);
        }
      }
    };

    fetchRecommended();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setInput(query);
  }, [query]);

  useEffect(() => {
    let active = true;

    const fetchSearchResults = async () => {
      if (!query) {
        setProducts([]);
        setError("");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await searchProducts(query);

        if (active) {
          setProducts(data);
        }
      } catch (err) {
        console.error("Failed to search products:", err);

        if (active) {
          setProducts([]);
          setError("searchPage.error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchSearchResults();

    return () => {
      active = false;
    };
  }, [query]);

  const run = (value) => {
    setInput(value);

    const trimmed = value.trim();

    setParams(trimmed ? { q: trimmed } : {}, {
      replace: true,
    });
  };

  const clear = () => run("");

  const searching = query.length > 0;

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-20 pt-6 text-[#292329] md:px-6">
      <nav className="text-[10px] text-[#6d656c]" aria-label="Breadcrumb">
        <Link to="/" className="hover:underline">
          {t("searchPage.home")}
        </Link>{" "}
        / <span>{t("searchPage.breadcrumb")}</span>
      </nav>

      <header className="mt-3">
        <h1 className="font-serif text-[28px] font-medium leading-tight md:text-[38px]">
          {searching ? t("searchPage.resultsTitle") : t("searchPage.title")}
        </h1>

        {!searching && (
          <p className="mt-2 text-[12px]">{t("searchPage.subtitle")}</p>
        )}
      </header>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
        className="mt-3 flex h-[40px] border border-[#e8e4e6]"
      >
        <label htmlFor="site-search" className="sr-only">
          {t("searchPage.placeholder")}
        </label>

        <input
          id="site-search"
          type="search"
          value={input}
          onChange={(e) => run(e.target.value)}
          placeholder={t("searchPage.placeholder")}
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-white px-3 text-[11px] outline-none placeholder:text-[#8a8388]"
        />

        <button
          type="submit"
          aria-label={t("searchPage.breadcrumb")}
          className="flex h-full w-[40px] shrink-0 items-center justify-center bg-[#f72568] text-white"
        >
          <SearchIcon size={14} />
        </button>
      </form>

      <section className={searching ? "mt-3" : "mt-10"} aria-live="polite">
        {searching ? (
          loading ? (
            <p className="py-12 text-center text-[12px] text-[#777078]">
              {t("searchPage.loading")}
            </p>
          ) : error ? (
            <p className="py-12 text-center text-[12px] text-red-500">
              {t(error)}
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] text-[#6d656c]">
                  {t(
                    products.length === 1
                      ? "searchPage.singleResult"
                      : "searchPage.resultCount",
                    {
                      count: products.length,
                      query,
                    },
                  )}
                </p>

                <button
                  type="button"
                  onClick={clear}
                  className="text-[10px] text-[#f72568] underline underline-offset-2"
                >
                  {t("searchPage.clear")}
                </button>
              </div>

              {products.length === 0 ? (
                <SearchEmptyState query={query} t={t} />
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} t={t} />
                  ))}
                </div>
              )}
            </>
          )
        ) : recommendedLoading ? (
          <p className="py-12 text-center text-[12px] text-[#777078]">
            {t("searchPage.loading")}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div>
                <h2 className="font-serif text-[28px] font-semibold leading-tight md:text-[32px]">
                  {t("searchPage.recommendTitle")}
                </h2>

                <p className="mt-2 text-[11px] text-[#6d656c]">
                  {t("searchPage.recommendSubtitle")}
                </p>
              </div>

              <Link
                to="/shop"
                className="text-[11px] text-[#f72568] underline underline-offset-2"
              >
                {t("searchPage.shopAll")} →
              </Link>
            </div>

            {recommended.length === 0 ? (
              <p className="py-12 text-center text-[12px] text-[#777078]">
                {t("searchPage.noProducts")}
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
                {recommended.map((product) => (
                  <ProductCard key={product.id} product={product} t={t} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
