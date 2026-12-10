import "./globals.css";
import AppProvider from "@/providers/app-provider";
import { Plus_Jakarta_Sans, Fira_Code } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira",
  display: "swap",
});
export const metadata = {
  title: "Product - E-Commerce Store",
  description: "Explore and purchase quality products.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${jakarta.variable} ${firaCode.variable}  font-sans antialiased`}
      >
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
