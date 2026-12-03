"use client";
import { useEffect } from "react";
import { classifyClick } from "@/lib/tracking";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function AnalyticsLinks() {
  useEffect(() => {
    const listener = (event: MouseEvent) => {
      const anchor =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const payload = classifyClick(anchor.href, window.location.href, anchor.dataset.reviewSource);
      if (!payload) return;
      const reviewLabel = payload.event === "oc_review_click" &&
        ["google", "yelp"].includes(anchor.dataset.reviewSource || "")
        ? anchor.dataset.ctaText
        : "";
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        ...payload,
        cta_text: (
          reviewLabel ||
          anchor.getAttribute("aria-label") ||
          anchor.innerText ||
          anchor.textContent ||
          anchor.dataset.ctaText ||
          ""
        )
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 100),
        link_placement: anchor.closest("footer")
          ? "footer"
          : anchor.closest("header,.location-bar")
            ? "header"
            : "content",
      });
    };
    // Capture before Next.js handles navigation. One listener covers React and imported HTML.
    document.addEventListener("click", listener, true);
    return () => document.removeEventListener("click", listener, true);
  }, []);
  return null;
}
