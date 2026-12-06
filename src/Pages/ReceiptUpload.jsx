import { useEffect, useRef, useState } from "react";
import { Upload, ImagePlus, ChevronLeft, Check, X } from "lucide-react";
import { egp } from "../Context/CartContext.jsx";

export default function ReceiptUpload({
  method,
  amountToPay,
  remainingAmount,
  total,
  onSubmit,
  onBack,
  submitting,
  error,
}) {
  const [receipt, setReceipt] = useState(null);
  const [preview, setPreview] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!receipt) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(receipt);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [receipt]);

  const methodNames = {
    instapay: "InstaPay",
    vodafone: "Vodafone Cash",
    fawry: "Fawry",
  };

  const handleFile = (file) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Maximum file size is 10 MB.");
      return;
    }

    setReceipt(file);
  };

  const removeReceipt = () => {
    setReceipt(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="mt-7 grid items-start gap-7 lg:grid-cols-[64fr_36fr]">
      <section>
        <nav className="text-[9px] text-[#888087]">
          Your cart / Checkout / Upload receipt
        </nav>

        <header className="mt-3">
          <h1 className="font-serif text-[30px] font-medium leading-tight md:text-[38px]">
            One last thing: your receipt.
          </h1>

          <p className="mt-2 text-[11px] text-[#6d656c]">
            Upload your {methodNames[method]} transfer receipt to continue.
          </p>
        </header>

        <div className="mt-7 rounded-xl bg-[#fff5f8] p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-[20px] font-semibold">
              Your transfer receipt
            </h2>

            {receipt && (
              <span className="flex items-center gap-1 text-[9px] text-[#27865c]">
                <Check size={12} />
                Selected
              </span>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />

          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFile(event.dataTransfer.files?.[0]);
            }}
            className={`relative mt-5 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed p-5 transition ${
              receipt
                ? "border-[#f72568] bg-white"
                : "border-[#e6aabd] bg-white hover:bg-[#fffafd]"
            }`}
          >
            {preview ? (
              <>
                <button
                  type="button"
                  onClick={removeReceipt}
                  className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#fff5f8] text-[#f72568]"
                  aria-label="Remove receipt"
                >
                  <X size={14} />
                </button>

                <img
                  src={preview}
                  alt="Payment receipt preview"
                  className="max-h-[190px] max-w-full rounded-lg object-contain"
                />

                <p className="mt-4 max-w-full truncate text-[10px] font-medium">
                  {receipt.name}
                </p>

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="mt-2 text-[10px] text-[#f72568] underline"
                >
                  Change image
                </button>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fff0f5]">
                  <ImagePlus size={23} className="text-[#f72568]" />
                </div>

                <p className="mt-4 text-[12px] font-semibold">
                  Drag & drop your receipt here
                </p>

                <p className="mt-2 text-center text-[9px] text-[#888087]">
                  JPG, PNG or WEBP · Maximum 10 MB
                </p>

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="mt-5 inline-flex h-9 items-center gap-2 rounded-full bg-[#f72568] px-5 text-[10px] font-medium text-white transition hover:bg-[#df1758]"
                >
                  <Upload size={13} />
                  Choose image
                </button>
              </>
            )}
          </div>

          <p className="mt-4 text-[9px] leading-relaxed text-[#888087]">
            Make sure the transaction amount, recipient and reference number are
            visible in your screenshot.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-[10px] text-red-600"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={!receipt || submitting}
          onClick={() => onSubmit(receipt)}
          className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f72568] text-[10px] font-medium text-white transition hover:bg-[#df1758] disabled:cursor-not-allowed disabled:bg-[#efb0c5]"
        >
          {submitting ? (
            "Submitting your order..."
          ) : (
            <>
              Upload receipt & confirm order
              <Check size={13} />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="mt-4 inline-flex items-center gap-1 text-[10px] text-[#777078] hover:text-[#f72568]"
        >
          <ChevronLeft size={13} />
          Back to payment instructions
        </button>
      </section>

      <aside className="space-y-5">
        <div className="rounded-xl bg-[#fff5f8] p-5 md:p-6">
          <h2 className="font-serif text-[20px] font-semibold">
            Payment summary
          </h2>

          <p className="mt-5 text-[9px] text-[#888087]">Payment method</p>

          <p className="mt-1 text-[12px] font-semibold">
            {methodNames[method]}
          </p>

          <div className="mt-5 border-t border-[#f0e2e7] pt-4">
            <p className="text-[9px] text-[#888087]">Amount transferred</p>

            <p className="mt-2 font-serif text-[29px]">{egp(amountToPay)}</p>
          </div>

          <div className="mt-5 space-y-3 border-t border-[#f0e2e7] pt-4 text-[10px]">
            <div className="flex justify-between">
              <span>Due on delivery</span>
              <strong>{egp(remainingAmount)}</strong>
            </div>

            <div className="flex justify-between border-t border-[#f0e2e7] pt-3 text-[13px]">
              <span className="font-semibold">Order total</span>
              <strong>{egp(total)}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#f0e2e7] p-5">
          <h2 className="font-serif text-[17px]">Before you upload</h2>

          <div className="mt-4 space-y-4 text-[10px] text-[#777078]">
            <div className="flex gap-3">
              <Check size={14} className="shrink-0 text-[#f72568]" />
              <span>Make sure your transfer is completed.</span>
            </div>

            <div className="flex gap-3">
              <Check size={14} className="shrink-0 text-[#f72568]" />
              <span>Check that the amount is correct.</span>
            </div>

            <div className="flex gap-3">
              <Check size={14} className="shrink-0 text-[#f72568]" />
              <span>Upload a clear and readable receipt.</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
