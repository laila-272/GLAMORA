import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import api from "../Services/api.js";
import { useTranslation } from "react-i18next";

const FILTER_OPTIONS = [
  { key: "all", labelKey: "all", fallbackEn: "All", fallbackAr: "الكل" },
  { key: "women", labelKey: "women", fallbackEn: "Women", fallbackAr: "حريمي" },
  { key: "men", labelKey: "men", fallbackEn: "Men", fallbackAr: "رجالي" },
  {
    key: "unisex",
    labelKey: "unisex",
    fallbackEn: "Unisex",
    fallbackAr: "للجنسين",
  },
];

const IMAGE_BASE_URL = "https://verdant-olive-crow-31.hostingersite.com";

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

const getMainImage = (images = []) => {
  if (!Array.isArray(images) || images.length === 0) return null;

  return (
    images.find((image) => image.is_active && image.purpose === "main") ||
    images.find((image) => image.is_active) ||
    images[0] ||
    null
  );
};

const formatPrice = (price) => {
  const value = Number(price);

  if (!Number.isFinite(value)) return "";

  return `EGP ${value.toLocaleString("en-US")}`;
};

const normalizeType = (rawType) => {
  const value = String(rawType ?? "")
    .trim()
    .toLowerCase();

  if (!value) return "";
  if (value === "all" || value === "الكل") return "all";
  if (value.includes("unisex") || value.includes("للجنسين")) return "unisex";

  if (
    [
      "women",
      "woman",
      "womens",
      "female",
      "f",
      "حريمي",
      "نسائي",
      "نساء",
    ].includes(value)
  ) {
    return "women";
  }

  if (["men", "man", "mens", "male", "m", "رجالي", "رجال"].includes(value)) {
    return "men";
  }

  return value;
};

const mapProduct = (product) => {
  const image = getMainImage(product.images);

  const originalPrice = Number(product.original_price);
  const salePrice = Number(product.sale_price);

  const hasDiscount =
    Number.isFinite(originalPrice) &&
    Number.isFinite(salePrice) &&
    originalPrice > salePrice;

  return {
    id: product.id,
    name: product.name,
    sizes: product.size || product.sizes || "",
    originalPrice: product.original_price,
    salePrice: hasDiscount ? product.sale_price : null,
    badge: hasDiscount ? "Sale" : null,
    image: getImageUrl(image?.path || image?.url || ""),
    alt: image?.alt_text || product.name,
    type: normalizeType(product.type),
  };
};

export default function Categories() {
  const { t, i18n } = useTranslation();
  const [activeKey, setActiveKey] = useState("all");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const isArabic = (i18n.resolvedLanguage || i18n.language || "")
    .toLowerCase()
    .startsWith("ar");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(false);

        const { data } = await api.get("/products", {
          signal: controller.signal,
        });

        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];

        const mappedProducts = productList
          .filter(
            (product) => product && product.id && product.is_active !== false,
          )
          .map(mapProduct);

        if (!controller.signal.aborted) {
          setProducts(mappedProducts);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("Failed to fetch featured products:", err);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      controller.abort();
    };
  }, []);

  const getFilterLabel = (option) => {
    const translated = t(option.labelKey);

    if (translated && translated !== option.labelKey) {
      return translated;
    }

    return isArabic ? option.fallbackAr : option.fallbackEn;
  };

  const filteredProducts = useMemo(() => {
    if (activeKey === "all") return products;

    return products.filter((product) => product.type === activeKey);
  }, [products, activeKey]);

  // Show only four products in the home section.
  const visible = filteredProducts.slice(0, 4);

  return (
    <section
      id="new"
      aria-labelledby="featured-title"
      className="bg-white py-10 lg:py-14"
    >
      <div className="mx-auto px-5 sm:px-8 lg:px-[120px]">
        <div className="flex items-end justify-between gap-4">
          <h2
            id="featured-title"
            className="font-serif text-[26px] leading-tight lg:text-[clamp(26px,2.4vw,36px)]"
          >
            {t("featuredTitle")}
          </h2>

          <Link
            to="/shop"
            className="hidden shrink-0 items-center gap-2 text-[12px] font-medium sm:inline-flex"
          >
            {t("shopAllNewArrivals")}
            <ArrowRight size={14} strokeWidth={1.5} />
          </Link>
        </div>

        <div
          role="group"
          aria-label={t("filterProducts")}
          className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-3"
        >
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={activeKey === option.key}
              onClick={() => setActiveKey(option.key)}
              className={`shrink-0 rounded-full border px-3.5 py-1 text-[11px] transition-colors ${
                activeKey === option.key
                  ? "border-black bg-black text-white"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              {getFilterLabel(option)}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-ink/50">
            {t("loadingProducts")}
          </p>
        ) : error ? (
          <p className="py-12 text-center text-sm text-red-500">
            {t("loadProductsError")}
          </p>
        ) : visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink/50">
            {t("noProducts")}
          </p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 lg:gap-x-[1.8%] lg:gap-y-10">
            {visible.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}

        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-2 text-[12px] font-medium sm:hidden"
        >
          {t("shopAllNewArrivals")}
          <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </div>
    </section>
  );
}
