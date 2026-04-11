import { AdminRouteList } from "../../components/admin-route-list";
import { SubmitButton } from "../../components/submit-button";
import { isAdminPasswordConfigured } from "../../lib/admin-auth";
import { listWordLinks } from "../../lib/word-links";
import { createWordLinkAction, logoutAction } from "./actions";

type AdminPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { notice, error } = await searchParams;
  const links = await listWordLinks();

  return (
    <div className="page-stack admin-page">
      <section className="panel admin-header">
        <div>
          <p className="eyebrow">Database Web UI</p>
          <h1>Three-word URL 管理画面</h1>
          <p className="lead">
            登録、更新、停止、削除をブラウザで完結させます。URL は自動的に `PascalCase` に変換されます。
          </p>
        </div>
        <div className="admin-header-actions">
          {!isAdminPasswordConfigured() ? (
            <p className="banner banner-warn">
              `ADMIN_PASSWORD` が未設定です。公開デプロイ前に必ず設定してください。
            </p>
          ) : null}
          <form action={logoutAction}>
            <SubmitButton className="secondary-button" label="Log out" pendingLabel="Logging out..." />
          </form>
        </div>
      </section>

      {notice ? <p className="banner banner-success">{notice}</p> : null}
      {error ? <p className="banner banner-error">{error}</p> : null}

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Create</p>
            <h2>新しい 3-word URL を追加</h2>
          </div>
        </div>
        <form action={createWordLinkAction} className="stack-form">
          <div className="triplet-grid">
            <label className="field">
              <span>Word 1</span>
              <input name="word1" placeholder="blue" required />
            </label>
            <label className="field">
              <span>Word 2</span>
              <input name="word2" placeholder="river" required />
            </label>
            <label className="field">
              <span>Word 3</span>
              <input name="word3" placeholder="stone" required />
            </label>
          </div>
          <label className="field">
            <span>Target URL</span>
            <input name="targetUrl" placeholder="https://example.com/very/long/path" required />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea name="notes" rows={3} placeholder="Optional memo for operators." />
          </label>
          <label className="field">
            <span>Valid Until</span>
            <input name="validUntil" type="date" />
          </label>
          <label className="toggle">
            <input defaultChecked name="isActive" type="checkbox" />
            <span>Active</span>
          </label>
          <SubmitButton className="primary-button" label="Create Route" pendingLabel="Creating..." />
        </form>
      </section>

      <section className="panel">
        <AdminRouteList links={links} />
      </section>
    </div>
  );
}
