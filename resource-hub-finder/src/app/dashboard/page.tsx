"use client";
import Link from "next/link";

export default function AdminDashboard() {
  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <ul className="space-y-4">
        <li>
          <Link href="/dashboard/hubs" className="text-blue-600 underline text-lg">
            Review Pending Hub Submissions
          </Link>
        </li>
        {/* Add more admin links as needed */}
      </ul>
    </div>
  );
}
