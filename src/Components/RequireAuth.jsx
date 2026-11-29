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
          Please sign in to continue with your order.
        </p>
      </div>
    );
  }

  return children;
}
