import { API_BASE_URL } from "../../config/api";

export const handleLogout = async () => {
  try {
    await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch (error) {
    console.error("Logout failed", error);
  } finally {
    localStorage.clear();
    window.location.href = "/login";
  }
};
