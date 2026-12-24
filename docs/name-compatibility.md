# Bunsho（文書）の名前の互換

2026-11-02 の owner 決定で `moji` から `bunsho` に改名した。変えたのは repo と画面の名前だけ。
保存データと通信の識別子は、既存のデータを読めなくしないために旧名を残している。

| 対象 | いまの値 | 確認した場所 |
|---|---|---|
| repo | `app-itonami-moji` → `app-itonami-bunsho` | GitHub が旧名を転送する |
| 画面の名前 | `itonami Bunsho` | `browser/index.html` |
| 端末内の編集データ | `itonami.moji.state.v1`（旧名のまま） | `src/moji/editor.kotoba` |
| ブラウザ版の候補データ | `itonami.bunsho.candidate.bs1` | `browser/app.js` |
| React/OSDK 画面の記録 | `network.awai.bunsho:ontology-journal` | `ui/src/runtime.ts` |
| package / app ID | `network.awai.bunsho` | `operations/descriptor.json` |
| XRPC と graph | `app.itonami.moji.*`、`docs-v1`（旧名のまま） | `AGENTS.md` |
| DID | この repo のコードは宣言していない | — |
| namespace | `moji.*`（旧名のまま） | `src/moji/` |

- `moji.itonami.app` と `bunsho.itonami.app` はどちらも配信していない（2026-12-25 に確認、HTTP 404）。
- 旧名の識別子を変えるときは、旧い key を読んで新しい key へ移す処理とテストを同じ変更に入れる。
