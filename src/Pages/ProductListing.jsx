import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ChevronDown, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAccount } from "../Context/AccountContext";
import ProductPrice from "./ProductPrice.jsx";

const IMAGE_BASE_URL = "https://verdant-olive-crow-31.hostingersite.com";

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

const getPrice = (product) =>
  Number(product.sale_price ?? product.original_price);

const egp = (n) => `EGP ${Number(n).toLocaleString("en-US")}`;

function Select({ label, value, onChange, options, allLabel, isArabic }) {
  return (
    <div className="mt-5">
      <label className="mb-1.5 block text-[10px] font-medium">{label}</label>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-9 w-full appearance-none rounded-full border border-[#ece3e6] bg-white text-[10px] text-[#3a2a2d] outline-none ${
            isArabic ? "pl-8 pr-4" : "pl-4 pr-8"
          }`}
        >
          <option value="">{allLabel}</option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={12}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#8a7a7d] ${
            isArabic ? "left-3" : "right-3"
          }`}
        />
      </div>
    </div>
  );
}

export default function ProductListing({
  crumbs,
  title,
  subtitle,
  items = [],
  showBrand = false,
  initialGender = "",
  productHref,
}) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith("ar");

  const [brand, setBrand] = useState("");
  const [gender, setGender] = useState(initialGender);
  const [size, setSize] = useState("");
  const [maxPrice, setMaxPrice] = useState(0);
  const [families, setFamilies] = useState([]);
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const { isSaved, toggleSaved } = useAccount();

  // Keep all products visible, including inactive (sold-out) products.
  // Active products are still used to build filter options and price ranges.
  const allItems = useMemo(() => items, [items]);
  const activeItems = useMemo(
    () => allItems.filter((product) => product.is_active === true),
    [allItems],
  );

  // Maximum price based on active products from the API.
  const MAX_PRICE = useMemo(() => {
    const prices = activeItems
      .map((product) => getPrice(product))
      .filter((price) => Number.isFinite(price) && price >= 0);

    const highestPrice = Math.max(0, ...prices);

    return Math.ceil(highestPrice / 100) * 100 || 100;
  }, [activeItems]);

  // Update the price filter when API products change.
  useEffect(() => {
    setMaxPrice(MAX_PRICE);
  }, [MAX_PRICE]);

  // Brands from active products only.
  const brandOptions = useMemo(() => {
    const uniqueBrands = new Map();

    activeItems.forEach((product) => {
      if (product.brand) {
        uniqueBrands.set(product.brand_id, {
          value: String(product.brand_id),
          label: product.brand.name,
        });
      }
    });

    return [...uniqueBrands.values()];
  }, [activeItems]);

  // Genders from the gender field returned by the API.
  const genderOptions = useMemo(() => {
    const uniqueGenders = [
      ...new Set(
        activeItems.map((product) => product.gender?.trim()).filter(Boolean),
      ),
    ];

    return uniqueGenders.map((value) => ({
      value,
      label:
        value.toLowerCase() === "women"
          ? t("women")
          : value.toLowerCase() === "men"
            ? t("men")
            : value.toLowerCase() === "unisex"
              ? t("unisex")
              : value,
    }));
  }, [activeItems, t]);

  // Sizes from active products only.
  const sizeOptions = useMemo(() => {
    const uniqueSizes = [
      ...new Set(activeItems.map((product) => product.size).filter(Boolean)),
    ];

    return uniqueSizes
      .sort((a, b) => parseFloat(a) - parseFloat(b))
      .map((value) => ({
        value,
        label: value,
      }));
  }, [activeItems]);

  // Families from active products only.
  const familyOptions = useMemo(() => {
    const uniqueFamilies = new Map();

    activeItems.forEach((product) => {
      if (product.family) {
        uniqueFamilies.set(product.family.id, {
          id: product.family.id,
          name: product.family.name,
        });
      }
    });

    return [...uniqueFamilies.values()];
  }, [activeItems]);

  const shown = useMemo(() => {
    const list = allItems.filter(
      (product) =>
        (!brand || String(product.brand_id) === brand) &&
        (!gender ||
          product.gender?.trim().toLowerCase() ===
            gender.trim().toLowerCase()) &&
        (!size || product.size === size) &&
        getPrice(product) <= maxPrice &&
        (!families.length || families.includes(product.family?.id)),
    );

    const sorted = [...list];

    if (sort === "low") {
      sorted.sort((a, b) => getPrice(a) - getPrice(b));
    }

    if (sort === "high") {
      sorted.sort((a, b) => getPrice(b) - getPrice(a));
    }

    if (sort === "new") {
      sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return sorted;
  }, [allItems, brand, gender, size, maxPrice, families, sort]);

  const clear = () => {
    setBrand("");
    setGender(initialGender);
    setSize("");
    setMaxPrice(MAX_PRICE);
    setFamilies([]);
    setSort("featured");
  };

  const toggleFamily = (familyId) => {
    setFamilies((current) =>
      current.includes(familyId)
        ? current.filter((id) => id !== familyId)
        : [...current, familyId],
    );
  };

  const filters = (
    <div>
      {showBrand && (
        <Select
          label={t("brand")}
          value={brand}
          onChange={setBrand}
          allLabel={t("allBrands")}
          options={brandOptions}
          isArabic={isArabic}
        />
      )}

      {!initialGender && (
        <Select
          label={t("gender")}
          value={gender}
          onChange={setGender}
          allLabel={t("allGenders")}
          options={genderOptions}
          isArabic={isArabic}
        />
      )}

      <div className="mt-5">
        <span className="mb-1.5 block text-[10px] font-medium">
          {t("price")}
        </span>

        <div className="flex h-9 items-center gap-2 rounded-full border border-[#ece3e6] bg-white px-3 text-[9px] text-[#5a4a4d]">
          <span className="whitespace-nowrap">EGP 0</span>

          <input
            type="range"
            min={0}
            max={MAX_PRICE}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label={t("maximumPrice")}
            className="h-1 min-w-0 flex-1 accent-[#f4256b]"
          />

          <span className="whitespace-nowrap">{egp(maxPrice)}</span>
        </div>
      </div>

      {/* <Select
        label={t("size")}
        value={size}
        onChange={setSize}
        allLabel={t("allSizes")}
        options={sizeOptions}
        isArabic={isArabic}
      /> */}

      <div className="mt-5">
        <span className="mb-1.5 block text-[10px] font-medium">
          {t("scentFamily")}
        </span>

        <div className="grid grid-cols-2 gap-x-2 gap-y-2">
          {familyOptions.map((family) => {
            const selected = families.includes(family.id);

            return (
              <button
                key={family.id}
                type="button"
                onClick={() => toggleFamily(family.id)}
                aria-pressed={selected}
                className={`h-7 rounded-full border text-[9px] ${
                  selected
                    ? "border-[#f4256b] bg-[#fde4ee] text-[#f4256b]"
                    : "border-[#ece3e6] bg-white text-[#3a2a2d]"
                }`}
              >
                {family.name}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={clear}
        className="mt-6 text-[10px] underline underline-offset-2"
      >
        {t("clearFilters")}
      </button>
    </div>
  );

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="mx-auto max-w-[1240px] px-4 pb-16 pt-3 text-[#1f1416] md:px-6"
    >
      <nav className="text-[10px] text-[#5a4a4d]" aria-label={t("breadcrumb")}>
        {crumbs.map((crumb, index) => (
          <span key={crumb.label}>
            {index > 0 && " / "}

            {crumb.to ? (
              <Link to={crumb.to} className="hover:underline">
                {crumb.label}
              </Link>
            ) : (
              crumb.label
            )}
          </span>
        ))}
      </nav>

      <header className="mt-6">
        <h1 className="font-serif text-[40px] font-medium leading-none md:text-[48px]">
          {title}
        </h1>

        <div className="mt-4 flex items-end justify-between gap-4">
          <p className="text-[13px]">{subtitle}</p>

          <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide">
            {shown.length}{" "}
            {shown.length === 1 ? t("itemSingular") : t("itemPlural")}
          </span>
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[190px_1fr] lg:gap-10">
        <aside>
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-medium">{t("filter")}</h2>

            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className="flex items-center gap-1 text-[11px] lg:hidden"
              aria-expanded={showFilters}
            >
              <SlidersHorizontal size={13} />
              {showFilters ? t("hideFilters") : t("showFilters")}
            </button>
          </div>

          <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
            {filters}
          </div>
        </aside>

        <section>
          <div className="flex items-center justify-end gap-3 text-[11px]">
            <label htmlFor="sort" className="font-medium">
              {t("sortBy")}
            </label>

            <div className="relative">
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className={`h-9 appearance-none rounded-full border border-[#ece3e6] bg-white text-[11px] outline-none ${
                  isArabic ? "pl-8 pr-4" : "pl-4 pr-8"
                }`}
              >
                <option value="featured">{t("featured")}</option>
                <option value="low">{t("priceLowHigh")}</option>
                <option value="high">{t("priceHighLow")}</option>
                <option value="new">{t("newest")}</option>
              </select>

              <ChevronDown
                size={12}
                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#8a7a7d] ${
                  isArabic ? "left-3" : "right-3"
                }`}
              />
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="py-16 text-center text-[13px] text-[#5a4a4d]">
              {t("noFragrancesMatch")}{" "}
              <button type="button" onClick={clear} className="underline">
                {t("clearFilters")}
              </button>
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
              {shown.map((product) => {
                const liked = isSaved(product.id);
                const href = productHref?.(product);
                const isSoldOut = product.is_active === false;

                const mainImage = product.images?.find(
                  (image) => image.is_active && image.purpose === "main",
                );

                const body = (
                  <>
                    <div className="relative flex h-[210px] items-end justify-center px-4 pt-10 md:h-[250px]">
                      {mainImage?.path && (
                        <img
                          src={getImageUrl(mainImage.path)}
                          alt={mainImage.alt_text ?? ""}
                          loading="lazy"
                          className={`max-h-full max-w-full object-contain ${
                            isSoldOut ? "opacity-50 " : ""
                          }`}
                        />
                      )}

                      {isSoldOut && (
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#f0d5e0] bg-[#faedf2]/95 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#a8798e] shadow-sm">
                          {t("productDetails.soldOut")}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-serif text-[16px] font-semibold leading-tight">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-[10px] text-[#8a7a7d]">
                      {product.brand?.name}
                      {product.notes && ` · ${product.notes}`}
                      {product.size && ` · ${product.size}`}
                    </p>

                    <ProductPrice
                      originalPrice={product.original_price}
                      salePrice={product.sale_price}
                      className="mt-1.5"
                    />
                  </>
                );

                return (
                  <article key={product.id} className="relative">
                    <button
                      type="button"
                      onClick={() => toggleSaved(product.id)}
                      aria-pressed={liked}
                      aria-label={
                        liked ? t("removeFromWishlist") : t("addToWishlist")
                      }
                      className={`absolute top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#fff1f6] ${
                        isArabic ? "left-0" : "right-0"
                      }`}
                    >
                      <Heart
                        size={13}
                        className={
                          liked
                            ? "fill-[#f4256b] text-[#f4256b]"
                            : "text-[#f4256b]"
                        }
                      />
                    </button>

                    {href ? (
                      <Link to={href} className="block">
                        {body}
                      </Link>
                    ) : (
                      body
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
