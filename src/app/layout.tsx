import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { getPublicSiteData } from "@/lib/cms";
import { ScrollProgressBar } from "@/components/studio/ScrollProgressBar";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

function parseSiteUrl(raw: string | undefined): URL | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
  } catch {
    return undefined;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicSiteData();
  const businessName =
    settings?.business_name ||
    settings?.studio_name ||
    "Dudes Car Detailing Mafia";

  return {
    metadataBase: parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
    title: {
      default: `${businessName} — Luxury Car Care Studio`,
      template: `%s | ${businessName}`,
    },
    description:
      settings?.footer_description ||
      "Expert automotive detailing, paint protection film, and ceramic coatings.",
    icons: {
      icon: settings?.favicon_url || "/favicon.png",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={dmSans.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ScrollProgressBar />
        {children}
      </body>
    </html>
  );
}
