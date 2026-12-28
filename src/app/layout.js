import "./globals.css";
import AppProvider from "@/providers/app-provider";
import "@fontsource-variable/inter";
import "@fontsource-variable/fira-code";

export const metadata = {
  title: "Product - E-Commerce Store",
  description: "Explore and purchase quality products.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
