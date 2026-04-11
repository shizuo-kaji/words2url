import Link from "next/link";

import { TripletPlayground } from "../components/triplet-playground";

export default function HomePage() {
  return (
    <div className="page-stack">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Three Words, One Jump</p>
          <h1>短縮 URL ではなく、覚えられる URL を使う。</h1>
          <p className="lead">
            `https://your-domain/BlueRiverStone` のような 3 単語 URL で直接ジャンプするサービスです。
            長いランダム文字列を排して、口頭でも共有しやすくしています。
          </p>
          <div className="hero-actions">
            <Link className="primary-link" href="/admin">
              管理画面を開く
            </Link>
            <a className="secondary-link" href="#architecture">
              構成を見る
            </a>
          </div>
        </div>
        <div className="hero-card">
          <div className="card-chip">Fast path</div>
          <code>/BlueRiverStone</code>
          <p>3 語を登録すると、そのまま公開 URL になります。</p>
          <ul className="feature-list">
            <li>Vercel にそのまま載せやすい Next.js 構成</li>
            <li>ローカル SQLite / Turso libSQL の両対応</li>
            <li>公開ルートと管理 UI を同じアプリで運用</li>
          </ul>
        </div>
      </section>

      <TripletPlayground />

      <section className="panel architecture" id="architecture">
        <div>
          <p className="eyebrow">Architecture</p>
          <h2>無料ホスティング前提の実装</h2>
        </div>
        <div className="architecture-grid">
          <article>
            <h3>Frontend / App Server</h3>
            <p>Next.js App Router。公開リダイレクト、管理 UI、認証を 1 つのプロジェクトに集約します。</p>
          </article>
          <article>
            <h3>Database</h3>
            <p>開発時は `file:wordir.local.db`、本番では Turso などの libSQL 互換 DB に `DATABASE_URL` を差し替えます。</p>
          </article>
          <article>
            <h3>Admin UI</h3>
            <p>`/admin` で一覧、追加、更新、削除。DB を直接触らずに運用できます。</p>
          </article>
        </div>
      </section>
    </div>
  );
}
