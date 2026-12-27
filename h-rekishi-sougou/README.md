# 歴史総合 流れでわかる歴史（江原予備校）

高校生・高認受験生向けの歴史総合です。「中学歴史 流れでわかる歴史」（j-rekishi-nagare）と同じ作りで、内容・表現は高校レベルにしています。流れの説明文・年表・世界地図・4択テスト（共通テスト形式つき）・用語・赤シート、そして印刷用テキストが、同じデータから作られます。

| ファイル | 内容 |
|---|---|
| `h-rekishi-sougou.html` | サイト本体（これを開けば動きます） |
| `text.html` | くわしいテキスト（全文。赤字版・書きこみ版・解答つき。`?u=16` で1単元だけ） |
| `pdf/uNN-print.pdf` | A4表裏プリント（表テキスト・裏確認テスト・答えは下に逆さ）。単元画面の「閲覧・印刷」から開く |
| `prints/pNN.js`・`tools/print.js` | プリントの原稿と、PDFを作る道具（作り方は print.js の冒頭）。PDFを作ったら `node build.js` |
| `data.js` | 全体の入れもの |
| `units/uNN.js` | 単元データ（1単元1ファイル。u01〜u26） |
| `img/` | 各段の図（rekishisougou/kyuban の挿絵を縮小したもの） |
| `app.html` / `text-src.html` | 画面のしくみ（サイト／テキスト） |
| `build.js` | `node build.js` で h-rekishi-sougou.html と text.html を作る |

単元の書き方は j-rekishi-nagare と同じです（data.js の冒頭を参照）。
単元番号は rekishisougou の kindai1〜26 と同じにしています。

## 音声解説（各カードの 🔊 ボタン）
カードごとに、文を読み上げながら、出てきた重要語句がポップで出て、表に追加されていきます。
- いまの状態：ブラウザの読み上げ（合成音声）で動きます。
- きれいな音声にするとき：VOICEVOX（四国めたん）を起動したパソコンで `node tools/gen-audio.js` を実行 → `audio/` にmp3ができるので、`node build.js` をやり直し、`audio/` ごと公開します（変更のない文は作り直しません）。

### 音声づくり（Windows）
1. VOICEVOX を起動する。
2. 初回のみ：Node.js と ffmpeg を入れる（コマンドプロンプトで `winget install OpenJS.NodeJS.LTS` と `winget install Gyan.FFmpeg`）。
3. 「音声を作る.bat」をダブルクリック。音声作成のあと、自動で build.js も実行します。
