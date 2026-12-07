"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { createElement, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const isLiveHost = () => window.location.hostname === "optometriccafe.com";
const isServerSnapshot = () => false;

export function OptometricAssistant() {
  const isLive = useSyncExternalStore(subscribe, isLiveHost, isServerSnapshot);
  const pathname = usePathname();
  if (!isLive || /^\/(?:search|homepage-redesign-no-divi)(?:\/|$)/.test(pathname)) return null;

  return (
    <>
      <Script
        src="https://aliigo.com/widget/v1/aliigo-widget.js"
        strategy="lazyOnload"
      />
      {createElement("aliigo-widget", {
        "embed-key": "90ee5f84b575103f6ddf4b436a2ec63a",
        "api-base": "https://aliigo.com",
        variant: "floating",
        locale: "en",
      })}
    </>
  );
}
