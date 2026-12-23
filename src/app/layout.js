import "./globals.css";
import AppProvider from "@/providers/app-provider";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/fira-code";

export const metadata = {
  title: "Product - E-Commerce Store",
  description: "Explore and purchase quality products.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
