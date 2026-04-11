"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";

import type { RegistrationKey } from "../lib/registration-keys";
import { buildAbsoluteTripletUrl } from "../lib/words";
import type { WordLink } from "../lib/word-links";
import { SubmitButton } from "./submit-button";
import { deleteWordLinkAction, updateWordLinkAction } from "../app/admin/actions";

type AdminRouteListProps = {
  links: WordLink[];
  registrationKeys: RegistrationKey[];
};

function normalizeText(value: string) {
  return value.toLowerCase().trim();
}

function normalizeCompact(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function isSubsequenceMatch(needle: string, haystack: string) {
  if (!needle) {
    return true;
  }

  let index = 0;
  for (const char of haystack) {
    if (char === needle[index]) {
      index += 1;
      if (index === needle.length) {
        return true;
      }
    }
  }

  return false;
}

function matchesFuzzyQuery(link: WordLink, query: string) {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return true;
  }

  const searchableText = normalizeText(
    [
      link.tripletKey,
      link.word1,
      link.word2,
      link.word3,
      link.targetUrl,
      link.registrationKeyLabel ?? ""
    ].join(" ")
  );
  const searchableCompact = normalizeCompact(
    [link.tripletKey, link.word1, link.word2, link.word3, link.targetUrl, link.registrationKeyLabel ?? ""].join("")
  );

  return tokens.every((token) => {
    const compactToken = normalizeCompact(token);
    return searchableText.includes(token) || isSubsequenceMatch(compactToken, searchableCompact);
  });
}

export function AdminRouteList({ links, registrationKeys }: AdminRouteListProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const filteredLinks = links.filter((link) => matchesFuzzyQuery(link, deferredQuery));

  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Manage</p>
          <h2>既存ルート</h2>
        </div>
        <p className="muted">
          {filteredLinks.length} / {links.length} routes
        </p>
      </div>

      <label className="field search-field">
        <span>Search</span>
        <input
          name="routeSearch"
          placeholder="words or target URL"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      <p className="muted search-hint">
        3 語、owner key、結合 URL キー、遷移先 URL を対象に、部分一致とゆるい曖昧一致で絞り込みます。
      </p>

      <div className="route-list">
        {links.length === 0 ? (
          <div className="empty-state">
            <p>まだ登録がありません。上のフォームから最初の 3-word URL を作ってください。</p>
          </div>
        ) : null}

        {links.length > 0 && filteredLinks.length === 0 ? (
          <div className="empty-state">
            <p>検索条件に一致するルートがありません。</p>
          </div>
        ) : null}

        {filteredLinks.map((link) => (
          <article className="route-card" key={link.id}>
            <div className="route-card-header">
              <div>
                <p className="route-key">/{link.tripletKey}</p>
                <a href={buildAbsoluteTripletUrl(link.tripletKey)} target="_blank" rel="noreferrer">
                  {buildAbsoluteTripletUrl(link.tripletKey)}
                </a>
              </div>
              <div className="route-meta">
                <span>{link.isActive ? "active" : "paused"}</span>
                <span>{link.clickCount} hits</span>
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
          </article>
        ))}
      </div>
    </>
  );
}
