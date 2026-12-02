import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getPolicies } from "../Services/policyService.js";

export default function AnnouncementBar() {
  const { i18n } = useTranslation();

  const [policies, setPolicies] = useState([]);
  const [repeatCount, setRepeatCount] = useState(1);

  const containerRef = useRef(null);
  const firstGroupRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const fetchPolicies = async () => {
      try {
        const data = await getPolicies();

        const policiesData = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];

        const activePolicies = policiesData
          .filter(
            (policy) =>
              typeof policy?.summary === "string" &&
              policy.summary.trim().length > 0,
          )
          .map((policy, index) => ({
            id: policy.id ?? index,
            summary: policy.summary.trim(),
          }));

        if (!cancelled) {
          setPolicies(activePolicies);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch policies:", error);
        }
      }
    };

    fetchPolicies();

    return () => {
      cancelled = true;
    };
  }, [i18n.language]);

  const recalculateRepeats = useCallback(() => {
    const containerWidth = containerRef.current?.clientWidth ?? 0;
    const baseGroupWidth =
      (firstGroupRef.current?.scrollWidth ?? 0) / Math.max(repeatCount, 1);

    if (!containerWidth || !baseGroupWidth) return;

    const needed = Math.max(
      1,
      Math.ceil((containerWidth + 64) / baseGroupWidth),
    );

    setRepeatCount((prev) => (prev === needed ? prev : needed));
  }, [repeatCount]);

  useEffect(() => {
    if (!policies.length) return;

    recalculateRepeats();

    const observer = new ResizeObserver(() => {
      recalculateRepeats();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    if (firstGroupRef.current) {
      observer.observe(firstGroupRef.current);
    }

    window.addEventListener("resize", recalculateRepeats);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", recalculateRepeats);
    };
  }, [policies, recalculateRepeats]);

  if (!policies.length) return null;

  const expandedPolicies = Array.from({ length: repeatCount }, (_, cycle) =>
    policies.map((policy) => ({
      ...policy,
      key: `${cycle}-${policy.id}`,
    })),
  ).flat();

  return (
    <div
      ref={containerRef}
      className="min-h-10 overflow-hidden bg-[#1D1D1B] text-white"
    >
      <div className="announcement-track flex w-max min-h-10 items-center text-xs tracking-wide">
        {[0, 1].map((group) => (
          <div
            key={group}
            ref={group === 0 ? firstGroupRef : null}
            className="flex shrink-0 items-center gap-8 pr-8"
            aria-hidden={group === 1}
          >
            {expandedPolicies.map((item) => (
              <span
                key={`${group}-${item.key}`}
                className="shrink-0 whitespace-nowrap px-4 text-sm sm:px-6 sm:text-base"
                dir="auto"
              >
                {item.summary}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
