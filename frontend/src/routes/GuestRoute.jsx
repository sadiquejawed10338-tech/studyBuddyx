import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** Login and register pages bounce signed-in users to the chat. */
export default function GuestRoute({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/" replace /> : children;
}
