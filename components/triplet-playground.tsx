"use client";

import { useMemo, useState } from "react";

type PlaygroundState = {
  word1: string;
  word2: string;
  word3: string;
};

function sanitizeWord(raw: string) {
  return raw.toLowerCase().replace(/[^a-z]/g, "").slice(0, 24);
}

function toPascal(word: string) {
  if (!word) {
    return "";
  }

  return `${word[0].toUpperCase()}${word.slice(1)}`;
}

export function TripletPlayground() {
  const [state, setState] = useState<PlaygroundState>({
    word1: "blue",
    word2: "river",
    word3: "stone"
  });

  const tripletKey = useMemo(() => {
    return [state.word1, state.word2, state.word3].map(toPascal).join("");
  }, [state.word1, state.word2, state.word3]);

  return (
    <section className="panel playground">
      <div>
        <p className="eyebrow">Triplet Preview</p>
        <h2>URL を先に決めてから登録できます。</h2>
      </div>
      <div className="triplet-grid">
        {(["word1", "word2", "word3"] as const).map((key, index) => (
          <label key={key} className="field">
            <span>Word {index + 1}</span>
            <input
              value={state[key]}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  [key]: sanitizeWord(event.target.value)
                }))
              }
              placeholder={`word${index + 1}`}
            />
          </label>
        ))}
      </div>
      <div className="preview-box">
        <p className="preview-label">Generated path</p>
        <code>/{tripletKey || "Word1Word2Word3"}</code>
      </div>
      <p className="muted">
        管理画面では 3 語を小文字で保存し、公開 URL は `PascalCase` で生成します。手入力しやすく、見た瞬間に区切りも分かります。
      </p>
    </section>
  );
}
