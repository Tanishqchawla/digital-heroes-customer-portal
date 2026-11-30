
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  FileImage,
  LoaderCircle,
  Save,
  Trash2,
} from "lucide-react";

export default function DesignDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [design, setDesign] = useState(null);
  const [name, setName] = useState("");
  const [designType, setDesignType] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchDesign() {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/customer/designs?id=${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Unable to load design");

      setDesign(result.data);
      setName(result.data.name || "");
      setDesignType(result.data.design_type || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) fetchDesign();
  }, [id]);

  async function saveDesign(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/customer/designs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name,
          design_type: designType,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to update design");

      setDesign(result.data);
      setMessage("Design details updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteDesign() {
    if (!window.confirm("Are you sure you want to delete this design?")) return;

    try {
      setSaving(true);

      const response = await fetch(`/api/customer/designs?id=${id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Unable to delete design");

      router.replace("/account/designs");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  if (error && !design) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
        {error}
      </div>
    );
  }

  if (!design) return <p>Design not found.</p>;

  const isPdf = design.metadata?.mime_type === "application/pdf";

  return (
    <div className="space-y-6">
      <Link
        href="/account/designs"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black"
      >
        <ArrowLeft size={16} /> Back to designs
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
          Design library
        </p>
        <h1 className="mt-1 text-2xl font-bold">{design.name}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {design.design_type || "Customer artwork"} ·{" "}
          {design.status || "Draft"}
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="grid min-h-[380px] place-items-center overflow-hidden rounded-2xl border bg-[#f0f2ec]">
            {design.preview_url && !isPdf ? (
              <img
                src={design.preview_url}
                alt={design.name}
                className="max-h-[600px] w-full object-contain"
              />
            ) : (
              <div className="text-center text-[#78933a]">
                <FileImage size={56} className="mx-auto" />
                <p className="mt-3 font-semibold">
                  {isPdf ? "PDF artwork" : "No preview available"}
                </p>
              </div>
            )}
          </div>

          {design.preview_url && (
            <a
              href={design.preview_url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold"
            >
              <Download size={16} /> Open / Download file
            </a>
          )}
        </div>

        <div className="h-fit rounded-2xl border bg-white p-5 lg:col-span-2">
          <h2 className="text-lg font-bold">Design information</h2>

          <form onSubmit={saveDesign} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold">
                Design name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-[#91ad4c]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold">
                Design type
              </label>
              <input
                value={designType}
                onChange={(e) => setDesignType(e.target.value)}
                placeholder="e.g. Business card artwork"
                className="w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-[#91ad4c]"
              />
            </div>

            <div className="rounded-xl bg-gray-50 p-3 text-xs text-gray-500">
              <p>Created: {new Date(design.created_at).toLocaleDateString("en-IN")}</p>
              <p className="mt-1">
                Last updated: {new Date(design.updated_at || design.created_at).toLocaleDateString("en-IN")}
              </p>
              <p className="mt-1">Status: {design.status}</p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d8ff67] px-4 py-3 text-sm font-bold text-[#171c16] disabled:opacity-60"
            >
              {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
              Save changes
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={deleteDesign}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              <Trash2 size={16} /> Delete design
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
    