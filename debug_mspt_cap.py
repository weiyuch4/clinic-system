"""Why is an MSPT patient (not) in 本年度已滿? Prints each patient's claim history as the
sync agent sees it, the per-year counts, and where the agent puts them.

Run on PC1 from the project folder:
    venv\\Scripts\\python debug_mspt_cap.py B221473641 M220170499 A223663026
"""
import os
import sys
from collections import Counter
from datetime import date, timedelta

sys.stdout.reconfigure(encoding='utf-8')

if len(sys.argv) < 2:
    sys.exit("Usage: venv\\Scripts\\python debug_mspt_cap.py <nat_id> [<nat_id> ...]")
TARGETS = set(sys.argv[1:])

import database as db
from config import IC_DATA_PATH

# Same phone completions the sync agent merges in (skipped if the cloud can't be reached).
try:
    import requests
    from sync_agent import CLOUD_URL, SYNC_TOKEN
    r = requests.get(f"{CLOUD_URL}/api/sync/mspt-phone-claims",
                     headers={"X-Sync-Token": SYNC_TOKEN}, timeout=15)
    r.raise_for_status()
    db.MSPT_PHONE_CLAIMS = r.json().get("claims", [])
    phone_note = f"{len(db.MSPT_PHONE_CLAIMS)} phone completions loaded"
except (Exception, SystemExit) as exc:
    phone_note = f"phone completions NOT loaded ({exc})"

today = date.today()
since = today - timedelta(days=db.MSPT_MAX_INACTIVE_DAYS)
print(f"IC_DATA_PATH={IC_DATA_PATH}  today={today}  {phone_note}\n")

# Every MSPT code row for the targets, including ones the agent skips.
raw: dict[str, list[tuple]] = {t: [] for t in TARGETS}
for ic_path in db._ic_files_since(since):
    cf_rows: dict[str, list[dict]] = {}
    try:
        for r in db._parse_dbf_cached(ic_path):
            cf = r.get('CODE_F', '').strip()
            if cf:
                cf_rows.setdefault(cf, []).append(r)
    except Exception as exc:
        print(f"  error reading {ic_path}: {exc}")
        continue
    p_path = ic_path[:-4] + 'P.DBF'
    if not os.path.exists(p_path):
        continue
    for r in db._parse_dbf_cached(p_path):
        cf = r.get('CODE_F', '').strip()
        drug = r.get('DRUG_NO', '').strip()
        if not drug.startswith('P75'):
            continue
        rows = cf_rows.get(cf, [])
        last = rows[-1] if rows else {}          # the agent keeps the last IC row per CODE_F
        nat_id = last.get('ID', '').strip()
        if nat_id not in TARGETS:
            continue
        raw[nat_id].append((
            db._roc_to_date(last.get('DATE', '')), drug, db._MSPT_CODE_MAP.get(drug, '(not mapped)'),
            last.get('FEE', '').strip(), os.path.basename(p_path), cf, len(rows),
        ))

followups, inactive, upcoming = db._query_mspt_followups(today)
where: dict[str, tuple[str, object]] = {}
for name, lst in (('待聯絡', followups), ('長期未回診', inactive), ('未到期', upcoming)):
    for e in lst:
        if e.patient.chart_number in TARGETS:
            tab = '本年度已滿' if (e.contact_reason or '').startswith(db.MSPT_CAP_REASON_PREFIX) else name
            where[e.patient.chart_number] = (tab, e)

for t in sorted(TARGETS):
    print('=' * 70)
    print(t)
    rows = sorted(raw[t], key=lambda x: (x[0] or date.min))
    if not rows:
        print('  no P75xx codes found')
    for d, drug, stage, fee, f, cf, n in rows:
        flag = '' if fee else '   <-- FEE empty, agent ignores this claim'
        print(f"  {d}  {drug:8} {stage:6} FEE={fee or '-':6} {f} CODE_F={cf} ic_rows={n}{flag}")
    counted = [(d, s) for d, _, s, fee, *_ in rows if fee and s in db.MSPT_STAGE_NEXT]
    per_year = Counter((d.year, '追蹤' if s in db._MSPT_TRACK_STAGES else s) for d, s in counted if d)
    print('  counted per year:', dict(sorted(per_year.items())) or '-')
    phone = [c for c in db.MSPT_PHONE_CLAIMS if str(c.get('chart_number')) == t]
    for c in phone:
        print(f"  phone 完成: {c.get('date')} {c.get('mspt_stage')}")
    if t in where:
        tab, e = where[t]
        print(f"  agent result: {tab}  last={e.last_stage} {e.last_visit_date}  next={e.mspt_stage}"
              f"  due={e.due_date}  reason={e.contact_reason}")
    else:
        print('  agent result: not listed')
print('\nDone.')
