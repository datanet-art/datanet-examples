import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataNet Live Room · Next.js",
  description: "A collaborative DataNet room built with Next.js App Router.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
