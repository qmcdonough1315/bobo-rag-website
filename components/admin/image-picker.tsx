"use client";

import { GalleryImage } from "@/components/gallery-image";
import { createBrowserClient } from "@/lib/supabase/client";
import { useState } from "react";

export function ImagePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputId = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const supabase = createBrowserClient();
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        setError("Sign in again before uploading. The file is sent with your editor session.");
        return;
      }
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
      const path = `uploads/${crypto.randomUUID()}-${safeName || "image"}`;
      const { error: uploadError } = await supabase.storage
        .from("artwork-media")
        .upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (uploadError) {
        setError(uploadError.message);
        return;
      }
      const { data } = supabase.storage.from("artwork-media").getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="text-sm" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="mt-2 block w-full text-sm file:mr-4 file:border file:border-foreground/20 file:bg-transparent file:px-3 file:py-2 file:text-sm"
        onChange={(event) => {
          const file = event.target.files?.[0];
          void onFile(file);
          event.target.value = "";
        }}
      />
      <label className="mt-4 block text-sm" htmlFor={`${inputId}-url`}>
        Image URL
      </label>
      <input
        id={`${inputId}-url`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border-b border-foreground/20 bg-transparent py-2 text-sm outline-none focus:border-foreground"
      />
      {uploading ? <p className="mt-2 text-sm text-muted">Uploading</p> : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-muted">
          {error}
        </p>
      ) : null}
      {value ? (
        <div className="relative mt-4 h-36 w-full">
          <GalleryImage src={value} alt="Selected image preview" sizes="480px" className="object-cover" />
        </div>
      ) : null}
    </div>
  );
}
