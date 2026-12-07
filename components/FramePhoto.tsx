"use client";

import Image from "next/image";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

export function FramePhoto({ brand, ...image }: {
  brand: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    view.scrollTo({
      left: zoomed ? (view.scrollWidth - view.clientWidth) / 2 : 0,
      top: zoomed ? (view.scrollHeight - view.clientHeight) / 2 : 0,
    });
  }, [zoomed]);

  return (
    <>
      <button
        type="button"
        className="frame-photo-button"
        aria-label={`View ${brand} eyewear close-up`}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <Image {...image} sizes="(max-width: 599px) 100vw, (max-width: 899px) 50vw, 33vw" loading="lazy" />
        <span className="frame-photo-icon" aria-hidden="true"><ZoomIn size={20} /></span>
      </button>
      <dialog
        className="frame-detail"
        ref={dialog}
        aria-label={`${brand} eyewear close-up`}
        onClose={() => {
          setOpen(false);
          setZoomed(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="frame-detail-bar">
          <strong>{brand}</strong>
          <button
            type="button"
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            title={zoomed ? "Zoom out" : "Zoom in"}
            onClick={() => setZoomed((value) => !value)}
          >
            {zoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
          </button>
          <button type="button" aria-label="Close photo" title="Close photo" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        {open && (
          <div
            className="frame-detail-view"
            ref={viewport}
            data-zoomed={zoomed ? "" : undefined}
            role="region"
            aria-label="Frame photograph"
            tabIndex={zoomed ? 0 : undefined}
          >
            <Image {...image} unoptimized loading="eager" />
          </div>
        )}
      </dialog>
    </>
  );
}
