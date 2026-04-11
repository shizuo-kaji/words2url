import { redirect } from "next/navigation";

import { SubmitButton } from "../../../components/submit-button";
import { isAdminPasswordConfigured } from "../../../lib/admin-auth";
import { loginAction } from "../actions";

type AdminLoginPageProps = {
  searchParams: Promise<{ error?: string; next?: string }>;
};

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const { error, next } = await searchParams;

  if (!isAdminPasswordConfigured()) {
    redirect("/admin");
  }

  return (
    <div className="admin-login">
      <section className="panel login-panel">
        <p className="eyebrow">Admin Login</p>
        <h1>管理画面に入るためのパスワード</h1>
        <p className="lead">
          `.env.local` の `ADMIN_PASSWORD` を使ってログインします。Cookie は `httpOnly` で保存します。
        </p>
        {error ? <p className="banner banner-error">{error}</p> : null}
        <form action={loginAction} className="stack-form">
          <input type="hidden" name="next" value={next ?? "/admin"} />
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" placeholder="Admin password" autoFocus />
          </label>
          <SubmitButton className="primary-button" label="Log in" pendingLabel="Checking..." />
        </form>
      </section>
    </div>
  );
}
