import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { AppShell } from "@/components/AppShell";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Pack & Ship Admin Portal",
  description: "Pack & Ship Admin Portal — POS, Master Data, Reports & Transactions",
  icons: {
    icon: "/logo-light.webp",
    apple: "/logo-light.webp",
  },
};

export const viewport: Viewport = {
  themeColor: "#0C0B26",
};

export const instant = false;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F2F3F8] text-[#14132E]">
        <AuthProvider>
          <Suspense fallback={null}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
