import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";

export const metadata: Metadata = {
  title: "Wordir",
  description: "Three-word URLs that humans can type and remember."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <div className="site-shell">
          <header className="site-header">
            <Link className="brand" href="/">
              Wordir
            </Link>
            <nav className="site-nav">
              <Link href="/">Home</Link>
              <Link href="/portal">Portal</Link>
              <Link href="/admin">Admin</Link>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
