
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const categories = [
  { value: "general", label: "General Inquiry" },
  { value: "order", label: "Order Related" },
  { value: "payment", label: "Payment Issue" },
  { value: "design", label: "Design Related" },
  { value: "delivery", label: "Delivery Issue" },
  { value: "technical", label: "Technical Issue" },
];

const statusStyles = {
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  waiting_for_customer: "bg-orange-50 text-orange-700",
  resolved: "bg-green-50 text-green-700",
  closed: "bg-gray-100 text-gray-600",
};

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    subject: "",
    category: "general",
    message: "",
  });

  async function loadTickets() {
    try {
      const response = await fetch("/api/customer/support");
      const result = await response.json();

      if (!response.ok) throw new Error(result.message);
      setTickets(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load tickets");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function createTicket(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/customer/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message);

      setForm({ subject: "", category: "general", message: "" });
      setShowForm(false);
      await loadTickets();
    } catch (err) {
      setError(err.message || "Unable to create ticket");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Help & Support
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Raise a ticket and track your support requests.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? "Cancel" : "+ Create Ticket"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={createTicket}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900">
            Create Support Ticket
          </h2>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Subject
            </label>
            <input
              required
              maxLength={150}
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
              placeholder="What do you need help with?"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Describe your issue
            </label>
            <textarea
              required
              rows={5}
              maxLength={5000}
              value={form.message}
              onChange={(e) =>
                setForm({ ...form, message: e.target.value })
              }
              placeholder="Please explain your issue..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? "Submitting..." : "Submit Ticket"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Tickets</p>
          <p className="mt-2 text-2xl font-semibold">{tickets.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Open / In Progress</p>
          <p className="mt-2 text-2xl font-semibold">
            {tickets.filter((t) =>
              ["open", "in_progress", "waiting_for_customer"].includes(t.status)
            ).length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Resolved</p>
          <p className="mt-2 text-2xl font-semibold">
            {tickets.filter((t) =>
              ["resolved", "closed"].includes(t.status)
            ).length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-6 py-5">
          <h2 className="font-semibold text-gray-900">My Support Tickets</h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-gray-800">No support tickets yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Create a ticket if you need any help.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {tickets.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/account/support/${ticket.id}`}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 transition hover:bg-gray-50"
              >
                <div>
                  <p className="text-xs font-medium text-indigo-600">
                    {ticket.ticket_number}
                  </p>
                  <h3 className="mt-1 font-medium text-gray-900">
                    {ticket.subject}
                  </h3>
                  <p className="mt-1 text-xs capitalize text-gray-500">
                    {ticket.category.replaceAll("_", " ")} ·{" "}
                    {new Date(ticket.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[ticket.status] || "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {ticket.status.replaceAll("_", " ")}
                  </span>
                  <span className="text-gray-400">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
