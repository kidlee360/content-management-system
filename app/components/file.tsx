"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import supabase from "@/lib/supabaseClient";

export default function ImageUploader({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setUploading(true);
    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `post-images/${crypto.randomUUID()}.${ext}`;
    // Uses the signed-in admin's session; the storage rules only allow admins to upload.
    const { error } = await supabase.storage.from("post-images").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) {
      console.error("Featured image upload failed:", error);
      toast.error("The image could not be uploaded. Please try again.");
      return;
    }
    onChange(supabase.storage.from("post-images").getPublicUrl(path).data.publicUrl);
  };

  const picker = (label: string, className: string, children?: React.ReactNode) => (
    <label className={className}>
      <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
      {children}
      <span>{uploading ? "Uploading…" : label}</span>
    </label>
  );

  return (
    <section className="bg-card p-6 border border-rule">
      <h2 className="font-display text-xl font-semibold text-walnut mb-4">Featured image</h2>
      {value ? (
        <>
          <img src={value} alt="Featured image" className="w-full h-auto mb-3" />
          <div className="flex gap-3 text-sm">
            {picker("Replace", "cursor-pointer underline text-walnut")}
            <button type="button" onClick={() => onChange("")} className="underline text-danger">Remove</button>
          </div>
        </>
      ) : (
        picker(
          "Upload photo",
          "border border-dashed border-rule h-40 flex flex-col items-center justify-center text-muted cursor-pointer hover:bg-paper hover:border-walnut",
          <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round" /></svg>
        )
      )}
      <p className="mt-2 text-sm italic text-muted">Recommended size: 1200×630px</p>
    </section>
  );
}
