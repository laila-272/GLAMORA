import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, Wallet } from "lucide-react";

import { useCart, egp } from "../Context/CartContext.jsx";
import { useAuth } from "../Context/AuthContext.jsx";
import { CheckoutSteps } from "./CheckoutParts";
import { createOrder } from "../Services/OrdersService.js";

const KEY = "glamora-checkout-v1";

const getCheckoutData = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
};

function DeliveryCard({ values }) {
  const { t } = useTranslation();

  const fullName = [values.firstName, values.lastName]
    .filter(Boolean)
    .join(" ");

  const address = [values.street, values.apartment, values.area]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="rounded-xl bg-[#fff5f8] p-4 md:p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-[20px] font-semibold">
          {t("paymentReview.deliverTo")}
        </h2>

        <Link
          to="/checkout"
          className="text-[10px] underline underline-offset-2"
        >
          {t("paymentReview.edit")}
        </Link>
      </div>

      <div className="mt-3 space-y-1 text-[10px] leading-[1.6]">
        <p className="font-semibold">{fullName}</p>
        <p>{address}</p>

        <p>{[values.city, values.country].filter(Boolean).join(", ")}</p>

        <p className="text-[#777078]">
          {values.phone} · {t("paymentReview.deliveryAddress")}
        </p>
      </div>

      <div className="mt-3 border-t border-[#f0e2e7] pt-3">
        <p className="text-[10px]">
          {t("paymentReview.contact")}: {values.email}
        </p>

        <p className="mt-2 text-[10px] text-[#777078]">
          {t("paymentReview.standardDelivery")} ·{" "}
          {t("paymentReview.customerDetails")}
        </p>

        {values.note && (
          <p className="mt-2 text-[10px] text-[#777078]">
            {t("paymentReview.deliveryNote")}: {values.note}
          </p>
        )}
      </div>
    </section>
  );
}

function CashOnDelivery() {
  const { t } = useTranslation();

  return (
    <section>
      <h2 className="font-serif text-[19px] font-medium">
        {t("paymentReview.choosePayment")}
      </h2>

      <label className="mt-3 flex min-h-[65px] cursor-pointer items-center gap-4 rounded-xl border border-[#f72568] bg-white px-4 py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[#f72568]">
          <Wallet size={20} strokeWidth={1.5} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold">
            {t("paymentReview.cashOnDelivery")}
          </p>

          <p className="mt-1 text-[9px] text-[#777078]">
            {t("paymentReview.payWhenArrives")}
          </p>
        </div>

        <input
          type="radio"
          name="payment"
          value="cod"
          checked
          readOnly
          className="h-3.5 w-3.5 accent-[#f72568]"
        />
      </label>
    </section>
  );
}

function PaymentOrderSummary() {
  const { t } = useTranslation();

  const {
    cartItems,
    total,
    productsLoading,
    productsError,
    cartCount,
    subtotal,
    discount,
    deliveryFee,
  } = useCart();

  return (
    <aside className="self-start rounded-xl bg-[#fff5f8] p-5 md:p-6">
      <h2 className="font-serif text-[20px] font-semibold">
        {t("paymentReview.orderSummary")}
      </h2>

      <p className="mt-2 text-[9px] text-[#888087]">
        {t("paymentReview.itemsCount", { count: cartCount })} ·{" "}
        {t("paymentReview.allPricesEGP")}
      </p>

      {productsLoading ? (
        <p className="py-8 text-center text-[11px] text-[#777078]">
          {t("paymentReview.loadingProducts")}
        </p>
      ) : productsError ? (
        <p className="py-8 text-center text-[11px] text-[#777078]">
          {t("paymentReview.productsError")}
        </p>
      ) : (
        <ul className="mt-5 space-y-4 border-b border-[#f0e2e7] pb-4">
          {cartItems.map((item) => {
            const mainImage = item.product.images?.find(
              (image) => image.is_active && image.purpose === "main",
            );

            return (
              <li key={item.key} className="flex items-center gap-4">
                <div className="flex h-[65px] w-[48px] shrink-0 items-center justify-center">
                  {mainImage?.path && (
                    <img
                      src={mainImage.path}
                      alt={mainImage.alt_text || item.product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  )}
                </div>

                <div className="min-w-0 text-[10px]">
                  <p className="font-semibold">{item.product.name}</p>

                  <p className="mt-1 text-[#777078]">
                    {item.product.family?.name} · {item.volume} ·{" "}
                    {t("paymentReview.quantity")} {item.qty}
                  </p>

                  <p className="mt-1 font-semibold">{egp(item.lineTotal)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <dl className="mt-4 space-y-2.5 text-[10px]">
        <div className="flex justify-between">
          <dt>{t("paymentReview.subtotal")}</dt>
          <dd className="font-semibold">{egp(subtotal)}</dd>
        </div>

        {discount > 0 && (
          <div className="flex justify-between">
            <dt>{t("paymentReview.promo")}</dt>
            <dd className="font-semibold">−{egp(discount)}</dd>
          </div>
        )}

        <div className="flex justify-between">
          <dt>{t("paymentReview.delivery")}</dt>
          <dd className="font-semibold">{egp(deliveryFee)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between border-t border-[#f0e2e7] pt-3">
        <span className="text-[14px] font-semibold">
          {t("paymentReview.total")}
        </span>
        <span className="text-[15px] font-semibold">{egp(total)}</span>
      </div>

      <p className="mt-4 text-[9px] text-[#888087]">
        {t("paymentReview.easyReturns")}
      </p>
    </aside>
  );
}

export default function PaymentReview() {
  const { t } = useTranslation();

  const {
    cartItems,
    total,
    productsLoading,
    productsError,
    clearCart,
    selectedGovernorate,
  } = useCart();

  const { isAuthenticated, openAuth } = useAuth();

  const [order, setOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  const values = getCheckoutData();

  const placeOrder = async () => {
    if (submittingRef.current) return;

    if (!isAuthenticated) {
      openAuth();
      return;
    }

    if (!cartItems.length) {
      setError(t("paymentReview.emptyCart"));
      return;
    }

    const requiredFields = [
      values.firstName,
      values.lastName,
      values.phone,
      values.email,
      values.street,
      values.area,
      selectedGovernorate?.name,
    ];

    if (requiredFields.some((value) => !String(value || "").trim())) {
      setError(t("paymentReview.completeDeliveryInfo"));
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const createdOrder = await createOrder(
        {
          ...values,
          city: selectedGovernorate.name,
        },
        cartItems,
      );

      const cleared = await clearCart();

      if (!cleared) {
        console.error(
          "Order created successfully, but cart could not be cleared.",
        );
      }

      setOrder(createdOrder);
    } catch (err) {
      console.error("Failed to create order:", err);
      console.log("422 Response:", err.response?.data);
      console.log("Request Payload:", err.config?.data);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        t("paymentReview.orderError");

      setError(message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (productsLoading) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <p className="text-[13px]">{t("paymentReview.loadingOrder")}</p>
      </main>
    );
  }

  if (productsError) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <p className="text-[13px]">{t("paymentReview.productsError")}</p>

        <Link
          to="/cart"
          className="mt-4 inline-block text-[12px] text-[#f72568] underline"
        >
          {t("paymentReview.returnToCart")}
        </Link>
      </main>
    );
  }

  if (cartItems.length === 0 && !order) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <h1 className="font-serif text-2xl">{t("paymentReview.emptyBag")}</h1>

        <Link
          to="/shop"
          className="mt-4 inline-block text-[12px] text-[#f72568] underline"
        >
          {t("paymentReview.exploreFragrances")}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-16 pt-4 text-[#292329] md:px-6">
      <CheckoutSteps current={order ? 3 : 2} />

      <nav className="mt-6 text-[9px] text-[#888087]">
        <Link to="/cart" className="hover:underline">
          {t("paymentReview.yourCart")}
        </Link>{" "}
        / {t("paymentReview.checkout")}
      </nav>

      <header className="mt-3 border-b border-[#eae7e9] pb-3">
        <h1 className="font-serif text-[30px] font-medium leading-tight md:text-[38px]">
          {order
            ? t("paymentReview.orderConfirmation")
            : t("paymentReview.paymentReview")}
        </h1>

        <p className="mt-2 text-[11px] text-[#6d656c]">
          {order
            ? t("paymentReview.orderSubmitted")
            : t("paymentReview.lastLook")}
        </p>
      </header>

      {order ? (
        <div className="mx-auto max-w-[500px] py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff5f8]">
            <Check size={28} className="text-[#f72568]" />
          </div>

          <h2 className="mt-5 font-serif text-[24px]">
            {t("paymentReview.thankYou")}
          </h2>

          <p className="mt-2 text-[11px] text-[#777078]">
            {t("paymentReview.orderReceived")}
          </p>

          {order.order_number && (
            <p className="mt-3 text-[13px] font-semibold">
              {t("paymentReview.orderNumber")}: {order.order_number}
            </p>
          )}

          <Link
            to="/account/orders"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#f72568] px-7 text-[11px] text-white"
          >
            {t("paymentReview.viewOrders")}
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid items-start gap-7 lg:grid-cols-[64fr_36fr]">
          <div className="space-y-4">
            <button
              type="button"
              onClick={placeOrder}
              disabled={submitting}
              className="h-[38px] rounded-xl bg-[#f72568] px-5 text-[10px] font-medium text-white transition-colors hover:bg-[#df1758] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? t("paymentReview.placingOrder")
                : t("paymentReview.placeOrder", { total: egp(total) })}
            </button>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-[11px] text-red-600"
              >
                {error}
              </p>
            )}

            <DeliveryCard values={values} />

            <CashOnDelivery />

            <Link
              to="/checkout"
              className="inline-flex items-center gap-1 text-[10px] text-[#777078] hover:text-[#f72568]"
            >
              ← {t("paymentReview.backToDelivery")}
            </Link>

            <p className="text-[9px] text-[#888087]">
              {t("paymentReview.termsAgreement")}
            </p>
          </div>

          <PaymentOrderSummary />
        </div>
      )}
    </main>
  );
}
