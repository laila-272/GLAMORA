import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import api from "../Services/api.js";
import { useTranslation } from "react-i18next";
const productFilters = ["All", "Women", "Men", "Unisex"];

const getMainImage = (images = []) => {
  if (!Array.isArray(images)) return null;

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
    price: formatPrice(product.sale_price ?? product.original_price),
    badge: hasDiscount ? "Sale" : null,
    image: image?.path || "",
    alt: image?.alt_text || product.name,
    type: product.type || "",
  };
};

export default function Categories() {
  const { t } = useTranslation();
  const [active, setActive] = useState("All");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
          .map(mapProduct)
          .filter((product) => product.id && product.image);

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

  const filteredProducts =
    active === "All"
      ? products
      : products.filter(
          (product) =>
            String(product.type).toLowerCase() === active.toLowerCase(),
        );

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
          {productFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={active === filter}
              onClick={() => setActive(filter)}
              className={`shrink-0 rounded-full border px-3.5 py-1 text-[11px] transition-colors ${
                active === filter
                  ? "border-black bg-black text-white"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              {t(filter.toLowerCase())}{" "}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-ink/50">
            {t("loadingProducts")}{" "}
          </p>
        ) : error ? (
          <p className="py-12 text-center text-sm text-red-500">
            {t("loadProductsError")}{" "}
          </p>
        ) : visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink/50">
            {t("noProducts")}{" "}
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
