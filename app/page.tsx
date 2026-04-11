import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="page-stack home-shell">
      <section className="panel home-panel">
        <div className="home-hero">
          <div className="home-copy">
            <p className="eyebrow">Human-readable Redirects</p>
            <h2>タイプできる URL を、そのまま配る。</h2>
            <p className="lead">
              <code>/BlueRiverStone</code> のような３語のパスを任意の URL に転送するサービスです。
            </p>
            <div className="hero-actions">
              <Link className="primary-link" href="/portal">
                registration key で登録
              </Link>
              <Link className="secondary-link" href="/admin">
                admin を開く
              </Link>
            </div>
          </div>
          <div className="home-logo">
            <Image src="/torus.png" alt="Wordir torus logo" width={220} height={220} priority />
          </div>
        </div>
      </section>
    </div>
  );
}
