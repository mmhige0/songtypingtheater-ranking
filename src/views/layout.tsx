import type { Child } from 'hono/jsx'
import { useSite } from './site'

export const SITE_NAME = 'Song Typing Theater'
export const SITE_SUBTITLE = 'ランキング'
// 検索エンジン向けの指定。全応答のX-Robots-Tagヘッダーと画面のmetaタグで使う
export const ROBOTS = 'noindex, nofollow, noarchive'

// 色・角丸・影はLyricDataCreator（app/globals.css）のテーマ変数に合わせる。値はHSLの3要素で、hsl(var(--x))として使う

const LIGHT = `
  --background: 215 30% 97%; --foreground: 215 30% 15%;
  --card: 0 0% 100%; --primary: 215 85% 50%; --primary-foreground: 0 0% 100%;
  --secondary: 215 25% 94%; --secondary-foreground: 215 30% 25%;
  --muted: 215 20% 92%; --muted-foreground: 215 15% 40%;
  --accent: 195 80% 46%; --accent-foreground: 0 0% 100%;
  --destructive: 0 75% 55%; --success: 150 65% 38%;
  --border: 215 20% 88%; --border-subtle: 215 15% 92%;
  --field: 215 25% 98%; --field-border: 215 20% 88%; --ring: 215 80% 55%;
  --header: 215 30% 97%; --gold: 42 95% 42%; --full-combo-bg: 210 75% 96%; --full-combo-hover-bg: 210 75% 91%; --table-hover-bg: 215 30% 15% / .05; --slider-track: 215 20% 92%;
  --table-head: 215 35% 25%; --table-head-foreground: 0 0% 100%;
  --sun: block; --moon: none;
`

const DARK = `
  --background: 220 16% 9%; --foreground: 210 20% 95%;
  --card: 220 15% 13%; --primary: 195 95% 78%; --primary-foreground: 220 20% 7%;
  --secondary: 220 14% 15%; --secondary-foreground: 210 15% 88%;
  --muted: 220 12% 12%; --muted-foreground: 215 12% 65%;
  --accent: 200 65% 52%; --accent-foreground: 0 0% 100%;
  --destructive: 0 65% 55%; --success: 150 55% 42%;
  --border: 220 18% 20%; --border-subtle: 220 15% 16%;
  --field: 220 14% 15%; --field-border: 0 0% 32%; --ring: 200 65% 50%;
  --header: 220 15% 11%; --gold: 45 95% 58%; --full-combo-bg: 210 30% 18%; --full-combo-hover-bg: 210 32% 24%; --table-hover-bg: 210 20% 95% / .06; --slider-track: 220 15% 32%;
  --table-head: 215 30% 24%; --table-head-foreground: 0 0% 100%;
  --sun: none; --moon: block;
`

const CSS = `
:root { color-scheme: light; --radius: .75rem; ${LIGHT} }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { color-scheme: dark; ${DARK} }
}
:root[data-theme="dark"] { color-scheme: dark; ${DARK} }

* { box-sizing: border-box; border-color: hsl(var(--border)); }
body {
  margin: 0; min-height: 100vh; background: hsl(var(--background)); color: hsl(var(--foreground));
  font-family: "Inter Tight", -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", sans-serif;
  font-size: 16px; line-height: 1.5; letter-spacing: -0.01em; -webkit-font-smoothing: antialiased;
  transition: background-color .25s ease, color .2s ease;
}
h1, h2, h3 {
  font-family: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", sans-serif;
  font-weight: 700; letter-spacing: -0.02em; margin: 0;
}
a { color: hsl(var(--primary)); }
::selection { background: hsl(var(--primary) / .25); }
.muted { color: hsl(var(--muted-foreground)); }
.small { font-size: .8125rem; }
.num { font-variant-numeric: tabular-nums; }
.nowrap { white-space: nowrap; }

/* ヘッダー（LyricDataCreatorのAppHeader） */
.site-header { border-bottom: 1px solid hsl(var(--border)); background: hsl(var(--header) / .95); }
.header-inner {
  max-width: 1400px; margin: 0 auto; padding: 16px; display: flex; align-items: center;
  justify-content: space-between; gap: 16px;
}
.brand { display: flex; align-items: center; gap: 16px; min-width: 0; text-decoration: none; }
.brand:hover { opacity: .8; }
.brand-icon {
  display: flex; flex: none; align-items: center; justify-content: center; width: 44px; height: 44px;
  border-radius: 16px; background: hsl(var(--primary) / .1); color: hsl(var(--primary));
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1);
}
.brand-title {
  display: block; font-family: "Space Grotesk", sans-serif; font-size: 1.5rem; font-weight: 700;
  line-height: 1.2; letter-spacing: -0.02em; color: hsl(var(--primary));
}
.brand-sub { display: block; margin-top: 2px; font-size: .875rem; color: hsl(var(--muted-foreground)); }
.theme-toggle {
  display: inline-flex; flex: none; align-items: center; justify-content: center; width: 36px; height: 36px;
  border: 0; border-radius: 999px; background: transparent; color: hsl(var(--foreground)); cursor: pointer;
}
.theme-toggle[hidden] { display: none; }
.theme-toggle:hover { background: hsl(var(--accent) / .5); }
.icon-sun { display: var(--sun); } .icon-moon { display: var(--moon); }
main { max-width: 1400px; margin: 0 auto; padding: 24px 16px 48px; }
@media (min-width: 1024px) {
  .header-inner { padding: 16px 40px; }
  .brand-title { font-size: 1.875rem; }
  main { padding: 32px 32px 64px; }
}

/* 部品（LyricDataCreatorのshadcn/ui部品と同じ寸法） */
.page-title { font-size: 1.875rem; line-height: 1.2; overflow-wrap: anywhere; white-space: pre-wrap; }
.page-meta { margin: 8px 0 0; color: hsl(var(--muted-foreground)); font-size: .9375rem; }
.box {
  border: 1px solid hsl(var(--border)); border-radius: 16px; background: hsl(var(--card));
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1);
}
.filters {
  display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 24px 0; padding: 16px;
  background: hsl(var(--card) / .8);
}
.filters input[type=search] { flex: 1 1 16em; max-width: 440px; min-width: 0; }
input[type=search], select {
  height: 36px; padding: 4px 12px; border: 1px solid hsl(var(--field-border)); border-radius: calc(var(--radius) - 2px);
  background: hsl(var(--field)); color: hsl(var(--foreground)); font: inherit; font-size: .875rem;
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / .05); outline: none;
}
input[type=search]::placeholder { color: hsl(var(--muted-foreground)); }
input[type=search]:focus-visible, select:focus-visible {
  border-color: hsl(var(--ring)); box-shadow: 0 0 0 3px hsl(var(--ring) / .5);
}
.button {
  display: inline-flex; align-items: center; justify-content: center; height: 36px; padding: 0 16px;
  border: 1px solid hsl(var(--primary)); border-radius: calc(var(--radius) - 2px);
  background: hsl(var(--primary)); color: hsl(var(--primary-foreground)); font: inherit; font-size: .875rem;
  font-weight: 500; text-decoration: none; cursor: pointer; box-shadow: 0 1px 2px 0 rgb(0 0 0 / .05);
}
.button:hover { background: hsl(var(--primary) / .9); }
.button:active { transform: scale(.98); }
.button-outline { border-color: hsl(var(--border)); background: hsl(var(--background)); color: hsl(var(--foreground)); }
.button-outline:hover { background: hsl(var(--accent)); color: hsl(var(--accent-foreground)); }
.button[aria-disabled=true] { opacity: .5; pointer-events: none; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 16px; border: 1px solid hsl(var(--border));
  border-radius: 999px; background: hsl(var(--card)); color: hsl(var(--foreground)); font-size: .875rem;
  font-weight: 600; line-height: 1.4; text-decoration: none; cursor: pointer; transition: background-color .15s, border-color .15s;
}
.chip:hover { border-color: hsl(var(--primary) / .3); background: hsl(var(--primary) / .1); }
.chip.active, .chip:has(input:checked) {
  border-color: hsl(var(--primary)); background: hsl(var(--primary)); color: hsl(var(--primary-foreground));
}
.chip input { margin: 0; accent-color: hsl(var(--primary-foreground)); }
.clear-link { font-size: .875rem; color: hsl(var(--muted-foreground)); }
.empty-box {
  padding: 48px 16px; border: 1px dashed hsl(var(--border)); border-radius: 16px; background: hsl(var(--card) / .8);
  color: hsl(var(--muted-foreground)); font-size: .875rem; text-align: center;
}
/* フルコンボの星 */
.fc { display: inline-flex; flex: none; vertical-align: -0.125em; color: hsl(var(--primary)); }
/* 狭い画面では従来どおり名前を「・」でつなぐ。PCでは下記の2列配置を使う */
.participants { overflow: hidden; margin: 0; padding: 0; list-style: none; text-overflow: ellipsis; white-space: nowrap; }
.participants li { display: inline; }
.participants li:not(:last-child)::after { content: "・"; }
/* 達成が確認できた記録だけ背景を変える。不明・未達成の記録には適用しない */
.full-combo { background: hsl(var(--full-combo-bg)); }
.pagination { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin: 24px 0 0; }
/* 曲一覧のページ番号のボタン。番号を中央に置き、前へ・次へをその両脇に寄せる。表の上側は表との間を詰める */
.page-number-pagination { display: grid; grid-template-columns: 1fr auto 1fr; }
.page-number-pagination > :first-child { justify-self: end; }
.page-number-pagination > :last-child { justify-self: start; }
.page-number-pagination.top { margin: 0 0 12px; }
.page-ranges { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 0; padding: 0; list-style: none; }
.back-link { display: inline-block; margin-bottom: 12px; font-size: .875rem; text-decoration: none; }

/* 検索欄（入力で自動検索、×で消す） */
.search-field { position: relative; flex: 1 1 16em; max-width: 440px; min-width: 0; }
.search-field input[type=search] { width: 100%; padding-right: 40px; }
.search-field input[type=search]::-webkit-search-cancel-button { -webkit-appearance: none; display: none; }
.search-clear {
  position: absolute; top: 50%; right: 4px; display: flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 999px; transform: translateY(-50%);
  color: hsl(var(--muted-foreground)); text-decoration: none;
}
.search-clear[hidden] { display: none; }
.search-clear:hover { background: hsl(var(--muted)); color: hsl(var(--foreground)); }

/* レベルの範囲のスライダー（LyricDataCreatorと同じ見た目）。JSが有効なら2つの範囲入力を重ねて1本にし、つまみだけを押せるようにする */
.level-filter { display: flex; flex: 1 1 260px; align-items: center; gap: 16px; max-width: 400px; min-width: 0; }
.level-value { flex: none; font-size: .875rem; font-weight: 600; }
.level-slider { display: flex; flex: 1; gap: 8px; min-width: 0; }
.level-slider input[type=range] { min-width: 0; accent-color: hsl(var(--primary)); }
.js .level-slider { position: relative; display: block; max-width: 280px; height: 20px; }
.js .level-slider::before {
  content: ""; position: absolute; top: 6px; left: 10px; right: 10px; height: 8px; border-radius: 999px;
  background: linear-gradient(to right, hsl(var(--slider-track)) var(--lo), hsl(var(--primary)) var(--lo),
    hsl(var(--primary)) var(--hi), hsl(var(--slider-track)) var(--hi));
}
.js .level-slider input[type=range] {
  position: absolute; inset: 0; width: 100%; height: 20px; margin: 0; background: none;
  -webkit-appearance: none; appearance: none; pointer-events: none;
}
.js .level-slider input[type=range]::-webkit-slider-runnable-track { background: none; }
.js .level-slider input[type=range]::-moz-range-track { background: none; }
.js .level-slider input[type=range]::-webkit-slider-thumb {
  -webkit-appearance: none; width: 20px; height: 20px; border: 2px solid hsl(var(--primary) / .5); border-radius: 999px;
  background: hsl(var(--background)); box-shadow: 0 4px 6px -1px rgb(0 0 0 / .1); cursor: pointer; pointer-events: auto;
}
.js .level-slider input[type=range]::-moz-range-thumb {
  box-sizing: border-box; width: 20px; height: 20px; border: 2px solid hsl(var(--primary) / .5); border-radius: 999px;
  background: hsl(var(--background)); box-shadow: 0 4px 6px -1px rgb(0 0 0 / .1); cursor: pointer; pointer-events: auto;
}
.js .level-slider input[type=range]:hover::-webkit-slider-thumb { box-shadow: 0 0 0 2px hsl(var(--primary) / .3); }
.js .level-slider input[type=range]:hover::-moz-range-thumb { box-shadow: 0 0 0 2px hsl(var(--primary) / .3); }
.js .level-slider input[type=range]:focus-visible { outline: none; }
.js .level-slider input[type=range]:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 2px hsl(var(--primary)); }
.js .level-slider input[type=range]:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 2px hsl(var(--primary)); }

/* 表の見出し行は濃い背景に白文字にして、値の行と分ける */
.songs th, .ranking th { background: hsl(var(--table-head)); }
/* 見出しの背景が角丸の枠からはみ出さないようにする（曲一覧は横スクロールの枠が切り取る） */
.box:has(> table.ranking) { overflow: hidden; }

/* ランキング（曲一覧）: 列幅固定の表。狭い画面は枠の中で横スクロールする */
#sort-state { display: contents; }
.result-count { margin: 0 0 8px; }
.table-wrap { overflow-x: auto; }
table.songs { width: 100%; min-width: 1080px; border-collapse: collapse; table-layout: fixed; font-size: .9375rem; }
.songs .col-no { width: 4.5rem; }
/* 名前を2列に収めるため、1〜4人の列を同じ幅にする。曲名には残りの幅を使う */
.songs .col-best-1, .songs .col-best-2, .songs .col-best-3, .songs .col-best-4 { width: 17%; }
.songs .col-level { width: 4rem; }
.songs th {
  padding: 12px; font-size: .75rem; font-weight: 600; letter-spacing: .025em; text-align: left;
  color: hsl(var(--table-head-foreground)); white-space: nowrap;
}
.songs td { padding: 10px 12px; border-top: 1px solid hsl(var(--border-subtle)); vertical-align: top; }
/* 1〜4人の列は縦線で区切る */
.songs .best-head, .songs .best { border-left: 1px solid hsl(var(--border-subtle)); }
/* No.・曲名・Lv.の3列はセル全体が曲別ランキングへのリンク。そこにカーソルを合わせたときは行全体をハイライトする */
.songs .song-cell { position: relative; }
.cell-link { color: inherit; text-decoration: none; }
.cell-link::after { content: ""; position: absolute; inset: 0; }
.songs tr:has(.song-cell:hover) td { background: hsl(var(--table-hover-bg)); }
.songs tr:has(.song-cell:hover) .song-title { color: hsl(var(--primary)); }
.songs .no { font-weight: 600; color: hsl(var(--muted-foreground)); white-space: nowrap; }
.songs .level { font-weight: 600; white-space: nowrap; }
.songs .no, .songs .level, .songs th:first-child, .songs th:nth-child(3) { text-align: right; }
.sort-link { display: inline-flex; align-items: center; color: inherit; text-decoration: none; }
/* 見出しは濃い背景なので、選択中・ホバーは色ではなく下線で示す */
.sort-link:hover, th[aria-sort] .sort-link { text-decoration: underline; text-underline-offset: 3px; }
.sort-arrow { display: inline-block; width: 1em; text-align: center; }
.song-title {
  display: block; overflow: hidden; font-weight: 600; color: hsl(var(--foreground));
  text-decoration: none; text-overflow: ellipsis; white-space: pre;
}
.song-artist { overflow: hidden; min-height: 1lh; margin-top: 2px; font-size: .8125rem; color: hsl(var(--secondary-foreground)); text-overflow: ellipsis; white-space: pre; }
/* 1位はスコアを上に、プレイヤー名をその下に小さく薄く出す */
/* 人数のセルは全体がその人数のランキングへのリンク。押せるのはそのセルだけなので、ハイライトもセル単位 */
.songs .best { position: relative; }
.songs .best:hover { background: hsl(var(--table-hover-bg)); }
/* 行・セルのホバー中もフルコンボを区別し、通常時より少し濃くする */
.songs tr:has(.song-cell:hover) td.full-combo,
.songs .best.full-combo:hover { background: hsl(var(--full-combo-hover-bg)); }
.best-link { display: block; min-width: 0; color: hsl(var(--foreground)); }
.best-empty { color: hsl(var(--muted-foreground)); }
.best-link .participants { margin-top: 2px; font-size: .8125rem; font-weight: 500; color: hsl(var(--muted-foreground)); }
.best-score { display: flex; justify-content: flex-end; align-items: center; gap: 4px; font-size: 1rem; font-weight: 600; }
.best-link:hover .participants, .best-link:hover .best-score { color: hsl(var(--primary)); }

/* 曲別ランキング: 広い画面は4人数を横に並べ、狭い画面はチップのタブ（JSなし）で切り替える */
.tab-input { position: absolute; opacity: 0; pointer-events: none; }
.tabs { margin-bottom: 16px; }
.panel { display: none; min-width: 0; overflow: hidden; }
#tab-1:checked ~ .tabs label[for=tab-1], #tab-2:checked ~ .tabs label[for=tab-2],
#tab-3:checked ~ .tabs label[for=tab-3], #tab-4:checked ~ .tabs label[for=tab-4] {
  border-color: hsl(var(--primary)); background: hsl(var(--primary)); color: hsl(var(--primary-foreground));
}
.tab-input:focus-visible ~ .tabs { outline: 2px solid hsl(var(--ring)); outline-offset: 4px; border-radius: 999px; }
#tab-1:checked ~ .panels .panel-1, #tab-2:checked ~ .panels .panel-2,
#tab-3:checked ~ .panels .panel-3, #tab-4:checked ~ .panels .panel-4 { display: block; }
.panel-title { display: none; padding: 16px 16px 4px; font-size: 1.125rem; }
@media (min-width: 1024px) {
  .tabs { display: none; }
  .panels { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; align-items: start; }
  .panel { display: block; }
  .panel-title { display: block; }
}
/* 順位とスコアを1行目に、名前をその下に薄く出す */
.ranking-list { margin: 0; padding: 0; list-style: none; }
.entry { padding: 12px 16px; }
.entry + .entry { border-top: 1px solid hsl(var(--border-subtle)); }
.entry-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
.entry-rank { font-size: 1.125rem; font-weight: 700; white-space: nowrap; }
.entry-rank.rank-1 { color: hsl(var(--primary)); }
.entry-score { display: inline-flex; align-items: center; gap: 6px; font-size: 1.375rem; font-weight: 700; white-space: nowrap; }
.entry-score .fc { font-size: 1.0625rem; }
.entry-scores { display: inline-flex; flex-direction: column; align-items: flex-end; }
/* チームのFC最高スコア（代表記録がFCでないとき）。スコアの下に小さく薄く出す */
.fc-score {
  display: inline-flex; align-items: center; gap: 4px; font-size: .875rem; font-weight: 600; line-height: 1.3;
  color: hsl(var(--muted-foreground)); white-space: nowrap;
}
.fc-score .fc { font-size: .8125rem; }
.ranking .score .fc-score { display: flex; justify-content: flex-end; font-size: .9375rem; }
.ranking .score .fc-score .fc { margin-right: 0; font-size: .875rem; }
.entry .participants { font-size: 1.0625rem; font-weight: 500; line-height: 1.4; color: hsl(var(--muted-foreground)); }
.panel-empty { padding: 32px 16px; color: hsl(var(--muted-foreground)); font-size: .875rem; text-align: center; }
.panel-more { display: block; padding: 12px 16px; border-top: 1px solid hsl(var(--border-subtle)); font-size: .875rem; font-weight: 600; text-decoration: none; }
.panel-more:hover { background: hsl(var(--primary) / .06); }
table.ranking { width: 100%; border-collapse: collapse; table-layout: fixed; }
.ranking th {
  padding: 10px 16px; font-size: .75rem; font-weight: 600; letter-spacing: .025em; text-align: left;
  color: hsl(var(--table-head-foreground));
}
.ranking td { padding: 14px 16px; border-top: 1px solid hsl(var(--border-subtle)); vertical-align: middle; }
.ranking .rank { text-align: right; width: 5rem; font-size: 1.25rem; font-weight: 700; white-space: nowrap; }
.ranking .rank-1 { color: hsl(var(--primary)); }
.ranking .participants { font-size: 1.125rem; font-weight: 600; line-height: 1.4; }
.ranking .score { width: 12rem; font-size: 1.5rem; font-weight: 700; text-align: right; white-space: nowrap; }
.ranking .score .fc { margin-right: 6px; font-size: 1.125rem; }
.ranking th.rank, .ranking th.score { font-size: .75rem; font-weight: 600; }
@media (max-width: 639px) {
  .ranking th, .ranking td { padding-left: 10px; padding-right: 10px; }
  .ranking td.rank { font-size: 1.0625rem; } .ranking .rank { width: 3.5rem; }
  .ranking .participants { font-size: 1rem; }
  .ranking td.score { font-size: 1.1875rem; } .ranking .score { width: 8.5rem; }
  .ranking .score .fc { margin-right: 4px; font-size: 1rem; }
  .ranking .score .fc-score { font-size: .8125rem; }
  .ranking .score .fc-score .fc { margin-right: 0; font-size: .75rem; }
}

/* PC: 枠を使わず列間の余白で名前を区切る。常に2行分確保して人数による縦ずれを防ぐ */
@media (min-width: 1024px) {
  .participants {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, 1.5em); gap: 4px 12px;
    overflow: visible; white-space: normal; line-height: 1.5;
  }
  .participants li { display: block; min-width: 0; }
  .participants[data-count="1"] li { grid-column: 1 / -1; }
  .participants li:not(:last-child)::after { content: none; }
  .participant-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .entry-head { flex-wrap: nowrap; min-height: 2rem; margin-bottom: 6px; }
  .entry .participants { font-size: .875rem; }
  .entry-score { font-size: clamp(1rem, 1.45vw, 1.375rem); }
  .songs td { vertical-align: top; }
  .best-link { display: flex; flex-direction: column; align-items: stretch; }
  .best-link .participants { margin-top: 6px; }
}


/* トップ: LyricDataCreatorの入口ページと同じカード（rounded-3xl・p-8・shadow-lg、ホバーで浮く） */
.top-page { max-width: 64rem; margin: 0 auto; }
.top-cards { display: grid; gap: 24px; margin-top: 16px; }
@media (min-width: 768px) { .top-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.top-card {
  display: flex; align-items: center; gap: 16px; padding: 32px; border: 1px solid hsl(var(--border));
  border-radius: 1.5rem; background: hsl(var(--card) / .8); color: hsl(var(--foreground)); text-decoration: none;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1);
  transition: transform .15s ease, box-shadow .15s ease;
}
.top-card:hover { transform: translateY(-4px); box-shadow: 0 20px 25px -5px rgb(0 0 0 / .1), 0 8px 10px -6px rgb(0 0 0 / .1); }
.top-card-icon { display: flex; flex: none; padding: 16px; border-radius: 1rem; background: hsl(var(--primary) / .1); color: hsl(var(--primary)); }
.top-card-icon.accent { background: hsl(var(--accent) / .1); color: hsl(var(--accent)); }
.top-card h2 { font-size: 1.5rem; font-weight: 600; }
.top-section { margin-top: 56px; }

/* トップの今日の曲・人気曲 */
.top-section-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px; margin-bottom: 16px; }
.top-section-head h2 { font-size: 1.5rem; font-weight: 600; }
.top-section-note { font-size: .9375rem; font-weight: 600; color: hsl(var(--muted-foreground)); }
.daily-titles { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
@media (min-width: 768px) { .daily-titles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1024px) { .daily-titles { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.daily-title { display: block; height: 100%; padding: 14px 16px; color: hsl(var(--foreground)); text-decoration: none; transition: border-color .15s; }
.daily-title:hover { border-color: hsl(var(--primary) / .5); }
.daily-title-no { display: block; font-size: .8125rem; font-weight: 600; color: hsl(var(--muted-foreground)); }
.daily-title-name { display: block; overflow: hidden; margin-top: 2px; font-weight: 700; text-overflow: ellipsis; white-space: pre; }
.daily-title:hover .daily-title-name { color: hsl(var(--primary)); }
.top-more { display: inline-block; margin-top: 12px; font-size: .9375rem; font-weight: 600; text-decoration: none; }
.top-more:hover { text-decoration: underline; }
.popular-list { margin: 0; padding: 0; overflow: hidden; list-style: none; }
.popular-list li + li { border-top: 1px solid hsl(var(--border-subtle)); }
.popular-row {
  display: grid; grid-template-columns: 2.75rem 4.5rem minmax(0, 3fr) minmax(0, 2fr); align-items: baseline; gap: 4px 12px;
  padding: 12px 16px; color: hsl(var(--foreground)); text-decoration: none;
}
.popular-row:hover { background: hsl(var(--primary) / .07); }
.popular-row:hover .popular-title { color: hsl(var(--primary)); }
.popular-rank { font-weight: 700; text-align: right; white-space: nowrap; }
.popular-rank.rank-1 { color: hsl(var(--primary)); }
.popular-no { font-size: .875rem; font-weight: 600; color: hsl(var(--muted-foreground)); white-space: nowrap; }
.popular-title, .popular-artist { overflow: hidden; text-overflow: ellipsis; white-space: pre; }
.popular-title { font-weight: 600; }
.popular-artist { font-size: .875rem; color: hsl(var(--secondary-foreground)); }
/* 狭い画面はアーティスト名を曲名の下に出す */
@media (max-width: 639px) {
  .popular-row { grid-template-columns: 2.5rem 4rem minmax(0, 1fr); }
  .popular-artist { grid-column: 3; }
}

/* クレジット（LyricDataCreatorのCreditsSection） */
.credits { margin-top: 64px; padding-top: 32px; border-top: 1px solid hsl(var(--border)); }
.credits h2 { margin-bottom: 24px; font-size: 1.5rem; font-weight: 600; }
.credits-group + .credits-group { margin-top: 24px; }
.credits-label { font-size: .875rem; font-weight: 600; letter-spacing: .025em; color: hsl(var(--muted-foreground)); }
.credits ul { margin: 8px 0 0; padding: 0; list-style: none; font-size: 1.125rem; }
.credits li + li { margin-top: 4px; }
.credits a { font-weight: 600; text-decoration: none; }
.credits a:hover { color: hsl(var(--primary) / .8); }

/* 今日の曲: 曲ごとのカードにソロ・マルチのその日の上位を2列で並べる。PCはカードを2×2に並べる */
.daily-head { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 24px 0 8px; }
.daily-songs { display: grid; gap: 24px; margin-top: 16px; }
@media (min-width: 1024px) { .daily-songs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.daily-song { overflow: hidden; }
.daily-song-head { padding: 16px 16px 12px; border-bottom: 1px solid hsl(var(--border-subtle)); }
.daily-song-title { font-family: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size: 1.375rem; font-weight: 700; color: hsl(var(--foreground)); text-decoration: none; overflow-wrap: anywhere; }
.daily-song-title:hover { color: hsl(var(--primary)); }
.daily-song-head .page-meta { margin-top: 4px; }
.daily-panels { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.daily-panel { min-width: 0; }
.daily-panel + .daily-panel { border-left: 1px solid hsl(var(--border-subtle)); }
.daily-panel-title { padding: 12px 16px 10px; border-bottom: 1px solid hsl(var(--border-subtle)); font-size: 1rem; color: hsl(var(--muted-foreground)); }
.daily-panel .panel-empty { padding: 16px; }
@media (max-width: 639px) {
  .daily-panel-title { padding: 10px 12px 8px; }
  .daily-panel .entry { padding: 8px 12px; }
  .daily-panel .entry-rank { font-size: 1rem; }
  .daily-panel .entry-score { font-size: 1.0625rem; }
  .daily-panel .fc-score { font-size: .8125rem; }
  .daily-panel .participants { font-size: .9375rem; }
}
/* スマホの曲一覧。同じ表・取得済みの記録を縦に組み替える。 */
.mobile-song-label, .song-count-control, .page-position { display: none; }
.song-filter-options { flex: 1 1 260px; max-width: 400px; min-width: 0; }
.song-filter-body { display: block; }
.song-filter-options .level-filter { width: 100%; }
.song-category-tabs { margin-bottom: 12px; }
.song-category-tabs .chip { min-width: 84px; justify-content: center; }
.song-filter-options > summary, .mobile-sort .sort-link { display: none; }
@media (max-width: 767px) {
  .header-inner { gap: 8px; }
  .brand { gap: 10px; }
  .brand-icon { width: 36px; height: 36px; border-radius: 12px; }
  .brand-title { font-size: 1.125rem; }
  .theme-toggle { width: 44px; height: 44px; }
  .song-browser .filters { display: block; margin: 0 0 16px; padding: 12px; }
  .song-browser .search-field { max-width: none; width: 100%; }
  .song-browser input[type=search] { height: 44px; font-size: 16px; }
  .song-browser .search-clear { width: 36px; height: 36px; }
  .song-filter-options { display: block; max-width: none; margin-top: 8px; }
  .song-filter-options > summary { display: list-item; padding: 10px 4px; font-size: .875rem; cursor: pointer; }
  .song-filter-body { display: flex; flex-direction: column; gap: 16px; padding-top: 8px; }
  .song-browser .level-filter { flex: none; width: 100%; max-width: none; min-height: 44px; }
  .song-browser .level-slider { max-width: none; }
  #sort-state.mobile-sort { display: flex; gap: 8px; flex-wrap: wrap; }
  .mobile-sort .sort-link { display: inline-flex; min-height: 44px; }
  .mobile-sort [aria-current=true] { border-color: hsl(var(--primary)); }
  .song-count-control { display: block; min-width: 0; margin: 0 0 16px; padding: 0; border: 0; }
  .song-count-control legend { margin-bottom: 8px; font-size: .8125rem; color: hsl(var(--muted-foreground)); }
  .song-count-tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .song-count-option { position: relative; min-width: 0; cursor: pointer; }
  .song-count-option input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  .song-count-option span { display: flex; align-items: center; justify-content: center; min-height: 44px;
    border: 1px solid hsl(var(--border)); border-radius: 999px; background: hsl(var(--card)); font-weight: 600; }
  .song-count-option input:checked + span { background: hsl(var(--primary)); color: hsl(var(--primary-foreground)); border-color: hsl(var(--primary)); }
  .song-count-option input:focus-visible + span { outline: 2px solid hsl(var(--ring)); outline-offset: 2px; }
  .song-browser .page-number-pagination { grid-template-columns: 1fr auto 1fr; gap: 8px; }
  .song-browser .page-number-pagination > :first-child { justify-self: stretch; }
  .song-browser .page-number-pagination > :last-child { justify-self: stretch; }
  .song-browser .page-ranges { display: none; }
  .song-browser .page-position { display: block; text-align: center; }
  .song-browser .pagination .button { height: 44px; padding: 0 12px; }
  .song-browser .table-wrap { overflow: hidden; }
  table.songs { display: block; min-width: 0; width: 100%; }
  .songs colgroup { display: none; }
  .songs thead { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); }
  .songs tbody { display: block; }
  .songs tbody tr { display: grid; grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas: "no level" "title title" "best best"; gap: 6px 12px; padding: 12px; }
  .songs tbody tr + tr { border-top: 1px solid hsl(var(--border)); }
  .songs td { padding: 0; border: 0; min-width: 0; }
  .songs .no { grid-area: no; text-align: left; font-size: .8125rem; }
  .songs .level { grid-area: level; font-size: .8125rem; }
  .songs .song-cell:not(.no):not(.level) { grid-area: title; }
  .mobile-song-label { display: inline; }
  .songs .song-title { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
    white-space: pre-wrap; overflow-wrap: anywhere; font-size: 1rem; line-height: 1.5; }
  .songs .song-artist { white-space: nowrap; }
  .songs .best { display: none; grid-area: best; border: 0; border-radius: 8px; padding: 10px 12px; margin-top: 4px; }
  .song-browser:has([name=song-count][value="1"]:checked) .songs .best[data-count="1"] { display: block; }
  .song-browser:has([name=song-count][value="2"]:checked) .songs .best[data-count="2"] { display: block; }
  .song-browser:has([name=song-count][value="3"]:checked) .songs .best[data-count="3"] { display: block; }
  .song-browser:has([name=song-count][value="4"]:checked) .songs .best[data-count="4"] { display: block; }
  .songs .best-link { display: block; text-decoration: none; }
  .songs .best-score { font-size: 1.125rem; }
  .songs .best-empty { display: block; min-height: 24px; text-align: right; }
  .songs .best-link .participants { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 12px; margin-top: 6px; white-space: normal; }
  .songs .participants li { display: block; min-width: 0; }
  .songs .participants li:not(:last-child)::after { content: none; }
  .songs .participants[data-count="1"] li { grid-column: 1 / -1; }
  .songs .participant-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}

`

// 保存したテーマ（light・dark）を描画前に反映する。保存がなければ端末の設定に従う。
// JSの有無でCSSを切り替えるため、html要素にjsクラスを付ける
const THEME_INIT = `document.documentElement.classList.add('js');try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`

// テーマ切り替えボタン。JSが無効なら表示しない
const THEME_TOGGLE = `(function(){var b=document.getElementById('theme-toggle');if(!b)return;b.hidden=false;
b.addEventListener('click',function(){var r=document.documentElement;
var dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
var next=dark?'light':'dark';r.dataset.theme=next;try{localStorage.setItem('theme',next)}catch(e){}})})()`

// lucideのアイコン（ISCライセンス）。LyricDataCreatorのヘッダーと同じMusic2・Sun・Moon
export const Icon = ({ children, class: className }: { children: Child; class?: string }) => (
  <svg
    class={className}
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

// subtitle=falseはサイト全体の入口（トップ）。副題「ランキング」を出さない
export const Layout = ({ title, subtitle = true, children }: { title: string; subtitle?: boolean; children: Child }) => {
  const site = useSite()
  const siteTitle = subtitle ? `${SITE_NAME} ${SITE_SUBTITLE}` : SITE_NAME
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS} />
        <title>{title ? `${title} - ${siteTitle}` : siteTitle}</title>
        <link rel="icon" href="/favicon.ico" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap"
        />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </head>
      <body>
        <header class="site-header">
          <div class="header-inner">
            <a class="brand" href={`${site.top}/`}>
              <span class="brand-icon">
                <Icon>
                  <circle cx="8" cy="18" r="4" />
                  <path d="M12 18V2l7 4" />
                </Icon>
              </span>
              <span>
                <span class="brand-title">{SITE_NAME}</span>
                {subtitle && <span class="brand-sub">{SITE_SUBTITLE}</span>}
              </span>
            </a>
            <button id="theme-toggle" class="theme-toggle" type="button" aria-label="テーマを切り替える" hidden>
              <Icon class="icon-sun">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </Icon>
              <Icon class="icon-moon">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </Icon>
            </button>
          </div>
        </header>
        <main>{children}</main>
        <script dangerouslySetInnerHTML={{ __html: THEME_TOGGLE }} />
      </body>
    </html>
  )
}
