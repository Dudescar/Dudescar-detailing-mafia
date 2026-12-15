import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { PublicShell } from "@/components/studio/PublicShell";
import { Arrow } from "@/components/studio/StudioIcons";

export default async function NotFound() {
  const site = await getPublicSiteData();

  return (
    <PublicShell site={site}>
      <section className="studio-shell py-20 md:py-28">
        <div className="rounded-2xl border border-white/10 bg-[#1e1f21] p-8 sm:p-12">
          <p className="section-index">
            <span>404 /</span> Page Not Found
          </p>
          <h1 className="display-title mt-4">
            We couldn&apos;t find that studio page.
          </h1>
          <p className="mt-4 max-w-[52ch] text-sm leading-6 text-stone-300">
            The link may have moved or is no longer available. Explore our car
            and bike detailing treatments or return to the homepage.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/" className="studio-button">
              Back to Home <Arrow className="size-4" />
            </Link>
            <Link href="/services" className="studio-button studio-button-light">
              Explore Services
            </Link>
            <Link href="/contact" className="studio-button studio-button-light">
              Book Consultation
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
