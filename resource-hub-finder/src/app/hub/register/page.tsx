"use client";
import { useState } from "react";

export default function RegisterHubPage() {
  const [form, setForm] = useState({
    name: "",
    location: "",
    description: "",
    website: "",
    email: "",
    phone: "",
    address: "",
    resourceTypes: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const resourceTypeOptions = [
    "Training", "Equipment", "Funding", "Networking",
    "Placement", "Software", "Workspace", "Internet Access",
    "Mentorship", "Business Development", "Other"
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleResourceTypeChange = (type: string) => {
    setForm((prev) => {
      const exists = prev.resourceTypes.includes(type);
      return {
        ...prev,
        resourceTypes: exists
          ? prev.resourceTypes.filter((t) => t !== type)
          : [...prev.resourceTypes, type],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      const res = await fetch("/submit_hub.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Your hub has been submitted and is pending approval.");
        setForm({ name: "", location: "", description: "", website: "", email: "", phone: "", address: "", resourceTypes: [] });
      } else {
        setError(data.error || "Submission failed.");
      }
    } catch (err) {
      console.error(err);
      setError("Submission failed. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">Register Your Resource Hub</h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block mb-1 font-semibold">Organization Name</label>
          <input name="name" type="text" className="w-full border rounded px-3 py-2" placeholder="Enter organization name" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Description</label>
          <textarea name="description" className="w-full border rounded px-3 py-2" placeholder="Describe your organization and its mission" value={form.description} onChange={handleChange} required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-semibold">Website</label>
            <input name="website" type="url" className="w-full border rounded px-3 py-2" placeholder="https://example.com" value={form.website} onChange={handleChange} required />
          </div>
          <div>
            <label className="block mb-1 font-semibold">Email</label>
            <input name="email" type="email" className="w-full border rounded px-3 py-2" placeholder="contact@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div>
            <label className="block mb-1 font-semibold">Phone</label>
            <input name="phone" type="text" className="w-full border rounded px-3 py-2" placeholder="+256 700 000 000" value={form.phone} onChange={handleChange} required />
          </div>
          <div>
            <label className="block mb-1 font-semibold">Location</label>
            <select name="location" className="w-full border rounded px-3 py-2" value={form.location} onChange={handleChange} required>
              <option value="">Select a location</option>
              <option value="Kampala">Kampala</option>
              <option value="Wakiso">Wakiso</option>
              <option value="Arua">Arua</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block mb-1 font-semibold">Address</label>
          <input name="address" type="text" className="w-full border rounded px-3 py-2" placeholder="Enter full address" value={form.address} onChange={handleChange} required />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Resource Types</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {resourceTypeOptions.map(type => (
              <label key={type} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.resourceTypes.includes(type)}
                  onChange={() => handleResourceTypeChange(type)}
                />
                {type}
              </label>
            ))}
          </div>
        </div>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>{loading ? "Submitting..." : "Register Hub"}</button>
        {success && <div className="text-green-600 mt-2">{success}</div>}
        {error && <div className="text-red-600 mt-2">{error}</div>}
      </form>
    </div>
  );
}
