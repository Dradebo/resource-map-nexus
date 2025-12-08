import CustomLink from "./custom-link";

export default function Navbar() {
  return (
    <nav className="w-full bg-gray-900 text-white py-4 px-8 flex items-center justify-between shadow">
      <div className="font-bold text-xl">
        <CustomLink href="/">Resource Hub Finder</CustomLink>
      </div>
      <div className="flex gap-6 items-center">
        <CustomLink href="/entrepreneur" className="hover:underline">Entrepreneur</CustomLink>
        <CustomLink href="/hubs" className="hover:underline">Hubs</CustomLink>
        <CustomLink href="/map" className="hover:underline">Map</CustomLink>
        <CustomLink href="/hub/register" className="hover:underline">Register Hub</CustomLink>
      </div>
    </nav>
  );
}
