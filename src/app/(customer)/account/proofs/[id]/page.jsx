
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  LoaderCircle,
  MessageSquare,
  FileCheck,
  Download,
} from "lucide-react";

export default function ProofDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [proof, setProof] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchProof() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/customer/proofs/${id}`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load proof");
      }

      setProof(result.data);
      setComment(result.data.customer_comment || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) fetchProof();
  }, [id]);

  async function submitDecision(status) {
    if (
      status === "changes_requested" &&
      !comment.trim()
    ) {
      setError("Please describe the changes you need.");
      return;
    }

    const confirmMessage =
      status === "approved"
        ? "Are you sure you want to approve this artwork?"
        : "Submit your requested changes?";

    if (!window.confirm(confirmMessage)) return;

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const response = await fetch(`/api/customer/proofs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, comment }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit decision");
      }

      setProof(result.data);
      setMessage(
        status === "approved"
          ? "Artwork approved successfully."
          : "Your change request has been submitted."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  if (!proof) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-sm text-red-600">
        {error || "Proof not found"}
        <div className="mt-3">
          <Link href="/account/proofs" className="underline">
            Back to proofs
          </Link>
        </div>
      </div>
    );
  }

  const reviewed = proof.status !== "pending";

  return (
    <div className="space-y-6">
      <Link
        href="/account/proofs"
        className="inline-flex items-center gap-2 text-sm text-gray-500"
      >
        <ArrowLeft size={16} /> Back to proofs
      </Link>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
            Artwork approval
          </p>
          <h1 className="mt-1 text-2xl font-bold">{proof.proof_name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {proof.customer_orders?.order_number || "No linked order"}
          </p>
        </div>

        <span className="w-fit rounded-full bg-gray-100 px-4 py-2 text-xs font-semibold capitalize">
          {proof.status?.replaceAll("_", " ")}
        </span>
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

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="grid min-h-[380px] place-items-center overflow-hidden rounded-2xl border bg-[#f0f2ec]">
            {proof.preview_url ? (
              <img
                src={proof.preview_url}
                alt={proof.proof_name}
                className="max-h-[650px] w-full object-contain"
              />
            ) : (
              <div className="text-center text-gray-400">
                <FileCheck size={48} className="mx-auto" />
                <p className="mt-3 text-sm">No preview available</p>
              </div>
            )}
          </div>

          {proof.preview_url && (
            <a
              href={proof.preview_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold"
            >
              <Download size={16} /> Open artwork
            </a>
          )}

          {proof.description && (
            <div className="rounded-2xl border bg-white p-5">
              <h2 className="font-bold">Designer notes</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                {proof.description}
              </p>
            </div>
          )}
        </div>

        <div className="h-fit space-y-5 rounded-2xl border bg-white p-5">
          <div>
            <h2 className="flex items-center gap-2 font-bold">
              <MessageSquare size={18} /> Your review
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Please carefully review the artwork before approving it for production.
            </p>
          </div>

          {proof.customer_orders && (
            <div className="rounded-xl bg-gray-50 p-3 text-sm">
              <p className="text-xs text-gray-500">Linked order</p>
              <p className="mt-1 font-semibold">
                {proof.customer_orders.order_number}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {proof.customer_orders.project_name}
              </p>
            </div>
          )}

          {reviewed ? (
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="font-semibold capitalize">
                {proof.status.replaceAll("_", " ")}
              </p>
              {proof.customer_comment && (
                <p className="mt-2 text-sm text-gray-600">
                  {proof.customer_comment}
                </p>
              )}
              <p className="mt-2 text-xs text-gray-400">
                Reviewed: {proof.reviewed_at
                  ? new Date(proof.reviewed_at).toLocaleString("en-IN")
                  : "—"}
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Comments / requested changes
                </label>
                <textarea
                  rows={5}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe the changes you need..."
                  className="w-full rounded-xl border p-3 text-sm outline-none focus:border-[#91ad4c]"
                />
              </div>

              <button
                disabled={submitting}
                onClick={() => submitDecision("approved")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d8ff67] px-4 py-3 text-sm font-bold text-[#171c16] disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <CheckCircle size={17} />
                )}
                Approve artwork
              </button>

              <button
                disabled={submitting}
                onClick={() => submitDecision("changes_requested")}
                className="w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Request changes
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
