import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { getPublicSiteData } from "@/lib/cms";
import { SITE_URL } from "@/lib/business-info";
import { ScrollProgressBar } from "@/components/studio/ScrollProgressBar";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

function parseSiteUrl(raw: string | undefined): URL {
  const trimmed = raw?.trim();
  if (!trimmed) return new URL(SITE_URL);
  try {
    return new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
  } catch {
    return new URL(SITE_URL);
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const businessName =
    settings?.business_name ||
    settings?.studio_name ||
    "Dudes Car Detailing Mafia";
  const description =
    settings?.footer_description ||
    "Premium car and bike detailing, paint protection film (PPF), ceramic and graphene coatings in Rajakkad, Idukki, Kerala.";
  const ogImage =
    hero?.desktop_image_url || settings?.about_image_url || "/studio-car.png";

  return {
    metadataBase: parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
    title: {
      default: `${businessName} — Car Detailing Studio in Rajakkad, Idukki, Kerala`,
      template: `%s | ${businessName}`,
    },
    description,
    robots: {
      index: true,
      follow: true,
    },
    verification: {
      google: "wEk1vPbBh980zgfQJixIfc4OlW3qNs0aH_XxfPpbs3g",
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: businessName,
      title: `${businessName} — Car Detailing Studio in Rajakkad, Idukki, Kerala`,
      description,
      images: [{ url: ogImage, alt: businessName }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${businessName} — Car Detailing Studio in Rajakkad, Idukki, Kerala`,
      description,
      images: [ogImage],
    },
    icons: {
      icon: "/favicon.png",
      apple: "/favicon.png",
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
