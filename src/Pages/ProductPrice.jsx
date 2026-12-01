export default function ProductPrice({
  originalPrice,
  salePrice,
  className = "",
}) {
  const original = Number(originalPrice);
  const sale = Number(salePrice);

  const hasSale =
    salePrice !== null &&
    salePrice !== undefined &&
    salePrice !== "" &&
    Number.isFinite(original) &&
    Number.isFinite(sale) &&
    sale < original;

  const formatPrice = (value) =>
    `EGP ${value.toLocaleString("en-US", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {hasSale ? (
        <>
          <span className="text-[10px] text-[#999] line-through">
            {formatPrice(original)}
          </span>

          <span className="text-[12px] font-semibold text-[#f72568]">
            {formatPrice(sale)}
          </span>
        </>
      ) : (
        <span className="text-[12px] font-semibold">
          {formatPrice(Number.isFinite(original) ? original : 0)}
        </span>
      )}
    </div>
  );
}
