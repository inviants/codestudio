import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../components/ui/Toast";

export default function CodeStudioProvider({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  );
}
