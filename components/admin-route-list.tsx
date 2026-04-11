import Link from "next/link";

import type { RegistrationKey } from "../lib/registration-keys";
import { buildAbsoluteTripletUrl } from "../lib/words";
import type { WordLink } from "../lib/word-links";
import { SubmitButton } from "./submit-button";
import { deleteWordLinkAction, updateWordLinkAction } from "../app/admin/actions";

type AdminRouteListProps = {
  links: WordLink[];
  registrationKeys: RegistrationKey[];
  query: string;
};

export function AdminRouteList({ links, registrationKeys, query }: AdminRouteListProps) {
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Manage</p>
          <h2>既存ルート</h2>
        </div>
        <p className="muted">{links.length} routes</p>
      </div>

      <form method="GET" className="search-form">
        <label className="field search-field">
          <span>Search</span>
          <input
            name="q"
            defaultValue={query}
            placeholder="triplet・URL・notes — Enter で検索"
            autoComplete="off"
          />
        </label>
      </form>

      <div className="route-list">
        {links.length === 0 && !query ? (
          <div className="empty-state">
            <p>まだ登録がありません。上のフォームから最初の 3-word URL を作ってください。</p>
          </div>
        ) : null}

        {links.length === 0 && query ? (
          <div className="empty-state">
            <p>「{query}」に一致するルートがありません。</p>
          </div>
        ) : null}

        {links.map((link) => (
          <details className="route-card" key={link.id}>
            <summary className="route-summary">
              <span className="route-key route-summary-key">/{link.tripletKey}</span>
              <span className="route-summary-url">{link.targetUrl}</span>
              <span className={`route-summary-badge ${link.isActive ? "" : "badge-paused"}`}>
                {link.isActive ? "active" : "paused"}
              </span>
              <span className="route-summary-hits">{link.clickCount} hits</span>
            </summary>

            <div className="route-detail">
              <div className="route-card-header">
                <a href={buildAbsoluteTripletUrl(link.tripletKey)} target="_blank" rel="noreferrer">
                  {buildAbsoluteTripletUrl(link.tripletKey)}
                </a>
                <div className="route-meta">
                  <span>{link.registrationKeyLabel ?? "admin owned"}</span>
                  <span>{link.validFrom ? `from ${link.validFrom}` : "active immediately"}</span>
                  <span>{link.validUntil ? `until ${link.validUntil}` : "no expiry"}</span>
                </div>
              </div>

              <form action={updateWordLinkAction} className="stack-form">
                <input type="hidden" name="id" value={link.id} />
                <div className="triplet-grid">
                  <label className="field">
                    <span>Word 1</span>
                    <input defaultValue={link.word1} name="word1" required />
                  </label>
                  <label className="field">
                    <span>Word 2</span>
                    <input defaultValue={link.word2} name="word2" required />
                  </label>
                  <label className="field">
                    <span>Word 3</span>
                    <input defaultValue={link.word3} name="word3" />
                  </label>
                </div>
                <label className="field">
                  <span>Registration Key Owner</span>
                  <select defaultValue={link.registrationKeyId ?? ""} name="registrationKeyId">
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
                  <input defaultValue={link.targetUrl} name="targetUrl" required />
                </label>
                <label className="field">
                  <span>Notes</span>
                  <textarea defaultValue={link.notes} name="notes" rows={3} />
                </label>
                <label className="field">
                  <span>Valid From</span>
                  <input defaultValue={link.validFrom ?? ""} name="validFrom" type="date" />
                </label>
                <label className="field">
                  <span>Valid Until</span>
                  <input defaultValue={link.validUntil ?? ""} name="validUntil" type="date" />
                </label>
                <label className="toggle">
                  <input defaultChecked={link.isActive} name="isActive" type="checkbox" />
                  <span>Active</span>
                </label>
                <div className="inline-actions">
                  <SubmitButton className="primary-button" label="Save" pendingLabel="Saving..." />
                  <Link className="secondary-link" href={buildAbsoluteTripletUrl(link.tripletKey)}>
                    Open
                  </Link>
                </div>
              </form>

              <form action={deleteWordLinkAction}>
                <input type="hidden" name="id" value={link.id} />
                <SubmitButton className="danger-button" label="Delete" pendingLabel="Deleting..." />
              </form>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
