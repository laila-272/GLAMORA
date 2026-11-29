import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getPolicies } from "../Services/policyService.js";

export default function DeliveryReturns() {
  const { t, i18n } = useTranslation();

  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPolicies = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getPolicies();

        if (isMounted) {
          setPolicies(data.filter((policy) => policy.is_active));
        }
      } catch (error) {
        console.error("Failed to fetch policies:", error);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPolicies();

    return () => {
      isMounted = false;
    };
  }, [i18n.language]);

  return (
    <main className="mx-auto max-w-[760px] px-4 pb-16 pt-3 text-[#292329] md:px-6">
      <nav className="text-[10px] text-[#888087]" aria-label={t("breadcrumb")}>
        <Link to="/" className="hover:underline">
          {t("home")}
        </Link>{" "}
        / <span>{t("policies")}</span>
      </nav>

      <h1 className="mt-5 font-serif text-[40px] font-medium leading-none md:text-[52px]">
        {t("policies")}
      </h1>

      {loading ? (
        <p className="mt-8 text-[13px] text-[#888087]">
          {t("loadingPolicies")}
        </p>
      ) : error ? (
        <p className="mt-8 text-[13px] text-[#888087]">
          {t("policyLoadError")}
        </p>
      ) : policies.length === 0 ? (
        <p className="mt-8 text-[13px] text-[#888087]">{t("noPolicies")}</p>
      ) : (
        <div className="mt-8 space-y-8 text-[13px] leading-relaxed text-[#3a323a]">
          {policies.map((policy) => (
            <section key={policy.id}>
              <h2 className="font-serif text-[20px] font-semibold">
                {policy.title}
              </h2>

              <p className="mt-2 whitespace-pre-line">{policy.content}</p>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
