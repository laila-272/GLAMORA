import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AccountLayout from "./AccountLayout";
import { egp } from "../../Context/CartContext";
import { getOrders } from "../../Services/OrdersService.js";

const TABS = [
  { key: "All", label: "allOrders" },
  { key: "pending", label: "pending" },
  { key: "delivered", label: "delivered" },
  { key: "cancelled", label: "cancelled" },
];

const formatDate = (date, language) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString(language === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case "delivered":
      return "text-[#5b6a46]";
    case "cancelled":
    case "failed":
      return "text-[#f32970]";
    default:
      return "text-[#4a424a]";
  }
}

// Return the product name based on the selected app language.
function getProductName(item, language) {
  const isArabic = language?.startsWith("ar");

  if (isArabic) {
    return item.product_name || item.product?.name || "";
  }

  return item.product?.name || item.product_name || "";
}

function ItemsCell({ order }) {
  const { t, i18n } = useTranslation();
  const items = order.items || [];

  return (
    <div className="text-[10px] leading-[1.7] text-[#4a424a]">
      <p>
        {items.length}{" "}
        {t(items.length === 1 ? "myOrders.scent" : "myOrders.scents")}
      </p>

      {items.map((item) => (
        <p key={item.id}>
          {getProductName(item, i18n.language)}
          {item.product?.size ? ` · ${item.product.size}` : ""}
          {` · ${t("myOrders.qty")} ${item.quantity}`}
        </p>
      ))}
    </div>
  );
}

function OrderCard({ order }) {
  const { t, i18n } = useTranslation();

  return (
    <article className="border-b border-[#f1dfe5] py-5 last:border-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-normal text-[#292329]">
          {order.order_number}
        </p>

        <p className={`text-[9px] ${getStatusColor(order.status)}`}>
          {t(`myOrders.status.${order.status?.toLowerCase()}`, {
            defaultValue: order.status || t("myOrders.unknown"),
          })}
        </p>
      </div>

      <p className="mt-2 text-[10px] text-[#6d656c]">
        {formatDate(order.created_at, i18n.language)}
      </p>

      <div className="mt-4">
        <ItemsCell order={order} />
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="text-[11px] font-semibold leading-[1.7]">
          <p>{egp(order.total)}</p>
          <p>
            {t("myOrders.merchandise")} {egp(order.subtotal)}
          </p>
          <p>
            {t("myOrders.delivery")} {egp(order.shipping_cost)}
          </p>
        </div>

        <Link
          to={`/account/orders/${order.id}`}
          className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border border-[#eae7e9] bg-white px-4 text-[9px] font-medium"
        >
          {t("myOrders.viewDetails")}
        </Link>
      </div>
    </article>
  );
}

export default function MyOrders() {
  const { t } = useTranslation();

  const [tab, setTab] = useState("All");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      console.error(
        "Failed to fetch orders:",
        err.response?.data || err.message,
      );

      setError(err.response?.status === 401 ? "loginRequired" : "loadError");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const counts = useMemo(() => {
    return TABS.reduce((result, currentTab) => {
      result[currentTab.key] =
        currentTab.key === "All"
          ? orders.length
          : orders.filter(
              (order) => order.status?.toLowerCase() === currentTab.key,
            ).length;

      return result;
    }, {});
  }, [orders]);

  const shown = useMemo(
    () =>
      tab === "All"
        ? orders
        : orders.filter((order) => order.status?.toLowerCase() === tab),
    [orders, tab],
  );

  return (
    <AccountLayout
      current="orders"
      title={t("myOrders.title")}
      subtitle={t("myOrders.subtitle")}
    >
      <div
        role="tablist"
        aria-label={t("myOrders.orderStatus")}
        className="flex flex-wrap gap-x-6 gap-y-3 px-1 text-[12px] sm:px-4"
      >
        {TABS.map((item) => (
          <button
            key={item.key}
            role="tab"
            type="button"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`whitespace-nowrap border-b-2 pb-1 ${
              tab === item.key
                ? "border-[#292329] font-semibold"
                : "border-transparent"
            }`}
          >
            {t(`myOrders.tabs.${item.label}`)} ({counts[item.key]})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-5 rounded-3xl bg-[#fff5f8] py-16 text-center text-[11px] text-[#6d656c]">
          {t("myOrders.loading")}
        </div>
      ) : error ? (
        <div className="mt-5 rounded-3xl bg-[#fff5f8] px-4 py-12 text-center">
          <p className="text-[12px] text-[#6d656c]">
            {t(`myOrders.errors.${error}`)}
          </p>

          <button
            type="button"
            onClick={fetchOrders}
            className="mt-4 rounded-full border border-[#eae7e9] bg-white px-5 py-2 text-[10px]"
          >
            {t("myOrders.tryAgain")}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 rounded-3xl bg-[#fff5f8] px-4 md:hidden">
            {shown.length > 0 ? (
              shown.map((order) => <OrderCard key={order.id} order={order} />)
            ) : (
              <p className="py-8 text-center text-[10px] text-[#6d656c]">
                {t("myOrders.noOrders")}
              </p>
            )}
          </div>

          <div className="mt-5 hidden overflow-x-auto rounded-3xl bg-[#fff5f8] p-6 md:block">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[#f1dfe5] text-[10px] font-medium text-[#6d656c]">
                  {[
                    "orderNumber",
                    "date",
                    "status",
                    "items",
                    "total",
                    "actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="pb-4 pr-4 font-medium"
                    >
                      {t(`myOrders.table.${heading}`)}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {shown.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[#f1dfe5] align-middle last:border-0"
                  >
                    <th
                      className="py-6 pr-4 text-[11px] font-normal"
                      scope="row"
                    >
                      {order.order_number}
                    </th>

                    <td className="py-6 pr-4 text-[10px] text-[#6d656c]">
                      {formatDate(order.created_at, "en")}
                    </td>

                    <td
                      className={`py-6 pr-4 text-[9px] ${getStatusColor(
                        order.status,
                      )}`}
                    >
                      {t(`myOrders.status.${order.status?.toLowerCase()}`, {
                        defaultValue: order.status || t("myOrders.unknown"),
                      })}
                    </td>

                    <td className="py-6 pr-4">
                      <ItemsCell order={order} />
                    </td>

                    <td className="py-6 pr-4 text-[11px] font-semibold leading-[1.7]">
                      <p>{egp(order.total)}</p>
                      <p>
                        {t("myOrders.merchandise")} {egp(order.subtotal)}
                      </p>
                      <p>
                        {t("myOrders.delivery")} {egp(order.shipping_cost)}
                      </p>
                    </td>

                    <td className="py-6">
                      <Link
                        to={`/account/orders/${order.id}`}
                        className="inline-flex h-8 items-center whitespace-nowrap rounded-full border border-[#eae7e9] bg-white px-4 text-[9px] font-medium"
                      >
                        {t("myOrders.viewDetails")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {shown.length === 0 && (
              <p className="py-8 text-center text-[10px] text-[#6d656c]">
                {t("myOrders.noOrders")}
              </p>
            )}
          </div>
        </>
      )}

      <Link
        to="/delivery-returns"
        className="mt-5 inline-block text-[11px] text-[#f72568] underline underline-offset-2"
      >
        {t("myOrders.needHelp")}
      </Link>
    </AccountLayout>
  );
}
