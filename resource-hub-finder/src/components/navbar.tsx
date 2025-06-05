import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="w-full bg-gray-900 text-white py-4 px-8 flex items-center justify-between shadow">
      <div className="font-bold text-xl">
        <Link href="/">Resource Hub Finder</Link>
      </div>
      <div className="flex gap-6">
        <Link href="/entrepreneur" className="hover:underline">Entrepreneur</Link>
        <Link href="/hubs" className="hover:underline">Hubs</Link>
        <Link href="/map" className="hover:underline">Map</Link>
      </div>
    </nav>
  );
}
