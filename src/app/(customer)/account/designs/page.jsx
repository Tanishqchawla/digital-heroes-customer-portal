
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Palette,
  Search,
  Upload,
  Trash2,
  Eye,
  LoaderCircle,
  FileImage,
  Plus,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function DesignsPage() {
  const [designs, setDesigns] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchDesigns() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/customer/designs", {
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Unable to load designs");

      setDesigns(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDesigns();
  }, []);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setError("Only PNG, JPG, WEBP and PDF files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("Maximum file size is 15 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) throw new Error("Please login again.");

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const filePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("customer-designs")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("customer-designs")
        .getPublicUrl(filePath);

      const response = await fetch("/api/customer/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name.replace(/\.[^/.]+$/, ""),
          design_type: file.type === "application/pdf" ? "PDF artwork" : "Image artwork",
          status: "Uploaded",
          file_path: filePath,
          preview_url: publicData.publicUrl,
          metadata: {
            original_name: file.name,
            mime_type: file.type,
            size: file.size,
          },
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save design record.");

      setMessage("Design uploaded successfully.");
      await fetchDesigns();
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function deleteDesign(id) {
    if (!window.confirm("Delete this design? This action cannot be undone.")) return;

    try {
      setError("");
      const response = await fetch(`/api/customer/designs?id=${id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Unable to delete design.");

      setDesigns((current) => current.filter((item) => item.id !== id));
      setMessage("Design deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = designs.filter((item) => {
    const matchesSearch = `${item.name} ${item.design_type || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesSearch && (status === "All" || item.status === status);
  });

  function formatDate(value) {
    return value
      ? new Date(value).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
            Creative library
          </p>
          <h1 className="mt-1 text-2xl font-bold">My Designs</h1>
          <p className="mt-1 text-sm text-gray-500">
            Your artwork library, organized for the next print run.
          </p>
        </div>

        <label className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#d8ff67] px-5 py-3 text-sm font-bold text-[#171c16] ${uploading ? "pointer-events-none opacity-60" : ""}`}>
          {uploading ? <LoaderCircle size={17} className="animate-spin" /> : <Upload size={17} />}
          {uploading ? "Uploading..." : "Upload design"}
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf"
            className="hidden"
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border px-3">
          <Search size={17} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your designs..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 text-sm outline-none"
        >
          <option>All</option>
          <option>Uploaded</option>
          <option>Draft</option>
          <option>Ready</option>
          <option>In Review</option>
          <option>Approved</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center">
          <Palette size={38} className="mx-auto text-gray-400" />
          <h3 className="mt-4 font-bold">No designs found</h3>
          <p className="mt-2 text-sm text-gray-500">
            Upload your first artwork to start your design library.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl border bg-white">
              <div className="grid h-48 place-items-center bg-[#f0f2ec]">
                {item.preview_url && item.metadata?.mime_type !== "application/pdf" ? (
                  <img
                    src={item.preview_url}
                    alt={item.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="text-center text-[#78933a]">
                    <FileImage size={42} className="mx-auto" />
                    <p className="mt-2 text-xs font-semibold">
                      {item.metadata?.mime_type === "application/pdf" ? "PDF artwork" : "Artwork"}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">{item.name}</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.design_type || "Customer artwork"}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f0f4e8] px-2.5 py-1 text-[10px] font-semibold text-[#66852b]">
                    {item.status || "Draft"}
                  </span>
                </div>

                <p className="text-xs text-gray-400">
                  Updated {formatDate(item.updated_at || item.created_at)}
                </p>

                <div className="flex gap-2 border-t pt-3">
                  <Link
                    href={`/account/designs/${item.id}`}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#171c16] px-3 py-2.5 text-xs font-semibold text-white"
                  >
                    <Eye size={14} /> View details
                  </Link>

                  <button
                    onClick={() => deleteDesign(item.id)}
                    className="rounded-lg border px-3 text-red-500 hover:bg-red-50"
                    title="Delete design"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
