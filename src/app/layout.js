import "./globals.css";
import AppProvider from "@/providers/app-provider";

export const metadata = {
  title: "Product - E-Commerce Store",
  description: "Explore and purchase quality products.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
