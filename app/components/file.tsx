"use client";
import React, { useState } from 'react';
import { toast } from 'sonner';
import supabase from '@/lib/supabaseClient';

export default function ImageUploader({ onUploadSuccess }: { onUploadSuccess: (url: string) => void }) {
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }

    setUploading(true);
    const fileExt = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
    const filePath = `post-images/${crypto.randomUUID()}.${fileExt}`;

    // Uses the signed-in admin's session; the storage rules only allow admins to upload.
    const { error: uploadError } = await supabase.storage.from('post-images').upload(filePath, file, { contentType: file.type });
    setUploading(false);
    if (uploadError) {
      console.error('Featured image upload failed:', uploadError);
      toast.error('The image could not be uploaded. Please try again.');
      return;
    }

    const { data } = supabase.storage.from('post-images').getPublicUrl(filePath);
    setFeaturedImageUrl(data.publicUrl);
    onUploadSuccess(data.publicUrl);
  };

  return (
    <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="font-bold text-gray-800 mb-4">Featured Image</h3>
      {featuredImageUrl ? (
        <img src={featuredImageUrl} alt="Featured image" className="w-full h-auto rounded-lg" />
      ) : (
        <label className="border-2 border-dashed border-gray-200 rounded-lg h-40 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all">
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
          <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round"/></svg>
          <span>{uploading ? 'Uploading…' : 'Upload Photo'}</span>
        </label>
      )}
      <p className="mt-2 text-xs text-gray-500">Recommended size: 1200x630px</p>
    </section>
  );
}
