import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ProductListing from "./ProductListing";
import { getProducts } from "../Services/productService.js";

const TYPE_ALIASES = {
  women: ["women", "نسائي"],
  men: ["men", "رجالي"],
  unisex: ["unisex", "للجنسين"],
};

export default function Shop() {
  const { t, i18n } = useTranslation();

  const [params] = useSearchParams();
  const requestedType = params.get("type");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [i18n.language]);

  const normalizedKey = requestedType?.trim().toLowerCase();
  const allowedValues = normalizedKey
    ? (TYPE_ALIASES[normalizedKey] ?? [normalizedKey])
    : [];

  const gender = !requestedType
    ? ""
    : (products.find((product) =>
        allowedValues.includes(product.type?.trim().toLowerCase()),
      )?.type ?? requestedType);

  if (loading) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <p className="text-sm text-[#5a4a4d]">{t("loadingProducts")}</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
        <p className="text-sm text-red-600">{t("loadProductsError")}</p>
      </main>
    );
  }

  return (
    <ProductListing
      key={`${i18n.language}-${gender}`}
      crumbs={[
        { label: t("home"), to: "/" },
        { label: t("shopAll"), to: "/shop" },
        { label: t("newIn") },
      ]}
      title={t("shopAllTitle")}
      subtitle={t("shopAllSubtitle")}
      items={products}
      showBrand
      initialGender={gender}
      productHref={(p) => `/product/${p.id}`}
    />
  );
}
