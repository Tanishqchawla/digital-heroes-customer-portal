
"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  LoaderCircle,
  X,
  Home,
  Building2,
} from "lucide-react";

const emptyForm = {
  full_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  address_type: "home",
  is_default: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchAddresses() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/customer/addresses", {
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "Unable to load addresses");

      setAddresses(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAddresses();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEdit(address) {
    setEditingId(address.id);
    setForm({ ...emptyForm, ...address });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function updateField(e) {
    const { name, value, type, checked } = e.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function saveAddress(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        editingId
          ? `/api/customer/addresses/${editingId}`
          : "/api/customer/addresses",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save address");

      setMessage(editingId ? "Address updated." : "Address added.");
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await fetchAddresses();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteAddress(id) {
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    try {
      setError("");

      const response = await fetch(`/api/customer/addresses/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "Unable to delete address");

      setAddresses((current) => current.filter((item) => item.id !== id));
      setMessage("Address deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function makeDefault(address) {
    try {
      const response = await fetch(`/api/customer/addresses/${address.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_default: true }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to set default");

      await fetchAddresses();
      setMessage("Default address updated.");
    } catch (err) {
      setError(err.message);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#91ad4c]";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
            Delivery preferences
          </p>
          <h1 className="mt-1 text-2xl font-bold">My Addresses</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your billing and delivery addresses.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d8ff67] px-5 py-3 text-sm font-bold text-[#171c16]"
        >
          <Plus size={17} /> Add new address
        </button>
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

      {showForm && (
        <form onSubmit={saveAddress} className="space-y-5 rounded-2xl border bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">
              {editingId ? "Edit address" : "Add new address"}
            </h2>
            <button type="button" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["full_name", "Full name", true],
              ["phone", "Phone number", true],
              ["address_line1", "Address line 1", true],
              ["address_line2", "Address line 2", false],
              ["landmark", "Landmark", false],
              ["city", "City", true],
              ["state", "State", true],
              ["pincode", "PIN code", true],
              ["country", "Country", true],
            ].map(([name, label, required]) => (
              <div key={name}>
                <label className="mb-2 block text-xs font-semibold">
                  {label} {required && "*"}
                </label>
                <input
                  name={name}
                  value={form[name] || ""}
                  onChange={updateField}
                  required={required}
                  maxLength={name === "pincode" ? 6 : undefined}
                  className={inputClass}
                  placeholder={`Enter ${label.toLowerCase()}`}
                />
              </div>
            ))}

            <div>
              <label className="mb-2 block text-xs font-semibold">Address type</label>
              <select
                name="address_type"
                value={form.address_type}
                onChange={updateField}
                className={inputClass}
              >
                <option value="home">Home</option>
                <option value="office">Office</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="is_default"
              checked={form.is_default}
              onChange={updateField}
              className="accent-[#78933a]"
            />
            Set as default address
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#171c16] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {editingId ? "Save changes" : "Save address"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border px-5 py-3 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center">
          <MapPin size={40} className="mx-auto text-gray-400" />
          <h3 className="mt-4 font-bold">No saved addresses</h3>
          <p className="mt-2 text-sm text-gray-500">
            Add an address for faster checkout and delivery.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id} className="rounded-2xl border bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#f0f4e8] p-3 text-[#78933a]">
                    {address.address_type === "office" ? (
                      <Building2 size={21} />
                    ) : (
                      <Home size={21} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold">{address.full_name}</h3>
                    <p className="text-xs capitalize text-gray-500">
                      {address.address_type} address
                    </p>
                  </div>
                </div>

                {address.is_default && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f0f4e8] px-3 py-1 text-xs font-semibold text-[#66852b]">
                    <Star size={12} /> Default
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-1 text-sm leading-6 text-gray-600">
                <p>{address.address_line1}</p>
                {address.address_line2 && <p>{address.address_line2}</p>}
                {address.landmark && <p>Near {address.landmark}</p>}
                <p>{address.city}, {address.state} - {address.pincode}</p>
                <p>{address.country}</p>
                <p className="pt-2 font-medium text-gray-800">
                  Phone: {address.phone}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4">
                <button
                  onClick={() => openEdit(address)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700"
                >
                  <Pencil size={14} /> Edit
                </button>

                <button
                  onClick={() => deleteAddress(address.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600"
                >
                  <Trash2 size={14} /> Delete
                </button>

                {!address.is_default && (
                  <button
                    onClick={() => makeDefault(address)}
                    className="ml-auto text-xs font-semibold text-[#78933a]"
                  >
                    Set as default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
