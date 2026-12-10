// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { ChevronDown } from "lucide-react";
// import { useAccount } from "../../Context/AccountContext";
// import { useTranslation } from "react-i18next";

// const HELP_LINKS = [
//   { label: "deliveryReturns", to: "/delivery-returns" },
//   { label: "myOrders", to: "/account/orders" },
// ];

// const TOPICS = [
//   { value: "scentAdvice", label: "topics.scentAdvice" },
//   { value: "deliveryReturns", label: "topics.deliveryReturns" },
//   { value: "productCare", label: "topics.productCare" },
//   { value: "account", label: "topics.account" },
//   { value: "other", label: "topics.other" },
// ];

// const field =
//   "h-11 w-full rounded-xl border border-[#eae7e9] bg-white px-4 text-[12px] text-[#292329] outline-none placeholder:text-[#b9b3b8] focus:border-[#f72568]";

// const label = "mb-2 block text-[10px] font-medium";

// export default function Contact() {
//   const { t, i18n } = useTranslation();
//   const { profile } = useAccount();

//   const isArabic = i18n.language.startsWith("ar");

//   const [form, setForm] = useState({
//     name: `${profile.firstName || ""} ${profile.lastName || ""}`.trim(),
//     email: profile.email || "",
//     topic: "",
//     order: "",
//     message: "",
//   });

//   const [messageError, setMessageError] = useState("");
//   const [submitted, setSubmitted] = useState(false);

//   const change = (e) => {
//     setSubmitted(false);

//     if (e.target.name === "message") {
//       setMessageError("");
//     }

//     setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
//   };

//   const submit = (e) => {
//     e.preventDefault();

//     if (!form.message.trim()) {
//       setMessageError(t("contactPage.messageError"));
//       return;
//     }

//     // No backend endpoint exists yet.
//     setSubmitted(true);

//     setForm((f) => ({
//       ...f,
//       topic: "",
//       order: "",
//       message: "",
//     }));
//   };

//   return (
//     <main
//       dir={isArabic ? "rtl" : "ltr"}
//       className="mx-auto max-w-[1240px] px-4 pb-20 pt-6 text-[#292329] md:px-6"
//     >
//       <nav className="text-[10px] text-[#6d656c]" aria-label="Breadcrumb">
//         <Link to="/" className="hover:underline">
//           {t("contactPage.breadcrumbHome")}
//         </Link>{" "}
//         /{" "}
//         <Link to="/delivery-returns" className="hover:underline">
//           {t("contactPage.breadcrumbHelp")}
//         </Link>{" "}
//         / <span>{t("contactPage.breadcrumbContact")}</span>
//       </nav>

//       <header className="mt-3">
//         <h1 className="font-serif text-[40px] font-medium leading-none md:text-[52px]">
//           {t("contactPage.title")}
//         </h1>

//         <p className="mt-5 text-[12px] text-[#6d656c]">
//           {t("contactPage.subtitle")}
//         </p>
//       </header>

//       <div className="mt-8 grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-12">
//         <aside>
//           <h2 className="font-serif text-[24px] font-medium leading-tight">
//             {t("contactPage.asideTitle")}
//           </h2>

//           <p className="mt-4 text-[12px] leading-[1.6] text-[#4a424a]">
//             {t("contactPage.asideDescription")}
//           </p>

//           <section
//             className="mt-6 rounded-3xl bg-[#fff5f8] p-6"
//             aria-labelledby="find-title"
//           >
//             <h3
//               id="find-title"
//               className="font-serif text-[18px] font-medium leading-tight"
//             >
//               {t("contactPage.findTitle")}
//             </h3>

//             <ul className="mt-4 space-y-3.5">
//               {HELP_LINKS.map((link) => (
//                 <li key={link.label}>
//                   <Link
//                     to={link.to}
//                     className="text-[10px] text-[#f72568] underline underline-offset-2"
//                   >
//                     {t(`contactPage.${link.label}`)} →
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </section>

//           <p className="mt-5 text-[9px] leading-[1.5] text-[#6d656c]">
//             {t("contactPage.formNote")}
//           </p>
//         </aside>

//         <form onSubmit={submit}>
//           <p className="text-[9px] text-[#6d656c]">
//             {t("contactPage.requiredNote")}
//           </p>

//           <div className="mt-4 grid gap-x-3 gap-y-4 sm:grid-cols-2">
//             <div>
//               <label htmlFor="name" className={label}>
//                 {t("contactPage.name")} *
//               </label>

//               <input
//                 id="name"
//                 name="name"
//                 required
//                 autoComplete="name"
//                 value={form.name}
//                 onChange={change}
//                 className={field}
//               />
//             </div>

//             <div>
//               <label htmlFor="email" className={label}>
//                 {t("contactPage.email")} *
//               </label>

//               <input
//                 id="email"
//                 name="email"
//                 type="email"
//                 required
//                 autoComplete="email"
//                 value={form.email}
//                 onChange={change}
//                 className={field}
//               />
//             </div>

//             <div>
//               <label htmlFor="topic" className={label}>
//                 {t("contactPage.topicLabel")} *
//               </label>

//               <div className="relative">
//                 <select
//                   id="topic"
//                   name="topic"
//                   required
//                   value={form.topic}
//                   onChange={change}
//                   className={`${field} appearance-none ${
//                     isArabic ? "pl-9" : "pr-9"
//                   } ${form.topic ? "" : "text-[#b9b3b8]"}`}
//                 >
//                   <option value="" disabled>
//                     {t("contactPage.chooseTopic")}
//                   </option>

//                   {TOPICS.map((topic) => (
//                     <option
//                       key={topic.value}
//                       value={topic.value}
//                       className="text-[#292329]"
//                     >
//                       {t(`contactPage.${topic.label}`)}
//                     </option>
//                   ))}
//                 </select>

//                 <ChevronDown
//                   size={13}
//                   className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#8a7a7d] ${
//                     isArabic ? "left-4" : "right-4"
//                   }`}
//                 />
//               </div>
//             </div>

//             <div>
//               <label htmlFor="order" className={label}>
//                 {t("contactPage.orderReference")}
//               </label>

//               <input
//                 id="order"
//                 name="order"
//                 placeholder="GLAMORA-1940"
//                 value={form.order}
//                 onChange={change}
//                 className={field}
//               />
//             </div>
//           </div>

//           <p className="mt-4 text-[9px] text-[#6d656c]">
//             {t("contactPage.topicsLabel")}:{" "}
//             {TOPICS.map((topic) => t(`contactPage.${topic.label}`)).join(" · ")}
//           </p>

//           <div className="mt-4">
//             <label htmlFor="message" className={label}>
//               {t("contactPage.message")} *
//             </label>

//             <textarea
//               id="message"
//               name="message"
//               required
//               rows={5}
//               value={form.message}
//               onChange={change}
//               aria-invalid={!!messageError}
//               aria-describedby={messageError ? "message-error" : undefined}
//               placeholder={t("contactPage.messagePlaceholder")}
//               className={`${field} h-auto min-h-[100px] resize-y py-3 leading-[1.5]`}
//             />

//             <p
//               id="message-error"
//               role="alert"
//               className="mt-1 min-h-[14px] text-[10px] text-[#f72568]"
//             >
//               {messageError}
//             </p>
//           </div>

//           <p className="text-[9px] text-[#6d656c]">
//             {t("contactPage.privacyNote")}
//           </p>

//           <button
//             type="submit"
//             className="mt-4 h-10 w-full rounded-full bg-[#f72568] text-[12px] font-medium text-white"
//           >
//             {t("contactPage.send")}
//           </button>

//           <p
//             role="status"
//             className="mt-3 min-h-[16px] text-[11px] text-[#5b6a46]"
//           >
//             {submitted && t("contactPage.successMessage")}
//           </p>

//           <p className="mt-2 border-t border-[#eae7e9] pt-3 text-[9px] leading-[1.5] text-[#6d656c]">
//             {t("contactPage.footerNote")}
//           </p>
//         </form>
//       </div>
//     </main>
//   );
// }
