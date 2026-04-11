# Wordir

<img src="public/torus.png" alt="Wordir logo" width="120" align="right" />

Wordir は人間が読みやすい URL ショートカットサービスです。
ランダムなハッシュではなく、3 つの単語で構成されたパスにリダイレクトします：

`/BlueRiverStone`

**デモ: [wordir.vercel.app](https://wordir.vercel.app)**

現在は **Next.js + Vercel** で実装されています。旧 Django 実装は `old/` 以下にレガシーとして保存されています。

## スタック

- **Next.js 16** App Router
- **TypeScript**
- **libSQL** (`@libsql/client`) — ローカルは SQLite、本番は Turso
- **Vercel** — ホスティング

## 機能

| 機能 | パス |
|---|---|
| 公開リダイレクト | `/:Word1Word2Word3` |
| 管理 UI | `/admin` |
| セルフサービスポータル | `/portal` |
| ヘルスチェック | `/api/health` |

- パスワード認証による `/admin` 保護
- Registration Key による `/portal` セルフサービス（ユーザーが自分で URL を登録・管理）
- クリック数カウント
- `valid_from` / `valid_until` による有効期間設定
- ローカル SQLite でそのまま開発開始可能

## ディレクトリ構成

```
app/
  [triplet]/   # 公開リダイレクト
  admin/       # 管理者 UI（パスワード保護）
  portal/      # Registration Key ポータル
  api/health/  # ヘルスチェック
components/
lib/
old/           # 旧 Django 実装（レガシー）
```

## ローカル開発

1. `.env.example` を `.env.local` にコピーして環境変数を設定
2. 依存パッケージをインストール：

```bash
npm install
```

3. 開発サーバーを起動：

```bash
npm run dev
```

4. [http://localhost:3000](http://localhost:3000) を開く

## 環境変数

| 変数 | 説明 | デフォルト |
|---|---|---|
| `DATABASE_URL` | libSQL 接続先 | `file:wordir.local.db` |
| `DATABASE_AUTH_TOKEN` | Turso 等のリモート libSQL 用トークン | — |
| `NEXT_PUBLIC_APP_URL` | 公開ベース URL | — |
| `APP_TIME_ZONE` | 有効期限判定のタイムゾーン | `Asia/Tokyo` |
| `ADMIN_PASSWORD` | `/admin` ログインパスワード | — |
| `ADMIN_SESSION_SECRET` | ログイン後のセッション Cookie 値 | — |

## デプロイ

- ホスティング: **Vercel**
- データベース: **Turso**（libSQL 互換ホスティング）

詳細な手順は [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md) を参照してください。

## 旧 Django 実装について

`old/` ディレクトリに元のプロトタイプ（Django + Heroku 構成）を保存しています。
現行の Next.js 実装はこれを完全に置き換えています。
