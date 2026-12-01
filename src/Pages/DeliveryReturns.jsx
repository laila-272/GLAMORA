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
      } catch (err) {
        console.error("Failed to fetch policies:", err);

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
    <main className="mx-auto max-w-[780px] px-4 pb-16 pt-4 text-[#292329] md:px-6">
      <nav
        className="flex items-center gap-1.5 text-[11px] text-[#888087]"
        aria-label={t("breadcrumb")}
      >
        <Link
          to="/"
          className="transition-colors hover:text-[#f72568] hover:underline"
        >
          {t("home")}
        </Link>
        <span>/</span>
        <span className="text-[#4a424a]">{t("policies")}</span>
      </nav>

      <header className="mt-5 border-b border-[#f1eeef] pb-6">
        <h1 className="font-serif text-[38px] font-medium leading-tight tracking-[-0.01em] md:text-[48px]">
          {t("policies")}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#777078]">
          {t("policiesSubtitle", {
            defaultValue:
              "Everything you need to know about shipping, delivery timelines, and returns.",
          })}
        </p>
      </header>

      {loading ? (
        <div className="mt-8 space-y-5" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-[#f1eeef] bg-[#fffafb] p-6"
            >
              <div className="h-5 w-48 rounded-md bg-[#f3e6eb]" />
              <div className="mt-4 space-y-2.5">
                <div className="h-3.5 w-full rounded bg-[#f6ecef]" />
                <div className="h-3.5 w-11/12 rounded bg-[#f6ecef]" />
                <div className="h-3.5 w-4/5 rounded bg-[#f6ecef]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-[#f8dbe4] bg-[#fdf5f8] p-6 text-[13px] text-[#6d656c]"
        >
          <p className="font-medium text-[#292329]">{t("policyLoadError")}</p>
        </div>
      ) : policies.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-[#fdf5f8] p-6 text-[13px] text-[#6d656c]">
          <p>{t("noPolicies")}</p>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {policies.map((policy, index) => (
            <section
              key={policy.id}
              className="rounded-2xl border border-[#f1eeef] bg-white p-6 transition-colors hover:border-[#f6dde6]"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-[11px] font-semibold tracking-wider text-[#f72568]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="font-serif text-[21px] font-semibold leading-snug text-[#292329]">
                  {policy.title}
                </h2>
              </div>

              <p className="mt-3 whitespace-pre-line text-[13px] leading-[1.8] text-[#4a424a]">
                {policy.content}
              </p>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
