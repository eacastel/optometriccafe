import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  description: "Find your way back to Optometric Cafe's eyewear, fittings, and optical services.",
  openGraph: null,
};

export default function NotFound() {
  return (
    <main id="main-content">
      <section className="content-hero not-found-layout" aria-labelledby="not-found-title">
        <div>
          <p className="eyebrow">Optometric Cafe / 404</p>
          <h1 id="not-found-title">Page not found</h1>
          <p className="lead">This page may have moved or the link may be incorrect.</p>
          <nav className="section-ctas" aria-label="Find your way back">
            <Link className="button primary" href="/">
              <ArrowLeft size={17} aria-hidden="true" /> Back to homepage
            </Link>
            <Link className="button secondary" href="/services/">
              Browse optical services
            </Link>
            <Link className="text-link" href="/search/">
              <Search size={16} aria-hidden="true" /> Search the site
            </Link>
          </nav>
        </div>
        <Image
          className="not-found-art"
          src="/images/optical-404.svg"
          alt="Eyeglasses with one amber lens lifted out of its frame"
          width={520}
          height={270}
          unoptimized
          loading="eager"
        />
      </section>
    </main>
  );
}
