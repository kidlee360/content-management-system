"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function LikeButton({ postId, initialLikes }: { postId: number; initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes);
  const [hasLiked, setHasLiked] = useState(false);
  const storageKey = `liked_${postId}`;

  useEffect(() => {
    if (localStorage.getItem(storageKey)) setHasLiked(true);
  }, [storageKey]);

  const handleLike = async () => {
    if (hasLiked) {
      toast.info("You've already liked this story.");
      return;
    }
    setHasLiked(true);
    setLikes((n) => n + 1);
    localStorage.setItem(storageKey, "true");
    try {
      const res = await fetch("/api/posts/like", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      if (typeof data.likes === "number") setLikes(data.likes);
    } catch {
      setHasLiked(false);
      setLikes((n) => n - 1);
      localStorage.removeItem(storageKey);
      toast.error("Couldn't save your like. Please try again.");
    }
  };

  return (
    <button
      onClick={handleLike}
      aria-pressed={hasLiked}
      className={`flex items-center gap-2 px-4 py-2 border transition ${hasLiked ? "bg-walnut border-walnut text-card" : "border-rule text-walnut hover:border-walnut hover:bg-paper-deep"}`}
    >
      <svg className={`w-5 h-5 ${hasLiked ? "fill-current" : "fill-none"}`} stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      <span className="font-semibold">{likes}</span>
      <span>{likes === 1 ? "like" : "likes"}</span>
    </button>
  );
}
