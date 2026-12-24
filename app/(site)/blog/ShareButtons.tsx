"use client";

import { toast } from "sonner";

const enc = encodeURIComponent;

export default function ShareButtons({ title, path }: { title: string; path: string }) {
  // The full address is built when a button is pressed, from the address bar's own site.
  const fullUrl = () => `${window.location.origin}${path}`;

  const open = (make: (url: string) => string) => () => {
    window.open(make(fullUrl()), "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl());
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const button = "px-3 py-1.5 border border-rule text-sm text-walnut hover:bg-paper-deep hover:border-walnut";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="italic text-muted mr-1">Share this story</span>
      <button type="button" className={button} onClick={open((u) => `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(u)}`)}>X</button>
      <button type="button" className={button} onClick={open((u) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(u)}`)}>LinkedIn</button>
      <button type="button" className={button} onClick={open((u) => `https://wa.me/?text=${enc(`${title} ${u}`)}`)}>WhatsApp</button>
      <button type="button" className={button} onClick={copy}>Copy link</button>
    </div>
  );
}
