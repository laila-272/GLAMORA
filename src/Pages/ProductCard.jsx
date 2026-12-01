import { Link } from "react-router-dom";
import ProductPrice from "./ProductPrice";

export default function ProductCard({ product }) {
  const {
    id,
    name,
    sizes,
    size,
    original_price,
    sale_price,
    originalPrice,
    salePrice,
    badge,
    image,
    alt,
  } = product;

  return (
    <article className="group">
      <Link to={`/product/${id}`} className="block">
        <div className="relative aspect-[79/95] overflow-hidden rounded-[3px] bg-cream">
          {image ? (
            <img
              src={image}
              alt={alt || name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] text-ink/50">
              No image available
            </div>
          )}

          {badge && (
            <span className="absolute right-[2.5%] top-[1.5%] min-w-[29%] rounded-full bg-white px-3 py-[5px] text-center text-[9px] font-medium leading-none text-ink">
              {badge}
            </span>
          )}
        </div>

        <h3 className="mt-3 font-serif text-[13px] leading-snug">{name}</h3>

        <p className="mt-0.5 text-[10px] text-mist">{sizes || size}</p>

        <ProductPrice
          originalPrice={originalPrice ?? original_price}
          salePrice={salePrice ?? sale_price}
          className="mt-1"
        />
      </Link>
    </article>
  );
}
