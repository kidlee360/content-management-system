"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ShareButtons({ title, path }: { title: string; path: string }) {
  const [url, setUrl] = useState(path);
  useEffect(() => setUrl(`${window.location.origin}${path}`), [path]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const enc = encodeURIComponent;
  const link = "px-3 py-1.5 border border-rule text-sm text-walnut hover:bg-paper-deep hover:border-walnut";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="italic text-muted mr-1">Share this story</span>
      <a className={link} target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`}>X</a>
      <a className={link} target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}>LinkedIn</a>
      <a className={link} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${enc(`${title} ${url}`)}`}>WhatsApp</a>
      <button className={link} onClick={copy}>Copy link</button>
    </div>
  );
}
