import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CreditTrail Audit — Solar credit clarity",
  description: "Independent, source-linked reconciliation of rooftop solar energy credits. Browser-first prototype using synthetic example data.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
