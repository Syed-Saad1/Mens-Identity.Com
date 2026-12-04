import QueryProvider from "./query-provider";
import { Toaster } from "sonner";

export default function AppProvider({ children }) {
  return (
    <QueryProvider>
      {children}

      <Toaster position="top-right" richColors closeButton />
    </QueryProvider>
  );
}
