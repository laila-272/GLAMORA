import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart, Minus, Plus, Share2 } from "lucide-react";

import { getProducts } from "../Services/productService.js";
import { useCart } from "../Context/CartContext";
import { useAccount } from "../Context/AccountContext.jsx";

const TABS = ["notes", "brand", "care"];

const egp = (n) => `EGP ${Number(n).toLocaleString("en-US")}`;

export default function ProductDetails() {
  const { t } = useTranslation();
  const { productId } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const products = await getProducts();

        const foundProduct = products.find(
          (item) => String(item.id) === productId,
        );

        if (!foundProduct) {
          setError(t("productDetails.productNotFound"));
          return;
        }

        setProduct(foundProduct);
      } catch (err) {
        console.error("Failed to fetch product:", err);
        setError(t("productDetails.loadError"));
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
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
  const { t } = useTranslation();

  const images = Array.isArray(p.images) ? p.images : [];

  const gallery = images
    .filter((image) => image.is_active)
    .sort((a, b) => {
      if (a.purpose === "main") return -1;
      if (b.purpose === "main") return 1;
      return 0;
    });

  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("notes");
  const [notice, setNotice] = useState("");
  const [added, setAdded] = useState(false);

  const { isSaved, toggleSaved } = useAccount();
  const wish = isSaved(p.id);

  const { addToCart: addLine } = useCart();
  const navigate = useNavigate();

  const price = Number(p.sale_price ?? p.original_price);

  const categoryLabel = typeof p.type === "string" ? p.type : "";

  const circleBtn =
    "flex h-9 w-9 items-center justify-center rounded-full border border-[#eae7e9] text-[#292329]";

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice("");
      setAdded(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [notice]);

  const addToCart = async () => {
    setNotice("");

    const addedSuccessfully = await addLine(p.id, { qty });

    if (!addedSuccessfully) {
      setNotice(t("productDetails.addError"));
      setAdded(false);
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
    setNotice("");

    const addedSuccessfully = await addLine(p.id, { qty });

    if (addedSuccessfully) {
      navigate("/checkout");
    } else {
      setNotice(t("productDetails.addError"));
      setAdded(false);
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
              to={`/shop?category=${encodeURIComponent(categoryLabel.toLowerCase())}`}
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
          <div className="flex h-[360px] items-center justify-center md:h-[clamp(420px,42vw,620px)]">
            {gallery[active]?.path && (
              <img
                src={gallery[active].path}
                alt={gallery[active].alt_text ?? p.name}
                className="max-h-full max-w-full object-contain"
              />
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
                  src={image.path}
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

          <p className="mt-3 text-[16px] font-semibold text-[#888087]">
            {egp(price)}
          </p>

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

          <div className="mt-6 flex items-center justify-between">
            <div className="flex h-9 w-[104px] items-center justify-between rounded-full border border-[#eae7e9] px-3">
              <button
                type="button"
                aria-label={t("productDetails.decreaseQuantity")}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={11} />
              </button>

              <span className="text-[12px]" aria-live="polite">
                {qty}
              </span>

              <button
                type="button"
                aria-label={t("productDetails.increaseQuantity")}
                onClick={() => setQty((q) => q + 1)}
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
            className="mt-4 h-9 w-full rounded-full border border-[#eae7e9] bg-white text-[10px] font-medium"
          >
            {t("productDetails.addToCart")}
          </button>

          <button
            type="button"
            onClick={buyNow}
            className="mt-2.5 h-9 w-full rounded-full bg-[#f32970] text-[10px] font-medium text-white"
          >
            {t("productDetails.buyNow")}
          </button>

          <p
            role="status"
            className="mt-2 min-h-[14px] text-[10px] text-[#f32970]"
          >
            {notice}

            {added && (
              <Link to="/cart" className="ml-2 text-[#292329] underline">
                {t("productDetails.viewCart")}
              </Link>
            )}
          </p>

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

          <div className="mt-3 text-[10px] leading-[1.5] text-[#3a323a]">
            {tab === "notes" && (
              <>
                <p>
                  {t("productDetails.keyNotes")}:{" "}
                  {p.notes || t("productDetails.notAvailable")}
                </p>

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
    </main>
  );
}
