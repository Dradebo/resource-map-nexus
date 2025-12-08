"use client";
import { useEffect, useState } from "react";

interface Hub {
  id: string;
  name: string;
  type: string;
  address: string;
  created_at: string;
  description: string;
  website: string;
  email: string;
  phone: string;
  location: string;
  status: string;
}

export default function AdminHubsPage() {
  const [pendingHubs, setPendingHubs] = useState<Hub[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string>("");

  useEffect(() => {
    const fetchPendingHubs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/get_pending_hubs.php");
        if (!res.ok) throw new Error("Failed to fetch pending hubs");
        const data = await res.json();
        setPendingHubs(data);
      } catch {
        setError("Failed to fetch pending hubs");
      } finally {
        setLoading(false);
      }
    };
    fetchPendingHubs();
  }, [actionMsg]);

  const handleAction = async (id: string, action: "approve" | "reject") => {
    setActionMsg("");
    try {
      const res = await fetch(`/hub_admin_action.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMsg(`Hub ${action}d successfully.`);
      } else {
        setActionMsg(data.error || `Failed to ${action} hub.`);
      }
    } catch {
      setActionMsg(`Failed to ${action} hub.`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Admin: Pending Hub Submissions</h1>
      {loading && <div>Loading...</div>}
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {actionMsg && <div className="text-green-600 mb-2">{actionMsg}</div>}
      {pendingHubs.length === 0 && !loading && <div>No pending hubs.</div>}
      <ul className="space-y-4">
        {pendingHubs.map(hub => (
          <li key={hub.id} className="border rounded p-4">
            <div className="font-semibold text-lg mb-1">{hub.name}</div>
            <div className="text-sm text-gray-600 mb-1">{hub.address}</div>
            <div className="mb-1">Type: {hub.type}</div>
            <div className="mb-1">Location: {hub.location}</div>
            <div className="mb-1">Email: {hub.email}</div>
            <div className="mb-1">Phone: {hub.phone}</div>
            <div className="mb-1">Website: <a href={hub.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">{hub.website}</a></div>
            <div className="mb-1">Description: {hub.description}</div>
            <div className="mb-1 text-xs text-gray-400">Submitted: {hub.created_at}</div>
            <div className="flex gap-4 mt-2">
              <button
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                onClick={() => handleAction(hub.id, "approve")}
              >
                Approve
              </button>
              <button
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                onClick={() => handleAction(hub.id, "reject")}
              >
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
