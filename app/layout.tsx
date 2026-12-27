import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SummarizeAI — Make long text simple",
  description: "Turn long articles, notes, and documents into clear, useful summaries with AI."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
