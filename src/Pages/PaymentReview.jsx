import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart, egp } from "../Context/CartContext.jsx";
import { CheckoutSteps } from "./CheckoutParts";
import TransferInstructions from "./TransferInstructions";
import ReceiptUpload from "./ReceiptUpload";
import { useAuth } from "../Context/AuthContext.jsx";
import { createOrder } from "../Services/OrdersService.js";
import { Check, Smartphone, ChevronLeft, ArrowUpRight } from "lucide-react";

const getCheckoutData = () => {
  try {
    return JSON.parse(localStorage.getItem("glamora-checkout-v1") || "{}");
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
    <section className="rounded-xl bg-[#fff5f8] p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-[20px] font-semibold">
          {t("paymentReview.deliverTo")}
        </h2>

        <Link to="/checkout" className="text-[10px] underline">
          {t("paymentReview.edit")}
        </Link>
      </div>

      <div className="mt-3 space-y-1 text-[10px] leading-relaxed">
        <p className="font-semibold">{fullName}</p>
        <p>{address}</p>
        <p>{[values.city, values.country].filter(Boolean).join(", ")}</p>
        <p className="text-[#777078]">{values.phone}</p>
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

function OrderSummary() {
  const { t } = useTranslation();

  const {
    cartItems,
    subtotal,
    discount,
    deliveryFee,
    total,
    cartCount,
    productsLoading,
    productsError,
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
        <p className="py-8 text-center text-[11px]">
          {t("paymentReview.loadingProducts")}
        </p>
      ) : productsError ? (
        <p className="py-8 text-center text-[11px] text-red-500">
          {t("paymentReview.productsError")}
        </p>
      ) : (
        <ul className="mt-5 space-y-4 border-b border-[#f0e2e7] pb-4">
          {cartItems.map((item) => {
            const image = item.product.images?.find(
              (img) => img.is_active && img.purpose === "main",
            );

            return (
              <li key={item.key} className="flex items-center gap-4">
                <div className="flex h-[65px] w-[48px] shrink-0 items-center justify-center">
                  {image?.path && (
                    <img
                      src={image.path}
                      alt={image.alt_text || item.product.name}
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
            <dt>{t("paymentReview.discount")}</dt>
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

function PaymentOption({ method, selected, onChange }) {
  const { t } = useTranslation();

  return (
    <label
      className={`flex min-h-[66px] cursor-pointer items-center gap-4 rounded-xl border px-4 py-3 transition ${
        selected
          ? "border-[#f72568] bg-[#fff9fb]"
          : "border-[#e9e5e7] bg-white hover:border-[#ef9bb8]"
      }`}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center">
        {method.id === "instapay" ? (
          <span className="text-[9px] font-black italic text-[#47306c]">
            INSTA
            <br />
            PAY
          </span>
        ) : method.id === "vodafone" ? (
          <Smartphone size={22} className="text-[#e52b48]" />
        ) : (
          <span className="rounded bg-[#ffed36] px-1.5 py-1 text-[9px] font-black text-[#1765a7]">
            Fawry
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold">
          {t(`paymentReview.methods.${method.id}.name`)}
        </p>

        <p className="mt-1 text-[9px] text-[#888087]">
          {t(`paymentReview.methods.${method.id}.description`)}
        </p>
      </div>

      <input
        type="radio"
        name="paymentMethod"
        checked={selected}
        onChange={onChange}
        className="h-3.5 w-3.5 accent-[#f72568]"
      />
    </label>
  );
}

export default function PaymentReview() {
  const { t } = useTranslation();

  const {
    cartItems,
    total,
    deliveryFee,
    productsLoading,
    productsError,
    clearCart,
    selectedGovernorate,
  } = useCart();

  const { isAuthenticated, openAuth } = useAuth();

  const [step, setStep] = useState(1);
  const [paymentAmount, setPaymentAmount] = useState("delivery");
  const [paymentMethod, setPaymentMethod] = useState("instapay");
  const [order, setOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const values = getCheckoutData();

  const amountToPay = paymentAmount === "delivery" ? deliveryFee : total;
  const remainingAmount = Math.max(0, total - amountToPay);

  const selectedMethod = paymentMethod;

  const validateDelivery = () => {
    const required = [
      values.firstName,
      values.lastName,
      values.phone,
      values.email,
      values.street,
      values.area,
      selectedGovernorate?.name,
    ];

    return required.every((value) => String(value || "").trim());
  };

  const continueToTransfer = () => {
    setError("");

    if (!cartItems.length) {
      setError(t("paymentReview.emptyCart"));
      return;
    }

    if (!validateDelivery()) {
      setError(t("paymentReview.completeDeliveryInfo"));
      return;
    }

    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitOrder = async (receipt) => {
    if (submitting) return;

    if (!receipt) {
      setError(t("paymentReview.uploadReceipt"));
      return;
    }

    if (!(receipt instanceof File)) {
      setError(t("paymentReview.invalidReceipt"));
      console.error("Invalid receipt:", receipt);
      return;
    }

    if (!isAuthenticated) {
      openAuth();
      return;
    }

    if (!cartItems.length) {
      setError(t("paymentReview.emptyCart"));
      return;
    }

    if (!selectedGovernorate?.name) {
      setError(t("paymentReview.selectGovernorate"));
      return;
    }

    setSubmitting(true);
    setError("");

    console.log("Receipt before submit:", {
      name: receipt.name,
      type: receipt.type,
      size: receipt.size,
      isFile: receipt instanceof File,
    });

    try {
      const createdOrder = await createOrder(
        {
          ...values,
          city: selectedGovernorate.name,
          paymentMethod: "cod",
        },
        cartItems,
        receipt,
      );

      const cleared = await clearCart();

      if (!cleared) {
        console.error("Order created, but cart could not be cleared.");
      }

      setOrder(createdOrder);
      setStep(4);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Failed to create order:", err.response?.data || err);

      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        const messages = Object.values(validationErrors).flat();
        setError(messages.join(" "));
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            t("paymentReview.orderError"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (productsLoading) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        {t("paymentReview.loadingOrder")}
      </main>
    );
  }

  if (productsError) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <p>{t("paymentReview.productsError")}</p>

        <Link to="/cart" className="mt-4 inline-block text-[#f72568] underline">
          {t("paymentReview.returnToCart")}
        </Link>
      </main>
    );
  }

  if (!cartItems.length && !order) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <h1 className="font-serif text-2xl">{t("paymentReview.emptyBag")}</h1>

        <Link to="/shop" className="mt-4 inline-block text-[#f72568] underline">
          {t("paymentReview.exploreFragrances")}
        </Link>
      </main>
    );
  }

  if (order) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center text-[#292329]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff5f8]">
          <Check size={28} className="text-[#f72568]" />
        </div>

        <h1 className="mt-6 font-serif text-[30px]">
          {t("paymentReview.thankYou")}
        </h1>

        <p className="mt-3 text-[11px] text-[#777078]">
          {t("paymentReview.orderSubmitted")}
        </p>

        {order.order_number && (
          <p className="mt-4 text-[13px] font-semibold">
            {t("paymentReview.orderNumber")}: {order.order_number}
          </p>
        )}

        <Link
          to="/account/orders"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-[#f72568] px-8 text-[11px] text-white"
        >
          {t("paymentReview.viewOrders")}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-16 pt-4 text-[#292329] md:px-6">
      <CheckoutSteps current={2} />

      {step === 1 && (
        <>
          <nav className="mt-6 text-[9px] text-[#888087]">
            <Link to="/cart" className="hover:underline">
              {t("paymentReview.yourCart")}
            </Link>
            {" / "}
            {t("paymentReview.checkout")}
          </nav>

          <header className="mt-3 border-b border-[#eae7e9] pb-4">
            <h1 className="font-serif text-[30px] font-medium md:text-[38px]">
              {t("paymentReview.title")}
            </h1>

            <p className="mt-2 text-[11px] text-[#6d656c]">
              {t("paymentReview.subtitle")}
            </p>
          </header>

          <div className="mt-6 grid items-start gap-7 lg:grid-cols-[64fr_36fr]">
            <div className="space-y-6">
              <DeliveryCard values={values} />

              <section>
                <h2 className="font-serif text-[20px]">
                  {t("paymentReview.choosePaymentAmount")}
                </h2>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      id: "delivery",
                      title: t("paymentReview.deliveryOnly.title"),
                      description: t("paymentReview.deliveryOnly.description"),
                      amount: deliveryFee,
                    },
                    {
                      id: "full",
                      title: t("paymentReview.fullPayment.title"),
                      description: t("paymentReview.fullPayment.description"),
                      amount: total,
                    },
                  ].map((option) => (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        paymentAmount === option.id
                          ? "border-[#f72568] bg-[#fff9fb]"
                          : "border-[#e9e5e7] bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentAmount"
                        checked={paymentAmount === option.id}
                        onChange={() => setPaymentAmount(option.id)}
                        className="mt-1 accent-[#f72568]"
                      />

                      <div>
                        <p className="text-[11px] font-semibold">
                          {option.title}
                        </p>

                        <p className="mt-1 text-[9px] text-[#888087]">
                          {option.description}
                        </p>

                        <p className="mt-2 text-[11px] font-semibold text-[#e52c68]">
                          {egp(option.amount)} {t("paymentReview.now")}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="font-serif text-[20px]">
                  {t("paymentReview.choosePaymentMethod")}
                </h2>

                <div className="mt-3 space-y-2">
                  {["instapay", "vodafone", "fawry"].map((method) => (
                    <PaymentOption
                      key={method}
                      method={{ id: method }}
                      selected={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                    />
                  ))}
                </div>
              </section>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-[10px] text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={continueToTransfer}
                className="h-11 w-full rounded-xl bg-[#f72568] text-[10px] font-medium text-white transition hover:bg-[#df1758]"
              >
                {t("paymentReview.continueTo", {
                  method: t(`paymentReview.methods.${selectedMethod}.name`),
                })}

                <ArrowUpRight size={13} className="ml-1 inline" />
              </button>

              <Link
                to="/checkout"
                className="inline-flex items-center gap-1 text-[10px] text-[#777078]"
              >
                <ChevronLeft size={13} />
                {t("paymentReview.backToDelivery")}
              </Link>
            </div>

            <OrderSummary />
          </div>
        </>
      )}

      {step === 2 && (
        <TransferInstructions
          method={paymentMethod}
          amountToPay={amountToPay}
          remainingAmount={remainingAmount}
          total={total}
          onContinue={() => {
            setError("");
            setStep(3);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onBack={() => setStep(1)}
        />
      )}

      {step === 3 && (
        <ReceiptUpload
          method={paymentMethod}
          amountToPay={amountToPay}
          remainingAmount={remainingAmount}
          total={total}
          onSubmit={submitOrder}
          onBack={() => setStep(2)}
          submitting={submitting}
          error={error}
        />
      )}
    </main>
  );
}
