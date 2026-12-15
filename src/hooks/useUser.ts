import { useMemo } from "react";
import Cookies from "js-cookie";

// Custom hook to get user info and admin status from cookie
export function useUser() {
  // Get user from cookie and parse it
  const user = useMemo(() => {
    const userStr = Cookies.get("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }, []);

  // Determine if the user is admin
  const isAdmin = user?.group === "admins";

  return { user, isAdmin };
}
