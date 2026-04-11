import { AdminRouteList } from "../../components/admin-route-list";
import { SubmitButton } from "../../components/submit-button";
import { isAdminPasswordConfigured } from "../../lib/admin-auth";
import { listRegistrationKeys } from "../../lib/registration-keys";
import { listWordLinks } from "../../lib/word-links";
import {
  createRegistrationKeyAction,
  createWordLinkAction,
  logoutAction,
  updateRegistrationKeyAction
} from "./actions";

type AdminPageProps = {
  searchParams: Promise<{ notice?: string; error?: string; q?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { notice, error, q } = await searchParams;
  const registrationKeys = await listRegistrationKeys();
  const links = await listWordLinks({ query: q });

  return (
    <div className="page-stack admin-page">
      <section className="panel admin-header">
        <div>
          <p className="eyebrow">Database Web UI</p>
          <h1>Three-word URL 管理画面</h1>
          <p className="lead">
            登録、更新、停止、削除を行います。URL は自動的に `PascalCase` に変換されます。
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
            <p className="eyebrow">Keys</p>
            <h2>登録 key の発行と管理</h2>
          </div>
        </div>
        <form action={createRegistrationKeyAction} className="stack-form">
          <label className="field">
            <span>Label</span>
            <input name="label" placeholder="Lab A / Course Spring / Team Blue" required />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea name="notes" rows={2} placeholder="Optional note for operators." />
          </label>
          <label className="toggle">
            <input defaultChecked name="isActive" type="checkbox" />
            <span>Active</span>
          </label>
          <SubmitButton className="primary-button" label="Create Key" pendingLabel="Creating..." />
        </form>

        <div className="key-grid">
          {registrationKeys.length === 0 ? (
            <div className="empty-state">
              <p>まだ登録 key がありません。ここで作成して配布できます。</p>
            </div>
          ) : null}

          {registrationKeys.map((key) => (
            <article className="route-card" key={key.id}>
              <div className="route-card-header">
                <div>
                  <p className="route-key">{key.label}</p>
                  <code className="tiny-code">{key.token}</code>
                </div>
                <div className="route-meta">
                  <span>{key.isActive ? "active" : "paused"}</span>
                  <span>{key.routeCount} routes</span>
                </div>
              </div>

              <form action={updateRegistrationKeyAction} className="stack-form">
                <input type="hidden" name="id" value={key.id} />
                <label className="field">
                  <span>Label</span>
                  <input defaultValue={key.label} name="label" required />
                </label>
                <label className="field">
                  <span>Notes</span>
                  <textarea defaultValue={key.notes} name="notes" rows={2} />
                </label>
                <label className="toggle">
                  <input defaultChecked={key.isActive} name="isActive" type="checkbox" />
                  <span>Active</span>
                </label>
                <SubmitButton className="secondary-button" label="Save Key" pendingLabel="Saving..." />
              </form>
            </article>
          ))}
        </div>
      </section>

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
              <input name="word3" placeholder="stone (optional)" />
            </label>
          </div>
          <label className="field">
            <span>Registration Key Owner</span>
            <select defaultValue="" name="registrationKeyId">
              <option value="">Unassigned / admin</option>
              {registrationKeys.map((key) => (
                <option key={key.id} value={key.id}>
                  {key.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Target URL</span>
            <input name="targetUrl" placeholder="https://example.com/very/long/path" required />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea name="notes" rows={3} placeholder="Optional memo for operators." />
          </label>
          <label className="field">
            <span>Valid From</span>
            <input name="validFrom" type="date" />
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
        <AdminRouteList links={links} registrationKeys={registrationKeys} query={q ?? ""} />
      </section>
    </div>
  );
}
