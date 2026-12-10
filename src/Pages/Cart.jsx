import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import ProductPrice from "./ProductPrice.jsx";
import {
  egp,
  FREE_DELIVERY_THRESHOLD,
  useCart,
} from "../Context/CartContext.jsx";

const IMAGE_BASE_URL = "https://verdant-olive-crow-31.hostingersite.com";

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

export default function Cart() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    subtotal,
    discount,
    deliveryFee,
    total,
    promo,
    productsLoading,
    productsError,
    updateQuantity,
    removeFromCart,
    applyPromo,
    removePromo,
  } = useCart();

  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [stockFeedback, setStockFeedback] = useState({});

  const n = cartItems.length;

  const subtitle =
    n === 0
      ? t("cartPage.emptySubtitle")
      : n === 1
        ? t("cartPage.oneScentSubtitle")
        : t("cartPage.manyScentsSubtitle", { count: n });

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const progress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const onApply = () => {
    const result = applyPromo(code);
    setFeedback(result);

    if (result.ok) {
      setCode("");
    }
  };

  const onRemovePromo = () => {
    removePromo();
    setFeedback(null);
  };

  const handleIncreaseQuantity = async (item) => {
    const stock = Number(item.stock);

    // Show a message when the requested quantity exceeds stock.
    if (
      item.stock !== undefined &&
      item.stock !== null &&
      item.stock !== "" &&
      Number.isFinite(stock) &&
      item.qty >= stock
    ) {
      setStockFeedback((current) => ({
        ...current,
        [item.key]: t("cartPage.stockLimit", { stock }),
      }));

      return;
    }

    setStockFeedback((current) => ({
      ...current,
      [item.key]: "",
    }));

    const updated = await updateQuantity(item.key, item.qty + 1);

    if (!updated) {
      setStockFeedback((current) => ({
        ...current,
        [item.key]: t("cartPage.stockUpdateError"),
      }));
    }
  };

  const handleDecreaseQuantity = async (item) => {
    if (item.qty <= 1) return;

    setStockFeedback((current) => ({
      ...current,
      [item.key]: "",
    }));

    await updateQuantity(item.key, item.qty - 1);
  };

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-16 pt-3 text-[#292329] md:px-6">
      <nav
        className="text-[10px] text-[#888087]"
        aria-label={t("cartPage.breadcrumb")}
      >
        <Link to="/" className="hover:underline">
          {t("cartPage.home")}
        </Link>{" "}
        / <span>{t("cartPage.title")}</span>
      </nav>

      <header className="mt-5 border-b border-[#f1eeef] pb-5">
        <h1 className="font-serif text-[40px] font-medium leading-none md:text-[52px]">
          {t("cartPage.title")}
        </h1>

        <p className="mt-4 text-[14px] text-[#6d656c]">
          {productsLoading ? t("cartPage.loadingBag") : subtitle}
        </p>
      </header>

      {productsLoading ? (
        <div className="py-20 text-center text-[13px] text-[#6d656c]">
          {t("cartPage.loadingProducts")}
        </div>
      ) : productsError ? (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl">{t("cartPage.loadError")}</p>

          <p className="mt-3 text-[12px] text-[#6d656c]">
            {t("cartPage.connectionError")}
          </p>
        </div>
      ) : n === 0 ? (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl">{t("cartPage.emptyTitle")}</p>

          <Link
            to="/shop"
            className="mt-4 inline-block text-[12px] underline underline-offset-2"
          >
            {t("cartPage.continueShopping")} →
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[65fr_35fr] lg:gap-10">
          {/* Items */}
          <section>
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium">
                {t("cartPage.itemsCount", { count: cartCount })}
              </span>

              <Link to="/shop" className="underline underline-offset-2">
                {t("cartPage.continueShopping")} →
              </Link>
            </div>

            <ul>
              {cartItems.map((item) => {
                const mainImage = item.product.images?.find(
                  (image) => image.is_active && image.purpose === "main",
                );

                return (
                  <li
                    key={item.key}
                    className="flex items-center gap-4 border-b border-[#f1eeef] py-5 last:border-0 sm:gap-8"
                  >
                    <Link
                      to={`/product/${item.product.id}`}
                      className="flex h-[110px] w-[84px] shrink-0 items-center justify-center sm:w-[110px]"
                    >
                      {mainImage?.path && (
                        <img
                          src={getImageUrl(mainImage.path)}
                          alt={mainImage.alt_text || item.product.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.product.id}`}
                        className="font-serif text-[16px] font-semibold leading-tight"
                      >
                        {item.product.name}
                      </Link>

                      <p className="mt-2 text-[11px] text-[#888087]">
                        {item.product.family?.name} · {item.product.size} ·{" "}
                        {t("cartPage.quantity")} {item.qty}
                      </p>

                      <div className="mt-1.5">
                        <ProductPrice
                          originalPrice={item.original_price}
                          salePrice={item.sale_price}
                        />
                      </div>

                      <div className="mt-2 flex h-9 w-[110px] items-center justify-between rounded-full border border-[#292329] px-3">
                        <button
                          type="button"
                          aria-label={t("cartPage.decreaseQuantity")}
                          onClick={() => handleDecreaseQuantity(item)}
                          disabled={item.qty <= 1}
                          className="disabled:opacity-30"
                        >
                          <Minus size={11} />
                        </button>

                        <span className="text-[12px]" aria-live="polite">
                          {item.qty}
                        </span>

                        <button
                          type="button"
                          aria-label={t("cartPage.increaseQuantity")}
                          onClick={() => handleIncreaseQuantity(item)}
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      {stockFeedback[item.key] && (
                        <p
                          role="alert"
                          className="mt-2 max-w-[280px] text-[10px] leading-relaxed text-[#f32970]"
                        >
                          {stockFeedback[item.key]}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="self-center text-[11px] underline underline-offset-2"
                    >
                      {t("cartPage.remove")}
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Free delivery progress */}
            {/* <div className="mt-4 rounded-2xl bg-[#faf8f3] p-5">
              <p className="text-[13px] font-semibold text-[#5b6a46]">
                {remaining > 0
                  ? t("cartPage.freeDeliveryRemaining", {
                      amount: egp(remaining),
                    })
                  : t("cartPage.freeDeliveryUnlocked")}
              </p>

              <div
                className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#f6dfe6]"
                role="progressbar"
                aria-label={t("cartPage.freeDeliveryProgress")}
                aria-valuemin={0}
                aria-valuemax={FREE_DELIVERY_THRESHOLD}
                aria-valuenow={Math.min(subtotal, FREE_DELIVERY_THRESHOLD)}
              >
                <div
                  className="h-full rounded-full bg-[#5b6a46] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-3 text-[10px] text-[#6d656c]">
                {egp(subtotal)} {t("cartPage.of")} {egp(FREE_DELIVERY_THRESHOLD)} ·{" "}
                {t("cartPage.merchandiseSubtotal")}
              </p>
            </div> */}
          </section>

          {/* Summary */}
          <aside className="self-start rounded-2xl bg-[#fff6f8] p-6">
            <h2 className="font-serif text-[22px] font-semibold leading-none">
              {t("cartPage.orderSummary")}
            </h2>

            <dl className="mt-5 grid grid-cols-[1fr_1fr] gap-y-3 text-[12px] text-[#6d656c]">
              <dt>{t("cartPage.subtotal")}</dt>
              <dd className="font-medium text-[#292329]">{egp(subtotal)}</dd>

              {discount > 0 && (
                <>
                  <dt>
                    {t("cartPage.promo")} ({promo.code})
                  </dt>
                  <dd className="font-medium text-[#5b6a46]">
                    −{egp(discount)}
                  </dd>
                </>
              )}

              <dt>{t("cartPage.delivery")}</dt>
              <dd className="font-medium text-[#292329]">{egp(deliveryFee)}</dd>
            </dl>

            <div className="mt-4 grid grid-cols-[1fr_1fr] items-baseline border-t border-[#f1dfe5] pt-4">
              <span className="text-[16px]">{t("cartPage.total")}</span>

              <span className="text-[20px] font-semibold">{egp(total)}</span>
            </div>

            {/* Promo code */}
            <div className="mt-6">
              <label htmlFor="promo" className="text-[11px] font-medium">
                {t("cartPage.promoCode")}
              </label>

              <div className="mt-2 flex gap-2">
                <input
                  id="promo"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && onApply()}
                  placeholder={t("cartPage.enterCode")}
                  disabled={!!promo}
                  className="h-9 min-w-0 flex-1 rounded-full border border-[#eae7e9] bg-white px-4 text-[11px] outline-none disabled:bg-[#faf6f7]"
                />

                <button
                  type="button"
                  onClick={onApply}
                  disabled={!!promo}
                  className="h-9 rounded-full border border-[#eae7e9] bg-white px-5 text-[11px] disabled:opacity-40"
                >
                  {t("cartPage.apply")}
                </button>
              </div>

              <p
                className={`mt-2 text-[10px] ${
                  promo || feedback?.ok
                    ? "text-[#5b6a46]"
                    : feedback
                      ? "text-[#f32970]"
                      : "text-[#888087]"
                }`}
                role="status"
              >
                {promo
                  ? t("cartPage.promoApplied", {
                      code: promo.code,
                      label: promo.label,
                    })
                  : feedback
                    ? feedback.message
                    : t("cartPage.noPromo")}

                {promo && (
                  <button
                    type="button"
                    onClick={onRemovePromo}
                    className="ml-2 text-[#292329] underline"
                  >
                    {t("cartPage.remove")}
                  </button>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="mt-5 h-11 w-full rounded-full bg-[#f32970] text-[12px] font-medium text-white"
            >
              {t("cartPage.checkout")} →
            </button>

            <p className="mt-5 text-[10px] text-[#6d656c]">
              {t("cartPage.paymentAndReturns")}
            </p>

            <Link
              to="/delivery-returns"
              className="mt-4 inline-block text-[11px] underline underline-offset-2"
            >
              {t("cartPage.deliveryReturns")}
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
