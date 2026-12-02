
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ProductListing from "./ProductListing";
import {
  getProducts,
  getProductsByGender,
} from "../Services/productService.js";

export default function Shop() {
  const { t, i18n } = useTranslation();

  const { genderId } = useParams();

  const [products, setProducts] = useState([]);
  const [genderName, setGenderName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        if (genderId) {
          const data = await getProductsByGender(genderId);

          if (isMounted) {
            setProducts(data.products);
            setGenderName(data.name);
          }
        } else {
          const data = await getProducts();

          if (isMounted) {
            setProducts(data);
            setGenderName("");
          }
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);

        if (isMounted) {
          setError("Unable to load products. Please try again.");
          setProducts([]);
          setGenderName("");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [genderId, i18n.language]);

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
      key={`${i18n.language}-${genderId || "all"}`}
      crumbs={[
        { label: t("home"), to: "/" },
        { label: t("shopAll"), to: "/shop" },
        { label: genderName || t("newIn") },
      ]}
      title={genderName || t("shopAllTitle")}
      subtitle={t("shopAllSubtitle")}
      items={products}
      showBrand
      initialGender={genderName}
      productHref={(p) => `/product/${p.id}`}
    />
  );
}
