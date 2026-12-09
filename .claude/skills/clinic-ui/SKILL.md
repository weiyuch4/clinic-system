---
name: clinic-ui
description: The clinic system's own UI rules — components, CSS classes, control heights, mobile shell, motion, and the checks to run. Use for ANY change to the web UI in this repo (static/*.html, static/_layout.css, static/_layout.js, static/admin.html, static/inventory.html, line-bind.html), including small tweaks, new pages, new components, and UI reviews. Overrides general design advice (emil-design-eng, prototype) wherever they disagree.
---

# Clinic UI rules

The living reference is the UI Component Guide artifact (https://claude.ai/artifact/Ah1X9XhJG4B6F3d6X6S9Bz). This skill is its working summary. **Before component work, read the guide; after it, update the guide** (Artifact tool: read the URL, edit, republish to the same URL) whenever a rule, component, or class changes.

Precedence: the user's words → this skill / the guide → existing code in this repo → `emil-design-eng` general taste. Use `emil-design-eng` for motion and polish details the guide doesn't cover. `prototype` only runs when the user asks for it. `unslop` (plugin) ranks with `emil-design-eng`: use its audit and copy rules as general taste, but never its redesign passes (new palette, type family, direction, layout) here unless the user asks — this app already has its design system.

## Two surfaces, two vocabularies

| | App pages (`_layout.css` + page `<style>`) | Admin back office (`admin.html`) |
|---|---|---|
| Who | Nurses, daily, often on phones | Clinic admin, mostly desktop |
| Primary button | `.bp` (pill, `#b5d7f5` fill, dark text) | `.btn-sm.primary` (6px radius, `--blue` fill) |
| Secondary button | `.act-btn` (pill outline) | `.btn-sm` |
| Inputs | `.si` (search), `.modal-input`, `.modal-select` | `.ln-field-input`, `.lfi`, `.ln-input`, `.sal-select` |
| Modes / tabs | page-local pill toggles (`.view-toggle`, `.inv-tabs`) | `.seg-toggle` + `.seg-btn`, `.ln-tab` |
| Month/week | `.month-nav` (nurse-ot) | `.month-picker` / `.week-picker` + `.mp-btn` |
| Control height | 36px | 32px |

Never mix the two vocabularies on one surface. Don't invent a new button class when one of these fits.

## Control height (the rule people notice first)

- Every button, input, select, segmented control and picker that can sit in a row uses the shared token: `height: var(--ctl-h)` (inputs, selects, square icon buttons) or `min-height: var(--ctl-h)` (text buttons). Vertical padding 0; center with flex.
- `--ctl-h` = 36px app pages, 32px admin, **44px on phones (≤767px) for both** — set in the mobile blocks. `--ctl-h-touch` = 44px always (touch-first controls such as the 點貨 stepper).
- Never build height out of padding + font size, and never hard-code `height:32px` inline — phones then can't grow it to 44.
- Grouped controls are measured by their outer frame: `.seg-toggle`, `.month-picker`, `.view-toggle`, `.inv-tabs` = `--ctl-h`; inner buttons fill it. `.seg-btn` must always be inside a `.seg-toggle`. `.mp-btn` = `calc(var(--ctl-h) - 6px)` square.
- Single-line inputs/selects inside `.ct` / `.modal-box` without their own height get `--ctl-h` automatically from a zero-specificity `:where()` rule in `_layout.css`.
- A text input with `flex:1` inside a **column** flex container collapses — use `flex:1 1 auto`.
- Exceptions (still equal to their neighbours): schedule-grid `.sched-time-btn` / `.sched-fill-btn` 28px; filter chips in their own row 32px (36px on phones).

## Tokens

- Colors, radii, shadows come from CSS variables (`--bg --card --border --text --sub --muted --g0 --g5 --g7 --r --shadow`; admin adds `--surface --text-1/2/3 --border-mid --blue --emerald --amber --red --radius-s --radius`). No new hard-coded hex in new code; page-specific colors become page tokens defined for light, `@media (prefers-color-scheme: dark) :root:not([data-theme=light])`, and `:root[data-theme=dark]`.
- Badge colors are semantic and fixed: blue 慢簽, green 代謝症候群, orange B肝, red 抽血, gray 自訂.
- **No emoji in the interface** (headings, empty states, warnings, notifications). Icons are inline line SVGs (24 viewBox, stroke `currentColor`, the `ICONS` style in `_layout.js`); warnings use the triangle/circle line icon in the amber/red tone. Empty states are text only (admin `emptyState()` ignores its icon argument). Typographic glyphs (✓ ✕ ★ ↕ ✎) are fine.
- **Weights**: 400–600 only; never 700/800/bold in CSS. Hierarchy comes from size and color. Small section labels and table headers: 11–12px, weight 500, muted color, **no letter-spacing and no uppercase** (it does nothing to Chinese and reads as decoration).
- No exclamation marks in interface copy (「已上傳」, not 「上傳成功！」).
- Numbers in stat cards are plain `--text`; color a number only when it carries a level (e.g. 回診率 good/medium). Dashboard icon tiles are grey (`--g0` + muted stroke) when their count is 0.
- `doctor.html` is standalone (no `_layout.css`) but mirrors the app palette in its own `:root` with light, `prefers-color-scheme` and `[data-theme]` blocks, and reads the saved `theme` from localStorage.
- Cards: `.card` (app) / `.card` + `.card-head` + body `padding:16px 24px 20px` (admin). At most **one primary button per card or modal**.

## Form controls (same on every page, admin included)

- **Never the browser's own control.** `_layout.css` styles every checkbox (16px rounded box, white tick on `--ctl-accent`), every single `<select>` (our chevron 10px from the right, `padding-right:30px`) and hides number spinners. Don't add `accent-color`, per-page chevron SVGs or checkbox sizes; a component may only resize (`.ochk` 22px).
- **Dates and times use the shared picker**: write a plain `<input type="date">` / `<input type="time">` (`required` hides 清除, `min`/`max` limit the calendar, `data-placeholder` sets the empty text). `_layout.js` swaps it for a `.pk-trigger` button (id `<input id>-pk`) and keeps the hidden input's `value`, `input`/`change` events and `disabled` in step, so page code just reads `.value`. Times are 24h `HH:MM`, minutes in 5s (`step="60"` → 1). No `datetime-local`: use a date + time pair.
- Rows whose state lives in JS (salary rows) build the button with `Layout.pickerTrigger(type, value, placeholder, attrs)` and call `Layout.openPicker(btn, {type, value, onPick, minuteStep, month, min, max, clearable})`; `Layout.closePicker()` before re-rendering.
- `.pk-*` class names are reserved for the picker; never give a trigger the generic `.empty` class (admin uses it for empty states).

## Mobile shell (≤767px)

- Bottom nav is generated by `_layout.js` (`MOBILE_NAV`): 5 slots for everyone — 排班, 加班, 點貨, 備忘錄, 我的. Admin's 後台 lives in the 我的 menu. Nurse pages allowed on phones are listed in `MOBILE_ALLOWED` (no patient data on phones).
- Nav highlight `.mn-slide-pill` is the only thing that moves; `.mn-item` padding 3px, `.mn-ic` stretches. Navigate immediately on tap — no `setTimeout` before navigation. Keep `touch-action:manipulation`.
- `.tb` is `position:fixed` (iOS 26 colors the status bar from it). Never make it static, never fade body/`.tb`; page fade-in goes on `.ct` only.
- Sheets, backdrops and modals hang directly off `<body>` (never inside `.tb`). Closed full-screen overlays must be `visibility:hidden`/`display:none`, not just `opacity:0`.
- `.ct` bottom padding clears the nav (74px + safe area); toasts and floating action bars sit at `bottom: calc(74px + env(safe-area-inset-bottom) + 6–10px)`.
- Phone modals slide up from the bottom (`align-items:flex-end`, 20px top radius). Inputs are 16px font on phones (prevents iOS zoom).
- `.ct` is a scroll container and a flex column: page wrappers inside it need `flex-shrink:0`; sticky bars use `top: -<.ct padding>` (−18px desktop, −16px phone).

## Patterns already built — reuse them

- **Setup wizard** (`.wz*`, admin LINE 設定): one question per step, validate pasted values immediately, `.wz-check` for steps done on external sites, resume at the first unfinished step.
- **Count row + stepper** (`static/inventory.html`): grouped `.grp` cards, rows ≥64px, `.stp` −/number/＋ at 44px, per-item autosave after 600ms with error state, sticky `.cbar` progress + chips. An open count can be thrown away with the quiet `.danger-link.cancel-count` under 完成點貨 (confirm first; finished counts can't be cancelled, only reopened).
- **Patient list row** (`Layout.patientRow` / `patientTable`, `.p-table .pr-*`): shared by every follow-up list — style it in `_layout.css`, never per page. Color only marks what needs attention: one filled button per row (the main action; secondary actions such as 暫緩 are plain `.act-btn`, `act-warn` stays for the modal confirm); `.pr-more-btn` is borderless; overdue days are plain text under 15, amber 15–29, red 30+, never green; headers normal case 12px/500 with sort arrows only on hover or the sorted column; tab counts (`.tc-count`) and sidebar counts (`.nb`, hidden at 0) are plain numbers, not pills; `.b-line` is neutral gray. A page with one category passes `patientTable(rows, [], {hideCat:true})` so 類別 doesn't repeat on every row.
- **Second notice (第2次)**: the server sets `call_required` on a 待聯絡 row whose first notice is over 7 days old. Every follow-up page shows it with `Layout.secondNoticeTag(e)` (`.pbadge.b-call` 「第2次」), sorts those rows first, and calls `Layout.presetContactType(entry)` before opening the 已聯繫 dialog so 「第幾次通知」 is preset to 第一次／第二次通知 (nurse can still change it). The one-by-one popup saves a `call_required` patient as `/api/called` on lists without the dropdown.
- **Tab hints** (`.tab-hint`, `.tab-hint-warn`/`-info`, in `_layout.css`): a quiet caption above the list — no box or fill; only the icon carries the tone. **Empty tabs** get `.empty` automatically from `_watchEmptyTabs()` when their `.tc-count` reads 0 or blank: muted label, count hidden, position unchanged. When adding a tab, add its key to the page's tab-switch list too (a missing key leaves the tab blank).
- **Zero steps back**: a count of 0 (dashboard tiles `.sc.is-zero`, 今日待處理 rows `.urg-item.is-zero`, empty tabs, sidebar `.nb.zero`) is muted so items with work stand out. A row that names a list links to it (`<a class="urg-item">` + chevron); to open a specific tab, set that page's `*_active_tab` sessionStorage key on click. The result count beside a list filter shows only while filtering (`.search-row.filtering`). Page-title help is `.ph-help` (28px), not inline styles.
- **Two searches, two jobs**: the top bar `.srch-input` finds any patient and opens `/patient` (it must never type into the page's list); the list filter `#search-input` (placeholder 「篩選名單：…」) sits in `.search-row`, 320px wide on desktop, full width on phones, with its count beside it.
- **Stock book / 帳冊紀錄** (`static/inventory.html`, `#m-ledger`, `.lg-*`): one item's record laid out like the paper book — 日期 / 摘要 / 收入 / 發出 / 結存, ROC year group rows, ≒ for estimates. App-made rows (點貨, 到貨) are read-only with a small `.lg-src` tag; typed rows are tapped to edit. Entry form accepts ROC dates (3/30, 115/3/30) and echoes how it read them; Enter walks the fields and saves on 結存, then the form clears for the next line.
- **不聯絡 (do-not-contact)**: set on the patient page (`static/patient.html`, 「聯絡偏好」 card: `.reason-chip` toggles — one 全部 chip that locks the per-list chips, then 慢簽/MSPT/B/C肝/CKD/處方追蹤/抽血/群發 — a note, one `.bp` 儲存 enabled only when something changed). Every follow-up page has a 不聯絡 tab after 排除名單: rows come from `Layout.dncRow` / `Layout.dncListHtml` (greyed `tr.pr-dnc`, request shown as `.pbadge.b-dnc`, the only button is an `<a class="act-btn">修改</a>` to `/patient?chart=…`) with `Layout.dncHint()` above. Never use `.b-line` for anything but the LINE badge — `decorateLineBadges` deletes every `.b-line` in a row. `/patient` with no chart lists everyone with a 不聯絡 request (sidebar 病患資料).
- **How-to videos** (`DEMOS` in `_layout.js`, files `static/demos/<id>.mp4` + `.jpg` thumbnail, served by `/demos/<id>.mp4` with byte ranges for Safari): recorded with `tools/demos/` on a LOCAL server with fake patients only. One task per video, under ~45s, titled by what the nurse wants to do. Entry points: `Layout.demoLink(id)` — a quiet `.demo-link` text button (`--link` color) beside the feature (section title, tab hint); `Layout.playDemo(id)` opens `#demo-modal` (stops on X, Escape and backdrop); a changelog entry with `demo: '<id>'` gets the link above 了解; `/videos` (「教學影片」, pinned in `.sb-bot` above 管理員後台 so it's visible on 768px-tall screens) lists them under `DEMO_GROUPS` — the sidebar's areas (追蹤名單與聯絡 / 檢驗 / 點貨 / 排班與加班), plain headings, no search or filters — with a 「新」 tag for two weeks after `added`. Every video needs a `group`. Demo kit gotchas: `page.evaluate` calls a returned function (wrap injected setup in `() => {…}`); the drawn cursor is placed by `Demo.move()` itself, so it follows into iframes. Re-recording keeps the id — bump its `v`. Phone-only screens (點貨, 帳冊) are recorded at phone size (`Demo(..., phone=True)`, flag `phone: true` in DEMOS → narrow portrait player, 「手機畫面」 tag on the card); captions over a bottom sheet go on top (`d.cap(..., top=True)`). Every demo seeds the shared fake clinic in `tools/demos/demo_data.py`.
- **Bottom sheet** (`.nurse-dd` + `.nurse-sheet-bd`).
- **排班表 病假** (`static/admin.html`): a mark on top of a shift, never a delete — `shifts.leave = '病假'`, times kept. Cells come from `schedCellClass/Label/Title` and are repainted with `paintSchedCell` (desktop grid + phone day view together); a 病假 cell is `.is-leave` (page tokens `--leave-bg/-border/-fg`, both themes) showing 「病假」 over the struck-through time. Set from the time menu's `.stp-leave-btn` row (「早診病假」 / 「整天病假」, toggles to 取消). 病假 slots don't count toward weekly hours or 人力總覽. Nurses see only 「病假」 (`.days-hi` red), not the time. The salary page offers the month's 病假 days (half day = some 診) with a 帶入 button; the admin decides the number.
- **排班表 常用班別** (`static/admin.html`, shift presets): the clinic's saved start–end pairs per 診, stored in `clinic_config.settings.shift_presets` (`GET/PUT /api/admin/shift-presets`, sorted by start, max 12 per 診, optional name ≤10 chars). They sit at the top of the time menu under the 病假 row (`_stpPresetHtml`): `.stp-preset` pills (28px desktop, `--ctl-h-touch` on phones; name in `.sp-name` muted; `.selected` when the cell already has that time) — one tap saves the cell and closes the menu, keeping a 清潔時段 only if it still fits. A dashed `.stp-preset-add` 「＋ 存成常用」 shows when the cell's time isn't a preset yet; 「管理」 (`.stp-link`) and the toolbar 「常用班別」 open the manage window (`#sched-preset-overlay`, `.spm-*` rows: two shared time pickers, a `.lfi` name, `.sal-del`). A preset only fills start/end through `saveShiftEntry`, so payroll (周六加班費, 從排班表帶入) reads the same shift rows as a hand-picked time.
- **Pay breakdown** (`static/admin.html`, `.sal-calc` under 病假扣款): any amount the law decides shows its steps — muted step labels (年度, ①②③), the formula with the result in `<b>`, `.sc-warn` red only past a limit, last line `.sc-src` cites the rule. One function per rule (`sickCalc` 病假, `absCalc` 曠班, `garnCalc` 法院扣薪) feeds the screen, the save and the print; the result is saved with the slip (`ot_entries.sick`, `ot_entries.abs`, `ot_entries.garn`) so reprints show what was paid; the print slip gets one line (`absCalcFormula`, `garnCalcFormula`), except 病假: the slip shows only 「病假扣款」 and the amount, no day count or formula (Jeff). Small number fields in these sections use `.sal-num` (height `--ctl-h`) inside a `.sal-inline-field` label. 曠班 rows reuse `.sal-ot-entry` + the salary pickers; picking a date fills that day's scheduled 診 from the 排班表 (never written back to the schedule, so nurses don't see it). Optional adjustments (勞保普通傷病給付, 日工資改以投保薪資計 — both `.sal-li-sick`) sit above the box as an unticked checkbox that reveals its amount field. Round only at the last step; 日工資 shows 2 decimals.
- **Payroll page** (`static/admin.html` `#salary`, both 護理師 and 藥師 panes): two columns — inputs on the left in task cards (`.sal-form` > `.card` > `.sal-card-body`), a sticky pay slip on the right (`aside.card.sal-slip`, 340px, `top:16px`; one column below 1180px). Every input is a `.sal-field` row: a 128px label column (`.sal-field-lbl`, optional `<small>` that says what the field is) and `.sal-field-body` with the controls (`.sal-field-row`) and, under them, any `.sal-calc` / `.sal-li-sick` that explains that field. Results never sit between inputs: every amount is a `.sal-row` in the slip, grouped 應發 / 應扣 (`.sal-slip-group`; `.sal-slip-ded` shows 「無」 by itself through `:has` when no deduction row is visible), then 實發金額 in plain `--text-1` 24px, then the one primary 儲存 and 列印薪資條. Deduction amounts are plain text with a − sign, not red (the group already says they're deductions). Rarely used tools fold away (不定期獎金 behind 「計算獎金」, `toggleBonusCalc`); lists show their `data-empty` text when empty. Numbers use `.sal-num` (`.sal-num-w` wide), text uses `.sal-text`, checkboxes `.sal-chk`; dates/times are the shared picker (`salPickTrigger` for rows); pickers, `.sal-del` and `.bc-money-row` are `--ctl-h` tall. Don't add a page-level `window.print()` — 列印薪資條 prints the slip. Actions that fill a list (從排班表帶入, 匯入, 批量新增, ＋ 新增) are plain `.btn-sm` in that card's head, never a primary button inside the body; the body only says what the schedule holds in a quiet `.sal-part-sum` line. The slip title names who and when (`薪資單` + `.sal-title-sub` 「媛淩 · 2026 年 12 月」). Switching month or person never carries entries over: it opens that person + month's unsaved draft, else the newest saved slip, else a clean form (`salEnter` / `phSalEnter`).
- **Liquid-glass nav** values live in `--g-*` variables on `.mob-nav`; reduced-transparency falls back to opaque `--card`.

## Motion

Follow `emil-design-eng`, constrained by this product: nurses use it all day, so motion is crisp and rare.

- **Press feedback**: every pressable scales to `.97` on `:active`, instantly (no tween — pressed dozens of times a day). The shared list lives in the `:where(...)` "press feedback" block at the end of `_layout.css`; add new button classes there instead of writing per-class `:active` transforms.
- **Hover only on real pointers**: every `:hover` rule is wrapped in `@media(hover:hover){...}` (including inside dark-mode blocks). Write new hover rules the same way; otherwise a tap on a phone leaves the button stuck in its hover color. If a selector list mixes `:hover` with other states (`.x:hover,.x.focused`), keep the non-hover part outside the wrapper.
- **Reduced motion**: `@media(prefers-reduced-motion:reduce)` keeps fades but removes movement (nav pill glide, sheet travel, modal scale/slide, popover slide, press scaling). Blocks exist at the end of `_layout.css` and after the admin modal rules — extend them when adding a moving animation.
- Never `transition: all` — list the properties (`background-color`, `border-color`, `color`, `transform`, `opacity`). Never `ease-in` (closings use `ease-out`). UI transitions ≤250ms; only animate `transform`/`opacity` when something moves. Never animate from `scale(0)`. No animation on actions repeated dozens of times a day.

## Writing UI copy

Traditional Chinese, nurse's vocabulary (點貨, 安全量, 到貨), not system terms. Buttons say exactly what happens. Errors say what went wrong and how to fix it.

## Before you call UI work done

1. **Cache-bust**: when `_layout.css` / `_layout.js` change, bump `?v=` in **every** `static/*.html` that links them (all pages must use the same number).
2. **Changelog**: nurse-facing features get an entry at the top of `CHANGELOG` in `_layout.js` (bump `version`). Never mention `/admin/stats` or nurse activity tracking anywhere nurses can read (including 使用說明.html).
3. **Height audit** against a LOCAL server with test data (never production): `UI_AUDIT_PASS=... python tools/ui_height_audit.py desktop` and `... mobile` must report 0 mismatched pairs. Local setup: throwaway Postgres + `CLOUD_MODE=1`, seeded `synced_candidates` so list rows render; `.env.dev`'s Supabase DB is dead — the app runs on Railway now.
4. **Look once** at desktop 1366px and phone 390px, light and dark, for the screens you touched.
5. **Update the UI guide** artifact if any component, class, or rule changed.

## Prototypes

When the user invokes `prototype` in this repo, build the harness as standalone HTML under `static/prototypes/<slug>.html` (served at `/static/prototypes/<slug>.html`, linking `/static/_layout.css` so variants use real tokens). That folder is git-ignored; delete it after a variant is promoted.
