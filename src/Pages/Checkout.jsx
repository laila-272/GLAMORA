import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "../Context/CartContext.jsx";

import {
  CheckoutSteps,
  GuestBanner,
  ContactForm,
  DeliveryForm,
  DeliveryOption,
  OrderSummary,
  CheckoutBackLink,
} from "./CheckoutParts";

const KEY = "glamora-checkout-v1";

const blank = {
  email: "",
  phone: "",
  firstName: "",
  lastName: "",
  street: "",
  apartment: "",
  area: "",
  city: "",
  country: "Egypt",
  note: "",
};

const load = () => {
  try {
    return {
      ...blank,
      ...JSON.parse(localStorage.getItem(KEY) || "{}"),
    };
  } catch {
    return blank;
  }
};

export default function Checkout() {
  const { t } = useTranslation();

  const {
    cartItems,
    productsLoading,
    productsError,
    setSelectedGovernorateId,
    governoratesLoading,
  } = useCart();

  const navigate = useNavigate();
  const [values, setValues] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(values));
    } catch {
      // Ignore storage errors.
    }
  }, [values]);

  // Keep the selected governorate in CartContext
  // so delivery fee and order total stay synchronized.
  useEffect(() => {
    setSelectedGovernorateId(values.city || "");
  }, [values.city, setSelectedGovernorateId]);

  const onChange = (e) => {
    const { name, value } = e.target;

    setValues((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (!values.city || governoratesLoading) {
      return;
    }

    navigate("/payment-review", {
      state: { checkoutValues: values },
    });
  };

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-16 pt-4 text-[#292329] md:px-6">
      <CheckoutSteps current={1} />

      <nav
        className="mt-6 text-[9px] text-[#888087]"
        aria-label={t("checkout.breadcrumb")}
      >
        <Link to="/cart" className="hover:underline">
          {t("checkout.cart")}
        </Link>{" "}
        / <span>{t("checkout.title")}</span>
      </nav>

      <header className="mt-3 border-b border-[#eae7e9] pb-4">
        <h1 className="font-serif text-[38px] font-medium leading-none md:text-[48px]">
          {t("checkout.contactDelivery")}
        </h1>

        <p className="mt-4 text-[13px] text-[#6d656c]">
          {t("checkout.pageDescription")}
        </p>
      </header>

      {productsLoading ? (
        <p className="py-16 text-center text-[13px]">
          {t("checkout.loadingBag")}
        </p>
      ) : productsError ? (
        <p className="py-16 text-center text-[13px]">
          {t("checkout.productsError")}
        </p>
      ) : cartItems.length === 0 ? (
        <p className="py-16 text-center text-[13px]">
          {t("checkout.emptyBag")}{" "}
          <Link to="/shop" className="underline">
            {t("checkout.continueShopping")} →
          </Link>
        </p>
      ) : (
        <div className="mt-7 grid gap-8 lg:grid-cols-[64fr_33fr] lg:gap-7">
          <form onSubmit={onSubmit} className="space-y-6">
            <GuestBanner />

            <ContactForm values={values} onChange={onChange} />

            <hr className="border-[#eae7e9]" />

            <DeliveryForm values={values} onChange={onChange} />

            <DeliveryOption />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={!values.city || governoratesLoading}
                className="h-10 rounded-full bg-[#f72568] px-6 text-[11px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t("checkout.continueToPayment")}
              </button>

              <CheckoutBackLink />
            </div>
          </form>

          <OrderSummary />
        </div>
      )}
    </main>
  );
}
