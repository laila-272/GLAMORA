import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Copy, ChevronLeft, ImagePlus } from "lucide-react";
import { egp } from "../Context/CartContext.jsx";
import { getSettings } from "../Services/settingsService.js";

const METHOD_NAMES = {
  instapay: "instapay",
  vodafone: "vodafone",
  fawry: "fawry",
};

const PAYMENT_URLS = {
  instapay: "https://www.instapay.eg/",
  vodafone: "https://web.vodafone.com.eg/",
  fawry: "https://www.fawry.com/",
};

export default function TransferInstructions({
  method,
  amountToPay,
  remainingAmount,
  total,
  onContinue,
  onBack,
}) {
  const { t } = useTranslation();

  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        const data = await getSettings();

        if (isMounted) {
          setSettings(data);
        }
      } catch (error) {
        console.error("Failed to load payment settings:", error);
      }
    };

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const methodName = t(
    `paymentReview.methods.${METHOD_NAMES[method] || "instapay"}.name`,
    { defaultValue: "Payment" },
  );

  const account =
    method === "instapay"
      ? settings?.instapay_number
      : method === "vodafone"
        ? settings?.vodafone_cash_number
        : null;

  const paymentUrl = PAYMENT_URLS[method];

  const accountLabel =
    method === "instapay"
      ? t("transferInstructions.instapayAccount")
      : method === "vodafone"
        ? t("transferInstructions.vodafoneNumber")
        : t("transferInstructions.fawryDetails");

  const copyAccount = async () => {
    if (!account) return;

    try {
      await navigator.clipboard.writeText(String(account));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-7 grid items-start gap-7 lg:grid-cols-[64fr_36fr]">
      <section>
        <nav className="text-[9px] text-[#888087]">
          {t("transferInstructions.breadcrumb", {
            method: methodName,
          })}
        </nav>

        <header className="mt-3">
          <h1 className="font-serif text-[30px] font-medium leading-tight md:text-[38px]">
            {t("transferInstructions.title")}
          </h1>

          <p className="mt-2 text-[11px] text-[#6d656c]">
            {t("transferInstructions.subtitle", {
              method: methodName,
            })}
          </p>
        </header>

        <div className="mt-7 rounded-xl bg-[#fff5f8] p-5 md:p-7">
          <p className="text-[15px] font-black italic text-[#47306c]">
            {methodName}
          </p>

          <p className="mt-6 text-[9px] uppercase tracking-wider text-[#888087]">
            {t("transferInstructions.amountToTransfer")}
          </p>

          <h2 className="mt-2 font-serif text-[34px]">{egp(amountToPay)}</h2>

          <p className="mt-2 text-[10px] text-[#888087]">
            {t("transferInstructions.transferAmountHint")}
          </p>

          <div className="mt-6 flex flex-col gap-5 rounded-xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[10px]">{accountLabel}</p>

              <p className="mt-2 break-all text-[16px] font-semibold">
                {settings
                  ? account || t("transferInstructions.unavailableDetails")
                  : t("transferInstructions.loadingDetails")}
              </p>

              <button
                type="button"
                onClick={copyAccount}
                disabled={!account}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#f72568] px-4 py-2 text-[9px] text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Copy size={11} />
                {copied
                  ? t("transferInstructions.copied")
                  : t("transferInstructions.copyDetails")}
              </button>
            </div>

            {/* <div className="flex h-[135px] w-[135px] shrink-0 items-center justify-center border border-dashed border-[#e6b7c8] bg-[#fff7fa] p-3">
              <div className="text-center">
                <ImagePlus size={25} className="mx-auto text-[#e6a1b9]" />

                <p className="mt-2 text-[9px] text-[#888087]">
                  {t("transferInstructions.qrUnavailable")}
                </p>
              </div>
            </div> */}
          </div>

          <p className="mt-4 text-[9px] leading-relaxed text-[#888087]">
            {t("transferInstructions.transferInstructions")}
          </p>

          {paymentUrl && (
            <a
              href={paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-full bg-[#f72568] px-5 text-[10px] font-medium text-white transition hover:bg-[#df1758]"
            >
              {t("transferInstructions.openMethod", {
                method: methodName,
              })}
              <ArrowUpRight size={13} />
            </a>
          )}
        </div>

        <div className="mt-5 rounded-xl border border-[#f0e2e7] p-4">
          <p className="font-serif text-[16px]">
            {t("transferInstructions.paymentPlan")}
          </p>

          <div className="mt-4 space-y-3 text-[10px]">
            <div className="flex justify-between">
              <span>{t("transferInstructions.transferNow")}</span>
              <strong>{egp(amountToPay)}</strong>
            </div>

            <div className="flex justify-between">
              <span>{t("transferInstructions.dueOnDelivery")}</span>
              <strong>{egp(remainingAmount)}</strong>
            </div>

            <div className="flex justify-between border-t border-[#f0e2e7] pt-3">
              <span>{t("transferInstructions.totalOrder")}</span>
              <strong>{egp(total)}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-6 h-11 w-full rounded-xl bg-[#f72568] text-[10px] font-medium text-white transition hover:bg-[#df1758]"
        >
          {t("transferInstructions.madeTransfer")}
          <ArrowUpRight size={13} className="ml-1 inline" />
        </button>

        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-1 text-[10px] text-[#777078] hover:text-[#f72568]"
        >
          <ChevronLeft size={13} />
          {t("transferInstructions.changeMethod")}
        </button>
      </section>

      <aside className="rounded-xl bg-[#fff5f8] p-5 md:p-6">
        <h2 className="font-serif text-[20px] font-semibold">
          {t("transferInstructions.paymentSummary")}
        </h2>

        <p className="mt-5 text-[10px] text-[#888087]">
          {t("transferInstructions.paymentMethod")}
        </p>

        <p className="mt-1 text-[12px] font-semibold">{methodName}</p>

        <div className="mt-5 border-t border-[#f0e2e7] pt-4">
          <div className="flex justify-between text-[10px]">
            <span>{t("transferInstructions.payNow")}</span>
            <strong>{egp(amountToPay)}</strong>
          </div>

          <div className="mt-3 flex justify-between text-[10px]">
            <span>{t("transferInstructions.payOnDelivery")}</span>
            <strong>{egp(remainingAmount)}</strong>
          </div>

          <div className="mt-4 flex justify-between border-t border-[#f0e2e7] pt-3 text-[13px] font-semibold">
            <span>{t("transferInstructions.total")}</span>
            <span>{egp(total)}</span>
          </div>
        </div>

        <p className="mt-5 text-[9px] leading-relaxed text-[#888087]">
          {t("transferInstructions.receiptReminder")}
        </p>
      </aside>
    </div>
  );
}
