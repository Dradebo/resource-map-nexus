import Link from "next/link";

interface CustomLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
}

export default function CustomLink({ href, children, className, ...props }: CustomLinkProps) {
  // The basePath is already handled by Next.js Link component
  // when basePath is set in next.config.ts
  return (
    <Link href={href} className={className} {...props}>
      {children}
    </Link>
  );
}
