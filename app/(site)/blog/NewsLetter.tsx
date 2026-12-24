"use client";

import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [message, setMessage] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await axios.post("/api/newsletter", { email });
      setMessage(res.status === 201 ? "You're subscribed. New stories will come to your inbox." : res.data?.message || "You're already subscribed.");
      setStatus("done");
      setEmail("");
    } catch (err) {
      setStatus("idle");
      toast.error(errorMessage(err, "Something went wrong. Please try again."));
    }
  };

  return (
    <section className="bg-paper-deep border-t-[3px] border-double border-walnut px-6 py-12 sm:px-12 grid gap-8 md:grid-cols-2 md:items-center">
      <div>
        <h2 className="headline text-walnut text-3xl sm:text-4xl">New stories, by letter</h2>
        <p className="text-muted mt-3 text-lg">One email when a story is published. Leave any time with the link at the bottom.</p>
      </div>
      {status === "done" ? (
        <p className="italic text-lg text-walnut">{message}</p>
      ) : (
        <form onSubmit={handleSignup} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <input
            id="newsletter-email" type="email" required placeholder="you@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field flex-1"
          />
          <button type="submit" disabled={status === "loading"} className="btn btn-primary">
            {status === "loading" ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
      )}
    </section>
  );
}
