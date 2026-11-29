import { useEffect } from "react";
import { useAuth } from "../Context/AuthContext.jsx";

export default function RequireAuth({ children }) {
  const { isAuthenticated, openAuth } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      openAuth();
    }
  }, [isAuthenticated, openAuth]);

 if (!isAuthenticated) {
   return (
     <div className="flex min-h-[50vh] items-center justify-center">
       <p className="text-sm text-[#6d656c]">
         Please sign in to continue with your order.{" "}
         <button
           type="button"
           onClick={openAuth}
           className="font-semibold text-[#f72568] underline underline-offset-2"
         >
           Sign in
         </button>
       </p>
     </div>
   );
 }

  return children;
}
