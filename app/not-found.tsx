import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="eyebrow">Not Found</p>
      <h1>その 3-word URL は見つかりませんでした。</h1>
      <p className="lead">スペルを確認するか、管理画面から登録してください。</p>
      <Link className="primary-link" href="/admin">
        管理画面へ
      </Link>
    </div>
  );
}
