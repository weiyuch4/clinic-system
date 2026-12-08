/* Shared layout: sidebar, topbar, nurse selector, utilities.
   Every page includes this file and calls Layout.init(config). */
(function () {
  'use strict';

  // Apply saved theme immediately — before any rendering — to prevent flash
  var _theme = localStorage.getItem('theme') || '';
  if (_theme) document.documentElement.setAttribute('data-theme', _theme);

  // Auth guard — redirect to login if no token
  var _token = localStorage.getItem('clinic_token');
  if (!_token && location.pathname !== '/login') {
    location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search);
  }

  // Decode role from JWT payload (base64url, no signature needed client-side)
  var _role = (function () {
    if (!_token) return '';
    try {
      var seg = _token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(seg)).role || '';
    } catch (e) { return ''; }
  }());

  // ── SVG icon library ────────────────────────────────
  var ICONS = {
    home:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    chronic:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>',
    prescription: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="20" height="8" rx="4"/><line x1="12" y1="8" x2="12" y2="16"/></svg>',
    mspt:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    hepatitis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    ckd:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    lab:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11m0 0a3 3 0 1 0 6 0m-6 0h6m-6 0H3m12 0h6"/></svg>',
    directory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    schedule:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    chevron:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    phone:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 3.07 9.81a19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 2 .99h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L6.09 8.91a16 16 0 0 0 6 6"/></svg>',
    refresh:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.96"/></svg>',
    search:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
    sun:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="6.34" y1="17.66" x2="4.93" y2="19.07"/><line x1="19.07" y1="4.93" x2="17.66" y2="6.34"/></svg>',
    moon:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    history:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    'nurse-ot': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><circle cx="11" cy="15" r="3"/><polyline points="11 13.5 11 15 12.2 16"/></svg>',
    notes:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="13" y2="14"/></svg>',
    patient:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" y1="8" x2="22" y2="13"/><line x1="22" y1="8" x2="17" y2="13"/></svg>',
    me:        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    admin:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    risk:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    'blood-recall': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2C9 5 5 9 5 14a7 7 0 0 0 14 0C19 9 15 5 12 2z"/><line x1="12" y1="9" x2="12" y2="14"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><polyline points="3 8 12 13 21 8"/><line x1="12" y1="13" x2="12" y2="21"/></svg>',
    date:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/></svg>',
    time:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
    videos:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
  };

  // ── Changelog ────────────────────────────────────────
  // Add a new entry at the TOP when deploying. Bump `version` by 1.
  // Nurses see the modal once per version (stored in localStorage).
  var CHANGELOG = [
    { version: 12, date: '2026-11-26', items: [
      'B/C肝、慢性腎臟病、慢簽：通知過一次、7 天內沒回診的病患，回到待聯絡時會標「第2次」並排在最前面',
      '按「已聯繫」時，標「第2次」的病患會自動選「第二次通知」，其他病患自動選「第一次通知」；需要時仍可手動改',
      '結案風險：結案日改依健保規定計算 — 代謝症候群到期後 365 天、B/C型肝炎上次申報後 360 天、慢性腎臟病上次申報後 365 天',
    ]},
    { version: 11, date: '2026-11-25', items: [
      '代謝症候群：在「可電話完成」按完成的病患，只會出現在待登VPN／已申報，不會再同時出現在已聯繫；要撤銷請從已申報 → 待登VPN 一步步撤回',
    ]},
    { version: 10, date: '2026-11-23', items: [
      '排班表會標出請病假的時段，顯示「病假」',
    ]},
    { version: 9, date: '2026-11-19', items: [
      '慢簽和處方追蹤：病患在藥吃完前 2 天就會出現在待聯絡，可以提早提醒（尚未到期的會顯示「幾天後」）',
      '病患提早回診時，上次剩下的藥會算進去，不會在藥還沒吃完時又被列出來（處方追蹤的開藥天會顯示「＋剩幾天」）',
      '代謝症候群：今年健保次數已用完的病患改列在新的「本年度已滿」分頁，並寫明明年幾號起才能申報',
    ]},
    { version: 8, date: '2026-11-05', items: [
      '深色／淺色模式的切換移到右上角的護理師選單裡',
    ]},
    { version: 7, date: '2026-11-03', items: [
      '手機上的加班紀錄可以查看以前的月份：按紀錄上方的 ‹ ›',
      '上方的總加班時間和筆數會標出是哪個月份',
    ]},
    { version: 6, date: '2026-11-03', demo: 'one-by-one', items: [
      '「教學影片」新增 4 支：逐一追蹤、外送抽血報告、訂購和到貨、記加班',
      '教學影片依「追蹤名單與聯絡」「檢驗」「點貨」「排班與加班」分類，新影片標「新」',
      '檢驗追蹤、點貨的「訂購」、加班紀錄旁也有「看示範」',
    ]},
    { version: 5, date: '2026-11-03', demo: 'do-not-contact', items: [
      '病患要求不要收到訊息時，可以在「病患資料」設定：全部不聯絡，或只停止某幾種（慢簽、MSPT、B肝、CKD、處方追蹤、抽血、群發訊息）',
      '用上方「找病患」搜尋，打開病患資料，在「聯絡偏好」勾選後按儲存；誰在什麼時候設定的都會留下紀錄',
      '設定後，病患不會再出現在待聯絡，也不會收到 LINE；各名單新增「不聯絡」分頁，仍看得到哪些人已到期',
      '左側選單新增「病患資料」，可以看到所有要求不聯絡的病患',
      '左下角新增「教學影片」：聯絡完病患要按什麼、找病患和篩選名單、不聯絡、每月點貨、帳冊補登，每支不到 40 秒',
      '點貨時，上方各區的「剩幾項」和「完成點貨」按鈕會隨著輸入即時更新',
    ]},
    { version: 4, date: '2026-10-27', items: [
      '點貨的每個品項新增「帳冊紀錄」：跟筆記本一樣記日期、摘要、收入、發出、結存，可以把筆記本上以前的紀錄一行一行輸入進來',
      '日期可以直接寫 3/30 或 115/3/30；約略的數量按「≒」標示',
      '輸入的舊紀錄會用來估算每月用量，建議訂購量更準',
      '一次新增多個品項時可以多寫一欄備註，例如「筆記本第 1 頁」',
    ]},
    { version: 3, date: '2026-10-27', items: [
      '追蹤名單畫面更清爽：每位病患只有「已聯繫」一顆藍色按鈕，暫緩改為一般按鈕',
      '逾期天數只有 15 天以上才標顏色（15–29 天橘色、30 天以上紅色），一眼看出誰最需要先聯絡',
      '上方搜尋框改為「找病患」：輸入姓名或身份證，直接打開病患資料；篩選目前名單請用名單上方的「篩選名單」',
      '慢簽、慢性腎臟病名單不再每列重複顯示類別',
      '病患電話旁的民國日期加上「生日」標示，不會和到期日搞混',
      '沒有病患的分頁改為淡色，有人的分頁更容易看到',
      '修正 B/C 型肝炎與慢性腎臟病「未到期」分頁點了沒有內容的問題',
      '今日總覽的「今日待處理」每一列都可以點，直接打開該名單（可申報 MSPT、B肝待輸入 VPN 會直接開到對應分頁）',
      '今日總覽數字為 0 的項目改為淡色，有待辦的項目更明顯',
      '今日總覽的聯繫圖表縮小為一週長條，騰出空間顯示「下週即將到期」：未來 7 天每天有幾位代謝症候群、B/C肝、慢性腎臟病病患到期，點類別可直接打開該名單的未到期分頁',
    ]},
    { version: 2, date: '2026-10-27', items: [
      '新增「點貨」頁面：每月用手機盤點庫存，數字輸入後自動儲存，兩個人可以分區同時點',
      '點完後自動列出建議訂購的品項和數量，到貨時按一下就能記錄',
    ]},
    { version: 1, date: '2026-09-18', items: [
      '新增公告系統：管理員可發布診所公告，護理師登入後即可查看',
      '新增醫師留言區：醫師可從後台寫留言，護理師在備忘錄頁面可閱讀',
      '新增聯繫記錄頁面：可查詢任意日期的聯絡歷史',
      '逐一追蹤彈窗改版：新增分頁切換功能，顯示各類別數量',
    ]},
    { version: 0, date: '2026-09-14', items: [
      '加班紀錄改為每位護理師各自獨立，不互相顯示',
      '手機底部導覽列改為純圖示，更簡潔',
      '記事頁新增/返回加入滑動動畫',
      '修正手機版頁面無法卷動的問題',
    ]},
  ];
  function _clKey(name) {
    return 'clinic_cl_' + (name || '_guest');
  }

  // ── Nav structure ────────────────────────────────────
  var MAIN_NAV = [
    { id: 'dashboard', label: '今日總覽',  href: '/dashboard',       badge: false },
    { id: 'risk',      label: '結案風險',  href: '/risk',            badge: true  },
    { id: 'prescription', label: '處方追蹤', href: '/prescription', badge: true  },
    { id: 'chronic',   label: '慢簽追蹤',  href: '/chronic',     badge: true,  hidden: true },
    { id: 'mspt',      label: '代謝症候群', href: '/mspt',        badge: true  },
    { id: 'hepatitis', label: 'B/C型肝炎', href: '/hepatitis',   badge: true  },
    { id: 'ckd',       label: '慢性腎臟病', href: '/ckd',         badge: true  },
    { id: 'lab',          label: '檢驗追蹤',  href: '/lab',          badge: true  },
    { id: 'blood-recall', label: '抽血追蹤',  href: '/blood-recall', badge: true  },
  ];
  var OTHER_NAV = [
    { id: 'history',   label: '聯繫記錄',  href: '/history',     badge: false },
    { id: 'patient',   label: '病患資料',  href: '/patient',     badge: false },
    { id: 'notes',     label: '備忘錄',    href: '/notes',       badge: false },
    { id: 'directory', label: '聯絡資訊',  href: '/directory',   badge: false },
    { id: 'schedule',  label: '排班表',    href: '/schedule',    badge: false },
    { id: 'nurse-ot',  label: '加班記錄',  href: '/nurse-ot',    badge: false },
    { id: 'inventory', label: '點貨',      href: '/inventory',   badge: false },
  ];

  // ── How-to videos ────────────────────────────────────
  // Files live in static/demos/<id>.mp4 (recorded with tools/demos/, fake patients only).
  // Re-recording keeps the id; bump `v` so browsers fetch the new file.
  // Titles say what the nurse wants to do, not the feature name.
  // /videos shows them under DEMO_GROUPS (same areas as the sidebar), in this order within a group.
  // phone: recorded at phone size (portrait).
  var DEMO_GROUPS = ['追蹤名單與聯絡', '檢驗', '點貨', '排班與加班'];
  var DEMOS = [
    { id: 'after-contact', v: 1, secs: 33, added: '2026-11-03', group: '追蹤名單與聯絡',
      title: '聯絡完病患後，按哪個按鈕',
      desc: '已聯繫、未加LINE、暫緩怎麼選，按錯了怎麼撤銷' },
    { id: 'one-by-one', v: 1, secs: 24, added: '2026-11-03', group: '追蹤名單與聯絡',
      title: '名單很長？用「逐一追蹤」一位一位處理',
      desc: '小視窗一次一位病患，複製資料、已聯繫、跳過、暫緩' },
    { id: 'find-vs-filter', v: 1, secs: 18, added: '2026-11-03', group: '追蹤名單與聯絡',
      title: '「找病患」和「篩選名單」差在哪',
      desc: '一個找所有病患並打開病患資料，一個只篩選目前這份名單' },
    { id: 'do-not-contact', v: 1, secs: 38, added: '2026-11-03', group: '追蹤名單與聯絡',
      title: '病患說「不要再傳通知給我」',
      desc: '在病患資料設定全部或部分不聯絡，之後名單和 LINE 都會跳過他' },
    { id: 'lab-tracking', v: 1, secs: 21, added: '2026-11-03', group: '檢驗',
      title: '外送抽血的報告回來了',
      desc: '已出報告就通知病患，超時待出要追，紙本報告移到「實體報告」' },
    { id: 'monthly-count', v: 1, secs: 33, added: '2026-11-03', group: '點貨', phone: true,
      title: '每月點貨',
      desc: '輸入數量、同上月、−／＋ 調整，完成後看建議訂購量' },
    { id: 'order-arrival', v: 1, secs: 24, added: '2026-11-03', group: '點貨', phone: true,
      title: '訂購和到貨',
      desc: '照建議數量訂購、複製清單給廠商，到貨時填實際收到的數量' },
    { id: 'stock-book', v: 1, secs: 30, added: '2026-11-03', group: '點貨', phone: true,
      title: '把筆記本上的舊紀錄打進帳冊',
      desc: '日期、摘要、收入、發出、結存一行一行補登，約略的數量按 ≒' },
    { id: 'overtime', v: 2, secs: 23, added: '2026-11-03', group: '排班與加班', phone: true,
      title: '記加班',
      desc: '選日期和時間、寫備註，總加班時間自動加總，‹ › 看以前的月份' },
  ];

  // ── Mobile config ────────────────────────────────────
  var _isMobile = window.innerWidth < 768;
  // Pages nurses may visit on their phones (no patient data)
  var MOBILE_ALLOWED = { schedule: 1, 'nurse-ot': 1, notes: 1, inventory: 1, 'change-password': 1, login: 1 };
  // Same five slots for nurses and admins; admins reach 後台 from the 我的 menu
  var MOBILE_NAV = [
    { id: 'schedule',  label: '排班',  href: '/schedule' },
    { id: 'nurse-ot',  label: '加班',  href: '/nurse-ot' },
    { id: 'inventory', label: '點貨',  href: '/inventory' },
    { id: 'notes',     label: '備忘錄',  href: '/notes'    },
    { id: 'me',        label: '我的',  href: null        },  // nurse selector, or the admin account menu
  ];

  // ── Private state ────────────────────────────────────
  var _activePage      = 'dashboard';
  var _onRefresh       = null;
  var _onNurseChange   = null;
  var _nurse           = localStorage.getItem('nurse') || '';
  var _pinTarget    = '';   // nurse name waiting for PIN entry
  var _scheduleData = null;
  var _openNurseDD  = null;  // set by _initNurseSelector, used by mobile nav
  // _theme declared at top of IIFE for early application

  // ── Utilities (also exposed publicly) ────────────────
  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function localDateStr(d) {
    var D = d || new Date();
    return D.getFullYear() + '-' +
      String(D.getMonth() + 1).padStart(2, '0') + '-' +
      String(D.getDate()).padStart(2, '0');
  }

  function getMondayStr() {
    var d = new Date(), dow = d.getDay();
    var mon = new Date(d);
    mon.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
    return localDateStr(mon);
  }

  function addDays(dateStr, n) {
    var d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + n);
    return localDateStr(d);
  }

  var _DOW_ZH = ['日','一','二','三','四','五','六'];
  function fmtChineseDate(d) {
    var D = d || new Date();
    return D.getFullYear()+'年'+(D.getMonth()+1)+'月'+D.getDate()+'日（週'+_DOW_ZH[D.getDay()]+'）';
  }

  function _authHeaders(extra) {
    var t = localStorage.getItem('clinic_token');
    var h = Object.assign({}, extra || {});
    if (t) h['Authorization'] = 'Bearer ' + t;
    if (_nurse) h['X-Nurse'] = encodeURIComponent(_nurse);
    try { var nt = localStorage.getItem('nurse_token'); if (nt) h['X-Nurse-Token'] = nt; } catch(e) {}
    return h;
  }

  // Singleton refresh promise — prevents parallel refresh races when multiple
  // requests 401 at the same time (e.g. page load fires several API calls at once).
  var _refreshPromise = null;
  function _refreshToken() {
    if (_refreshPromise) return _refreshPromise;
    _refreshPromise = fetch('/auth/refresh', { method: 'POST' })
      .then(function(r) {
        if (!r.ok) throw new Error('refresh_failed');
        return r.json();
      })
      .then(function(d) {
        localStorage.setItem('clinic_token', d.access_token);
        _refreshPromise = null;
      })
      .catch(function(e) {
        _refreshPromise = null;
        localStorage.removeItem('clinic_token');
        location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search);
        return Promise.reject(e);
      });
    return _refreshPromise;
  }

  function apiFetch(url) {
    return fetch(url, { headers: _authHeaders() }).then(function(r) {
      if (r.status === 401) {
        return _refreshToken().then(function() {
          return fetch(url, { headers: _authHeaders() });
        }).then(function(r2) {
          if (!r2.ok) throw new Error(r2.status);
          return r2.json();
        });
      }
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  // Stale-while-revalidate cache for /api/report.
  // If cached data exists: return it instantly, then fetch fresh in background and call onUpdate(freshData).
  // If cache is very fresh (< 15 s): skip background fetch entirely.
  // If no cache: block until fetch completes (first load of the day).
  var _RPT_MIN_AGE = 15000;   // serve from cache if this fresh (ms)
  var _RPT_MAX_AGE = 300000;  // always fetch fresh beyond this age (5 min)
  function getReport(dateStr, onUpdate) {
    var key = 'clinic_rpt_' + (dateStr || localDateStr());
    var cached = null, cacheAge = Infinity;
    try {
      var raw = sessionStorage.getItem(key);
      if (raw) {
        var hit = JSON.parse(raw);
        cached = hit.data;
        cacheAge = Date.now() - hit.ts;
      }
    } catch(e) {}

    function _fetchFresh() {
      return apiFetch('/api/report?report_date=' + (dateStr || localDateStr()))
        .then(function(data) {
          try { sessionStorage.setItem(key, JSON.stringify({ data: data, ts: Date.now() })); } catch(e) {}
          return data;
        });
    }

    if (cached && cacheAge < _RPT_MAX_AGE) {
      if (cacheAge >= _RPT_MIN_AGE && onUpdate) {
        // Stale-while-revalidate: serve cache now, refresh silently
        _fetchFresh().then(onUpdate).catch(function() {});
      }
      return Promise.resolve(cached);
    }
    // No cache or cache too old — fetch fresh
    return _fetchFresh();
  }

  // Generic mutating API call (POST / DELETE / PUT)
  function apiAction(method, url, body) {
    function _doReq() {
      return fetch(url, {
        method:  method,
        headers: _authHeaders(body ? { 'Content-Type': 'application/json' } : {}),
        body:    body ? JSON.stringify(body) : undefined,
      });
    }
    function _parseResp(r) {
      if (!r.ok) return r.json().then(function(e) {
        var d = e.detail;
        if (Array.isArray(d)) d = d.map(function(x){ return x.msg || JSON.stringify(x); }).join('; ');
        throw new Error(d || ('HTTP ' + r.status));
      });
      return r.status === 204 ? null : r.json().catch(function() { return null; });
    }
    function _parseAndClear(r) {
      if (r.ok) _clearReportCache();
      return _parseResp(r);
    }
    return _doReq().then(function(r) {
      if (r.status === 401) {
        return _refreshToken().then(_doReq).then(_parseAndClear);
      }
      return _parseAndClear(r);
    });
  }

  function _clearReportCache() {
    try {
      var prefix = 'clinic_rpt_';
      Object.keys(sessionStorage).forEach(function(k) {
        if (k.indexOf(prefix) === 0) sessionStorage.removeItem(k);
      });
    } catch(e) {}
  }

  // ── Nurse selector ───────────────────────────────────
  function getNurse() { return _nurse; }

  function _updateAvatar(name) {
    var ch = name ? name.slice(-1) : '?';
    var el = document.getElementById('nurse-av');
    if (el) el.textContent = ch;
    var mob = document.getElementById('mob-nurse-av');
    if (mob) mob.textContent = ch;
  }

  function _updateNurseLbl(name) {
    var el = document.getElementById('nurse-lbl');
    if (el) el.textContent = name || '選擇護理師';
  }

  // ── Theme toggle ─────────────────────────────────────
  function _isDark() {
    return _theme === 'dark' ||
      (!_theme && window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches);
  }

  function _syncThemeColor() {
    var color = _isDark() ? '#000000' : '#FFFFFF';
    // Update existing metas in-place — iOS reads attribute changes more reliably
    // than remove/recreate. Keep the media-query ones; update all to current color.
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach(function(m) { m.setAttribute('content', color); });
    if (!metas.length) {
      var m = document.createElement('meta');
      m.name = 'theme-color'; m.content = color;
      document.head.appendChild(m);
    }
  }

  function _applyTheme(t) {
    _theme = t;
    var root = document.documentElement;
    if (t) { root.setAttribute('data-theme', t); localStorage.setItem('theme', t); }
    else   { root.removeAttribute('data-theme');  localStorage.removeItem('theme'); }
    _syncThemeColor();
    _updateThemeBtn();
  }

  function _updateThemeBtn() {
    var dark = _isDark();
    var icon = dark ? ICONS.sun : ICONS.moon;
    var label = dark ? '切換淺色模式' : '切換深色模式';
    var btn = document.getElementById('btn-theme');
    if (btn) { btn.innerHTML = icon; btn.title = label; }
    ['adm-acct-theme', 'nurse-dd-theme'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.innerHTML = icon + '<span>' + label + '</span>';
    });
  }

  var CHECK_SVG = '<svg class="nurse-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';

  function _initNurseSelector() {
    _updateAvatar(_nurse);
    _updateNurseLbl(_nurse);

    var btn  = document.getElementById('nurse-btn');
    var dd   = document.getElementById('nurse-dd');
    var wrap = document.getElementById('nurse-wrap');
    if (!btn || !dd) return;

    // Mobile: create a backdrop element for the bottom sheet
    var backdrop = null;
    if (_isMobile) {
      backdrop = document.createElement('div');
      backdrop.className = 'nurse-sheet-bd';
      document.body.appendChild(backdrop);
      // The fixed .tb is its own stacking context; the sheet must live on body to sit above the nav and backdrop
      document.body.appendChild(dd);
    }

    function closeDd() {
      dd.classList.remove('open');
      btn.classList.remove('open');
      if (backdrop) backdrop.classList.remove('show');
      document.body.classList.remove('nurse-sheet-open');
    }
    function openDd() {
      dd.classList.add('open');
      btn.classList.add('open');
      if (backdrop) backdrop.classList.add('show');
      document.body.classList.add('nurse-sheet-open');
    }
    _openNurseDD = openDd;

    if (backdrop) backdrop.addEventListener('click', closeDd);

    // Drag-to-dismiss: swipe the handle/header area downward to close
    if (_isMobile) {
      var _dragStart = 0, _dragDy = 0, _dragging = false;
      dd.addEventListener('touchstart', function (e) {
        var rect = dd.getBoundingClientRect();
        if (e.touches[0].clientY - rect.top > 72) return; // handle + title zone only
        _dragStart = e.touches[0].clientY;
        _dragDy = 0;
        _dragging = true;
        dd.style.transition = 'none';
      }, { passive: true });
      document.addEventListener('touchmove', function (e) {
        if (!_dragging) return;
        _dragDy = Math.max(0, e.touches[0].clientY - _dragStart);
        dd.style.transform = 'translateY(' + _dragDy + 'px)';
      }, { passive: true });
      document.addEventListener('touchend', function () {
        if (!_dragging) return;
        _dragging = false;
        dd.style.transition = ''; // restore CSS transition
        if (_dragDy > 80) {
          closeDd();             // removes .open → CSS animates sheet to translateY(110%)
          dd.style.transform = ''; // release inline override so CSS transition fires
        } else {
          dd.style.transform = ''; // snap back → CSS .open animates to translateY(0)
        }
      });
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      dd.classList.contains('open') ? closeDd() : openDd();
    });
    document.addEventListener('click', function (e) {
      var inWrap = wrap && wrap.contains(e.target);
      var inDd   = dd   && dd.contains(e.target);
      if (!inWrap && !inDd) closeDd();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDd();
    });

    apiFetch('/api/nurses/with-pin-status').then(function (nurses) {
      var optsEl = document.getElementById('nurse-opts');
      if (!optsEl) return;

      function renderOpts() {
        var LOCK = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
        optsEl.innerHTML = nurses.map(function (n) {
          var sel = n.name === _nurse;
          return '<button class="nurse-opt' + (sel ? ' sel' : '') + '" data-nurse="' + escHtml(n.name) + '" data-has-pin="' + (n.has_pin ? '1' : '0') + '" type="button">' +
            '<div class="nurse-opt-av">' + escHtml(n.name.slice(-1)) + '</div>' +
            '<span class="nurse-opt-name">' + escHtml(n.name) + '</span>' +
            (n.has_pin ? '<span class="nurse-pin-icon">' + LOCK + '</span>' : '') +
            CHECK_SVG +
          '</button>';
        }).join('');
        optsEl.querySelectorAll('.nurse-opt').forEach(function (el) {
          el.addEventListener('click', function () {
            var name   = el.dataset.nurse;
            var hasPin = el.dataset.hasPin === '1';
            closeDd();
            if (name === _nurse) return;  // already this nurse, no action needed
            if (!hasPin) {
              // No PIN set — allow free selection with a one-time notice
              _setNurse(name);
              showToast('提示：' + name + ' 尚未設定 PIN，請管理員前往護理師管理設定');
              return;
            }
            _openPinModal(name, renderOpts);
          });
        });
      }

      renderOpts();

      var clearBtn = document.getElementById('nurse-clear');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          _setNurse('');
          renderOpts();
          _updateChangePinBtn();
          closeDd();
        });
      }

      var changePinBtn = document.getElementById('nurse-change-pin');
      if (changePinBtn) {
        changePinBtn.addEventListener('click', function () {
          closeDd();
          _openChangePinModal(_nurse);
        });
      }

      var logoutBtn = document.getElementById('nurse-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          fetch('/auth/logout', { method: 'POST', credentials: 'include' });
          localStorage.removeItem('clinic_token');
          location.href = '/login';
        });
      }
    }).catch(function (e) {
      console.error('Failed to load nurse list:', e);
    });
  }

  // ── Nurse identity helpers ───────────────────────────
  function _updateChangePinBtn() {
    var btn = document.getElementById('nurse-change-pin');
    if (btn) btn.style.display = _nurse ? '' : 'none';
  }

  function _setNurse(name, nurseToken) {
    _nurse = name;
    if (name) { localStorage.setItem('nurse', name); }
    else       { localStorage.removeItem('nurse'); }
    try {
      if (name && nurseToken) localStorage.setItem('nurse_token', nurseToken);
      else localStorage.removeItem('nurse_token');
    } catch(e) {}
    _updateAvatar(name);
    _updateNurseLbl(name);
    _renderNurseShift();
    _updateChangePinBtn();
    if (name) _checkChangelogForNurse(name);
    if (_onNurseChange) _onNurseChange(name);
    _fetchAnnouncements();
  }

  function _openChangePinModal(name) {
    var lbl  = document.getElementById('change-pin-name');
    var inp1 = document.getElementById('change-pin-old');
    var inp2 = document.getElementById('change-pin-new');
    var err  = document.getElementById('change-pin-err');
    if (lbl)  lbl.textContent = name + '：更改 PIN';
    if (inp1) inp1.value = '';
    if (inp2) inp2.value = '';
    if (err)  { err.textContent = ''; err.style.display = 'none'; }
    showModal('change-pin-modal');
    setTimeout(function () { if (inp1) inp1.focus(); }, 120);
  }

  function _closeChangePinModal() {
    hideModal('change-pin-modal');
  }

  function _submitChangePinModal() {
    var inp1 = document.getElementById('change-pin-old');
    var inp2 = document.getElementById('change-pin-new');
    var err  = document.getElementById('change-pin-err');
    var btn  = document.getElementById('change-pin-submit');
    var oldPin = inp1 ? inp1.value.trim() : '';
    var newPin = inp2 ? inp2.value.trim() : '';
    if (!oldPin || !newPin) return;
    if (!/^\d{4}$/.test(newPin)) {
      if (err) { err.textContent = '新 PIN 必須是 4 位數字'; err.style.display = ''; }
      return;
    }
    if (btn) btn.disabled = true;
    apiAction('POST', '/api/auth/nurse-pin/change', { name: _nurse, old_pin: oldPin, new_pin: newPin })
      .then(function () {
        _closeChangePinModal();
        showToast('PIN 已更新');
      })
      .catch(function (e) {
        if (err) { err.textContent = e.message || '更改失敗'; err.style.display = ''; }
      })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  var _pinOnSuccess = null;

  function _openPinModal(name, onSuccess) {
    _pinTarget    = name;
    _pinOnSuccess = onSuccess || null;
    var lbl = document.getElementById('pin-modal-name');
    var inp = document.getElementById('pin-modal-input');
    var err = document.getElementById('pin-modal-err');
    if (lbl) lbl.textContent = name + ' 的 PIN';
    if (inp) inp.value = '';
    if (err) { err.textContent = ''; err.style.display = 'none'; }
    showModal('pin-modal');
    setTimeout(function () { if (inp) inp.focus(); }, 120);
  }

  function _closePinModal() {
    hideModal('pin-modal');
    _pinTarget    = '';
    _pinOnSuccess = null;
  }

  function _submitPin() {
    var name = _pinTarget;
    var inp  = document.getElementById('pin-modal-input');
    var err  = document.getElementById('pin-modal-err');
    var btn  = document.getElementById('pin-modal-submit');
    var pin  = inp ? inp.value.trim() : '';
    if (!pin || !name) return;
    if (btn) btn.disabled = true;
    apiAction('POST', '/api/auth/nurse-pin', { name: name, pin: pin })
      .then(function (res) {
        var onSuccess = _pinOnSuccess;   // capture before _closePinModal nulls it
        _closePinModal();
        _setNurse(name, res && res.nurse_token);
        showToast(name + ' 已登入');
        if (onSuccess) onSuccess();
      })
      .catch(function (e) {
        if (err) { err.textContent = e.message || 'PIN 不正確'; err.style.display = ''; }
        if (inp) { inp.value = ''; inp.focus(); }
      })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  // ── Sidebar ──────────────────────────────────────────
  function _navItem(item) {
    var badge = '';
    if (item.badge) {
      var cached = null;
      try { cached = localStorage.getItem('badge_' + item.id); } catch(e) {}
      var n = cached !== null ? parseInt(cached, 10) : NaN;
      var txt = isNaN(n) ? '…' : n;
      var cls = (isNaN(n) || n === 0) ? 'nb zero' : 'nb';
      badge = '<span class="' + cls + '" id="badge-' + item.id + '">' + txt + '</span>';
    }
    return '<a href="' + item.href + '" class="ni' + (item.id === _activePage ? ' on' : '') + '">' +
      (ICONS[item.id] || '') + escHtml(item.label) + badge + '</a>';
  }

  function _renderSidebar() {
    var el = document.getElementById('sidebar');
    if (!el) return;
    el.className = 'sb';
    el.innerHTML =
      '<div class="logo">' +
        '<div class="lm">' + ICONS.home + '</div>' +
        '<span class="ln">診所追蹤</span>' +
      '</div>' +
      '<div class="sb-nav">' +
        '<div class="nl">主選單</div>' +
        MAIN_NAV.filter(function(i){ return !i.hidden; }).map(_navItem).join('') +
        '<div class="nl">其他</div>' +
        OTHER_NAV.map(_navItem).join('') +
      '</div>' +
      '<div class="sb-bot">' +
        '<div class="promo">' +
          '<div class="ps">我的今日班表</div>' +
          '<div class="pt" id="sb-shift-info">載入中…</div>' +
          '<a href="/schedule" class="pb">查看完整班表</a>' +
        '</div>' +
        // Pinned here (not in the scrolling list) so it's visible on a 768px-tall screen
        '<a class="adm-entry' + (_activePage === 'videos' ? ' on' : '') + '" href="/videos">' + ICONS.videos + '教學影片</a>' +
        '<button class="adm-entry" type="button" onclick="window.open(\'/admin\',\'_blank\',\'noopener\')">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' +
          '管理員後台</button>' +
      '</div>';
  }

  // ── Mobile bottom nav ────────────────────────────────
  function _renderMobileNav() {
    var existing = document.getElementById('mob-nav');
    if (existing) existing.remove();
    var nav = document.createElement('nav');
    nav.id = 'mob-nav';
    nav.className = 'mob-nav';
    // Map 'nurse-ot' and 'change-password' active pages to their nav ids
    var activeId = _activePage;
    if (activeId === 'change-password' || activeId === 'admin') activeId = 'me';
    nav.innerHTML = '<div class="mn-items">' +
      MOBILE_NAV.map(function (item) {
        var isActive = item.id === activeId ||
                       (item.id === 'schedule' && activeId === 'dashboard');
        var cls = 'mn-item' + (isActive ? ' on' : '');
        var inner = '<span class="mn-ic">' + (ICONS[item.id] || '') + '</span>';
        if (item.href === null) {
          if (_role === 'admin') {
            // Admin: person icon opens the account menu (後台, theme, logout)
            return '<button type="button" class="' + cls + '" onclick="event.stopPropagation();Layout._openAdminMenu()">' + inner + '</button>';
          }
          // Nurse: avatar opens the nurse selector dropdown
          var avChar = _nurse ? _nurse.slice(-1) : '?';
          var avInner = '<span class="mn-ic"><div class="av" id="mob-nurse-av">' + avChar + '</div></span>';
          return '<button type="button" class="' + cls + '" onclick="event.stopPropagation();Layout.openNurseSelector()">' + avInner + '</button>';
        }
        return '<a href="' + item.href + '" class="' + cls + '">' + inner + '</a>';
      }).join('') +
    '</div>';
    document.body.appendChild(nav);
    _initNavSlide(nav);
  }

  // ── Nav highlight slide transition ───────────────────
  function _initNavSlide(nav) {
    var items = Array.prototype.slice.call(nav.querySelectorAll('.mn-item'));
    var count = items.length;
    var activeIdx = -1;
    items.forEach(function(item, i) { if (item.classList.contains('on')) activeIdx = i; });
    if (activeIdx < 0) return;

    var mnItems = nav.querySelector('.mn-items');
    if (!mnItems) return;

    var pill = document.createElement('div');
    pill.className = 'mn-slide-pill';
    mnItems.insertBefore(pill, mnItems.firstChild);
    nav.classList.add('has-pill');

    function pillPos(idx) {
      var ic = items[idx] && items[idx].querySelector('.mn-ic');
      if (!ic) return null;
      var nr = mnItems.getBoundingClientRect();
      var ir = ic.getBoundingClientRect();
      return { left: ir.left - nr.left, width: ir.width };
    }

    // On new page: slide pill from previous tab's position during fade-in
    var fromStr = sessionStorage.getItem('_nfrom');
    var countStr = sessionStorage.getItem('_ncount');
    sessionStorage.removeItem('_nfrom');
    sessionStorage.removeItem('_ncount');
    var fromIdx = (fromStr !== null && parseInt(countStr, 10) === count) ? parseInt(fromStr, 10) : -1;

    if (fromIdx >= 0 && fromIdx !== activeIdx) {
      var pFrom = pillPos(fromIdx);
      var pTo   = pillPos(activeIdx);
      if (pFrom && pTo) {
        pill.style.transition = 'none';
        pill.style.left  = pFrom.left  + 'px';
        pill.style.width = pFrom.width + 'px';
        void pill.offsetWidth;
        pill.style.transition = 'left .2s cubic-bezier(.4,0,.2,1),width .2s cubic-bezier(.4,0,.2,1)';
        pill.style.left  = pTo.left  + 'px';
        pill.style.width = pTo.width + 'px';
      }
    } else {
      var init = pillPos(activeIdx);
      if (init) {
        pill.style.transition = 'none';
        pill.style.left  = init.left  + 'px';
        pill.style.width = init.width + 'px';
      }
    }

    // On tap: store origin and navigate immediately
    items.forEach(function(item, i) {
      if (item.tagName !== 'A') return;
      item.addEventListener('click', function(e) {
        e.preventDefault();
        sessionStorage.setItem('_nfrom',  String(activeIdx));
        sessionStorage.setItem('_ncount', String(count));
        window.location.href = item.getAttribute('href');
      });
    });
  }

  // ── Admin mobile account menu ────────────────────────
  function _initAdminMobileMenu() {
    if (_role !== 'admin') return;

    var backdrop = document.createElement('div');
    backdrop.className = 'nurse-sheet-bd';
    backdrop.id = 'adm-acct-bd';
    document.body.appendChild(backdrop);

    var dd = document.createElement('div');
    dd.id = 'adm-acct-dd';
    dd.className = 'nurse-dd';
    dd.innerHTML =
      '<div class="nurse-dd-hd">帳號</div>' +
      '<div class="nurse-dd-sep"></div>' +
      '<a class="adm-acct-admin" href="/admin">' + ICONS.admin + '管理員後台</a>' +
      '<div class="nurse-dd-sep"></div>' +
      '<button class="nurse-change-pin" id="adm-acct-theme" type="button"></button>' +
      '<div class="nurse-dd-sep"></div>' +
      '<button class="nurse-logout" id="adm-acct-logout" type="button">登出</button>';
    document.body.appendChild(dd);
    _updateThemeBtn();

    function closeMenu() {
      dd.classList.remove('open');
      backdrop.classList.remove('show');
      document.body.classList.remove('nurse-sheet-open');
    }
    backdrop.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    var acctThemeBtn = document.getElementById('adm-acct-theme');
    if (acctThemeBtn) {
      acctThemeBtn.addEventListener('click', function () {
        _applyTheme(_isDark() ? 'light' : 'dark');
        closeMenu();
      });
    }

    var logoutBtn = document.getElementById('adm-acct-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        fetch('/auth/logout', { method: 'POST', credentials: 'include' });
        localStorage.removeItem('clinic_token');
        location.href = '/login';
      });
    }

    Layout._openAdminMenu = function () {
      dd.classList.add('open');
      backdrop.classList.add('show');
      document.body.classList.add('nurse-sheet-open');
    };
  }
  // ── Topbar ───────────────────────────────────────────
  var _MOB_TITLES = {
    schedule: '排班表', 'nurse-ot': '加班紀錄', notes: '備忘錄', inventory: '點貨',
    'change-password': '我的設定', login: '登入', admin: '管理員後台',
  };

  // ── Announcement bell ────────────────────────────────
  var _annData = [];

  function _closeAnnModal() {
    var dd = document.getElementById('ann-dd');
    if (!dd || dd.hidden) return;
    dd.classList.add('ann-closing');
    setTimeout(function () {
      dd.classList.remove('ann-closing');
      dd.hidden = true;
    }, 140);
  }

  function _initAnnouncements() {
    var bellBtn = document.getElementById('ann-bell');
    var dd      = document.getElementById('ann-dd');
    if (!bellBtn || !dd) return;

    bellBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!dd.hidden) { _closeAnnModal(); return; }
      _renderAnnDD();
      dd.hidden = false;
    });

    // close when clicking the backdrop (not the modal box itself)
    dd.addEventListener('click', function (e) {
      if (e.target === dd) _closeAnnModal();
    });

    // close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') _closeAnnModal();
    });

    _fetchAnnouncements();
  }

  function _fetchAnnouncements() {
    var q = _nurse ? '?nurse=' + encodeURIComponent(_nurse) : '';
    apiFetch('/api/announcements' + q)
      .then(function (data) {
        _annData = data || [];
        _updateAnnBadge();
      })
      .catch(function () {});
  }

  function _updateAnnBadge() {
    var badge = document.getElementById('ann-badge');
    if (!badge) return;
    var unread = _annData.filter(function (a) { return !a.is_read; }).length;
    badge.textContent = unread > 9 ? '9+' : String(unread);
    badge.hidden = unread === 0;
  }

  function _renderAnnDD() {
    var dd = document.getElementById('ann-dd');
    if (!dd) return;

    var unread = _annData.filter(function (a) { return !a.is_read; }).length;
    var subtitle = _annData.length
      ? (unread ? unread + ' 則未讀' : '全部已讀')
      : '';

    var listHtml = _annData.length
      ? _annData.map(function (a) {
          var readCls = a.is_read ? ' ann-item-read' : '';
          var btn = a.is_read
            ? '<span class="ann-read-tag">已讀</span>'
            : '<button class="ann-read-btn" data-id="' + a.id + '">標記已讀</button>';
          return '<div class="ann-item' + readCls + '" data-id="' + a.id + '">' +
            '<div class="ann-item-top">' +
              '<span class="ann-item-title">' + escHtml(a.title) + '</span>' +
              btn +
            '</div>' +
            (a.body ? '<div class="ann-item-body">' + escHtml(a.body) + '</div>' : '') +
            '<div class="ann-item-meta">由 ' + escHtml(a.created_by) + ' 發布・' + (a.created_at || '').slice(0, 10) + '</div>' +
          '</div>';
        }).join('')
      : '<div class="ann-empty">目前沒有公告</div>';

    dd.innerHTML =
      '<div class="ann-modal">' +
        '<div class="ann-modal-hd">' +
          '<span class="ann-modal-title">公告' + (subtitle ? '<span style="font-size:11.5px;font-weight:500;color:var(--muted);margin-left:8px">' + escHtml(subtitle) + '</span>' : '') + '</span>' +
          '<button class="ann-modal-close" id="ann-modal-close" title="關閉">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="ann-modal-body">' + listHtml + '</div>' +
      '</div>';

    var closeBtn = document.getElementById('ann-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', _closeAnnModal);

    dd.querySelectorAll('.ann-read-btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = parseInt(b.dataset.id, 10);
        apiAction('POST', '/api/announcements/' + id + '/read', { nurse: _nurse || '' })
          .then(function () {
            var a = _annData.find(function (x) { return x.id === id; });
            if (a) a.is_read = true;
            _updateAnnBadge();
            _renderAnnDD();
          })
          .catch(function () {});
      });
    });
  }

  function _renderTopbar() {
    var el = document.getElementById('topbar');
    if (!el) return;
    el.className = 'tb';
    el.innerHTML =
      '<div class="srch">' + ICONS.search + '<input class="srch-input" type="text" placeholder="找病患：姓名或身份證…" autocomplete="off"></div>' +
      '<span class="tb-title" id="tb-title">' + (_MOB_TITLES[_activePage] || '') + '</span>' +
      '<div class="tbr">' +
        '<span class="lu" id="last-updated"></span>' +
        '<div class="ann-wrap" id="ann-wrap">' +
          '<button class="ib ann-bell" id="ann-bell" title="公告">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' +
            '<span class="ann-badge" id="ann-badge" hidden>0</span>' +
          '</button>' +
          '<div class="ann-dd" id="ann-dd" hidden></div>' +
        '</div>' +
        // Nurses switch the theme from their dropdown; the admin view has no dropdown on desktop
        (_role === 'admin' ? '<button class="ib" id="btn-theme" title="切換深色模式">' + ICONS.moon + '</button>' : '') +
        '<button class="ib" id="btn-refresh" title="重新整理">' + ICONS.refresh + '</button>' +
        (_role === 'admin' ?
          '<button class="ib" id="btn-logout" title="登出" onclick="(function(){fetch(\'/auth/logout\',{method:\'POST\',credentials:\'include\'});localStorage.removeItem(\'clinic_token\');location.href=\'/login\';})()"><svg viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\'><path d=\'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\'/><polyline points=\'16 17 21 12 16 7\'/><line x1=\'21\' y1=\'12\' x2=\'9\' y2=\'12\'/></svg></button>'
        : '') +
        (_role !== 'admin' ?
          '<div class="nurse-wrap" id="nurse-wrap">' +
            '<button class="nurse-btn" id="nurse-btn" type="button">' +
              '<div class="av" id="nurse-av">?</div>' +
              '<span class="nurse-lbl" id="nurse-lbl">選擇護理師</span>' +
              '<svg class="nurse-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
            '</button>' +
            '<div class="nurse-dd" id="nurse-dd">' +
              '<div class="nurse-dd-hd">值班護理師</div>' +
              '<div class="nurse-opts" id="nurse-opts"></div>' +
              '<div class="nurse-dd-sep"></div>' +
              '<button class="nurse-change-pin" id="nurse-change-pin" type="button" style="display:none">更改我的 PIN</button>' +
              '<button class="nurse-clear" id="nurse-clear" type="button">清除選擇</button>' +
              '<div class="nurse-dd-sep"></div>' +
              '<button class="nurse-change-pin" id="nurse-dd-theme" type="button"></button>' +
              '<div class="nurse-dd-sep"></div>' +
              '<button class="nurse-logout" id="nurse-logout" type="button">登出</button>' +
            '</div>' +
          '</div>'
        : '') +
      '</div>';

    var btn = document.getElementById('btn-refresh');
    if (btn && _onRefresh) btn.addEventListener('click', _onRefresh);
    var themeBtn = document.getElementById('btn-theme');
    if (themeBtn) themeBtn.addEventListener('click', function () { _applyTheme(_isDark() ? 'light' : 'dark'); });
    var nurseDdTheme = document.getElementById('nurse-dd-theme');
    if (nurseDdTheme) nurseDdTheme.addEventListener('click', function () { _applyTheme(_isDark() ? 'light' : 'dark'); });
    _updateThemeBtn();

    // ── Announcements bell ───────────────────────────────
    _initAnnouncements();

    var srchInput = el.querySelector('.srch-input');
    if (srchInput) {
      // Inject dropdown container inside .srch
      var srchWrap = srchInput.closest('.srch');
      var ddEl = document.createElement('div');
      ddEl.className = 'srch-dd';
      ddEl.style.display = 'none';
      srchWrap.appendChild(ddEl);

      var _ddTimer = null;
      var _ddFocused = -1;
      var _ddItems = [];

      var CAT_LABEL = { '慢簽': '慢簽', '代謝症候群': '代謝', 'MSPT': 'MSPT', '肝炎': 'B肝' };

      function _ddClose() {
        ddEl.style.display = 'none';
        _ddFocused = -1;
        _ddItems = [];
      }

      function _ddRender(patients) {
        _ddItems = patients;
        _ddFocused = -1;
        if (!patients.length) {
          ddEl.innerHTML = '<div class="srch-dd-empty">找不到相符病患</div>';
          ddEl.style.display = 'block';
          return;
        }
        ddEl.innerHTML = patients.map(function (p, i) {
          var cats = (p.categories || []).map(function (c) {
            return '<span class="srch-dd-cat">' + escHtml(CAT_LABEL[c] || c) + '</span>';
          }).join('');
          return '<div class="srch-dd-item" data-idx="' + i + '" data-chart="' + escHtml(p.chart_number) + '">' +
            '<div class="srch-dd-meta">' +
              '<div class="srch-dd-name">' + escHtml(p.name) + '</div>' +
              (cats ? '<div class="srch-dd-cats">' + cats + '</div>' : '') +
            '</div>' +
            '<span class="srch-dd-chart">' + escHtml(p.chart_number) + '</span>' +
          '</div>';
        }).join('');
        ddEl.style.display = 'block';
        ddEl.querySelectorAll('.srch-dd-item').forEach(function (row) {
          row.addEventListener('mousedown', function (ev) {
            ev.preventDefault();
            location.href = '/patient?chart=' + encodeURIComponent(row.dataset.chart);
          });
        });
      }

      function _ddFetch(q) {
        apiFetch('/api/patients/search?q=' + encodeURIComponent(q))
          .then(function (data) { _ddRender(data.patients || []); })
          .catch(function () { _ddClose(); });
      }

      function _ddMoveFocus(dir) {
        var items = ddEl.querySelectorAll('.srch-dd-item');
        if (!items.length) return;
        items[_ddFocused] && items[_ddFocused].classList.remove('focused');
        _ddFocused = Math.max(0, Math.min(items.length - 1, _ddFocused + dir));
        items[_ddFocused].classList.add('focused');
      }

      // Top bar = find any patient. It no longer types into the page's own list filter (#search-input).
      srchInput.addEventListener('input', function () {
        clearTimeout(_ddTimer);
        var q = srchInput.value.trim();
        if (q.length < 1) { _ddClose(); return; }
        _ddTimer = setTimeout(function () { _ddFetch(q); }, 250);
      });

      srchInput.addEventListener('keydown', function (e) {
        if (ddEl.style.display !== 'none') {
          if (e.key === 'ArrowDown') { e.preventDefault(); _ddMoveFocus(1); return; }
          if (e.key === 'ArrowUp')   { e.preventDefault(); _ddMoveFocus(-1); return; }
          if (e.key === 'Escape')    { _ddClose(); return; }
          if (e.key === 'Enter') {
            var focused = ddEl.querySelector('.srch-dd-item.focused');
            if (focused) { e.preventDefault(); location.href = '/patient?chart=' + encodeURIComponent(focused.dataset.chart); return; }
          }
        }
        if (e.key !== 'Enter') return;
        var q = srchInput.value.trim();
        if (q) location.href = '/history?q=' + encodeURIComponent(q);
      });

      srchInput.addEventListener('blur', function () {
        setTimeout(_ddClose, 150);
      });
    }
  }

  // ── Badge / shift updates ────────────────────────────
  function updateBadges(report, bloodCount) {
    function set(id, n) {
      var el = document.getElementById('badge-' + id);
      if (!el) return;
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
      try { localStorage.setItem('badge_' + id, n); } catch(e) {}
    }
    if (!report) return;
    set('chronic',   (report.chronic_prescriptions || []).length);
    set('mspt',      (report.mspt_followups || []).length + (report.mspt_inactive || []).length);
    set('hepatitis', (report.hep_followups  || []).length);
    set('ckd',       (report.ckd_followups  || []).length + (report.ckd_inactive   || []).length);
    if (bloodCount != null) set('lab', bloodCount);
    var _rcd = { '代謝症候群': 90, 'B肝': 185, 'C肝': 185, '慢性腎臟病': 180 };
    var _riskAll = [].concat(report.mspt_followups||[], report.hep_followups||[], report.ckd_followups||[]);
    var _riskN = _riskAll.filter(function(e) {
      var cd = _rcd[e.category]; if (!cd) return false;
      var dtc = cd - e.days_overdue;
      var thr = (e.category === '代謝症候群' && e.needs_blood_test === false) ? 5 : 15;
      return dtc >= 0 && dtc <= thr;
    }).length;
    set('risk', _riskN);
  }

  function updateShiftInfo(text) {
    var el = document.getElementById('sb-shift-info');
    if (el) el.textContent = text || '班表尚未發布';
  }

  function updateLastUpdated() {
    var now = new Date(), el = document.getElementById('last-updated');
    if (el) el.textContent = '更新於 ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0');
  }

  // ── Error bar ────────────────────────────────────────
  function showError(msg) {
    var el = document.getElementById('error-bar');
    var msgEl = document.getElementById('error-msg');
    if (msgEl) msgEl.textContent = msg || '資料載入失敗';
    if (el) el.style.display = 'flex';
  }
  function hideError() {
    var el = document.getElementById('error-bar');
    if (el) el.style.display = 'none';
  }

  // ── Toast ────────────────────────────────────────────
  function showToast(msg, type) {
    var t = document.createElement('div');
    t.className = 'toast toast-' + (type || 'success');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('show'); }, 10);
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.remove(); }, 300);
    }, 3000);
  }

  // ── Modal ────────────────────────────────────────────
  function showModal(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.style.display = 'flex';
    setTimeout(function () { el.classList.add('open'); }, 10);
    if (!el._backdropHandler) {
      el._backdropHandler = function(e) { if (e.target === el) hideModal(id); };
      el.addEventListener('click', el._backdropHandler);
    }
    if (!el._keyHandler) {
      el._keyHandler = function(e) {
        if (e.key === 'Escape') { hideModal(id); return; }
        if (e.key === 'Tab') {
          var focusable = Array.from(el.querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])'));
          if (!focusable.length) return;
          var first = focusable[0], last = focusable[focusable.length - 1];
          if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last.focus(); } }
          else { if (document.activeElement === last) { e.preventDefault(); first.focus(); } }
        }
      };
      el.addEventListener('keydown', el._keyHandler);
    }
    setTimeout(function () {
      var first = el.querySelector('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])');
      if (first) first.focus();
    }, 30);
  }
  function hideModal(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    setTimeout(function () { el.style.display = 'none'; }, 200);
  }

  // ── Collapsible sections ─────────────────────────────
  function initSection(headId, bodyId) {
    var head = document.getElementById(headId);
    var body = document.getElementById(bodyId);
    if (!head || !body) return;
    var chev = head.querySelector('.sec-chevron');
    head.addEventListener('click', function () {
      var collapsed = body.classList.toggle('hidden');
      if (chev) chev.classList.toggle('collapsed', collapsed);
    });
  }

  // ── Patient rendering helpers ─────────────────────────
  var CAT_CLS = { '慢簽':'cat-c','代謝症候群':'cat-m','B肝':'cat-h','C肝':'cat-h','慢性腎臟病':'cat-k' };

  function catChip(category, msptStage) {
    var label = (category === '代謝症候群' && msptStage) ? msptStage : category;
    return '<span class="cat-chip ' + (CAT_CLS[category] || 'cat-c') + '">' + escHtml(label) + '</span>';
  }

  function toRoc(isoDate) {
    var p = String(isoDate || '').split('-');
    if (p.length !== 3) return isoDate || '';
    return (parseInt(p[0]) - 1911) + '/' + p[1] + '/' + p[2];
  }

  function dayBadge(days) {
    var cls = days >= 30 ? 'days-hi' : days >= 15 ? 'days-md' : 'days-lo';
    return '<span class="days ' + cls + '">' + days + '天</span>';
  }

  // Build a standard patient card HTML string.
  // opts: { entry, actions: [{label, cls, key}], tags: [html strings] }
  function patientCard(opts) {
    var e = opts.entry;
    var phone = e.phone || '';
    var mobile = e.mobile || '';
    var contact = [phone, mobile].filter(Boolean).join(' / ');
    var daysN = e.days_overdue || 0;
    var daysCls = daysN >= 30 ? 'days-hi' : daysN >= 15 ? 'days-md' : 'days-lo';

    var tags = (opts.tags || []).join('');
    var actions = (opts.actions || []).map(function (a) {
      return '<button class="act-btn ' + (a.cls || '') + '" data-action="' + escHtml(a.key) + '">' +
        escHtml(a.label) + '</button>';
    }).join('');

    function sd(d) { var s = String(d || ''); return s.length >= 10 ? s.slice(5, 10) : s; }

    var PHONE_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 3.07 9.81a19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 2 .99h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L6.09 8.91a16 16 0 0 0 6 6"/></svg>';

    var metaParts = [];
    if (contact) {
      metaParts.push('<span class="pm-phone">' + PHONE_SVG + escHtml(contact) + '</span>');
    } else {
      metaParts.push('<span class="pm-nophone">' + PHONE_SVG + '無電話</span>');
    }
    if (e.due_date)       metaParts.push('<span>到期&nbsp;' + escHtml(sd(e.due_date)) + '</span>');
    if (e.last_visit_date) metaParts.push('<span>上次&nbsp;' + escHtml(sd(e.last_visit_date)) + '</span>');

    return '<div class="p-card" data-chart="' + escHtml(e.patient.chart_number) + '">' +
      '<div class="p-row1">' +
        '<span class="p-name">' + escHtml(e.patient.name) + '</span>' +
        '<span class="p-chart">#' + escHtml(e.patient.chart_number) + '</span>' +
        '<div class="p-chips">' + catChip(e.category, e.mspt_stage) + (tags ? ' ' + tags : '') + '</div>' +
        '<div class="p-days ' + daysCls + '">' + (daysN < 0 ? -daysN + '<span class="p-days-u">天後</span>' : daysN + '<span class="p-days-u">天</span>') + '</div>' +
      '</div>' +
      '<div class="p-row2">' +
        '<div class="pm">' + metaParts.join('<span class="pm-dot">·</span>') + '</div>' +
        '<div class="p-actions">' + actions + '</div>' +
      '</div>' +
    '</div>';
  }

  // Table-row version — returns a <tr> string.
  // opts: { entry, actions:[{label,cls,key}], tags:[html] }
  function patientRow(opts) {
    var e = opts.entry;
    var phone  = e.phone  || (e.patient && e.patient.phone)  || '';
    var mobile = e.mobile || (e.patient && e.patient.mobile) || '';
    var contact = [phone, mobile].filter(Boolean).join(' / ');
    var dobIso = (e.patient && e.patient.birth_date) ? String(e.patient.birth_date).slice(0, 10) : '';
    var dobRoc = dobIso ? toRoc(dobIso) : '';
    var daysN = e.days_overdue || 0;
    var daysCls = daysN >= 30 ? 'days-hi' : daysN >= 15 ? 'days-md' : 'days-lo';
    function sd(d) { var s = String(d || ''); return s.length >= 10 ? s.slice(5) : s; }
    var tags = (opts.tags || []).join('');
    var tagsText = opts.tags ? opts.tags.map(function(t){ return t.replace(/<[^>]+>/g,''); }).join(' ') : '';
    var actions = (opts.actions || []).map(function (a) {
      return '<button class="act-btn ' + (a.cls || '') + '" data-action="' +
        escHtml(a.key) + '">' + escHtml(a.label) + '</button>';
    }).join('');
    var moreHtml = '';
    if (opts.more && opts.more.length) {
      var items = opts.more.map(function (a) {
        return '<button class="pr-di' + (a.cls ? ' ' + escHtml(a.cls) : '') + '" data-action="' +
          escHtml(a.key) + '">' + escHtml(a.label) + '</button>';
      }).join('');
      moreHtml = '<div class="pr-more-wrap"><button class="pr-more-btn" title="更多" aria-label="更多">•••</button>' +
        '<div class="pr-dd">' + items + '</div></div>';
    }
    var infoParts = [];
    if (contact) infoParts.push('<span class="pr-copy" data-copy="' + escHtml(contact) + '">' + escHtml(contact) + '</span>');
    else         infoParts.push('<span class="pr-noph">無電話</span>');
    // Labeled so the ROC birthday isn't read as another due date
    if (dobRoc)  infoParts.push('<span class="pr-copy" data-copy="' + escHtml(dobRoc) + '">生日 ' + escHtml(dobRoc) + '</span>');
    return '<tr class="pr" data-chart="' + escHtml(e.patient.chart_number) + '">' +
      '<td class="pr-num"><span class="pr-copy" data-copy="' + escHtml(e.patient.chart_number) + '" title="點擊複製身份證">' + escHtml(e.patient.chart_number) + '</span></td>' +
      '<td class="pr-pt"><div class="pr-name"><span class="pr-lab" data-chart="' + escHtml(e.patient.chart_number) + '" data-name="' + escHtml(e.patient.name) + '" title="點擊查看檢驗結果">' + escHtml(e.patient.name) + '</span></div>' +
        '<div class="pr-info">' + infoParts.join(' · ') + '</div>' +
      '</td>' +
      '<td class="pr-cat">' + catChip(e.category, e.mspt_stage) + '</td>' +
      '<td class="pr-days ' + daysCls + '">' + (daysN < 0 ? -daysN + '<span class="pr-days-u">天後</span>' : daysN + '<span class="pr-days-u">天</span>') + '</td>' +
      '<td class="pr-date">' + (e.due_date        ? escHtml(sd(e.due_date))        : '—') + '</td>' +
      '<td class="pr-date">' + (e.last_visit_date ? escHtml(sd(e.last_visit_date)) : '—') + '</td>' +
      '<td class="pr-note"' + (tagsText ? ' title="' + escHtml(tagsText) + '"' : '') + '>' + (tags ? '<div class="pr-tags">' + tags + '</div>' : '') + '</td>' +
      (opts.extraCols || []).join('') +
      '<td class="pr-act"><div class="pr-btns">' + actions + moreHtml + '</div></td>' +
    '</tr>';
  }

  // 不聯絡 tab: patients who are due but asked not to be contacted. Greyed, no list actions —
  // the request itself is changed on the patient page, so the only button links there.
  function dncRow(e) {
    var chart = e.patient.chart_number;
    return patientRow({ entry: e, tags: ['<span class="pbadge b-dnc">' + escHtml(e.dnc_note || '不聯絡') + '</span>'] })
      .replace('<tr class="pr"', '<tr class="pr pr-dnc"')
      .replace('<div class="pr-btns">', '<div class="pr-btns"><a class="act-btn" href="/patient?chart=' +
        encodeURIComponent(chart) + '">修改</a>');
  }
  // all: every 不聯絡 entry for this page; shown: the ones matching the list filter.
  function dncHint() {
    return '<div class="tab-hint tab-hint-info">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="flex-shrink:0;margin-top:1px"><circle cx="12" cy="12" r="10"/><line x1="4.9" y1="4.9" x2="19.1" y2="19.1"/></svg>' +
      '<span>這些病患已到期，但要求不要聯絡：不會出現在待聯絡，也不會收到 LINE。要恢復聯絡，按「修改」到病患資料更改。' +
      demoLink('do-not-contact') + '</span></div>';
  }
  function dncListHtml(all, shown, tableOpts) {
    var hint = dncHint();
    if (!shown.length)
      return hint + '<div class="sec-empty">' + (all.length ? '沒有符合搜尋條件的病患' : '目前沒有要求不聯絡的病患') + '</div>';
    return hint + patientTable(shown.map(dncRow).join(''), [], tableOpts);
  }

  // Wrap row-html strings in a full table with standard headers.
  // extraHeaders: optional extra <th> text to insert before the actions column.
  // opts.hideCat: the page holds one category only (慢簽, CKD), so the 類別 column would repeat on every row.
  //   The cells stay in the DOM (hidden) so column indexes used by sorting don't shift.
  function patientTable(rowsHtml, extraHeaders, opts) {
    var hideCat = !!(opts && opts.hideCat);
    var cols = ['身份證','病患','類別','逾期','到期日','上次回診','備註'];
    var extra = extraHeaders || [];
    cols = cols.concat(extra);
    cols.push('');
    var extraCols = extra.map(function () { return '<col style="width:100px">'; }).join('');
    var colgroup = '<colgroup>' +
      '<col style="width:115px">' +   // 身份證
      '<col>' +                        // 病患 — fills remaining space
      (hideCat ? '' : '<col style="width:150px">') +   // 類別
      '<col style="width:72px">' +    // 逾期
      '<col style="width:70px">' +    // 到期日
      '<col style="width:70px">' +    // 上次回診
      '<col style="width:100px">' +   // 備註
      extraCols +
      '<col style="width:220px">' +   // 操作
      '</colgroup>';
    return '<div class="ptbl-wrap"><table class="p-table' + (hideCat ? ' no-cat' : '') + '">' + colgroup + '<thead><tr>' +
      cols.map(function (c) {
        if (!c) return '<th></th>';
        var st = c === '逾期' ? 'num' : 'text';
        return '<th class="th-sort' + (c === '類別' ? ' pr-cat' : '') + '" data-sort="' + st + '">' + c + ' <span class="sort-icon">⇅</span></th>';
      }).join('') +
      '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
  }

  // Post-render: inject LINE binding badges into patient rows.
  // boundSet: {chart_number: true} map (null/undefined = no-op, safe to call any time).
  function decorateLineBadges(containerEl, boundSet) {
    if (!boundSet) return;
    (containerEl || document).querySelectorAll('tr[data-chart]').forEach(function (tr) {
      var cn = tr.dataset.chart;
      if (!cn) return;
      var tags = tr.querySelector('.pr-tags');
      if (!tags) return;
      var existing = tags.querySelector('.b-line');
      if (existing) existing.parentNode.removeChild(existing);
      if (boundSet[cn]) {
        var span = document.createElement('span');
        span.className = 'pbadge b-line';
        span.textContent = 'LINE';
        tags.appendChild(span);
      }
    });
  }

  // ── Section helpers ──────────────────────────────────
  // Render a collapsible section with a header and list of patient cards.
  // opts: { id, title, entries, renderCard, emptyText }
  function renderSection(opts) {
    var entries = opts.entries || [];
    var countHtml = '<span class="sec-count">' + entries.length + '</span>';
    var chevronHtml = '<span class="sec-chevron">' + ICONS.chevron + '</span>';
    var cards = entries.length
      ? entries.map(opts.renderCard).join('')
      : '<div class="sec-empty">' + (opts.emptyText || '目前沒有記錄') + '</div>';

    return '<div class="sec-head" id="head-' + opts.id + '">' +
        escHtml(opts.title) + countHtml + chevronHtml +
      '</div>' +
      '<div class="sec-body" id="body-' + opts.id + '">' + cards + '</div>';
  }

  // ── Nurse shift sidebar ───────────────────────────────
  var _SLOT_LABEL = { morning: '早診', afternoon: '午診', evening: '晚診' };

  function _renderNurseShift() {
    var el = document.getElementById('sb-shift-info');
    if (!el) return;
    if (!_nurse) {
      el.innerHTML = '<span style="font-size:12px;opacity:.5">請先選擇護理師</span>';
      return;
    }
    if (!_scheduleData || !_scheduleData.published) {
      el.innerHTML = '<span style="font-size:12px;opacity:.5">班表尚未發布</span>';
      return;
    }
    var today = localDateStr();
    var mine = (_scheduleData.shifts || []).filter(function (s) {
      return s.shift_date === today && s.nurse === _nurse;
    });
    if (!mine.length) {
      el.innerHTML = '<span style="font-size:12px;opacity:.5">今日無排班</span>';
      return;
    }
    el.innerHTML = mine.map(function (s) {
      return '<div class="promo-slot">' +
        '<div class="promo-slot-label">' + escHtml(_SLOT_LABEL[s.slot] || s.slot) + '</div>' +
        (s.leave
          ? '<div class="promo-slot-time days-hi">' + escHtml(s.leave) + '</div>'
          : '<div class="promo-slot-time">' + escHtml(s.start_time) + ' – ' + escHtml(s.end_time) + '</div>') +
      '</div>';
    }).join('');
  }

  function loadShiftSidebar() {
    apiFetch('/api/schedule?week_start=' + getMondayStr())
      .then(function (data) { _scheduleData = data; _renderNurseShift(); })
      .catch(function () { _scheduleData = null; _renderNurseShift(); });
  }

  // ── Copy to clipboard ────────────────────────────────
  function _handleCopy(text) {
    if (!text) return;
    var done = function () { showToast('已複製：' + text); };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        _fallbackCopy(text); done();
      });
    } else {
      _fallbackCopy(text); done();
    }
  }

  function _fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  // ── Table sort ───────────────────────────────────────
  function _handleSort(th) {
    var table = th.closest('table');
    var tbody = table && table.querySelector('tbody');
    if (!tbody) return;
    var colIdx = Array.from(th.parentElement.children).indexOf(th);
    var isNum = th.getAttribute('data-sort') === 'num';
    var dir = th.getAttribute('data-dir') === 'asc' ? 'desc' : 'asc';
    var rows = Array.from(tbody.querySelectorAll('tr'));
    rows.sort(function (a, b) {
      var ca = a.cells[colIdx], cb = b.cells[colIdx];
      var at = ca ? (ca.dataset.val != null ? ca.dataset.val : ca.textContent.trim()) : '';
      var bt = cb ? (cb.dataset.val != null ? cb.dataset.val : cb.textContent.trim()) : '';
      var cmp = isNum ? (parseFloat(at) || 0) - (parseFloat(bt) || 0)
                      : at.localeCompare(bt, 'zh-TW');
      return dir === 'asc' ? cmp : -cmp;
    });
    rows.forEach(function (r) { tbody.appendChild(r); });
    table.querySelectorAll('th[data-sort]').forEach(function (h) {
      h.removeAttribute('data-dir');
      var ic = h.querySelector('.sort-icon'); if (ic) ic.textContent = '⇅';
    });
    th.setAttribute('data-dir', dir);
    var ic = th.querySelector('.sort-icon'); if (ic) ic.textContent = dir === 'asc' ? '↑' : '↓';
  }

  var _PIN_INPUT_STYLE = 'border:1.5px solid var(--border);border-radius:var(--r);padding:9px 12px;font-size:22px;letter-spacing:8px;text-align:center;width:100%;background:var(--bg);color:var(--text);box-sizing:border-box;outline:none';
  var _PIN_LBL_STYLE  = 'font-size:12px;font-weight:600;color:var(--sub);margin-bottom:3px';

  // ── Changelog modal ──────────────────────────────────
  function _injectChangelogModal() {
    if (document.getElementById('changelog-modal')) return;
    var latest = CHANGELOG[0];
    var star = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    var itemsHtml = latest.items.map(function (item) {
      return '<li>' + escHtml(item) + '</li>';
    }).join('');
    var d = document.createElement('div');
    d.innerHTML =
      '<div class="modal-overlay cl-overlay" id="changelog-modal">' +
        '<div class="modal-box cl-box">' +
          '<div class="cl-star">' + star + '</div>' +
          '<div class="modal-title" style="text-align:center">功能更新</div>' +
          '<div class="cl-date">' + escHtml(latest.date) + '</div>' +
          '<ul class="cl-list">' + itemsHtml + '</ul>' +
          (latest.demo ? '<div class="cl-demo">' + demoLink(latest.demo, { fromChangelog: true }) + '</div>' : '') +
          '<button class="act-btn act-primary cl-ok" onclick="Layout._dismissChangelog()">了解</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d.firstChild);
  }

  function _showChangelogModal() {
    _injectChangelogModal();
    showModal('changelog-modal');
  }

  function _dismissChangelog() {
    try { localStorage.setItem(_clKey(_nurse), String(CHANGELOG[0].version)); } catch(e) {}
    hideModal('changelog-modal');
  }

  function _initChangelog() {
    var latest = CHANGELOG[0];
    var seen = parseInt(localStorage.getItem(_clKey(_nurse)) || '0', 10);
    if (seen >= latest.version) return;
    setTimeout(_showChangelogModal, 700);
  }

  // ── How-to video player ──────────────────────────────
  function _demo(id) {
    for (var i = 0; i < DEMOS.length; i++) if (DEMOS[i].id === id) return DEMOS[i];
    return null;
  }
  function _demoSrc(d) { return '/demos/' + d.id + '.mp4?v=' + d.v; }

  // Quiet "▶ 看示範（39 秒）" button; opens the video in a modal on the same page
  function demoLink(id, opts) {
    var d = _demo(id); if (!d) return '';
    var from = opts && opts.fromChangelog ? ',true' : '';
    return '<button type="button" class="demo-link" onclick="Layout.playDemo(\'' + d.id + '\'' + from + ')">' +
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>' +
      '看示範（' + d.secs + ' 秒）</button>';
  }

  function playDemo(id, fromChangelog) {
    var d = _demo(id); if (!d) return;
    if (fromChangelog) _dismissChangelog();
    var m = document.getElementById('demo-modal');
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal-overlay demo-overlay';
      m.id = 'demo-modal';
      m.innerHTML =
        '<div class="modal-box demo-box" role="dialog" aria-modal="true" aria-labelledby="demo-title">' +
          '<div class="demo-head"><div class="modal-title" id="demo-title"></div>' +
            '<button type="button" class="demo-x" aria-label="關閉" onclick="Layout.closeDemo()">' +
              '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button></div>' +
          '<video class="demo-video" controls playsinline preload="metadata"></video>' +
        '</div>';
      document.body.appendChild(m);
      // showModal closes on backdrop click, and on Escape only while focus is inside the modal;
      // the player also closes on Escape from anywhere, and the video always stops
      m.addEventListener('click', function (e) { if (e.target === m) _stopDemo(); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && m.style.display !== 'none') closeDemo();
      });
    }
    m.querySelector('#demo-title').textContent = d.title;
    m.classList.toggle('demo-phone', !!d.phone);
    var v = m.querySelector('video');
    if (v.getAttribute('src') !== _demoSrc(d)) v.setAttribute('src', _demoSrc(d));
    try { v.currentTime = 0; } catch (e) {}
    showModal('demo-modal');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function _stopDemo() {
    var v = document.querySelector('#demo-modal video');
    if (v) v.pause();
  }
  function closeDemo() {
    _stopDemo();
    hideModal('demo-modal');
  }

  function _checkChangelogForNurse(name) {
    var latest = CHANGELOG[0];
    var seen = parseInt(localStorage.getItem(_clKey(name)) || '0', 10);
    if (seen < latest.version) _showChangelogModal();
  }

  // ── PIN modal (injected into body) ───────────────────
  function _injectPinModal() {
    if (document.getElementById('pin-modal')) return;

    // Verify-PIN modal
    var d1 = document.createElement('div');
    d1.innerHTML =
      '<div class="modal-overlay" id="pin-modal">' +
        '<div class="modal-box" style="max-width:320px">' +
          '<div class="modal-title" id="pin-modal-name">PIN 驗證</div>' +
          '<div style="display:flex;flex-direction:column;gap:4px;margin-top:4px">' +
            '<input id="pin-modal-input" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password" style="' + _PIN_INPUT_STYLE + '">' +
          '</div>' +
          '<div id="pin-modal-err" style="display:none;color:#B91C1C;font-size:12px;text-align:center;margin-top:4px"></div>' +
          '<div class="modal-footer">' +
            '<button class="act-btn" onclick="Layout._closePinModal()">取消</button>' +
            '<button id="pin-modal-submit" class="act-btn act-primary" onclick="Layout._submitPin()">確認</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d1.firstChild);
    (function () {
      var inp = document.getElementById('pin-modal-input');
      inp.addEventListener('keydown', function (e) { if (e.key === 'Escape') _closePinModal(); });
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/\D/g, '');
        if (inp.value.length === 4) _submitPin();
      });
    })();

    // Change-PIN modal (self-service)
    if (!document.getElementById('change-pin-modal')) {
      var d2 = document.createElement('div');
      d2.innerHTML =
        '<div class="modal-overlay" id="change-pin-modal">' +
          '<div class="modal-box" style="max-width:320px">' +
            '<div class="modal-title" id="change-pin-name">更改 PIN</div>' +
            '<div style="display:flex;flex-direction:column;gap:12px;margin-top:4px">' +
              '<div><div style="' + _PIN_LBL_STYLE + '">目前 PIN</div>' +
                '<input id="change-pin-old" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password" style="' + _PIN_INPUT_STYLE + '"></div>' +
              '<div><div style="' + _PIN_LBL_STYLE + '">新 PIN（4 位數字）</div>' +
                '<input id="change-pin-new" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password" style="' + _PIN_INPUT_STYLE + '"></div>' +
            '</div>' +
            '<div id="change-pin-err" style="display:none;color:#B91C1C;font-size:12px;text-align:center;margin-top:4px"></div>' +
            '<div class="modal-footer">' +
              '<button class="act-btn" onclick="Layout._closeChangePinModal()">取消</button>' +
              '<button id="change-pin-submit" class="act-btn act-primary" onclick="Layout._submitChangePinModal()">更改 PIN</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(d2.firstChild);
      (function () {
        var old = document.getElementById('change-pin-old');
        var nw  = document.getElementById('change-pin-new');
        old.addEventListener('keydown', function (e) { if (e.key === 'Escape') _closeChangePinModal(); });
        old.addEventListener('input', function () {
          old.value = old.value.replace(/\D/g, '');
          if (old.value.length === 4) nw.focus();
        });
        nw.addEventListener('keydown', function (e) { if (e.key === 'Escape') _closeChangePinModal(); });
        nw.addEventListener('input', function () {
          nw.value = nw.value.replace(/\D/g, '');
          if (nw.value.length === 4) _submitChangePinModal();
        });
      })();
    }
    _updateChangePinBtn();
  }

  // ── PWA setup ────────────────────────────────────────
  function _initPWA() {
    // Inject manifest link
    var mLink = document.createElement('link');
    mLink.rel = 'manifest'; mLink.href = '/static/manifest.json?v=2';
    document.head.appendChild(mLink);
    // iOS standalone support
    var iosCap = document.createElement('meta');
    iosCap.name = 'apple-mobile-web-app-capable'; iosCap.content = 'yes';
    document.head.appendChild(iosCap);
    var iosBar = document.createElement('meta');
    iosBar.name = 'apple-mobile-web-app-status-bar-style'; iosBar.content = 'default';
    document.head.appendChild(iosBar);
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }
  }

  // ── Public init ──────────────────────────────────────
  // Pages write tab counts straight into .tc-count; mark a tab .empty whenever its count reads 0 (or blank).
  function _watchEmptyTabs() {
    document.querySelectorAll('.filter-bar').forEach(function (bar) {
      function mark() {
        bar.querySelectorAll('.filter-tab').forEach(function (tab) {
          var c = tab.querySelector('.tc-count');
          var v = c ? c.textContent.trim() : null;
          tab.classList.toggle('empty', v === '0' || v === '');  // some pages write '' for zero
        });
      }
      mark();
      new MutationObserver(mark).observe(bar, { subtree: true, childList: true, characterData: true });
    });
  }

  // .search-row gets .filtering while its list filter has text (CSS shows the result count only then)
  function _watchListFilter() {
    document.querySelectorAll('.search-row').forEach(function (row) {
      var inp = row.querySelector('input');
      if (!inp) return;
      function mark() { row.classList.toggle('filtering', inp.value.trim() !== ''); }
      inp.addEventListener('input', mark);
      mark();
    });
  }

  function init(config) {
    _activePage    = config.activePage    || 'dashboard';
    _onRefresh     = config.onRefresh     || null;
    _onNurseChange = config.onNurseChange || null;

    // Mobile: redirect restricted pages before rendering anything
    // Admin bypasses the whitelist — they can access any page they navigate to
    // Dashboard isn't in the mobile nav, so it redirects for admin too
    if (_isMobile && (_activePage === 'dashboard' || (_role !== 'admin' && !MOBILE_ALLOWED[_activePage]))) {
      window.location.replace('/schedule');
      return;
    }

    _initPWA();
    _syncThemeColor();
    _initChangelog();

    if (_isMobile) {
      _renderMobileNav();
    } else {
      _renderSidebar();
    }
    _renderTopbar();
    _injectPinModal();
    _initNurseSelector();
    _initAdminMobileMenu();
    _watchEmptyTabs();
    _watchListFilter();
    loadShiftSidebar();
    if (_onRefresh) {
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) _onRefresh();
      });
    }
    document.addEventListener('click', function (ev) {
      var moreBtn = ev.target.closest('.pr-more-btn');
      if (moreBtn) {
        ev.stopPropagation();
        var dd = moreBtn.nextElementSibling;
        var isOpen = dd.classList.contains('open');
        document.querySelectorAll('.pr-dd.open').forEach(function (d) { d.classList.remove('open'); });
        if (!isOpen) {
          var rect = moreBtn.getBoundingClientRect();
          dd.style.top  = (rect.bottom + 4) + 'px';
          dd.style.right = (window.innerWidth - rect.right) + 'px';
          dd.classList.add('open');
        }
        return;
      }
      if (!ev.target.closest('.pr-more-wrap')) {
        document.querySelectorAll('.pr-dd.open').forEach(function (d) { d.classList.remove('open'); });
      }
      var th = ev.target.closest('th[data-sort]');
      if (th) { _handleSort(th); return; }
      var lab = ev.target.closest('.pr-lab');
      if (lab) { _openLabModal(lab.dataset.chart, lab.dataset.name); return; }
      var cp = ev.target.closest('[data-copy]');
      if (cp && !ev.target.closest('[data-action]')) _handleCopy(cp.dataset.copy);
    });
    _initSearchClear();
  }

  function _initSearchClear() {
    document.querySelectorAll('.si').forEach(function(input) {
      if (input.closest('.si-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'si-wrap';
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      var btn = document.createElement('button');
      btn.className = 'si-clear';
      btn.type = 'button';
      btn.setAttribute('aria-label', '清除搜尋');
      btn.textContent = '×';
      btn.style.display = input.value ? 'block' : 'none';
      wrap.appendChild(btn);
      input.addEventListener('input', function() {
        btn.style.display = input.value ? 'block' : 'none';
      });
      btn.addEventListener('click', function() {
        input.value = '';
        btn.style.display = 'none';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      });
    });
  }

  // ── Lab results modal ────────────────────────────────
  var _labActiveTab = 'bio';

  function _injectLabModal() {
    if (document.getElementById('lab-modal')) return;
    var d = document.createElement('div');
    d.innerHTML =
      '<div class="modal-overlay" id="lab-modal">' +
        '<div class="modal-box" style="max-width:560px;max-height:80vh;display:flex;flex-direction:column">' +
          '<div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:4px">' +
            '<div style="flex:1">' +
              '<div class="modal-title" id="lab-modal-title">檢驗結果</div>' +
              '<div style="font-size:12px;color:var(--muted);margin-top:2px" id="lab-modal-sub"></div>' +
            '</div>' +
            '<button onclick="Layout.closeLabModal()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:18px;line-height:1;padding:2px 4px">✕</button>' +
          '</div>' +
          '<div style="display:flex;gap:0;border-bottom:1.5px solid var(--border);margin-bottom:12px;flex-shrink:0">' +
            '<button class="lab-tab on" id="lab-tab-bio" onclick="Layout._labTab(\'bio\')">各項檢驗 BIO</button>' +
            '<button class="lab-tab" id="lab-tab-cbc" onclick="Layout._labTab(\'cbc\')">CBC 血球計數</button>' +
          '</div>' +
          '<div id="lab-panel-bio" style="overflow-y:auto;flex:1"></div>' +
          '<div id="lab-panel-cbc" style="overflow-y:auto;flex:1;display:none"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d.firstChild);
  }

  function _labTab(tab) {
    _labActiveTab = tab;
    var bio = document.getElementById('lab-panel-bio');
    var cbc = document.getElementById('lab-panel-cbc');
    var tbio = document.getElementById('lab-tab-bio');
    var tcbc = document.getElementById('lab-tab-cbc');
    if (!bio) return;
    bio.style.display = tab === 'bio' ? '' : 'none';
    cbc.style.display = tab === 'cbc' ? '' : 'none';
    tbio.className = 'lab-tab' + (tab === 'bio' ? ' on' : '');
    tcbc.className = 'lab-tab' + (tab === 'cbc' ? ' on' : '');
  }

  function _renderLabResults(data) {
    function daysAgo(rocDate) {
      if (!rocDate) return '';
      var p = String(rocDate).split('/');
      if (p.length < 3) return rocDate;
      var ad = new Date((parseInt(p[0]) + 1911) + '-' + p[1] + '-' + p[2]);
      var diff = Math.round((Date.now() - ad.getTime()) / 86400000);
      return diff === 0 ? '今日' : diff === 1 ? '昨日' : diff + ' 天前';
    }
    function visitCard(visit) {
      var items = (visit.items || []).map(function (it) {
        var flag = it.flag === '+' ? ' <span style="color:#dc2626;font-weight:600">↑</span>'
                 : it.flag === '-' ? ' <span style="color:#2563eb;font-weight:600">↓</span>' : '';
        return '<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12.5px;border-bottom:1px solid var(--border)">' +
          '<span style="color:var(--sub)">' + escHtml(it.label || '') + '</span>' +
          '<span style="font-variant-numeric:tabular-nums">' + escHtml(String(it.value || '—')) + flag + '</span>' +
        '</div>';
      }).join('');
      return '<div style="margin-bottom:14px">' +
        '<div style="font-size:12px;font-weight:600;color:var(--sub);margin-bottom:6px">' +
          escHtml(String(visit.date || '')) + ' <span style="font-weight:400;margin-left:4px;opacity:.6">' + daysAgo(visit.date) + '</span>' +
        '</div>' +
        (items || '<div style="font-size:12px;color:var(--muted)">無記錄</div>') +
      '</div>';
    }
    var bio = document.getElementById('lab-panel-bio');
    var cbc = document.getElementById('lab-panel-cbc');
    var bioVisits = data.bio || [];
    var cbcVisits = data.cbc || [];
    bio.innerHTML = bioVisits.length ? bioVisits.map(visitCard).join('') :
      '<div style="text-align:center;padding:30px;color:var(--muted);font-size:13px">無 BIO 檢驗記錄</div>';
    cbc.innerHTML = cbcVisits.length ? cbcVisits.map(visitCard).join('') :
      '<div style="text-align:center;padding:30px;color:var(--muted);font-size:13px">無 CBC 檢驗記錄</div>';
  }

  function _openLabModal(chartNumber, name) {
    _injectLabModal();
    document.getElementById('lab-modal-title').textContent = '檢驗結果 — ' + (name || '');
    document.getElementById('lab-modal-sub').textContent = '#' + (chartNumber || '');
    document.getElementById('lab-panel-bio').innerHTML =
      '<div style="text-align:center;padding:30px;color:var(--muted)">載入中…</div>';
    document.getElementById('lab-panel-cbc').innerHTML = '';
    _labTab('bio');
    showModal('lab-modal');
    apiFetch('/api/lab?q=' + encodeURIComponent(chartNumber || ''))
      .then(function (data) { _renderLabResults(data); })
      .catch(function () {
        document.getElementById('lab-panel-bio').innerHTML =
          '<div style="text-align:center;padding:30px;color:#dc2626;font-size:13px">載入失敗，請確認網路連線</div>';
      });
  }

  function _closeLabModal() { hideModal('lab-modal'); }

  // 「已聯繫」 dialog: pick 第一次／第二次通知 from the server's call_required flag
  // (set when a first notice is over 7 days old and the patient hasn't returned).
  function presetContactType(entry, selectId) {
    var sel = document.getElementById(selectId || 'modal-contact-type');
    if (sel) sel.value = entry && entry.call_required ? 'called' : 'contacted';
  }
  function secondNoticeTag(entry) {
    return entry && entry.call_required ? '<span class="pbadge b-call">第2次</span>' : null;
  }

  // ── Date / time pickers ──────────────────────────────
  // One calendar and one hour:minute list for the whole app. openPicker() drives a
  // trigger button; every <input type="date|time"> is swapped for such a button
  // automatically (the input stays in the DOM, hidden, and keeps its value and events).
  var _pk = null;  // {anchor, type, value, y, m, opts}
  var _pkDrop = null;
  var PK_DOW = ['日', '一', '二', '三', '四', '五', '六'];

  function _pad2(n) { return (n < 10 ? '0' : '') + n; }

  function _pkEl() {
    if (_pkDrop) return _pkDrop;
    _pkDrop = document.createElement('div');
    _pkDrop.className = 'pk-drop';
    _pkDrop.hidden = true;
    _pkDrop.addEventListener('mousedown', function (e) { e.preventDefault(); });  // keep focus on the trigger
    _pkDrop.addEventListener('click', _pkClick);
    document.body.appendChild(_pkDrop);
    return _pkDrop;
  }

  function _pkRenderDate() {
    var o = _pk.opts, y = _pk.y, m = _pk.m;
    var sel = _pk.value, today = localDateStr();
    var first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
    var cells = '';
    for (var b = 0; b < first; b++) cells += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var v = y + '-' + _pad2(m) + '-' + _pad2(d);
      var off = (o.min && v < o.min) || (o.max && v > o.max);
      cells += '<button type="button" class="pk-day' + (v === sel ? ' sel' : v === today ? ' today' : '') +
        '" data-day="' + v + '"' + (off ? ' disabled' : '') + '>' + d + '</button>';
    }
    return '<div class="pk-cal">' +
      '<div class="pk-head"><button type="button" class="pk-nav" data-nav="-1" aria-label="上個月"' +
      (o.min && y + '-' + _pad2(m) + '-01' <= o.min ? ' disabled' : '') + '>' + ICONS.chevron + '</button>' +
      '<span class="pk-mlbl">' + y + ' 年 ' + m + ' 月</span>' +
      '<button type="button" class="pk-nav" data-nav="1" aria-label="下個月"' +
      (o.max && y + '-' + _pad2(m) + '-' + _pad2(days) >= o.max ? ' disabled' : '') + '>' + ICONS.chevron + '</button></div>' +
      '<div class="pk-grid">' + PK_DOW.map(function (w) { return '<span class="pk-dow">' + w + '</span>'; }).join('') + cells + '</div>' +
      '<div class="pk-foot"><button type="button" class="pk-link" data-day="' + today + '"' +
      ((o.min && today < o.min) || (o.max && today > o.max) ? ' disabled' : '') + '>今天</button>' +
      (o.clearable && sel ? '<button type="button" class="pk-link" data-day="">清除</button>' : '') + '</div></div>';
  }

  function _pkRenderTime() {
    var step = _pk.opts.minuteStep || 5;
    var v = _pk.value || '';
    var h = v ? parseInt(v.slice(0, 2), 10) : -1;
    var mm = v ? parseInt(v.slice(3, 5), 10) : -1;
    var hc = '', mc = '';
    for (var i = 0; i < 24; i++) hc += '<button type="button" class="pk-opt' + (i === h ? ' sel' : '') + '" data-h="' + i + '">' + _pad2(i) + '</button>';
    for (var j = 0; j < 60; j += step) mc += '<button type="button" class="pk-opt' + (j === mm ? ' sel' : '') + '" data-m="' + j + '">' + _pad2(j) + '</button>';
    if (mm >= 0 && mm % step) mc += '<button type="button" class="pk-opt sel" data-m="' + mm + '">' + _pad2(mm) + '</button>';
    return '<div class="pk-time"><div class="pk-col">' + hc + '</div><span class="pk-sep">:</span><div class="pk-col">' + mc + '</div></div>';
  }

  function _pkRender() {
    var el = _pkEl();
    el.innerHTML = _pk.type === 'date' ? _pkRenderDate() : _pkRenderTime();
    if (_pk.type === 'time') el.querySelectorAll('.pk-col').forEach(function (col) {
      var s = col.querySelector('.sel') || col.querySelector('[data-h="8"]');
      if (s) col.scrollTop = s.offsetTop - (col.clientHeight - s.offsetHeight) / 2;
    });
  }

  function _pkPlace() {
    var el = _pkDrop, r = _pk.anchor.getBoundingClientRect();
    var w = el.offsetWidth, h = el.offsetHeight;
    var left = Math.min(r.left, window.innerWidth - w - 8);
    var top = r.bottom + 6;
    if (top + h > window.innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
    el.style.left = Math.max(8, left) + 'px';
    el.style.top = top + 'px';
  }

  function _pkPick(v, done) {
    _pk.value = v;
    var cb = _pk.opts.onPick;
    if (done) closePicker(); else _pkRender();
    cb(v);
  }

  function _pkClick(e) {
    var b = e.target.closest('button');
    if (!b || b.disabled || !_pk) return;
    if (b.dataset.nav) {
      _pk.m += +b.dataset.nav;
      if (_pk.m > 12) { _pk.m = 1; _pk.y++; }
      if (_pk.m < 1) { _pk.m = 12; _pk.y--; }
      _pkRender();
    } else if (b.dataset.day !== undefined) {
      _pkPick(b.dataset.day, true);
    } else if (b.dataset.h !== undefined) {
      _pkPick(_pad2(+b.dataset.h) + ':' + (_pk.value ? _pk.value.slice(3, 5) : '00'), false);
    } else if (b.dataset.m !== undefined) {
      _pkPick((_pk.value ? _pk.value.slice(0, 2) : '08') + ':' + _pad2(+b.dataset.m), true);
    }
  }

  // anchor: the trigger button. opts: {type:'date'|'time', value, onPick(v), min, max, minuteStep, clearable, month:[y,m]}
  function openPicker(anchor, opts) {
    var again = _pk && _pk.anchor === anchor;
    closePicker();
    if (again) return;
    var v = opts.value || '';
    var ym = v && opts.type === 'date' ? [+v.slice(0, 4), +v.slice(5, 7)]
      : opts.month || [new Date().getFullYear(), new Date().getMonth() + 1];
    _pk = { anchor: anchor, type: opts.type, value: v, y: ym[0], m: ym[1], opts: opts };
    var el = _pkEl();
    el.hidden = false;
    _pkRender();
    _pkPlace();
    anchor.classList.add('open');
    anchor.setAttribute('aria-expanded', 'true');
  }

  function closePicker() {
    if (!_pk) return;
    _pk.anchor.classList.remove('open');
    _pk.anchor.setAttribute('aria-expanded', 'false');
    _pkDrop.hidden = true;
    _pk = null;
  }

  document.addEventListener('mousedown', function (e) {
    if (_pk && !_pk.anchor.contains(e.target) && !_pkDrop.contains(e.target)) closePicker();
  }, true);
  document.addEventListener('keydown', function (e) { if (_pk && e.key === 'Escape') closePicker(); });
  window.addEventListener('resize', closePicker);
  document.addEventListener('scroll', function (e) { if (_pk && !_pkDrop.contains(e.target)) closePicker(); }, true);

  // Trigger button markup: icon + value (or placeholder). Pages that keep their own
  // state (salary rows) build triggers with this and call openPicker themselves.
  function pickerTrigger(type, value, placeholder, attrs) {
    return '<button type="button" class="pk-trigger' + (value ? '' : ' pk-empty') + '" aria-haspopup="dialog"' + (attrs || '') + '>' +
      ICONS[type] + '<span class="pk-val">' + escHtml(value || placeholder) + '</span></button>';
  }
  function setTriggerValue(btn, value, placeholder) {
    btn.querySelector('.pk-val').textContent = value || placeholder;
    btn.classList.toggle('pk-empty', !value);
  }

  // ── Swap native date/time inputs for the shared picker ──
  var _valueProp = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  function _enhanceInput(inp) {
    if (inp.dataset.pk) return;
    var type = inp.type;
    inp.dataset.pk = '1';
    var ph = inp.dataset.placeholder || (type === 'date' ? '選擇日期' : '選擇時間');
    var wrap = document.createElement('span');
    wrap.innerHTML = pickerTrigger(type, inp.value, ph);
    var btn = wrap.firstChild;
    ['width', 'minWidth', 'maxWidth', 'flex'].forEach(function (k) { if (inp.style[k]) btn.style[k] = inp.style[k]; });
    if (inp.id) btn.id = inp.id + '-pk';
    btn.disabled = inp.disabled;
    inp.classList.add('pk-native');
    inp.after(btn);

    var paint = function () { setTriggerValue(btn, _valueProp.get.call(inp), ph); };
    // Code that sets input.value keeps the button in step
    Object.defineProperty(inp, 'value', {
      configurable: true,
      get: function () { return _valueProp.get.call(this); },
      set: function (v) { _valueProp.set.call(this, v); paint(); },
    });
    new MutationObserver(function () { btn.disabled = inp.disabled; }).observe(inp, { attributes: true, attributeFilter: ['disabled'] });

    btn.addEventListener('click', function () {
      openPicker(btn, {
        type: type, value: inp.value, min: inp.min, max: inp.max, clearable: !inp.required,
        minuteStep: inp.step && +inp.step % 60 === 0 && +inp.step < 3600 ? +inp.step / 60 : 5,
        onPick: function (v) {
          inp.value = v;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        },
      });
    });
  }

  function _enhanceAll(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('input[type=date],input[type=time]')) _enhanceInput(root);
    root.querySelectorAll('input[type=date],input[type=time]').forEach(_enhanceInput);
  }

  function _startPickers() {
    _enhanceAll(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (mu) { mu.addedNodes.forEach(_enhanceAll); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _startPickers);
  else _startPickers();

  // ── Export ───────────────────────────────────────────
  window.Layout = {
    presetContactType: presetContactType,
    secondNoticeTag:   secondNoticeTag,
    init:              init,
    openNurseSelector: function () { if (_openNurseDD) _openNurseDD(); },
    updateBadges:      updateBadges,
    setNavBadge: function(id, n) {
      var el = document.getElementById('badge-' + id);
      if (!el) return;
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
      try { localStorage.setItem('badge_' + id, n); } catch(e) {}
    },
    updateShiftInfo:   updateShiftInfo,
    updateLastUpdated: updateLastUpdated,
    showError:         showError,
    hideError:         hideError,
    showToast:         showToast,
    showModal:         showModal,
    hideModal:         hideModal,
    initSection:       initSection,
    renderSection:     renderSection,
    patientCard:       patientCard,
    patientRow:        patientRow,
    patientTable:      patientTable,
    dncRow:            dncRow,
    dncListHtml:       dncListHtml,
    dncHint:           dncHint,
    demos:             DEMOS,
    demoGroups:        DEMO_GROUPS,
    demoLink:          demoLink,
    playDemo:          playDemo,
    closeDemo:         closeDemo,
    decorateLineBadges: decorateLineBadges,
    catChip:           catChip,
    dayBadge:          dayBadge,
    getNurse:          getNurse,
    openLabModal:      _openLabModal,
    closeLabModal:     _closeLabModal,
    _labTab:           _labTab,
    _dismissChangelog:     _dismissChangelog,
    _closePinModal:        _closePinModal,
    _submitPin:            _submitPin,
    _closeChangePinModal:  _closeChangePinModal,
    _submitChangePinModal: _submitChangePinModal,
    escHtml:           escHtml,
    localDateStr:      localDateStr,
    getMondayStr:      getMondayStr,
    addDays:           addDays,
    fmtChineseDate:    fmtChineseDate,
    apiFetch:          apiFetch,
    apiAction:         apiAction,
    getReport:         getReport,
    clearReportCache:  _clearReportCache,
    ICONS:             ICONS,
    openPicker:        openPicker,
    closePicker:       closePicker,
    pickerTrigger:     pickerTrigger,
    setTriggerValue:   setTriggerValue,
  };
})();
