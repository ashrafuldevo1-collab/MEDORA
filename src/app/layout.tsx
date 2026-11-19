import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Hind_Siliguri } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MEDORA — Advanced Medical Center | Care Beyond Expectations",
  description:
    "MEDORA Advanced Medical Center — a premium private hospital in Dhaka offering 40+ specialties, world-class diagnostics, 24/7 emergency care and internationally trained specialists. Book appointments online.",
  keywords: ["MEDORA", "hospital", "healthcare", "Dhaka", "appointment", "doctors", "diagnostics", "emergency care"],
  authors: [{ name: "7one Studio" }],
  openGraph: {
    title: "MEDORA — Advanced Medical Center",
    description: "Care Beyond Expectations. Premium private healthcare in Dhaka.",
    siteName: "MEDORA Advanced Medical Center",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1220" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} ${hind.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
