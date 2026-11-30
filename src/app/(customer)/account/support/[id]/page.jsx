
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const statusStyles = {
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  waiting_for_customer: "bg-orange-50 text-orange-700",
  resolved: "bg-green-50 text-green-700",
  closed: "bg-gray-100 text-gray-600",
};

export default function SupportTicketDetailPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function loadTicket() {
    try {
      const response = await fetch(`/api/customer/support/${id}`);
      const result = await response.json();

      if (!response.ok) throw new Error(result.message);
      setTicket(result.data);
    } catch (err) {
      setError(err.message || "Unable to load ticket");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadTicket();
  }, [id]);

  async function sendReply(e) {
    e.preventDefault();
    if (!message.trim()) return;

    setSending(true);
    setError("");

    try {
      const response = await fetch(`/api/customer/support/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message);

      setMessage("");
      await loadTicket();
    } catch (err) {
      setError(err.message || "Unable to send reply");
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <div className="p-6 text-sm text-gray-500">Loading ticket...</div>;
  }

  if (!ticket) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8">
        <p className="text-gray-700">{error || "Ticket not found"}</p>
        <Link
          href="/account/support"
          className="mt-4 inline-block text-sm text-indigo-600"
        >
          Back to Support
        </Link>
      </div>
    );
  }

  const isClosed = ["resolved", "closed"].includes(ticket.status);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/account/support"
        className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800"
      >
        ← Back to Support
      </Link>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-600">
              {ticket.ticket_number}
            </p>
            <h1 className="mt-2 text-xl font-semibold text-gray-900">
              {ticket.subject}
            </h1>
            <p className="mt-2 text-sm capitalize text-gray-500">
              {ticket.category.replaceAll("_", " ")} ·{" "}
              {new Date(ticket.created_at).toLocaleString("en-IN")}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              statusStyles[ticket.status] || "bg-gray-100 text-gray-600"
            }`}
          >
            {ticket.status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-6 py-5">
          <h2 className="font-semibold text-gray-900">Conversation</h2>
        </div>

        <div className="space-y-5 p-6">
          {(ticket.messages || []).map((item) => {
            const isCustomer = item.sender_role === "customer";

            return (
              <div
                key={item.id}
                className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    isCustomer
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  <p className="mb-1 text-xs font-medium opacity-75">
                    {isCustomer ? "You" : "Support Team"}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">{item.message}</p>
                  <p className="mt-2 text-right text-[11px] opacity-70">
                    {new Date(item.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {isClosed ? (
          <div className="border-t border-gray-100 bg-gray-50 p-5 text-center text-sm text-gray-500">
            This ticket has been {ticket.status}. Replies are disabled.
          </div>
        ) : (
          <form onSubmit={sendReply} className="border-t border-gray-100 p-5">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Your Reply
            </label>
            <textarea
              rows={3}
              maxLength={5000}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
