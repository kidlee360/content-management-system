"use client";

import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [message, setMessage] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await axios.post("/api/newsletter", { email });
      setMessage(res.status === 201 ? "Thanks for subscribing. New stories will come to your inbox." : res.data?.message || "You're already subscribed.");
      setStatus("done");
      setEmail("");
    } catch (err: any) {
      setStatus("idle");
      toast.error(err?.response?.data?.error || "Something went wrong. Please try again.");
    }
  };

  return (
    <section className="p-8 rounded-2xl text-center border bg-gray-50">
      <h2 className="text-xl font-bold mb-2">Get new stories by email</h2>
      <p className="text-gray-600 mb-6">One email when a new story is published. Unsubscribe any time.</p>
      {status === "done" ? (
        <p className="font-medium">{message}</p>
      ) : (
        <form onSubmit={handleSignup} className="flex flex-col md:flex-row gap-3 max-w-md mx-auto">
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <input
            id="newsletter-email" type="email" required placeholder="your@email.com" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg border outline-none"
          />
          <button type="submit" disabled={status === "loading"} className="bg-gray-900 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50">
            {status === "loading" ? "Joining…" : "Subscribe"}
          </button>
        </form>
      )}
    </section>
  );
}
