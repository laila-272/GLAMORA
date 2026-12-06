import { useEffect, useState } from "react";
import { ArrowUpRight, Copy, ChevronLeft, ImagePlus } from "lucide-react";
import { egp } from "../Context/CartContext.jsx";
import { getSettings } from "../Services/settingsService.js";

const METHOD_NAMES = {
  instapay: "InstaPay",
  vodafone: "Vodafone Cash",
  fawry: "Fawry",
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

  const methodName = METHOD_NAMES[method] || "Payment";

  const account =
    method === "instapay"
      ? settings?.instapay_number
      : method === "vodafone"
        ? settings?.vodafone_cash_number
        : null;

  const paymentUrl = PAYMENT_URLS[method];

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
          Your cart / Checkout / {methodName}
        </nav>

        <header className="mt-3">
          <h1 className="font-serif text-[30px] font-medium leading-tight md:text-[38px]">
            A few taps, and it's yours.
          </h1>

          <p className="mt-2 text-[11px] text-[#6d656c]">
            Transfer using {methodName}, then upload your receipt.
          </p>
        </header>

        <div className="mt-7 rounded-xl bg-[#fff5f8] p-5 md:p-7">
          <p className="text-[15px] font-black italic text-[#47306c]">
            {methodName}
          </p>

          <p className="mt-6 text-[9px] uppercase tracking-wider text-[#888087]">
            Amount to transfer
          </p>

          <h2 className="mt-2 font-serif text-[34px]">{egp(amountToPay)}</h2>

          <p className="mt-2 text-[10px] text-[#888087]">
            Transfer this amount to complete your payment.
          </p>

          <div className="mt-6 flex flex-col gap-5 rounded-xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[10px]">
                {method === "instapay"
                  ? "InstaPay account"
                  : method === "vodafone"
                    ? "Vodafone Cash number"
                    : "Fawry payment details"}
              </p>

              <p className="mt-2 break-all text-[16px] font-semibold">
                {settings
                  ? account || "Payment details are currently unavailable."
                  : "Loading payment details..."}
              </p>

              <button
                type="button"
                onClick={copyAccount}
                disabled={!account}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#f72568] px-4 py-2 text-[9px] text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Copy size={11} />
                {copied ? "Copied!" : "Copy details"}
              </button>
            </div>

            <div className="flex h-[135px] w-[135px] shrink-0 items-center justify-center border border-dashed border-[#e6b7c8] bg-[#fff7fa] p-3">
              <div className="text-center">
                <ImagePlus size={25} className="mx-auto text-[#e6a1b9]" />

                <p className="mt-2 text-[9px] text-[#888087]">
                  QR code unavailable
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[9px] leading-relaxed text-[#888087]">
            Open your payment application and complete the transfer using the
            details above.
          </p>

          {paymentUrl && (
            <a
              href={paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-full bg-[#f72568] px-5 text-[10px] font-medium text-white transition hover:bg-[#df1758]"
            >
              Open {methodName}
              <ArrowUpRight size={13} />
            </a>
          )}
        </div>

        <div className="mt-5 rounded-xl border border-[#f0e2e7] p-4">
          <p className="font-serif text-[16px]">Your payment plan</p>

          <div className="mt-4 space-y-3 text-[10px]">
            <div className="flex justify-between">
              <span>Transfer now</span>
              <strong>{egp(amountToPay)}</strong>
            </div>

            <div className="flex justify-between">
              <span>Due on delivery</span>
              <strong>{egp(remainingAmount)}</strong>
            </div>

            <div className="flex justify-between border-t border-[#f0e2e7] pt-3">
              <span>Total order</span>
              <strong>{egp(total)}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-6 h-11 w-full rounded-xl bg-[#f72568] text-[10px] font-medium text-white transition hover:bg-[#df1758]"
        >
          I've made the transfer
          <ArrowUpRight size={13} className="ml-1 inline" />
        </button>

        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-1 text-[10px] text-[#777078] hover:text-[#f72568]"
        >
          <ChevronLeft size={13} />
          Change payment method
        </button>
      </section>

      <aside className="rounded-xl bg-[#fff5f8] p-5 md:p-6">
        <h2 className="font-serif text-[20px] font-semibold">
          Payment summary
        </h2>

        <p className="mt-5 text-[10px] text-[#888087]">Payment method</p>

        <p className="mt-1 text-[12px] font-semibold">{methodName}</p>

        <div className="mt-5 border-t border-[#f0e2e7] pt-4">
          <div className="flex justify-between text-[10px]">
            <span>Pay now</span>
            <strong>{egp(amountToPay)}</strong>
          </div>

          <div className="mt-3 flex justify-between text-[10px]">
            <span>Pay on delivery</span>
            <strong>{egp(remainingAmount)}</strong>
          </div>

          <div className="mt-4 flex justify-between border-t border-[#f0e2e7] pt-3 text-[13px] font-semibold">
            <span>Total</span>
            <span>{egp(total)}</span>
          </div>
        </div>

        <p className="mt-5 text-[9px] leading-relaxed text-[#888087]">
          Keep your transaction receipt. You will need it in the next step.
        </p>
      </aside>
    </div>
  );
}
