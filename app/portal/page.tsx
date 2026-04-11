import { cookies } from "next/headers";

import { PortalRouteList } from "../../components/portal-route-list";
import { SubmitButton } from "../../components/submit-button";
import { REGISTRATION_KEY_COOKIE_NAME } from "../../lib/registration-auth";
import { getRegistrationKeyByToken } from "../../lib/registration-keys";
import { listWordLinks } from "../../lib/word-links";
import {
  createPortalWordLinkAction,
  portalLoginAction,
  portalLogoutAction
} from "./actions";

type PortalPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>;
};

export default async function PortalPage({ searchParams }: PortalPageProps) {
  const { notice, error } = await searchParams;
  const cookieStore = await cookies();
  const token = cookieStore.get(REGISTRATION_KEY_COOKIE_NAME)?.value?.trim();
  const registrationKey = token ? await getRegistrationKeyByToken(token) : null;
  const activeKey = registrationKey?.isActive ? registrationKey : null;
  const links = activeKey ? await listWordLinks({ registrationKeyId: activeKey.id }) : [];

  return (
    <div className="page-stack admin-page">
      <section className="panel admin-header">
        <div>
          <p className="eyebrow">Registration Key Portal</p>
          <h1>配布された registration key で URL を管理</h1>
          <p className="lead">
            admin から配布された key でログインすると、その key に紐づく URL の登録、一覧、修正ができます。
          </p>
        </div>
        {activeKey ? (
          <div className="admin-header-actions">
            <p className="banner banner-success">{activeKey.label}</p>
            <form action={portalLogoutAction}>
              <SubmitButton className="secondary-button" label="Log out" pendingLabel="Logging out..." />
            </form>
          </div>
        ) : null}
      </section>

      {notice ? <p className="banner banner-success">{notice}</p> : null}
      {error ? <p className="banner banner-error">{error}</p> : null}

      {!activeKey ? (
        <section className="panel login-panel">
          <p className="eyebrow">Sign In</p>
          <h2>registration key を入力</h2>
          <form action={portalLoginAction} className="stack-form">
            <input type="hidden" name="next" value="/portal" />
            <label className="field">
              <span>Registration Key</span>
              <input name="registrationKey" placeholder="wordir_xxxxxxxxxxxx" autoFocus required />
            </label>
            <SubmitButton className="primary-button" label="Open Portal" pendingLabel="Checking..." />
          </form>
        </section>
      ) : (
        <>
          <section className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Create</p>
                <h2>この key で新しい URL を登録</h2>
              </div>
            </div>
            <form action={createPortalWordLinkAction} className="stack-form">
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
                <span>Target URL</span>
                <input name="targetUrl" placeholder="https://example.com/path" required />
              </label>
              <label className="field">
                <span>Notes</span>
                <textarea name="notes" rows={3} placeholder="Optional memo." />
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
            <PortalRouteList links={links} />
          </section>
        </>
      )}
    </div>
  );
}
