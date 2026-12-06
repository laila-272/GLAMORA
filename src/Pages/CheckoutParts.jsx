import { Link } from "react-router-dom";
import { useCart, egp } from "../Context/CartContext.jsx";
import { useAuth } from "../Context/AuthContext.jsx";
import { useTranslation } from "react-i18next";
import { ChevronDown, Check } from "lucide-react";

const inputCls =
  "h-10 w-full rounded-xl border border-[#eae7e9] bg-white px-4 text-[11px] text-[#292329] outline-none placeholder:text-[#b9b3b8] focus:border-[#f72568]";

export const GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Qalyubia",
  "Dakahlia",
  "Gharbia",
  "Sharqia",
  "Monufia",
  "Beheira",
  "Kafr El Sheikh",
  "Damietta",
  "Port Said",
  "Ismailia",
  "Suez",
  "North Sinai",
  "South Sinai",
  "Fayoum",
  "Beni Suef",
  "Minya",
  "Assiut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "Red Sea",
  "New Valley",
  "Matrouh",
];

export const COUNTRIES = ["Egypt"];

export function Field({ id, label, className = "", children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[9px] text-[#6d656c]">
        {label}
      </label>
      {children}
    </div>
  );
}

export function SelectInput({
  id,
  value,
  onChange,
  placeholder,
  options,
  required,
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        className={`${inputCls} appearance-none pr-9 ${
          value ? "" : "text-[#b9b3b8]"
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>

        {options.map((option) => {
          const optionValue = typeof option === "object" ? option.id : option;
          const optionLabel = typeof option === "object" ? option.name : option;

          return (
            <option
              key={optionValue}
              value={optionValue}
              className="text-[#292329]"
            >
              {optionLabel}
            </option>
          );
        })}
      </select>

      <ChevronDown
        size={13}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8a7a7d]"
      />
    </div>
  );
}

export function CheckoutSteps({ current = 1 }) {
  const { t } = useTranslation();

  const steps = [
    t("checkoutParts.steps.contactDelivery"),
    t("checkoutParts.steps.paymentReview"),
    t("checkoutParts.steps.confirmation"),
  ];

  return (
    <ol className="mx-auto mt-4 flex max-w-[820px] items-center justify-between gap-2 px-4 text-[11px]">
      {steps.map((label, index) => {
        const number = index + 1;
        const active = number === current;
        const completed = number < current;

        return (
          <li
            key={number}
            className="flex items-center gap-2"
            aria-current={active ? "step" : undefined}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-medium ${
                active || completed
                  ? "bg-[#f72568] text-white"
                  : "bg-[#fde8ef] text-[#6d656c]"
              }`}
            >
              {completed ? <Check size={13} /> : number}
            </span>

            <span
              className={`${
                active ? "text-[#f72568]" : "hidden text-[#6d656c] sm:inline"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function GuestBanner() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <section className="flex items-center gap-4 rounded-2xl bg-[#fff5f8] px-5 py-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#f72568]">
        <Check size={17} />
      </div>

      <div className="min-w-0">
        <h2 className="text-[11px] font-semibold">
          {t("checkoutParts.guest.signedIn")}
        </h2>

        <p className="mt-1 break-all text-[9px] text-[#6d656c]">
          {user?.email || t("checkoutParts.guest.accountReady")}
        </p>
      </div>
    </section>
  );
}

const sectionTitle = "font-serif text-[22px] font-semibold leading-tight";

export function ContactForm({ values, onChange }) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="contact-title">
      <h2 id="contact-title" className={sectionTitle}>
        {t("checkoutParts.contact.title")}
      </h2>

      <p className="mt-2 text-[9px] text-[#6d656c]">
        {t("checkoutParts.contact.description")}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field id="email" label={t("checkoutParts.contact.email")}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="salma.hassan@example.com"
            value={values.email}
            onChange={onChange}
            className={inputCls}
          />
        </Field>

        <Field id="phone" label={t("checkoutParts.contact.phone")}>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            placeholder={t("checkoutParts.contact.phonePlaceholder")}
            pattern="\+?[0-9\s\-]{8,16}"
            title={t("checkoutParts.contact.phoneValidation")}
            value={values.phone}
            onChange={onChange}
            className={inputCls}
          />
        </Field>
      </div>
    </section>
  );
}

export function DeliveryForm({ values, onChange }) {
  const { t } = useTranslation();
  const { governorates, governoratesLoading, governoratesError } = useCart();

  const text = (id, label, placeholder, extra = {}) => (
    <Field id={id} label={label} className={extra.className}>
      <input
        id={id}
        name={id}
        type="text"
        placeholder={placeholder}
        value={values[id]}
        onChange={onChange}
        required={extra.required !== false}
        autoComplete={extra.auto}
        className={inputCls}
      />
    </Field>
  );

  return (
    <section aria-labelledby="delivery-title">
      <h2 id="delivery-title" className={sectionTitle}>
        {t("checkoutParts.delivery.title")}
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {text(
          "firstName",
          t("checkoutParts.delivery.firstName"),
          t("checkoutParts.delivery.firstNamePlaceholder"),
          { auto: "given-name" },
        )}

        {text(
          "lastName",
          t("checkoutParts.delivery.lastName"),
          t("checkoutParts.delivery.lastNamePlaceholder"),
          { auto: "family-name" },
        )}

        {text(
          "street",
          t("checkoutParts.delivery.street"),
          t("checkoutParts.delivery.streetPlaceholder"),
          {
            className: "sm:col-span-2",
            auto: "street-address",
          },
        )}

        {text(
          "apartment",
          t("checkoutParts.delivery.apartment"),
          t("checkoutParts.delivery.apartmentPlaceholder"),
          { required: false },
        )}

        {text(
          "area",
          t("checkoutParts.delivery.area"),
          t("checkoutParts.delivery.areaPlaceholder"),
        )}

        <Field id="city" label={t("checkoutParts.delivery.city")}>
          {governoratesLoading ? (
            <div className={`${inputCls} flex items-center text-[#b9b3b8]`}>
              {t("checkoutParts.delivery.loadingGovernorates")}
            </div>
          ) : governoratesError ? (
            <div>
              <p className="text-[10px] text-red-500">
                {t("checkoutParts.delivery.governoratesError")}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-1 text-[10px] underline"
              >
                {t("checkoutParts.delivery.tryAgain")}
              </button>
            </div>
          ) : (
            <SelectInput
              id="city"
              value={values.city}
              onChange={onChange}
              placeholder={t("checkoutParts.delivery.selectGovernorate")}
              options={governorates}
              required
            />
          )}
        </Field>

        <Field id="country" label={t("checkoutParts.delivery.country")}>
          <SelectInput
            id="country"
            value={values.country}
            onChange={onChange}
            placeholder={t("checkoutParts.delivery.selectCountry")}
            options={[
              {
                id: "Egypt",
                name: t("checkoutParts.delivery.egypt"),
              },
            ]}
            required
          />
        </Field>

        <Field
          id="note"
          label={t("checkoutParts.delivery.note")}
          className="sm:col-span-2"
        >
          <input
            id="note"
            name="note"
            type="text"
            placeholder={t("checkoutParts.delivery.notePlaceholder")}
            value={values.note}
            onChange={onChange}
            className={inputCls}
          />
        </Field>
      </div>
    </section>
  );
}

export function DeliveryOption() {
  const { t } = useTranslation();
  const { deliveryFee, selectedGovernorate } = useCart();

  return (
    <fieldset className="rounded-xl border border-[#eae7e9] p-4">
      <legend className="sr-only">
        {t("checkoutParts.deliveryOption.legend")}
      </legend>

      <label className="flex items-center gap-2 text-[11px] font-medium">
        <input
          type="radio"
          name="delivery"
          checked
          readOnly
          className="h-2.5 w-2.5 accent-[#292329]"
        />
        {t("checkoutParts.deliveryOption.standard")} — {egp(deliveryFee)}
      </label>

      <p className="mt-2 text-[10px] leading-[1.5] text-[#6d656c]">
        {selectedGovernorate
          ? selectedGovernorate.is_free_shipping
            ? t("checkoutParts.deliveryOption.freeDelivery")
            : t("checkoutParts.deliveryOption.shippingTo", {
                governorate: selectedGovernorate.name,
              })
          : t("checkoutParts.deliveryOption.selectGovernorate")}
      </p>
    </fieldset>
  );
}

export function OrderSummary() {
  const { t } = useTranslation();

  const {
    cartItems,
    cartCount,
    subtotal,
    discount,
    deliveryFee,
    total,
    productsLoading,
    productsError,
  } = useCart();

  return (
    <aside
      className="self-start rounded-2xl bg-[#fff5f8] p-6"
      aria-labelledby="summary-title"
    >
      <h2
        id="summary-title"
        className="font-serif text-[22px] font-semibold leading-none"
      >
        {t("checkoutParts.orderSummary.title")}
      </h2>

      <p className="mt-3 text-[9px] text-[#6d656c]">
        {t("checkoutParts.orderSummary.items", { count: cartCount })} ·{" "}
        {t("checkoutParts.orderSummary.allPrices")}
      </p>

      {productsLoading ? (
        <p className="py-8 text-center text-[11px] text-[#6d656c]">
          {t("checkoutParts.orderSummary.loading")}
        </p>
      ) : productsError ? (
        <p className="py-8 text-center text-[11px] text-[#6d656c]">
          {t("checkoutParts.orderSummary.error")}
        </p>
      ) : (
        <ul className="mt-5 space-y-4 border-b border-[#f1dfe5] pb-5">
          {cartItems.map((item) => {
            const mainImage = item.product.images?.find(
              (image) => image.is_active && image.purpose === "main",
            );

            return (
              <li key={item.key} className="flex items-center gap-5">
                <div className="flex h-[64px] w-[56px] shrink-0 items-center justify-center">
                  {mainImage?.path && (
                    <img
                      src={mainImage.path}
                      alt={mainImage.alt_text || item.product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  )}
                </div>

                <div className="min-w-0 text-[11px]">
                  <p className="font-semibold">{item.product.name}</p>

                  <p className="mt-1.5 text-[10px] text-[#6d656c]">
                    {item.product.family?.name} · {item.volume} ·{" "}
                    {t("checkoutParts.orderSummary.quantity")} {item.qty}
                  </p>

                  <p className="mt-1.5 font-semibold">{egp(item.lineTotal)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-y-2.5 text-[11px] text-[#292329]">
        <dt>{t("checkoutParts.orderSummary.subtotal")}</dt>
        <dd className="font-semibold">{egp(subtotal)}</dd>

        {discount > 0 && (
          <>
            <dt>{t("checkoutParts.orderSummary.promo")}</dt>
            <dd className="font-semibold">−{egp(discount)}</dd>
          </>
        )}

        <dt>{t("checkoutParts.orderSummary.delivery")}</dt>
        <dd className="font-semibold">{egp(deliveryFee)}</dd>
      </dl>

      <div className="mt-4 grid grid-cols-2 items-baseline">
        <span className="text-[14px]">
          {t("checkoutParts.orderSummary.total")}
        </span>
        <span className="text-[16px] font-semibold">{egp(total)}</span>
      </div>

      <p className="mt-5 text-[9px] text-[#6d656c]">
        {t("checkoutParts.orderSummary.returns")}
      </p>
    </aside>
  );
}

export function CheckoutBackLink() {
  const { t } = useTranslation();

  return (
    <Link to="/cart" className="text-[10px] underline underline-offset-2">
      ← {t("checkoutParts.returnToCart")}
    </Link>
  );
}
