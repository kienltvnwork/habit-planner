/* MidKHabit — vanilla JS, không cần build. Dữ liệu lưu localStorage + đồng bộ GitHub Gist (tùy chọn). */
(() => {
'use strict';

const APP_VERSION = '1.4.0';
const K_DATA = 'hp.data.v1', K_PREFS = 'hp.prefs.v1', K_SYNC = 'hp.sync.v1';
const GIST_FILE = 'habit-planner.json';
const GH = 'https://api.github.com';
const COLORS = ['#3b7ff5', '#c026d3', '#22c5d6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];
const EMOJIS = ['💧', '🏃', '🥗', '📚', '🧘', '😴', '💪', '🚶', '🍎', '✍️', '🎯', '🪥', '💊', '🧹', '🎸', '💻', '🌱', '☀️', '🙏', '📵', '💰', '🧠', '❤️', '🚴'];
// Bộ emoji mở rộng (hiện khi bấm "Thêm icon")
const EMOJIS_MORE = [
  '🏋️', '🤸', '🏊', '🧗', '⚽', '🏀', '🎾', '🏓', '🥊', '🛹', '⛹️', '🧎', '🦵', '🫀', '🫁', '🦷',
  '🥤', '☕', '🍵', '🥛', '🍌', '🥦', '🥕', '🥑', '🍳', '🥣', '🚭', '🚫', '🍺', '🍬', '🍔', '⚖️',
  '📖', '📝', '📓', '🎓', '🗣️', '🌐', '🔤', '🧮', '🎹', '🎨', '📷', '🎧', '🎬', '♟️', '🧩', '🎮',
  '⏰', '🛏️', '🌙', '🌅', '🚿', '🧴', '💆', '🪒', '🧺', '🍽️', '🪴', '🐶', '🐱', '🌳', '🏡', '🧳',
  '💼', '📈', '📊', '💵', '🏦', '🧾', '📅', '✅', '📞', '✉️', '📱', '🔕', '🖥️', '⌨️', '🛠️', '🚗',
  '😊', '😌', '🥰', '🤝', '👨‍👩‍👧', '💬', '🎁', '⭐', '🔥', '⚡', '🌈', '🍀', '🕊️', '📿', '⛪', '🕌',
];
const ROUTINES = ['morning', 'afternoon', 'evening', 'anytime'];
const ROUTINE_EMO = { morning: '🌅', afternoon: '🌤️', evening: '🌙', anytime: '⏳' };
const SUGGEST = [
  { e: '💧', vi: 'Uống đủ nước', en: 'Drink more water', n: 8, uv: 'ly', ue: 'glasses', r: 'anytime', c: '#22c5d6' },
  { e: '🏃', vi: 'Tập thể dục', en: 'Exercise regularly', n: 1, r: 'morning', c: '#c026d3' },
  { e: '🥗', vi: 'Ăn uống lành mạnh', en: 'Eat healthy meals', n: 3, uv: 'bữa', ue: 'meals', r: 'anytime', c: '#3b7ff5' },
  { e: '📚', vi: 'Đọc sách', en: 'Read books', n: 1, r: 'evening', c: '#f59e0b' },
  { e: '🧘', vi: 'Thiền 10 phút', en: 'Meditate 10 min', n: 1, r: 'morning', c: '#8b5cf6' },
  { e: '😴', vi: 'Ngủ trước 23h', en: 'Sleep before 11pm', n: 1, r: 'evening', c: '#6366f1' },
  { e: '🧠', vi: 'Học kỹ năng mới', en: 'Learn new skills', n: 1, r: 'afternoon', c: '#22c55e' },
];

/* ---------------- i18n ---------------- */
const I18N = {
  vi: {
    tab_home: 'Trang chủ', tab_habits: 'Thói quen', tab_routines: 'Lịch trình', tab_profile: 'Cá nhân',
    myHabits: 'Thói quen của tôi', tagline: 'Xây dựng thói quen dẫn bạn tới thành công',
    totalHabits: 'Tổng thói quen', completedToday: 'Hoàn thành hôm nay', createHabit: 'Tạo thói quen mới',
    checkIn: 'Check in', done: 'Hoàn thành', rest: 'Ngày nghỉ', undo: 'Hoàn tác', unchecked: 'Đã hủy check-in',
    checked: n => `Đã check-in: ${n}`, allDone: 'Tuyệt vời! Hoàn thành mọi thói quen hôm nay 🎉',
    emptyTitle: 'Chưa có thói quen nào', emptyText: 'Chọn một gợi ý bên dưới hoặc tự tạo thói quen của bạn.',
    perDay: (n, u) => `${n} ${u || 'lần'}/ngày`, timesUnit: 'lần',
    g_morning: 'Chào buổi sáng', g_noon: 'Chào buổi trưa', g_afternoon: 'Chào buổi chiều', g_evening: 'Chào buổi tối',
    todayProgress: 'Tiến độ hôm nay', dayProgress: 'Tiến độ ngày', ofHabits: (d, n) => `${d}/${n} thói quen đã xong`,
    perfectStreak: 'ngày hoàn hảo', weekRate: 'tuần này', today: 'Hôm nay', thisWeek: 'Tuần này',
    notScheduled: 'Ngoài lịch', futureDay: 'Chưa tới ngày này', nothingDay: 'Không có thói quen nào cho ngày này.',
    dueNow: 'Đến giờ rồi:', list: 'Danh sách',
    routinesTitle: 'Lịch trình', routinesSub: 'Thói quen hôm nay theo từng buổi', now: 'Bây giờ',
    r_morning: 'Buổi sáng', r_afternoon: 'Buổi chiều', r_evening: 'Buổi tối', r_anytime: 'Bất kỳ lúc nào',
    rt_morning: '05:00 – 11:00', rt_afternoon: '11:00 – 17:00', rt_evening: '17:00 – 23:00', rt_anytime: 'Linh hoạt',
    routineHint: 'Mẹo: chọn buổi cho mỗi thói quen trong phần chỉnh sửa.', restToday: 'Hôm nay nghỉ',
    yourName: 'Tên của bạn', since: d => `Bắt đầu từ ${d}`,
    totalCheckins: 'Lượt check-in', activeDays: 'Ngày hoạt động', bestStreak: 'Chuỗi dài nhất', habitsCount: 'Thói quen',
    settings: 'Cài đặt', language: 'Ngôn ngữ', theme: 'Giao diện', th_auto: 'Tự động', th_light: 'Sáng', th_dark: 'Tối',
    weekStart: 'Tuần bắt đầu', mon: 'Thứ 2', sun: 'Chủ nhật',
    reminders: 'Thông báo nhắc nhở',
    remindersNote: 'Nhắc theo giờ đã đặt cho từng thói quen khi app đang mở hoặc chạy nền. Trên iPhone cần cài app ra màn hình chính (iOS 16.4+).',
    notifyUnsupported: 'Trình duyệt này không hỗ trợ thông báo', notifyDenied: 'Thông báo đang bị chặn. Hãy cho phép trong cài đặt trình duyệt.',
    sync: 'Đồng bộ GitHub Gist',
    syncDesc: 'Lưu dữ liệu vào một Gist bí mật trên tài khoản GitHub của bạn để dùng chung giữa máy tính và điện thoại.',
    token: 'GitHub token (quyền gist)', createToken: 'Tạo token trên GitHub ↗', connect: 'Kết nối',
    tokenSteps: 'Mở link → đặt tên, chọn Expiration "No expiration" → chỉ tick ô "gist" → Generate token → copy và dán vào đây. Trên điện thoại dán cùng token để đồng bộ.',
    syncNow: 'Đồng bộ ngay', disconnect: 'Ngắt kết nối', openGist: 'Xem Gist ↗',
    s_idle: 'Chưa đồng bộ', s_syncing: 'Đang đồng bộ…', s_ok: d => `Đã đồng bộ lúc ${d}`, s_error: m => `Lỗi: ${m}`,
    s_offline: 'Đang offline — sẽ đồng bộ khi có mạng', errToken: 'Token không hợp lệ hoặc thiếu quyền gist',
    disconnectConfirm: 'Ngắt kết nối GitHub? Dữ liệu trên máy này vẫn được giữ.', connected: 'Đã kết nối & đồng bộ',
    data: 'Dữ liệu', export: 'Xuất file sao lưu', import: 'Nhập từ file', reset: 'Xóa toàn bộ dữ liệu',
    resetConfirm: 'Xóa toàn bộ thói quen và lịch sử? Không thể hoàn tác.', imported: 'Đã nhập & gộp dữ liệu',
    importErr: 'File không hợp lệ', exported: 'Đã xuất file sao lưu', cleared: 'Đã xóa dữ liệu',
    install: 'Cài như ứng dụng', installBtn: 'Cài lên thiết bị',
    iosInstall: 'Trên iPhone/iPad: mở bằng Safari → nhấn nút Chia sẻ → "Thêm vào MH chính".',
    otherInstall: 'Trên máy tính/Android: dùng menu trình duyệt → "Cài đặt ứng dụng" / "Thêm vào màn hình chính".',
    installedOk: 'Đang chạy như ứng dụng đã cài ✓',
    dragSort: 'Kéo để sắp xếp (hoặc dùng phím mũi tên)',
    hintTitle: 'Cài MidKHabit ra màn hình chính để mở toàn màn hình như app',
    hintIos: 'Safari → nút Chia sẻ → "Thêm vào MH chính"', hintOther: 'Chrome → ⋮ → "Thêm vào màn hình chính"',
    newHabit: 'Thói quen mới', editHabit: 'Sửa thói quen', name: 'Tên thói quen', namePh: 'VD: Uống đủ nước',
    icon: 'Biểu tượng', color: 'Màu sắc', moreIcons: 'Thêm icon', lessIcons: 'Thu gọn', typeEmoji: 'Gõ emoji', customColor: 'Màu khác',
    iconHint: 'Chạm ô lớn để gõ emoji bất kỳ từ bàn phím.', repeat: 'Lặp lại', everyday: 'Mỗi ngày', weekdays: 'Ngày thường', weekends: 'Cuối tuần',
    goal: 'Mục tiêu mỗi ngày', unitPh: 'đơn vị: lần, ly, trang…', routine: 'Buổi trong ngày', reminder: 'Giờ nhắc (tùy chọn)',
    clear: 'Bỏ', save: 'Lưu thay đổi', create: 'Tạo thói quen', del: 'Xóa thói quen',
    deleteConfirm: n => `Xóa "${n}" cùng toàn bộ lịch sử?`, deleted: 'Đã xóa thói quen', saved: 'Đã lưu',
    created: 'Đã tạo thói quen mới', needName: 'Hãy nhập tên thói quen', needDay: 'Chọn ít nhất một ngày',
    curStreak: 'Chuỗi hiện tại', best: 'Dài nhất', rate30: 'Tỉ lệ 30 ngày', daysDone: 'Ngày hoàn thành',
    tapHint: 'Chạm vào một ngày để check-in bù hoặc bỏ check-in.', weekly: '12 tuần gần đây', edit: 'Sửa',
    nDays: n => `${n} ngày`, reminderBody: 'Đến giờ thực hiện thói quen rồi! 💪', close: 'Đóng',
    newVersion: 'Đã có phiên bản mới', reload: 'Tải lại',
  },
  en: {
    tab_home: 'Home', tab_habits: 'Habits', tab_routines: 'Routines', tab_profile: 'Profile',
    myHabits: 'My Habits', tagline: 'Build routines that will lead you to success',
    totalHabits: 'Total Habits', completedToday: 'Completed Today', createHabit: 'Create New Habit',
    checkIn: 'Check in', done: 'Done', rest: 'Rest day', undo: 'Undo', unchecked: 'Check-in removed',
    checked: n => `Checked in: ${n}`, allDone: 'Amazing! All habits done for today 🎉',
    emptyTitle: 'No habits yet', emptyText: 'Pick a suggestion below or create your own habit.',
    perDay: (n, u) => `${n} ${u || 'times'}/day`, timesUnit: 'times',
    g_morning: 'Good morning', g_noon: 'Good afternoon', g_afternoon: 'Good afternoon', g_evening: 'Good evening',
    todayProgress: "Today's progress", dayProgress: 'Progress for', ofHabits: (d, n) => `${d}/${n} habits done`,
    perfectStreak: 'perfect days', weekRate: 'this week', today: 'Today', thisWeek: 'This week',
    notScheduled: 'Not scheduled', futureDay: 'This day is in the future', nothingDay: 'No habits for this day.',
    dueNow: "It's time:", list: 'List',
    routinesTitle: 'Routines', routinesSub: "Today's habits by time of day", now: 'Now',
    r_morning: 'Morning', r_afternoon: 'Afternoon', r_evening: 'Evening', r_anytime: 'Anytime',
    rt_morning: '05:00 – 11:00', rt_afternoon: '11:00 – 17:00', rt_evening: '17:00 – 23:00', rt_anytime: 'Flexible',
    routineHint: 'Tip: set a time of day for each habit in its editor.', restToday: 'Rest today',
    yourName: 'Your name', since: d => `Since ${d}`,
    totalCheckins: 'Check-ins', activeDays: 'Active days', bestStreak: 'Best streak', habitsCount: 'Habits',
    settings: 'Settings', language: 'Language', theme: 'Theme', th_auto: 'Auto', th_light: 'Light', th_dark: 'Dark',
    weekStart: 'Week starts on', mon: 'Monday', sun: 'Sunday',
    reminders: 'Reminder notifications',
    remindersNote: 'Reminds you at each habit\'s set time while the app is open or in the background. On iPhone, install the app to the Home Screen first (iOS 16.4+).',
    notifyUnsupported: 'This browser does not support notifications', notifyDenied: 'Notifications are blocked. Allow them in your browser settings.',
    sync: 'GitHub Gist sync',
    syncDesc: 'Stores your data in a secret Gist on your GitHub account so desktop and phone stay in sync.',
    token: 'GitHub token (gist scope)', createToken: 'Create a token on GitHub ↗', connect: 'Connect',
    tokenSteps: 'Open the link → name it, set Expiration to "No expiration" → tick only "gist" → Generate token → copy and paste here. Paste the same token on your phone.',
    syncNow: 'Sync now', disconnect: 'Disconnect', openGist: 'Open Gist ↗',
    s_idle: 'Not synced yet', s_syncing: 'Syncing…', s_ok: d => `Synced at ${d}`, s_error: m => `Error: ${m}`,
    s_offline: 'Offline — will sync when back online', errToken: 'Invalid token or missing gist scope',
    disconnectConfirm: 'Disconnect GitHub? Data on this device is kept.', connected: 'Connected & synced',
    data: 'Data', export: 'Export backup', import: 'Import from file', reset: 'Erase all data',
    resetConfirm: 'Delete all habits and history? This cannot be undone.', imported: 'Data imported & merged',
    importErr: 'Invalid file', exported: 'Backup exported', cleared: 'Data erased',
    install: 'Install as app', installBtn: 'Install on this device',
    iosInstall: 'On iPhone/iPad: open in Safari → tap Share → "Add to Home Screen".',
    otherInstall: 'On desktop/Android: use the browser menu → "Install app" / "Add to Home screen".',
    installedOk: 'Running as an installed app ✓',
    dragSort: 'Drag to reorder (or use arrow keys)',
    hintTitle: 'Add MidKHabit to your Home Screen to open it full screen like an app',
    hintIos: 'Safari → Share → "Add to Home Screen"', hintOther: 'Chrome → ⋮ → "Add to Home screen"',
    newHabit: 'New habit', editHabit: 'Edit habit', name: 'Habit name', namePh: 'e.g. Drink more water',
    icon: 'Icon', color: 'Color', moreIcons: 'More icons', lessIcons: 'Show less', typeEmoji: 'Type emoji', customColor: 'Custom color',
    iconHint: 'Tap the big box to type any emoji from your keyboard.', repeat: 'Repeat', everyday: 'Every day', weekdays: 'Weekdays', weekends: 'Weekends',
    goal: 'Daily goal', unitPh: 'unit: times, glasses, pages…', routine: 'Time of day', reminder: 'Reminder time (optional)',
    clear: 'Clear', save: 'Save changes', create: 'Create habit', del: 'Delete habit',
    deleteConfirm: n => `Delete "${n}" and all its history?`, deleted: 'Habit deleted', saved: 'Saved',
    created: 'Habit created', needName: 'Please enter a habit name', needDay: 'Pick at least one day',
    curStreak: 'Current streak', best: 'Best', rate30: '30-day rate', daysDone: 'Days completed',
    tapHint: 'Tap a day to check in retroactively or remove a check-in.', weekly: 'Last 12 weeks', edit: 'Edit',
    nDays: n => `${n} day${n === 1 ? '' : 's'}`, reminderBody: "It's time for your habit! 💪", close: 'Close',
    newVersion: 'A new version is available', reload: 'Reload',
  },
};
const DAY_SHORT = { vi: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] };

/* ---------------- Icons ---------------- */
const svg = (p, sw = 2) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  home: svg('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'),
  habits: svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16.2 9.7"/>'),
  routines: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".6"/><circle cx="4.5" cy="12" r=".6"/><circle cx="4.5" cy="18" r=".6"/>'),
  profile: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 2.4),
  minus: svg('<path d="M5 12h14"/>', 2.4),
  grip: svg('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>', 3.4),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  chart: svg('<path d="M6 20v-8M12 20V5M18 20v-5"/>', 3),
  edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  chevR: svg('<path d="m9 6 6 6-6 6"/>'),
  chevL: svg('<path d="m15 6-6 6 6 6"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
  flame: svg('<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 3 0-3.5.5-6 1-8.5z"/>'),
  bell: svg('<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  sync: svg('<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>'),
  download: svg('<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>'),
  upload: svg('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 20h14"/>'),
  cloud: svg('<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.6 4.2 4.2 0 0 1 17.5 18z"/>'),
  phone: svg('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  alarm: svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M4 4.5 6.5 2.5M20 4.5l-2.5-2"/>'),
};

/* ---------------- Utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const readJSON = k => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn(e); } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const firstGrapheme = s => {
  s = (s || '').trim(); if (!s) return '';
  if (window.Intl && Intl.Segmenter) { const r = new Intl.Segmenter().segment(s)[Symbol.iterator]().next(); return r.value ? r.value.segment : ''; }
  return Array.from(s)[0];
};
const vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
const tint = c => c + '26';

/* ---------------- State ---------------- */
const defPrefs = {
  lang: (navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en',
  theme: 'auto', weekStart: 1, name: '', notify: false, tab: 'habits', since: dkey(new Date()), hideInstall: false,
};
let prefs = Object.assign({}, defPrefs, readJSON(K_PREFS));
let data = normalize(readJSON(K_DATA));
let syncCfg = Object.assign({ token: '', gistId: '', last: 0 }, readJSON(K_SYNC));
let syncState = { s: syncCfg.token ? 'idle' : 'off', msg: '' };
let tab = ['home', 'habits', 'routines', 'profile'].includes(location.hash.slice(1)) ? location.hash.slice(1) : prefs.tab;
let homeDate = dkey(today());
let sheet = null;
let installEvt = null;
let toastUndo = null, toastTimer = null;
let lastRenderedDay = dkey(today());

const t = (k, ...a) => { const v = (I18N[prefs.lang] || I18N.en)[k] ?? I18N.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const dayShort = dow => DAY_SHORT[prefs.lang][dow];
const locale = () => (prefs.lang === 'vi' ? 'vi-VN' : 'en-US');
const fmtDate = (d, o) => new Intl.DateTimeFormat(locale(), o).format(d);

function normalize(d) {
  d = d && typeof d === 'object' ? d : {};
  const habits = Array.isArray(d.habits) ? d.habits.filter(h => h && h.id).map(h => ({
    id: String(h.id), name: String(h.name || '').slice(0, 60), emoji: h.emoji || '✅',
    color: /^#[0-9a-f]{6}$/i.test(h.color) ? h.color : COLORS[0],
    days: Array.isArray(h.days) && h.days.length === 7 ? h.days.map(Boolean) : [true, true, true, true, true, true, true],
    target: clamp(parseInt(h.target, 10) || 1, 1, 99), unit: String(h.unit || '').slice(0, 20),
    routine: ROUTINES.includes(h.routine) ? h.routine : 'anytime',
    reminder: /^\d\d:\d\d$/.test(h.reminder || '') ? h.reminder : '',
    c: /^\d{4}-\d\d-\d\d$/.test(h.c || '') ? h.c : dkey(new Date()),
    o: Number(h.o) || 0, u: Number(h.u) || 0, del: !!h.del,
  })) : [];
  const logs = {};
  if (d.logs && typeof d.logs === 'object') {
    for (const [hid, days] of Object.entries(d.logs)) {
      if (!days || typeof days !== 'object') continue;
      logs[hid] = {};
      for (const [k, v] of Object.entries(days)) {
        if (!/^\d{4}-\d\d-\d\d$/.test(k)) continue;
        if (Array.isArray(v)) logs[hid][k] = [Math.max(0, Number(v[0]) || 0), Number(v[1]) || 0];
        else if (typeof v === 'number') logs[hid][k] = [Math.max(0, v), 0];
      }
    }
  }
  return { habits, logs };
}
const exportData = () => ({ app: 'habit-planner', v: 1, savedAt: new Date().toISOString(), habits: data.habits, logs: data.logs });
const saveData = () => writeJSON(K_DATA, { habits: data.habits, logs: data.logs });
const savePrefs = () => writeJSON(K_PREFS, prefs);
const saveSync = () => writeJSON(K_SYNC, syncCfg);

const habits = () => data.habits.filter(h => !h.del).sort((a, b) => a.o - b.o);
const byId = id => data.habits.find(h => h.id === id);
const count = (id, k) => (data.logs[id] && data.logs[id][k] ? data.logs[id][k][0] : 0);
const isDone = (h, k) => count(h.id, k) >= h.target;
const isSched = (h, d) => !!h.days[d.getDay()];
const startOfWeek = d => addDays(d, -((d.getDay() - prefs.weekStart + 7) % 7));
const weekOrder = () => [0, 1, 2, 3, 4, 5, 6].map(i => (i + prefs.weekStart) % 7);

function setCount(id, k, n) {
  (data.logs[id] = data.logs[id] || {})[k] = [Math.max(0, n), Date.now()];
  commit();
}
function commit() { saveData(); scheduleSync(); render(); }

/* ---------------- Stats ---------------- */
function firstDay(h) {
  let f = h.c; const l = data.logs[h.id];
  if (l) for (const k in l) if (l[k][0] > 0 && k < f) f = k;
  return f;
}
function streaks(h) {
  const td = today(), tk = dkey(td);
  let d = parseKey(firstDay(h)), run = 0, best = 0, guard = 0;
  while (d <= td && guard++ < 4000) {
    const k = dkey(d);
    if (isSched(h, d)) {
      if (isDone(h, k)) { run++; if (run > best) best = run; }
      else if (k !== tk) run = 0;
    } else if (isDone(h, k)) { run++; if (run > best) best = run; } // làm thêm ngoài lịch vẫn được tính
    d = addDays(d, 1);
  }
  return { cur: run, best };
}
function rate(h, from, to) {
  let s = 0, ok = 0; const fd = firstDay(h);
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const k = dkey(d); if (k < fd || !isSched(h, d)) continue;
    s++; if (isDone(h, k)) ok++;
  }
  return s ? ok / s : null;
}
function dayStat(k) {
  const d = parseKey(k);
  const list = habits().filter(h => h.c <= k && isSched(h, d));
  return { total: list.length, done: list.filter(h => isDone(h, k)).length };
}
function perfectStreak() {
  const hs = habits(); if (!hs.length) return 0;
  const first = hs.reduce((m, h) => (firstDay(h) < m ? firstDay(h) : m), '9999');
  let n = 0, d = today();
  for (let i = 0; i < 4000; i++) {
    const k = dkey(d); if (k < first) break;
    const s = dayStat(k);
    if (s.total) { if (s.done === s.total) n++; else if (i > 0) break; }
    d = addDays(d, -1);
  }
  return n;
}

/* ---------------- Rendering ---------------- */
function render() {
  if (drag) { drag.stale = true; return; } // đang kéo thả: vẽ lại sau khi thả
  const v = $('#view');
  document.documentElement.lang = prefs.lang;
  renderNav();
  v.innerHTML = BRAND + (tab === 'profile' ? '' : installHint()) + VIEWS[tab]();
  if (sheet && sheet.type === 'detail') renderSheet();
  lastRenderedDay = dkey(today());
}
function switchTab(nt) {
  if (nt === tab) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  tab = nt; prefs.tab = nt; savePrefs();
  history.replaceState(history.state, '', '#' + nt);
  render(); window.scrollTo(0, 0);
  const v = $('#view'); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
}
function renderNav() {
  $('#tabbar').innerHTML = ['home', 'habits', 'routines', 'profile'].map(k =>
    `<button class="tab${k === tab ? ' active' : ''}" data-act="tab" data-tab="${k}" aria-current="${k === tab ? 'page' : 'false'}">${IC[k]}<span>${t('tab_' + k)}</span></button>`).join('');
}
const BRAND = `<header class="brand"><img src="icons/icon-128.png" alt="" width="34" height="34"><span class="brand-name"><span class="bk">MidK</span><span class="gr">Habit</span></span></header>`;
const styleVars = h => `--c:${h.color};--tint:${tint(h.color)}`;

function heatmap(h, weeks = 7) {
  const td = today(), tk = dkey(td);
  const end = addDays(startOfWeek(td), 6), start = addDays(end, -(weeks * 7 - 1));
  let s = '';
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i), k = dkey(d);
    if (d > td) { s += '<i class="fut"></i>'; continue; }
    const c = count(h.id, k), r = c / h.target;
    const lv = c <= 0 ? 0 : r >= 1 ? 4 : r >= 0.66 ? 3 : r >= 0.33 ? 2 : 1;
    s += `<i class="l${lv}${k === tk ? ' td' : ''}"></i>`;
  }
  return `<div class="hm">${s}</div>`;
}
function weekDots(h) {
  const ws = startOfWeek(today()), tk = dkey(today());
  let s = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), k = dkey(d), dow = d.getDay();
    const cls = isDone(h, k) ? 'done' : h.days[dow] ? 'on' : '';
    s += `<span class="dot ${cls}${k === tk ? ' now' : ''}">${dayShort(dow)}</span>`;
  }
  return `<div class="dots">${s}</div>`;
}
function checkBtn(h, k) {
  const c = count(h.id, k), done = c >= h.target, rest = !isSched(h, parseKey(k));
  let label;
  if (done) label = `${IC.check}${t('done')}`;
  else if (rest && c === 0) label = `${IC.plus}${t('rest')}`;
  else if (h.target > 1 && c > 0) label = `${IC.plus}<span class="cnt big">${c}/${h.target}</span>`; // có nút trừ bên cạnh: chỉ hiện số để không tràn
  else label = `${IC.plus}${t('checkIn')}${h.target > 1 ? ` <span class="cnt">${c}/${h.target}</span>` : ''}`;
  const minus = h.target > 1 && c > 0 && !done ? `<button class="minus" data-act="minus" data-id="${h.id}" data-date="${k}" aria-label="-1">${IC.minus}</button>` : '';
  return `<div class="checkrow">${minus}<button class="btn-check${done ? ' is-done' : ''}${rest ? ' rest' : ''}" data-act="check" data-id="${h.id}" data-date="${k}" aria-label="${done ? t('done') : t('checkIn')}${h.target > 1 ? ` ${c}/${h.target}` : ''}">${label}</button></div>`;
}
function habitCard(h) {
  const tk = dkey(today());
  return `<article class="card hcard" style="${styleVars(h)}">
    <div class="heat" data-act="stats" data-id="${h.id}" role="button" aria-label="${esc(h.name)}">${heatmap(h)}</div>
    <div class="hside">
      <div class="htitle"><span class="emo">${esc(h.emoji)}</span><span class="nm">${esc(h.name)}</span></div>
      ${h.target > 1 ? `<div class="hsub">${esc(t('perDay', h.target, h.unit))}</div>` : ''}
      <div class="hicons">
        ${habits().length > 1 ? `<button class="ic grip" data-drag="${h.id}" aria-label="${t('dragSort')}" title="${t('dragSort')}">${IC.grip}</button>` : ''}
        <button class="ic" data-act="stats" data-id="${h.id}" aria-label="Stats">${IC.chart}</button>
        <button class="ic" data-act="edit" data-id="${h.id}" aria-label="${t('edit')}">${IC.edit}</button>
      </div>
      ${weekDots(h)}
      ${checkBtn(h, tk)}
    </div>
  </article>`;
}
function emptyState() {
  return `<div class="card empty">
    <div class="big">🌱</div><h3>${t('emptyTitle')}</h3><p>${t('emptyText')}</p>
    <div class="chips">${SUGGEST.map((s, i) => `<button class="chip" data-act="suggest" data-i="${i}">${s.e} ${esc(s[prefs.lang] || s.en)}</button>`).join('')}</div>
  </div>`;
}
function createRow() {
  return `<button class="card create" data-act="new"><span class="plus">${IC.plus}</span>${t('createHabit')}<span class="chev">${IC.chevR}</span></button>`;
}

/* Hàng thói quen gọn (Home / Routines) */
function habitRow(h, k) {
  const d = parseKey(k), c = count(h.id, k), done = c >= h.target;
  const sched = isSched(h, d), future = k > dkey(today());
  const p = Math.round(clamp(c / h.target, 0, 1) * 100);
  const sub = [t('r_' + h.routine)];
  if (h.target > 1) sub.push(`${c}/${h.target} ${h.unit || t('timesUnit')}`);
  if (h.reminder) sub.push('⏰ ' + h.reminder);
  if (!sched) sub.push(t('notScheduled'));
  const inner = done ? IC.check : h.target > 1 ? `<small>${c}/${h.target}</small>` : '';
  return `<div class="hrow${!sched && !done ? ' off' : ''}" style="${styleVars(h)}">
    <div class="bubble">${esc(h.emoji)}</div>
    <div class="txt" data-act="stats" data-id="${h.id}"><b>${esc(h.name)}</b><small>${esc(sub.join(' · '))}</small></div>
    ${h.target > 1 && c > 0 && !future ? `<button class="tick-minus" data-act="minus" data-id="${h.id}" data-date="${k}" aria-label="-1">${IC.minus}</button>` : ''}
    <button class="tick${done ? ' full' : ''}" style="--p:${p}" data-act="check" data-id="${h.id}" data-date="${k}" ${future ? 'disabled' : ''} aria-label="${t('checkIn')}">${inner}</button>
  </div>`;
}
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Dòng nhắc cài app khi đang mở trong trình duyệt (chưa cài)
function installHint() {
  if (prefs.hideInstall || isStandalone()) return '';
  const how = installEvt
    ? `<button class="btn primary sm" data-act="install">${IC.download}${t('installBtn')}</button>`
    : `<small>${isIOS() ? t('hintIos') : t('hintOther')}</small>`;
  return `<div class="install-hint">${IC.phone}<div class="ih-body"><b>${t('hintTitle')}</b>${how}</div>
    <button class="ih-x" data-act="hide-install" aria-label="${t('close')}">${IC.x}</button></div>`;
}
function dueBanner() {
  const now = new Date(), hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`, tk = dkey(today());
  const due = habits().filter(h => h.reminder && h.reminder <= hm && isSched(h, today()) && !isDone(h, tk));
  if (!due.length) return '';
  return `<div class="due">${IC.alarm}<span>${t('dueNow')} ${due.map(h => esc(h.emoji + ' ' + h.name)).join(', ')}</span></div>`;
}

const VIEWS = {
  habits() {
    const hs = habits(), tk = dkey(today());
    const doneToday = hs.filter(h => isDone(h, tk)).length;
    return `<div class="stack">
      <div class="top-grid">
        <section class="card pad hero">
          <h1>${t('myHabits')}</h1><p>${t('tagline')}</p>
          <div class="hero-stats">
            <div><b class="c-blue">${hs.length}</b><span>${t('totalHabits')}</span></div>
            <div><b class="c-green">${doneToday}</b><span>${t('completedToday')}</span></div>
          </div>
        </section>
        ${createRow()}
      </div>
      ${hs.length ? `<div class="hgrid">${hs.map(habitCard).join('')}</div>` : emptyState()}
    </div>`;
  },

  home() {
    const now = new Date(), hr = now.getHours();
    const greet = hr < 11 ? 'g_morning' : hr < 14 ? 'g_noon' : hr < 18 ? 'g_afternoon' : 'g_evening';
    const tk = dkey(today()), sel = parseKey(homeDate), isToday = homeDate === tk;
    const st = dayStat(homeDate), pct = st.total ? Math.round(st.done / st.total * 100) : 0;
    const C = 2 * Math.PI * 42;
    const ws = startOfWeek(sel), we = addDays(ws, 6);
    const wr = (() => { let s = 0, o = 0; for (let d = ws; d <= today() && d <= we; d = addDays(d, 1)) { const x = dayStat(dkey(d)); s += x.total; o += x.done; } return s ? Math.round(o / s * 100) : 0; })();
    let week = '';
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i), k = dkey(d), s = dayStat(k), p = s.total ? Math.round(s.done / s.total * 100) : 0;
      week += `<button class="wd${k === homeDate ? ' sel' : ''}${k === tk ? ' is-today' : ''}" data-act="sel-date" data-date="${k}">
        <span>${dayShort(d.getDay())}</span><span class="num">${d.getDate()}</span><span class="mini" style="--p:${k > tk ? 0 : p}"></span></button>`;
    }
    const all = habits();
    const list = all.filter(h => h.c <= homeDate || count(h.id, homeDate) > 0);
    const sched = list.filter(h => isSched(h, sel)), other = list.filter(h => !isSched(h, sel));
    const weekLabel = dkey(ws) === dkey(startOfWeek(today())) ? t('thisWeek')
      : `${fmtDate(ws, { day: 'numeric', month: 'short' })} – ${fmtDate(we, { day: 'numeric', month: 'short' })}`;
    const name = prefs.name.trim();
    return `<div class="stack">
      <header class="home-head">
        <div><h1>${t(greet)}${name ? ', ' + esc(name.split(' ').slice(-1)[0]) : ''} 👋</h1><p>${fmtDate(now, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
        <button class="avatar" data-act="tab" data-tab="profile" aria-label="${t('tab_profile')}">${esc(firstGrapheme(name) || '🙂')}</button>
      </header>
      ${dueBanner()}
      <div class="top-grid">
        <section class="card progress-card">
          <div class="ring"><svg viewBox="0 0 100 100"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fgc" cx="50" cy="50" r="42" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/></svg><div class="lbl">${pct}%</div></div>
          <div class="pc-info">
            <h2>${isToday ? t('todayProgress') : `${t('dayProgress')} ${fmtDate(sel, { day: 'numeric', month: 'numeric' })}`}</h2>
            <p>${t('ofHabits', st.done, st.total)}</p>
            <div class="pills"><span class="pill fire">${IC.flame}${perfectStreak()} ${t('perfectStreak')}</span><span class="pill">${IC.cal}${wr}% ${t('weekRate')}</span></div>
          </div>
        </section>
        <section class="card week-card">
          <div class="week-nav"><button data-act="week" data-dir="-1" aria-label="prev">${IC.chevL}</button><b>${weekLabel}</b><button data-act="week" data-dir="1" aria-label="next">${IC.chevR}</button></div>
          <div class="week">${week}</div>
        </section>
      </div>
      <div class="section-title">${isToday ? t('today') : fmtDate(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      ${!all.length ? emptyState() : (sched.length + other.length) === 0 ? `<p class="muted" style="margin:4px">${t('nothingDay')}</p>` : ''}
      ${homeDate > tk ? `<p class="muted" style="margin:0 4px">${t('futureDay')}</p>` : ''}
      <div class="rows two">${sched.map(h => habitRow(h, homeDate)).join('')}</div>
      ${other.length ? `<div class="section-title">${t('notScheduled')}</div><div class="rows two">${other.map(h => habitRow(h, homeDate)).join('')}</div>` : ''}
    </div>`;
  },

  routines() {
    const tk = dkey(today()), td = today(), hr = new Date().getHours();
    const cur = hr >= 5 && hr < 11 ? 'morning' : hr >= 11 && hr < 17 ? 'afternoon' : hr >= 17 && hr < 23 ? 'evening' : '';
    const hs = habits();
    const groups = ROUTINES.map(r => {
      const list = hs.filter(h => h.routine === r).sort((a, b) => (a.reminder || '99').localeCompare(b.reminder || '99'));
      if (!list.length) return '';
      const sched = list.filter(h => isSched(h, td)), rest = list.filter(h => !isSched(h, td));
      const done = sched.filter(h => isDone(h, tk)).length, pct = sched.length ? done / sched.length * 100 : 0;
      return `<section class="card rcard">
        <div class="rhead"><div class="remo">${ROUTINE_EMO[r]}</div><div><b>${t('r_' + r)}${r === cur ? `<span class="now-tag">${t('now')}</span>` : ''}</b><small>${t('rt_' + r)}</small></div><span class="count">${done}/${sched.length}</span></div>
        <div class="bar-line"><span style="width:${pct}%"></span></div>
        <div class="rows">${sched.map(h => habitRow(h, tk)).join('')}${rest.map(h => habitRow(h, tk)).join('')}</div>
      </section>`;
    }).filter(Boolean);
    return `<div class="stack">
      <section class="card pad hero"><h1>${t('routinesTitle')}</h1><p style="margin-bottom:0">${t('routinesSub')}</p></section>
      ${dueBanner()}
      ${hs.length ? `<div class="rgrid">${groups.join('')}</div><p class="note" style="text-align:center">${t('routineHint')}</p>` : emptyState()}
    </div>`;
  },

  profile() {
    const hs = habits();
    let total = 0; const days = new Set(); let best = 0;
    for (const h of hs) {
      const l = data.logs[h.id] || {};
      for (const k in l) if (l[k][0] > 0) { total += l[k][0]; days.add(k); }
      best = Math.max(best, streaks(h).best);
    }
    const standalone = isStandalone(), ios = isIOS();
    const name = prefs.name.trim();
    const notifOk = 'Notification' in window;
    return `<div class="stack">
      <section class="card pad prof">
        <div class="avatar">${esc(firstGrapheme(name) || '🙂')}</div>
        <div style="flex:1;min-width:0"><input id="pname" value="${esc(name)}" placeholder="${t('yourName')}" maxlength="40" aria-label="${t('yourName')}"><small>${t('since', fmtDate(parseKey(prefs.since), { day: 'numeric', month: 'long', year: 'numeric' }))}</small></div>
      </section>
      <div class="tiles">
        <div class="tile"><b class="c-blue">${hs.length}</b><small>${t('habitsCount')}</small></div>
        <div class="tile"><b class="c-green">${total}</b><small>${t('totalCheckins')}</small></div>
        <div class="tile"><b>${days.size}</b><small>${t('activeDays')}</small></div>
        <div class="tile"><b style="color:#f97316">${best}</b><small>${t('bestStreak')}</small></div>
      </div>
      <div class="pgrid">
        <div class="stack">
          <section class="card pad">
            <h3>${t('settings')}</h3>
            <div class="set-row"><span>${t('language')}</span><div class="seg">
              <button class="${prefs.lang === 'vi' ? 'on' : ''}" data-act="pref" data-k="lang" data-v="vi">Tiếng Việt</button>
              <button class="${prefs.lang === 'en' ? 'on' : ''}" data-act="pref" data-k="lang" data-v="en">English</button></div></div>
            <div class="set-row"><span>${t('theme')}</span><div class="seg">
              ${['auto', 'light', 'dark'].map(v => `<button class="${prefs.theme === v ? 'on' : ''}" data-act="pref" data-k="theme" data-v="${v}">${t('th_' + v)}</button>`).join('')}</div></div>
            <div class="set-row"><span>${t('weekStart')}</span><div class="seg">
              <button class="${prefs.weekStart === 1 ? 'on' : ''}" data-act="pref" data-k="weekStart" data-v="1">${t('mon')}</button>
              <button class="${prefs.weekStart === 0 ? 'on' : ''}" data-act="pref" data-k="weekStart" data-v="0">${t('sun')}</button></div></div>
            <div class="set-row"><span>${t('reminders')}</span><label class="switch"><input type="checkbox" id="notify" ${prefs.notify && notifOk && Notification.permission === 'granted' ? 'checked' : ''} ${notifOk ? '' : 'disabled'}><span></span></label></div>
            <p class="note">${notifOk ? t('remindersNote') : t('notifyUnsupported')}</p>
          </section>
          <section class="card pad">
            <h3>${IC.phone}${t('install')}</h3>
            ${standalone ? `<p class="note">${t('installedOk')}</p>`
              : installEvt ? `<button class="btn primary block" data-act="install" style="margin-top:8px">${IC.download}${t('installBtn')}</button>`
              : `<p class="note">${ios ? t('iosInstall') : t('otherInstall')}</p>`}
          </section>
        </div>
        <div class="stack">
          <section class="card pad" id="sync-card">${syncCardHTML()}</section>
          <section class="card pad">
            <h3>${t('data')}</h3>
            <div class="btns" style="margin-top:10px">
              <button class="btn" data-act="export">${IC.download}${t('export')}</button>
              <button class="btn" data-act="import">${IC.upload}${t('import')}</button>
              <button class="btn danger" data-act="reset">${IC.trash}${t('reset')}</button>
            </div>
          </section>
        </div>
      </div>
      <p class="foot">MidKHabit v${APP_VERSION}</p>
    </div>`;
  },
};

function syncCardHTML() {
  const s = syncState;
  if (!syncCfg.token) {
    return `<h3>${IC.cloud}${t('sync')}</h3>
      <p class="note">${t('syncDesc')}</p>
      <div class="field" style="margin:14px 0 10px"><label for="tok">${t('token')}</label>
        <input class="input" id="tok" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_… / github_pat_…"></div>
      <button class="btn primary block" data-act="sync-connect">${IC.sync}${t('connect')}</button>
      <p class="note" style="margin-top:12px">${t('tokenSteps')}</p>
      <p class="note"><a href="https://github.com/settings/tokens/new?scopes=gist&description=Habit%20Planner" target="_blank" rel="noopener">${t('createToken')}</a></p>`;
  }
  let msg;
  if (!navigator.onLine) msg = t('s_offline');
  else if (s.s === 'syncing') msg = t('s_syncing');
  else if (s.s === 'error') msg = t('s_error', s.msg);
  else if (syncCfg.last) msg = t('s_ok', fmtDate(new Date(syncCfg.last), { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' }));
  else msg = t('s_idle');
  return `<h3>${IC.cloud}${t('sync')}</h3>
    <div class="sync-status ${navigator.onLine ? s.s : ''}">${esc(msg)}</div>
    <div class="btns">
      <button class="btn primary" data-act="sync-now" ${s.s === 'syncing' ? 'disabled' : ''}>${IC.sync}${t('syncNow')}</button>
      <button class="btn danger" data-act="sync-off">${t('disconnect')}</button>
    </div>
    ${syncCfg.gistId ? `<p class="note" style="margin-top:12px"><a href="https://gist.github.com/${esc(syncCfg.gistId)}" target="_blank" rel="noopener">${t('openGist')}</a></p>` : ''}`;
}
function setSync(s, msg = '') {
  syncState = { s, msg };
  const el = $('#sync-card'); if (el) el.innerHTML = syncCardHTML();
}

/* ---------------- Sheets ---------------- */
function openSheet(s) {
  const wasOpen = !!sheet && !!$('#sheet-root .sheet-wrap:not(.closing)');
  sheet = s;
  if (!wasOpen) history.pushState({ sheet: 1 }, '');
  renderSheet(!wasOpen);
}
function closeSheet(fromPop) {
  if (!sheet) return;
  sheet = null;
  const wrap = $('#sheet-root .sheet-wrap');
  if (wrap) wrap.classList.add('closing');
  setTimeout(() => { if (!sheet) $('#sheet-root').innerHTML = ''; }, 200);
  document.body.classList.remove('noscroll');
  if (!fromPop && history.state && history.state.sheet) history.back();
}
function renderSheet(first) {
  const root = $('#sheet-root');
  const body = sheet.type === 'edit' ? sheetEdit() : sheetDetail();
  const existing = root.querySelector('.sheet-wrap:not(.closing)');
  if (first || !existing) {
    root.innerHTML = `<div class="sheet-wrap"><div class="overlay" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sheet-body">${body}</div></div></div>`;
    document.body.classList.add('noscroll');
  } else {
    const sc = existing.querySelector('.sheet').scrollTop;
    existing.querySelector('.sheet-body').innerHTML = body;
    if (sheet.keepScroll) existing.querySelector('.sheet').scrollTop = sc; else existing.querySelector('.sheet').scrollTop = 0;
  }
  sheet.keepScroll = true;
}

const emoBtn = cur => e => `<button type="button" data-act="emoji" data-e="${e}" class="${e === cur ? 'sel' : ''}">${e}</button>`;
function editorPreview() {
  const form = $('#hform'), pk = form && form.querySelector('.emo-pick'); if (!pk) return;
  const c = (form.querySelector('[name=color]:checked') || {}).value || COLORS[0];
  pk.style.setProperty('--c', c); pk.style.setProperty('--tint', tint(c));
}
function sheetEdit() {
  const ex = sheet.id ? byId(sheet.id) : null;
  const h = ex || Object.assign({ name: '', emoji: '💧', color: COLORS[0], days: [true, true, true, true, true, true, true], target: 1, unit: '', routine: 'anytime', reminder: '' }, sheet.draft || {});
  const wo = weekOrder();
  return `<form id="hform" autocomplete="off">
    <div class="sheet-head"><h2>${ex ? t('editHabit') : t('newHabit')}</h2><button type="button" class="xbtn" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>
    <div class="field"><label for="f-name">${t('name')}</label><input class="input" id="f-name" name="name" maxlength="40" value="${esc(h.name)}" placeholder="${t('namePh')}" ${ex ? '' : 'autofocus'}></div>
    <div class="field"><span class="lab">${t('icon')}</span>
      <div class="emo-pick" style="${styleVars(h)}"><input class="input" name="emoji" id="f-emoji" value="${esc(h.emoji)}" maxlength="16" aria-label="${t('icon')}" enterkeyhint="done">
      <div class="emo-grid">${EMOJIS.map(emoBtn(h.emoji)).join('')}</div></div>
      <div class="emo-more" id="emo-more" ${EMOJIS.includes(h.emoji) ? 'hidden' : ''}>${EMOJIS_MORE.map(emoBtn(h.emoji)).join('')}</div>
      <div class="emo-tools">
        <button type="button" class="chip-btn" data-act="emo-more" aria-expanded="${!EMOJIS.includes(h.emoji)}">${EMOJIS.includes(h.emoji) ? t('moreIcons') : t('lessIcons')}</button>
        <button type="button" class="chip-btn" data-act="emo-type">⌨️ ${t('typeEmoji')}</button>
      </div>
      <p class="note">${t('iconHint')}</p></div>
    <div class="field"><span class="lab">${t('color')}</span>
      <div class="swatches">${COLORS.map(c => `<label style="--sw:${c}"><input type="radio" name="color" value="${c}" ${c.toLowerCase() === h.color.toLowerCase() ? 'checked' : ''} aria-label="${c}"></label>`).join('')}${(() => {
        const custom = !COLORS.some(c => c.toLowerCase() === h.color.toLowerCase());
        return `<label class="sw-custom${custom ? ' has' : ''}" style="--sw:${custom ? h.color : '#888888'}" title="${t('customColor')}">
          <input type="radio" name="color" id="f-color-r" value="${custom ? h.color : '#888888'}" ${custom ? 'checked' : ''} aria-label="${t('customColor')}">
          <input type="color" id="f-color" value="${custom ? h.color : '#3b7ff5'}" aria-label="${t('customColor')}"></label>`;
      })()}</div></div>
    <div class="field"><span class="lab">${t('repeat')}</span>
      <div class="daychips">${wo.map(i => `<label><input type="checkbox" name="d${i}" ${h.days[i] ? 'checked' : ''}><span>${dayShort(i)}</span></label>`).join('')}</div>
      <div class="presets"><button type="button" data-act="days" data-v="1111111">${t('everyday')}</button><button type="button" data-act="days" data-v="0111110">${t('weekdays')}</button><button type="button" data-act="days" data-v="1000001">${t('weekends')}</button></div></div>
    <div class="field"><span class="lab">${t('goal')}</span>
      <div class="stepper"><button type="button" class="sbtn" data-act="step" data-d="-1">−</button><input class="input num" name="target" id="f-target" type="number" inputmode="numeric" min="1" max="99" value="${h.target}"><button type="button" class="sbtn" data-act="step" data-d="1">+</button>
      <input class="input" name="unit" maxlength="20" value="${esc(h.unit)}" placeholder="${t('unitPh')}"></div></div>
    <div class="field"><span class="lab">${t('routine')}</span>
      <div class="seg">${ROUTINES.map(r => `<label><input type="radio" name="routine" value="${r}" ${h.routine === r ? 'checked' : ''}><span>${ROUTINE_EMO[r]}<span class="sr">${t('r_' + r)}</span></span></label>`).join('')}</div>
      <small class="muted" id="routine-name">${t('r_' + h.routine)}</small></div>
    <div class="field"><label for="f-rem">${t('reminder')}</label>
      <div class="row2"><input class="input" type="time" id="f-rem" name="reminder" value="${esc(h.reminder)}"><button type="button" class="btn" data-act="clear-rem">${t('clear')}</button></div></div>
    <div class="form-actions">
      <button type="submit" class="btn primary big block">${ex ? t('save') : t('create')}</button>
      ${ex ? `<button type="button" class="btn danger block" data-act="delete" data-id="${ex.id}">${IC.trash}${t('del')}</button>` : ''}
    </div>
  </form>`;
}

function sheetDetail() {
  const h = byId(sheet.id);
  if (!h || h.del) { setTimeout(() => closeSheet(), 0); return ''; }
  const td = today(), tk = dkey(td);
  const st = streaks(h), r30 = rate(h, addDays(td, -29), td);
  let doneDays = 0; const l = data.logs[h.id] || {};
  for (const k in l) if (l[k][0] >= h.target) doneDays++;
  // Lịch tháng
  const m = sheet.month || new Date(td.getFullYear(), td.getMonth(), 1);
  const first = new Date(m.getFullYear(), m.getMonth(), 1), dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() - prefs.weekStart + 7) % 7;
  let cal = weekOrder().map(i => `<span class="wh">${dayShort(i)}</span>`).join('');
  for (let i = 0; i < lead; i++) cal += '<span class="cd blank"></span>';
  for (let day = 1; day <= dim; day++) {
    const d = new Date(m.getFullYear(), m.getMonth(), day), k = dkey(d), c = count(h.id, k);
    const cls = ['cd'];
    if (isSched(h, d)) cls.push('sch');
    if (c >= h.target) cls.push('full'); else if (c > 0) cls.push('part');
    if (k === tk) cls.push('today');
    if (k > tk) cls.push('fut');
    cal += `<button class="${cls.join(' ')}" data-act="cal-day" data-date="${k}" ${k > tk ? 'disabled' : ''} aria-label="${k}">${day}</button>`;
  }
  // 12 tuần
  const ws = startOfWeek(td); let bars = '', bx = '';
  for (let w = 11; w >= 0; w--) {
    const s = addDays(ws, -7 * w), e = addDays(s, 6);
    const r = rate(h, s, e < td ? e : td);
    bars += `<div class="b" title="${dkey(s)}"><span style="--h:${r == null ? 0 : Math.round(r * 100)}%"></span></div>`;
    bx += `<span>${w % 3 === 0 ? `${s.getDate()}/${s.getMonth() + 1}` : ''}</span>`;
  }
  const nextDisabled = m.getFullYear() === td.getFullYear() && m.getMonth() === td.getMonth();
  return `<div style="${styleVars(h)}">
    <div class="sheet-head"><div class="dhead" style="flex:1;min-width:0"><div class="bubble">${esc(h.emoji)}</div><div style="min-width:0"><h2>${esc(h.name)}</h2><small>${esc(t('perDay', h.target, h.unit))} · ${t('r_' + h.routine)}${h.reminder ? ' · ⏰ ' + h.reminder : ''}</small></div></div>
      <button class="xbtn" data-act="edit" data-id="${h.id}" aria-label="${t('edit')}">${IC.edit}</button>
      <button class="xbtn" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>
    <div class="tiles">
      <div class="tile"><b style="color:#f97316">${st.cur}</b><small>${t('curStreak')}</small></div>
      <div class="tile"><b>${st.best}</b><small>${t('best')}</small></div>
      <div class="tile"><b style="color:var(--c)">${r30 == null ? '–' : Math.round(r30 * 100) + '%'}</b><small>${t('rate30')}</small></div>
      <div class="tile"><b>${doneDays}</b><small>${t('daysDone')}</small></div>
    </div>
    <div class="dsec">
      <div class="dsec-head"><b class="cap">${fmtDate(m, { month: 'long', year: 'numeric' })}</b><div class="navs"><button data-act="cal-nav" data-d="-1" aria-label="prev">${IC.chevL}</button><button data-act="cal-nav" data-d="1" ${nextDisabled ? 'disabled style="opacity:.35"' : ''} aria-label="next">${IC.chevR}</button></div></div>
      <div class="cal">${cal}</div>
      <p class="hint">${t('tapHint')}</p>
    </div>
    <div class="dsec">
      <div class="dsec-head"><b>${t('weekly')}</b></div>
      <div class="bars">${bars}</div><div class="bars-x">${bx}</div>
    </div>
  </div>`;
}

/* ---------------- Actions ---------------- */
function doCheck(id, k, el) {
  const h = byId(id); if (!h) return;
  if (k > dkey(today())) return;
  const c = count(id, k);
  const before = dayStat(dkey(today()));
  if (c >= h.target) {
    setCount(id, k, 0); vibrate(8);
    toast(t('unchecked'), () => setCount(id, k, c));
  } else {
    setCount(id, k, c + 1); vibrate(15);
    if (c + 1 >= h.target) {
      const after = dayStat(dkey(today()));
      if (k === dkey(today()) && after.total && after.done === after.total && before.done < before.total) { confetti(); toast(t('allDone')); }
      else toast(t('checked', h.name), () => setCount(id, k, c));
    }
  }
  popEl(el, id, k);
}
function popEl(el, id, k) {
  const sel = `[data-act="check"][data-id="${id}"][data-date="${k}"]`;
  const tgt = (el && el.closest('.sheet') ? $('#sheet-root ' + sel) : $('#view ' + sel)) || $(sel);
  if (tgt) { tgt.classList.remove('pop'); void tgt.offsetWidth; tgt.classList.add('pop'); }
}
function doMinus(id, k) {
  const c = count(id, k); if (c > 0) { setCount(id, k, c - 1); vibrate(8); }
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  let s = '';
  for (let i = 0; i < 36; i++) {
    const a = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 220;
    s += `<i style="background:${COLORS[i % COLORS.length]};--x:${Math.cos(a) * dist}px;--y:${Math.sin(a) * dist + 160}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 80}ms"></i>`;
  }
  box.innerHTML = s; document.body.appendChild(box);
  setTimeout(() => box.remove(), 1400);
}
function toast(msg, undo, label) {
  const el = $('#toast');
  toastUndo = undo || null;
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-act="undo">${label || t('undo')}</button>` : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.remove('show'); toastUndo = null; }, undo ? 4500 : 2600);
}

function saveHabit(form) {
  const f = new FormData(form);
  const name = String(f.get('name') || '').trim();
  if (!name) { toast(t('needName')); form.querySelector('[name=name]').focus(); return; }
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => f.get('d' + i) === 'on');
  if (!days.some(Boolean)) { toast(t('needDay')); return; }
  const obj = {
    name, emoji: firstGrapheme(String(f.get('emoji') || '')) || '✅', color: f.get('color') || COLORS[0], days,
    target: clamp(parseInt(f.get('target'), 10) || 1, 1, 99), unit: String(f.get('unit') || '').trim().slice(0, 20),
    routine: ROUTINES.includes(f.get('routine')) ? f.get('routine') : 'anytime',
    reminder: /^\d\d:\d\d$/.test(f.get('reminder') || '') ? f.get('reminder') : '', u: Date.now(),
  };
  const isNew = !sheet.id;
  if (!isNew) Object.assign(byId(sheet.id), obj);
  else data.habits.push(Object.assign({ id: uid(), c: dkey(today()), o: Date.now(), del: false }, obj));
  closeSheet();
  commit(); scheduleReminders();
  toast(isNew ? t('created') : t('saved'));
}
function deleteHabit(id) {
  const h = byId(id); if (!h) return;
  if (!confirm(t('deleteConfirm', h.name))) return;
  h.del = true; h.u = Date.now();
  closeSheet(); commit(); scheduleReminders();
  toast(t('deleted'), () => { h.del = false; h.u = Date.now(); commit(); scheduleReminders(); });
}
function setPref(k, v) {
  if (k === 'weekStart') v = Number(v);
  prefs[k] = v; savePrefs();
  if (k === 'theme') applyTheme();
  render();
}
function applyTheme() {
  const th = prefs.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : prefs.theme;
  document.documentElement.dataset.theme = th;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#000000' : '#eceef3';
}

function exportFile() {
  const blob = new Blob([JSON.stringify(exportData(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `midkhabit-${dkey(today())}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(t('exported'));
}
async function importFile(file) {
  try {
    const obj = JSON.parse(await file.text());
    if (!obj || !Array.isArray(obj.habits)) throw new Error('bad');
    data = merge(data, normalize(obj)).data;
    commit(); scheduleReminders(); toast(t('imported'));
  } catch { toast(t('importErr')); }
}
function resetAll() {
  if (!confirm(t('resetConfirm'))) return;
  const now = Date.now();
  data.habits.forEach(h => { h.del = true; h.u = now; });
  for (const hid in data.logs) for (const k in data.logs[hid]) data.logs[hid][k] = [0, now];
  commit(); scheduleReminders(); toast(t('cleared'));
}

/* ---------------- Merge & Sync ---------------- */
function merge(a, b) {
  let localChanged = false, remoteChanged = false;
  const am = new Map(a.habits.map(h => [h.id, h])), bm = new Map(b.habits.map(h => [h.id, h]));
  const habitsOut = [];
  for (const id of new Set([...am.keys(), ...bm.keys()])) {
    const x = am.get(id), y = bm.get(id);
    if (x && !y) { habitsOut.push(x); remoteChanged = true; }
    else if (!x && y) { habitsOut.push(y); localChanged = true; }
    else if (y.u > x.u) { habitsOut.push(y); localChanged = true; }
    else { habitsOut.push(x); if (x.u > y.u) remoteChanged = true; }
  }
  const logs = {};
  for (const hid of new Set([...Object.keys(a.logs), ...Object.keys(b.logs)])) {
    const la = a.logs[hid] || {}, lb = b.logs[hid] || {}, out = (logs[hid] = {});
    for (const k of new Set([...Object.keys(la), ...Object.keys(lb)])) {
      const x = la[k], y = lb[k];
      if (x && !y) { out[k] = x; remoteChanged = true; }
      else if (!x && y) { out[k] = y; localChanged = true; }
      else if (y[1] > x[1]) { out[k] = y; if (y[0] !== x[0]) localChanged = true; }
      else { out[k] = x; if (x[1] > y[1]) remoteChanged = true; }
    }
  }
  return { data: { habits: habitsOut, logs }, localChanged, remoteChanged };
}

let syncing = false, syncAgain = false, syncTimer = null;
function scheduleSync(delay = 1500) {
  if (!syncCfg.token) return;
  clearTimeout(syncTimer); syncTimer = setTimeout(runSync, delay);
}
async function gh(path, opts = {}) {
  const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${syncCfg.token}` };
  if (opts.body) headers['Content-Type'] = 'application/json';
  const r = await fetch(GH + path, Object.assign({ cache: 'no-store' }, opts, { headers }));
  if (!r.ok) {
    const e = new Error(r.status === 401 || r.status === 403 ? t('errToken') : `GitHub ${r.status}`);
    e.status = r.status; throw e;
  }
  return r.status === 204 ? null : r.json();
}
async function findGist() {
  for (let page = 1; page <= 10; page++) {
    const list = await gh(`/gists?per_page=100&page=${page}`);
    const g = list.find(x => x.files && x.files[GIST_FILE]);
    if (g) return g.id;
    if (list.length < 100) break;
  }
  return '';
}
async function pullGist() {
  const g = await gh(`/gists/${syncCfg.gistId}`);
  const f = g.files && g.files[GIST_FILE];
  if (!f) return null;
  let txt = f.content;
  if (f.truncated && f.raw_url) txt = await (await fetch(f.raw_url, { cache: 'no-store' })).text();
  return JSON.parse(txt || '{}');
}
const pushGist = () => gh(`/gists/${syncCfg.gistId}`, { method: 'PATCH', body: JSON.stringify({ files: { [GIST_FILE]: { content: JSON.stringify(exportData()) } } }) });

async function runSync() {
  if (!syncCfg.token) return;
  if (!navigator.onLine) { setSync('idle'); return; }
  if (syncing) { syncAgain = true; return; }
  syncing = true; setSync('syncing');
  try {
    if (!syncCfg.gistId) { syncCfg.gistId = await findGist(); saveSync(); }
    if (!syncCfg.gistId) {
      const g = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: 'MidKHabit data — do not edit manually', public: false, files: { [GIST_FILE]: { content: JSON.stringify(exportData()) } } }) });
      syncCfg.gistId = g.id; saveSync();
    } else {
      const remote = normalize(await pullGist());
      const m = merge(data, remote);
      if (m.localChanged) { data = m.data; saveData(); render(); scheduleReminders(); }
      else data = m.data;
      if (m.remoteChanged) await pushGist();
    }
    syncCfg.last = Date.now(); saveSync(); setSync('ok');
  } catch (e) {
    console.warn('sync', e);
    if (e.status === 404) { syncCfg.gistId = ''; saveSync(); }
    setSync('error', e.message || String(e));
  } finally {
    syncing = false;
    if (syncAgain) { syncAgain = false; runSync(); }
  }
}
async function connectSync() {
  const inp = $('#tok'); const tok = (inp && inp.value || '').trim();
  if (!tok) { inp && inp.focus(); return; }
  syncCfg = { token: tok, gistId: '', last: 0 }; saveSync();
  await runSync();
  if (syncState.s === 'error') {
    const msg = syncState.msg;
    syncCfg = { token: '', gistId: '', last: 0 }; saveSync();
    setSync('off'); toast(msg);
  } else toast(t('connected'));
}

/* ---------------- Reminders ---------------- */
let remTimers = [];
function scheduleReminders() {
  remTimers.forEach(clearTimeout); remTimers = [];
  if (!prefs.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = new Date();
  for (const h of habits()) {
    if (!h.reminder || !isSched(h, today())) continue;
    const [hh, mm] = h.reminder.split(':').map(Number);
    const at = new Date(); at.setHours(hh, mm, 0, 0);
    const ms = at - now;
    if (ms > 0) remTimers.push(setTimeout(() => fireReminder(h.id), ms));
  }
}
async function fireReminder(id) {
  const h = byId(id);
  if (!h || h.del || isDone(h, dkey(today()))) return;
  const title = `${h.emoji} ${h.name}`, opts = { body: t('reminderBody'), icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'hp-' + h.id };
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) reg.showNotification(title, opts); else new Notification(title, opts);
  } catch (e) { console.warn(e); }
  if (tab === 'home' || tab === 'routines') render();
}
async function toggleNotify(on) {
  if (!('Notification' in window)) { toast(t('notifyUnsupported')); return; }
  if (on) {
    const p = await Notification.requestPermission();
    prefs.notify = p === 'granted';
    if (!prefs.notify) toast(t('notifyDenied'));
  } else prefs.notify = false;
  savePrefs(); scheduleReminders(); render();
}

/* ---------------- Events ---------------- */
/* ---------------- Kéo thả sắp xếp ---------------- */
let drag = null;
// Đặt thói quen vào vị trí idx. Chỉ đổi thứ tự của đúng thói quen đó (nếu được) để đồng bộ ít xung đột.
function moveHabit(id, idx) {
  const h = byId(id), list = habits().filter(x => x.id !== id);
  if (!h) return;
  idx = clamp(idx, 0, list.length);
  const prev = list[idx - 1], next = list[idx], now = Date.now();
  const o = !prev && !next ? h.o : !prev ? next.o - 1000 : !next ? prev.o + 1 : (prev.o + next.o) / 2;
  if ((!prev || o > prev.o) && (!next || o < next.o)) { h.o = o; h.u = now; }
  else {
    list.splice(idx, 0, h);
    list.forEach((x, i) => { x.o = now - (list.length - i) * 1000; x.u = now; });
  }
}
function dragPlace() {
  const { card, x, y, startX, startY, left, top } = drag;
  drag.dx = x + scrollX - startX - (card.offsetLeft - left);
  drag.dy = y + scrollY - startY - (card.offsetTop - top);
  card.style.transform = `translate(${drag.dx}px, ${drag.dy}px) scale(1.03)`;
}
function dragUpdate() {
  dragPlace();
  const { card, grid } = drag, cards = [...grid.children], from = cards.indexOf(card);
  const cx = card.offsetLeft + drag.dx + card.offsetWidth / 2, cy = card.offsetTop + drag.dy + card.offsetHeight / 2;
  const oneCol = grid.offsetWidth < card.offsetWidth * 1.5, half = card.offsetHeight / 2; // 1 cột: mép thẻ qua giữa thẻ kế bên là đổi chỗ
  let to = from;
  cards.forEach((c, i) => {
    if (c === card) return;
    const mid = c.offsetTop + c.offsetHeight / 2;
    if (oneCol) { if (i > from && cy + half > mid) to = Math.max(to, i); else if (i < from && cy - half < mid) to = Math.min(to, i); }
    else if (Math.abs(cx - c.offsetLeft - c.offsetWidth / 2) < c.offsetWidth * .4 && Math.abs(cy - mid) < c.offsetHeight * .4) to = i;
  });
  if (to === from) return;
  // Chỉ di chuyển các thẻ khác, không gỡ thẻ đang kéo khỏi trang (nếu gỡ sẽ mất cảm ứng trên điện thoại)
  const moved = to > from ? cards.slice(from + 1, to + 1) : cards.slice(to, from);
  const before = moved.map(c => c.getBoundingClientRect());
  if (to > from) moved.forEach(c => grid.insertBefore(c, card)); else card.after(...moved);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  moved.forEach((c, i) => {
    if (c._flip) c._flip.cancel();
    if (calm) return;
    const r = c.getBoundingClientRect();
    c._flip = c.animate([{ transform: `translate(${before[i].left - r.left}px, ${before[i].top - r.top}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
  });
  vibrate(8); dragPlace();
}
function dragScroll() {
  if (!drag) return;
  const up = 90 - drag.y, down = drag.y - (innerHeight - 130);
  const v = up > 0 ? -Math.min(up / 6, 14) : down > 0 ? Math.min(down / 6, 14) : 0;
  if (v) { const y0 = scrollY; window.scrollBy(0, v); if (scrollY !== y0) dragUpdate(); }
  drag.raf = requestAnimationFrame(dragScroll);
}
function dragEnd(save) {
  const d = drag; if (!d) return;
  drag = null; cancelAnimationFrame(d.raf);
  document.body.classList.remove('dragging');
  const to = [...d.grid.children].indexOf(d.card);
  if (save && to !== d.from) { moveHabit(d.id, to); commit(); }
  else if (!save || d.stale) render();
  else { d.card.classList.remove('lifted'); d.card.style.transform = ''; }
}
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-drag]');
  if (!g || drag || e.button !== 0) return;
  e.preventDefault(); g.focus({ preventScroll: true });
  const card = g.closest('.hcard'), grid = card.parentElement;
  drag = {
    id: g.dataset.drag, pid: e.pointerId, card, grid, from: [...grid.children].indexOf(card),
    x: e.clientX, y: e.clientY, startX: e.clientX + scrollX, startY: e.clientY + scrollY,
    left: card.offsetLeft, top: card.offsetTop, dx: 0, dy: 0, stale: false,
  };
  try { g.setPointerCapture(e.pointerId); } catch {}
  card.classList.add('lifted'); document.body.classList.add('dragging');
  vibrate(12); dragPlace(); drag.raf = requestAnimationFrame(dragScroll);
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  drag.x = e.clientX; drag.y = e.clientY; dragUpdate();
});
document.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.pid) dragEnd(true); });
document.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.pid) dragEnd(false); });
document.addEventListener('keydown', e => {
  if (drag) { if (e.key === 'Escape') dragEnd(false); return; }
  const g = e.target.closest && e.target.closest('[data-drag]');
  const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
  if (!g || !step) return;
  e.preventDefault();
  const id = g.dataset.drag, list = habits(), i = list.findIndex(h => h.id === id), to = i + step;
  if (to < 0 || to >= list.length) return;
  moveHabit(id, to); commit();
  const n = document.querySelector(`[data-drag="${id}"]`); if (n) { n.focus(); n.closest('.hcard').scrollIntoView({ block: 'nearest' }); }
});

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case 'tab': switchTab(el.dataset.tab); break;
    case 'check': doCheck(id, el.dataset.date, el); break;
    case 'minus': doMinus(id, el.dataset.date); break;
    case 'stats': openSheet({ type: 'detail', id }); break;
    case 'edit': openSheet({ type: 'edit', id }); break;
    case 'new': openSheet({ type: 'edit' }); break;
    case 'suggest': {
      const s = SUGGEST[+el.dataset.i];
      openSheet({ type: 'edit', draft: { name: s[prefs.lang] || s.en, emoji: s.e, color: s.c, target: s.n, unit: (prefs.lang === 'vi' ? s.uv : s.ue) || '', routine: s.r } });
      break;
    }
    case 'close': closeSheet(); break;
    case 'undo': if (toastUndo) { const u = toastUndo; toastUndo = null; u(); $('#toast').classList.remove('show'); } break;
    case 'sel-date': homeDate = el.dataset.date; render(); break;
    case 'week': {
      const d = addDays(parseKey(homeDate), 7 * +el.dataset.dir);
      homeDate = dkey(startOfWeek(d)) === dkey(startOfWeek(today())) ? dkey(today()) : dkey(d);
      render(); break;
    }
    case 'cal-nav': {
      const m = sheet.month || new Date(today().getFullYear(), today().getMonth(), 1);
      sheet.month = new Date(m.getFullYear(), m.getMonth() + +el.dataset.d, 1); renderSheet(); break;
    }
    case 'cal-day': {
      const h = byId(sheet.id), k = el.dataset.date, c = count(h.id, k);
      if (k > dkey(today())) break;
      setCount(h.id, k, h.target === 1 ? (c >= 1 ? 0 : 1) : (c >= h.target ? 0 : c + 1)); vibrate(10);
      break;
    }
    case 'emoji': {
      const f = $('#f-emoji'); f.value = el.dataset.e;
      document.querySelectorAll('#hform [data-act=emoji].sel').forEach(b => b.classList.remove('sel')); el.classList.add('sel');
      break;
    }
    case 'emo-more': {
      const m = $('#emo-more'), open = m.hidden;
      m.hidden = !open; el.textContent = open ? t('lessIcons') : t('moreIcons'); el.setAttribute('aria-expanded', open);
      break;
    }
    case 'emo-type': { const f = $('#f-emoji'); f.focus(); f.select(); break; }
    case 'days': {
      const v = el.dataset.v; // chỉ số theo getDay(): CN=0
      for (let i = 0; i < 7; i++) { const cb = $(`#hform [name=d${i}]`); if (cb) cb.checked = v[i] === '1'; }
      break;
    }
    case 'step': { const f = $('#f-target'); f.value = clamp((parseInt(f.value, 10) || 1) + +el.dataset.d, 1, 99); break; }
    case 'clear-rem': $('#f-rem').value = ''; break;
    case 'delete': deleteHabit(id); break;
    case 'pref': setPref(el.dataset.k, el.dataset.v); break;
    case 'sync-connect': connectSync(); break;
    case 'sync-now': runSync(); break;
    case 'sync-off':
      if (confirm(t('disconnectConfirm'))) { syncCfg = { token: '', gistId: '', last: 0 }; saveSync(); syncState = { s: 'off', msg: '' }; render(); }
      break;
    case 'export': exportFile(); break;
    case 'import': $('#import-file').click(); break;
    case 'reset': resetAll(); break;
    case 'hide-install': prefs.hideInstall = true; savePrefs(); render(); break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); } break;
  }
});
document.addEventListener('submit', e => { if (e.target.id === 'hform') { e.preventDefault(); saveHabit(e.target); } });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'pname') { prefs.name = el.value.trim().slice(0, 40); savePrefs(); render(); }
  else if (el.id === 'notify') toggleNotify(el.checked);
  else if (el.id === 'import-file' && el.files[0]) { importFile(el.files[0]); el.value = ''; }
  else if (el.name === 'color') editorPreview();
  else if (el.name === 'routine' && $('#routine-name')) $('#routine-name').textContent = t('r_' + el.value);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'f-emoji') document.querySelectorAll('#hform [data-act=emoji].sel').forEach(b => b.classList.remove('sel'));
  if (el.id === 'f-color') {
    // Màu tự chọn: gán vào nút radio "Màu khác" và chọn nó
    const r = $('#f-color-r'), lab = el.parentElement;
    r.value = el.value; r.checked = true; lab.style.setProperty('--sw', el.value); lab.classList.add('has');
    editorPreview();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && sheet) closeSheet();
  if (e.key === 'Enter' && e.target.id === 'tok') connectSync();
  if (e.key === 'Enter' && e.target.id === 'pname') e.target.blur();
});
window.addEventListener('popstate', () => { if (sheet) closeSheet(true); });
window.addEventListener('hashchange', () => {
  const h = location.hash.slice(1);
  if (VIEWS[h] && h !== tab) switchTab(h);
});
window.addEventListener('online', () => { scheduleSync(200); if (tab === 'profile') render(); });
window.addEventListener('offline', () => { if (tab === 'profile') render(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (lastRenderedDay !== dkey(today())) { homeDate = dkey(today()); render(); scheduleReminders(); }
    scheduleSync(300);
  } else if (syncCfg.token) { clearTimeout(syncTimer); runSync(); }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (prefs.theme === 'auto') applyTheme(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });

// Tự làm mới khi sang ngày mới & cập nhật banner nhắc mỗi phút
setInterval(() => {
  if (lastRenderedDay !== dkey(today())) { homeDate = dkey(today()); render(); scheduleReminders(); }
  else if ((tab === 'home' || tab === 'routines') && !sheet) render();
}, 60000);

/* ---------------- Service worker ---------------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw && nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) toast(t('newVersion'), () => location.reload(), t('reload'));
        });
      });
    }).catch(e => console.warn('SW', e));
  });
}

/* ---------------- Boot ---------------- */
applyTheme();
if (!readJSON(K_PREFS)) savePrefs();
history.replaceState(history.state && history.state.sheet ? null : history.state, '', '#' + tab);
render();
scheduleReminders();
scheduleSync(400);
})();
