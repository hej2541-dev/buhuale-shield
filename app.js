/* ==========================================================================
   不滑了｜YouTube / Shorts 自主護盾 — Client-side Interactive PWA Logic
   100% local processing (no backend, no uploads). Supports Google Takeout
   watch-history.json import with honest count-based analytics.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'buhuale_shield_state_v2';
  const BREATH_DURATION_SEC = 60;
  const RANGE_LABELS = {
    '30d': '最近 30 天',
    '90d': '最近 90 天',
    'all': '全部'
  };

  const FILTER_CATEGORIES = [
    { id: '美妝穿搭', icon: 'face_retouching_natural', keywords: ['美妝', '穿搭', '彩妝', '唇釉', '底妝', '顯瘦', '妝容', '偽素顏', '護膚', 'makeup', 'fashion', 'ootd'] },
    { id: '兒童內容', icon: 'child_care', keywords: ['兒童', '卡通', '兒歌', '黏土', '寶寶', '動畫', '小恐龍', '玩具故事', 'kids', 'cartoon', 'nursery'] },
    { id: '帶貨開箱', icon: 'shopping_bag', keywords: ['帶貨', '開箱', '限時', '搶購', '禮包', '盲盒', '團購', '下單', '好物', '平價', 'unbox', 'unboxing', 'haul'] },
    { id: '深夜高刺激影片', icon: 'bolt', keywords: ['深夜', '凌晨', '宵夜', '吃播', '驚悚', '高能', '電音', '恐怖', '反轉', '刺激', '爆辣', 'mukbang', 'horror', 'asmr'] },
    { id: '挑戰惡搞', icon: 'celebration', keywords: ['挑戰', '惡搞', '整人', '懲罰', '憋笑', 'prank', 'challenge'] }
  ];

  // Embedded fallback matching sample_data.json (ensures offline & file:// open work identically)
  const FALLBACK_DATA = {
    meta: {
      appName: '不滑了｜YouTube / Shorts 自主護盾',
      userProfile: '12–15 歲青少年自主調節基準資料（預設範例）',
      weekRange: '2026/12/20 – 2026/12/26',
      platform: 'YouTube / YouTube Shorts',
      sleepDelayRiskMinutes: 58,
      lateNightThreshold: '23:00',
      weekdayAvgMinutes: 68,
      weekendAvgMinutes: 115,
      weekendDiffMinutes: 47,
      totalWeeklyMinutes: 570,
      totalLateNightMinutes: 51,
      lateNightNightsCount: 3,
      defaultStreakDays: 4,
      defaultDailyLimitMinutes: 75
    },
    dailyLogs: [
      { date: '2026-12-20', dayLabel: '週一', totalMinutes: 64, lateNightMinutes: 15, isWeekend: false, challengeDone: false },
      { date: '2026-12-21', dayLabel: '週二', totalMinutes: 72, lateNightMinutes: 22, isWeekend: false, challengeDone: false },
      { date: '2026-12-22', dayLabel: '週三', totalMinutes: 68, lateNightMinutes: 14, isWeekend: false, challengeDone: false },
      { date: '2026-12-23', dayLabel: '週四', totalMinutes: 66, lateNightMinutes: 0, isWeekend: false, challengeDone: true },
      { date: '2026-12-24', dayLabel: '週五', totalMinutes: 70, lateNightMinutes: 0, isWeekend: false, challengeDone: true },
      { date: '2026-12-25', dayLabel: '週六', totalMinutes: 118, lateNightMinutes: 0, isWeekend: true, challengeDone: true },
      { date: '2026-12-26', dayLabel: '週日', totalMinutes: 112, lateNightMinutes: 0, isWeekend: true, challengeDone: true }
    ],
    categorySummary: [
      { category: '美妝穿搭', minutes: 142, filterable: true, color: '#C04A4A' },
      { category: '帶貨開箱', minutes: 118, filterable: true, color: '#D99B38' },
      { category: '挑戰惡搞', minutes: 104, filterable: true, color: '#8E5A5A' },
      { category: '深夜高刺激影片', minutes: 86, filterable: true, color: '#1D3557' },
      { category: '學習與音樂', minutes: 68, filterable: false, color: '#1E7F7F' },
      { category: '兒童內容', minutes: 52, filterable: true, color: '#6E7979' }
    ],
    watchHistory: [
      { id: 'w01', date: '2026-12-26', dayLabel: '週日', time: '16:20', after23: false, title: '3 分鐘學會 Lo-fi 木吉他和弦轉換 #shorts', creator: 'Guitar Notes TW', titleUrl: 'https://www.youtube.com/shorts/demo001', category: '學習與音樂', hashtags: ['#shorts', '#音樂學習', '#吉他練習'], durationMinutes: 18 },
      { id: 'w02', date: '2026-12-26', dayLabel: '週日', time: '15:05', after23: false, title: '冬季顯瘦穿搭 5 套平價示範 #shorts', creator: 'Momo Style Daily', titleUrl: 'https://www.youtube.com/shorts/demo002', category: '美妝穿搭', hashtags: ['#shorts', '#穿搭', '#美妝穿搭'], durationMinutes: 24 },
      { id: 'w03', date: '2026-12-25', dayLabel: '週六', time: '21:15', after23: false, title: '超狂盲盒限時開箱！最後一件竟然中隱藏版', creator: '開箱日常 Lab', titleUrl: 'https://www.youtube.com/watch?v=demo003', category: '帶貨開箱', hashtags: ['#開箱', '#限時搶購', '#盲盒'], durationMinutes: 29 },
      { id: 'w04', date: '2026-12-25', dayLabel: '週六', time: '19:40', after23: false, title: '校園 10 秒憋笑挑戰，最後一個太狠了 #shorts', creator: 'Prank Crew', titleUrl: 'https://www.youtube.com/shorts/demo004', category: '挑戰惡搞', hashtags: ['#shorts', '#挑戰', '#惡搞'], durationMinutes: 26 },
      { id: 'w05', date: '2026-12-24', dayLabel: '週五', time: '20:10', after23: false, title: '段考物理必背公式動畫記憶法', creator: 'Study Spark 理科教室', titleUrl: 'https://www.youtube.com/watch?v=demo005', category: '學習與音樂', hashtags: ['#讀書筆記', '#物理', '#國中'], durationMinutes: 22 },
      { id: 'w06', date: '2026-12-24', dayLabel: '週五', time: '18:30', after23: false, title: '開架唇釉 6 色黃皮實測無濾鏡', creator: 'Lip Lab 美妝筆記', titleUrl: 'https://www.youtube.com/watch?v=demo006', category: '美妝穿搭', hashtags: ['#美妝', '#唇釉試色'], durationMinutes: 20 },
      { id: 'w07', date: '2026-12-23', dayLabel: '週四', time: '21:45', after23: false, title: '超可愛兒童卡通黏土故事合集', creator: 'Kid Clay Studio', titleUrl: 'https://www.youtube.com/watch?v=demo007', category: '兒童內容', hashtags: ['#兒童卡通', '#手作'], durationMinutes: 16 },
      { id: 'w08', date: '2026-12-22', dayLabel: '週三', time: '23:18', after23: true, title: '深夜極限爆吃辣火雞麵 ASMR 宵夜吃播 #shorts', creator: 'Midnight Bite', titleUrl: 'https://www.youtube.com/shorts/demo008', category: '深夜高刺激影片', hashtags: ['#shorts', '#宵夜吃播', '#深夜'], durationMinutes: 14 },
      { id: 'w09', date: '2026-12-22', dayLabel: '週三', time: '19:20', after23: false, title: '夜市百元神奇小物帶貨開箱實測', creator: '好物快開箱', titleUrl: 'https://www.youtube.com/watch?v=demo009', category: '帶貨開箱', hashtags: ['#開箱', '#帶貨', '#好物推薦'], durationMinutes: 21 },
      { id: 'w10', date: '2026-12-21', dayLabel: '週二', time: '23:32', after23: true, title: '15 秒反轉都市傳說驚悚音效版 #shorts', creator: 'Twist Zone', titleUrl: 'https://www.youtube.com/shorts/demo010', category: '深夜高刺激影片', hashtags: ['#shorts', '#深夜高刺激', '#反轉'], durationMinutes: 22 },
      { id: 'w11', date: '2026-12-21', dayLabel: '週二', time: '18:55', after23: false, title: '雙人默契接歌懲罰大挑戰', creator: 'Fun Duo 雙人組', titleUrl: 'https://www.youtube.com/watch?v=demo011', category: '挑戰惡搞', hashtags: ['#挑戰惡搞', '#接歌'], durationMinutes: 19 },
      { id: 'w12', date: '2026-12-20', dayLabel: '週一', time: '23:12', after23: true, title: '快節奏電音霓虹視覺衝擊合集 #shorts', creator: 'Neon Pulse', titleUrl: 'https://www.youtube.com/shorts/demo012', category: '深夜高刺激影片', hashtags: ['#shorts', '#深夜', '#電音'], durationMinutes: 15 },
      { id: 'w13', date: '2026-12-20', dayLabel: '週一', time: '17:45', after23: false, title: '英文單字詞根速記 5 分鐘挑戰', creator: 'Eng Bites', titleUrl: 'https://www.youtube.com/watch?v=demo013', category: '學習與音樂', hashtags: ['#英文學習', '#會考'], durationMinutes: 14 },
      { id: 'w14', date: '2026-12-20', dayLabel: '週一', time: '16:30', after23: false, title: '早八偽素顏 5 分鐘快速底妝教學', creator: 'Daily Glow 美妝', titleUrl: 'https://www.youtube.com/watch?v=demo014', category: '美妝穿搭', hashtags: ['#美妝', '#偽素顏', '#穿搭'], durationMinutes: 17 }
    ],
    sampleFeedVideos: [
      { id: 'f01', creator: '好物快開箱', title: '直播限定！99 元超狂手機殼大禮包開箱實測 #shorts', category: '帶貨開箱', hashtags: ['#shorts', '#開箱', '#限時搶購'], durationLabel: '0:48', views: '18.4 萬', accentTheme: 'amber' },
      { id: 'f02', creator: 'Momo Style Daily', title: '韓系秋冬氛圍感妝容與百搭針織穿搭', category: '美妝穿搭', hashtags: ['#美妝', '#穿搭', '#冬季妝容'], durationLabel: '0:55', views: '12.6 萬', accentTheme: 'rose' },
      { id: 'f03', creator: 'Midnight Bite', title: '凌晨 1 點爆辣起司麵雙倍音效宵夜吃播 #shorts', category: '深夜高刺激影片', hashtags: ['#shorts', '#宵夜吃播', '#深夜'], durationLabel: '1:02', views: '24.1 萬', accentTheme: 'navy' },
      { id: 'f04', creator: 'Study Spark 理科教室', title: '3 分鐘搞懂牛頓三大運動定律生活圖解', category: '學習與音樂', hashtags: ['#物理', '#讀書筆記', '#國中'], durationLabel: '3:12', views: '6.2 萬', accentTheme: 'teal' },
      { id: 'f05', creator: 'Prank Crew', title: '整人挑戰！假裝打翻珍奶看同學 10 秒反應 #shorts', category: '挑戰惡搞', hashtags: ['#shorts', '#挑戰', '#惡搞'], durationLabel: '0:36', views: '31.5 萬', accentTheme: 'plum' },
      { id: 'f06', creator: 'Kid Clay Studio', title: '會唱歌的小恐龍睡前卡通動畫兒歌', category: '兒童內容', hashtags: ['#兒童卡通', '#兒歌', '#動畫'], durationLabel: '2:15', views: '9.8 萬', accentTheme: 'slate' },
      { id: 'f07', creator: 'Guitar Notes TW', title: '睡前放鬆木吉他指彈：雨聲與和弦循環', category: '學習與音樂', hashtags: ['#吉他', '#輕音樂', '#放鬆'], durationLabel: '4:20', views: '4.5 萬', accentTheme: 'teal' },
      { id: 'f08', creator: '開箱日常 Lab', title: '超便宜文具組開箱，居然能抽到隱藏款？ #shorts', category: '學習與音樂', hashtags: ['#shorts', '#開箱', '#文具'], durationLabel: '0:42', views: '7.9 萬', accentTheme: 'amber' }
    ]
  };

  const DEFAULT_STATE = {
    blacklistedCategories: ['美妝穿搭', '帶貨開箱', '深夜高刺激影片'],
    customKeywords: ['#開箱', '#限時搶購', '#宵夜吃播'],
    dailyLimitMinutes: 75,
    dailyVideoGoal: 20,
    bedtime: '23:00',
    checkInDates: [],
    lastChallengeAt: null
  };

  const WEEKDAY_LABELS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];

  let appData = FALLBACK_DATA;
  let state = loadState();
  let dataMode = 'default';   // 'default' | 'takeout'
  let takeoutRange = '90d';   // '30d' | '90d' | 'all'
  let takeoutRawParsed = null; // { allValidRecords, totalRawCount, skippedCount, timeZoneLabel }
  let takeoutData = null;     // summarized view for current takeoutRange
  let currentSampleIndex = 0;
  let categoryChart = null;
  let trendChart = null;
  let breathTimerId = null;
  let breathRemainingSec = BREATH_DURATION_SEC;

  // ========================================================================
  // State Persistence (Real local check-ins, starts at 0 days)
  // ========================================================================
  function formatLocalYMD(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function sanitizeCheckInDates(arr) {
    if (!Array.isArray(arr)) return [];
    const unique = new Set();
    arr.forEach((d) => {
      if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) unique.add(d);
    });
    return Array.from(unique).sort();
  }

  function computeCheckInStreak(dates) {
    const set = new Set(sanitizeCheckInDates(dates));
    if (set.size === 0) return 0;

    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    const todayStr = formatLocalYMD(cursor);

    // If user hasn't checked in today, allow streak to continue from yesterday
    if (!set.has(todayStr)) {
      cursor.setDate(cursor.getDate() - 1);
      if (!set.has(formatLocalYMD(cursor))) return 0;
    }

    let streak = 0;
    while (set.has(formatLocalYMD(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function hasCheckedInToday() {
    return state.checkInDates.includes(formatLocalYMD(new Date()));
  }

  function getCurrentStreak() {
    return computeCheckInStreak(state.checkInDates);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaultState();
      const parsed = JSON.parse(raw);
      return {
        blacklistedCategories: Array.isArray(parsed.blacklistedCategories)
          ? parsed.blacklistedCategories
          : [...DEFAULT_STATE.blacklistedCategories],
        customKeywords: Array.isArray(parsed.customKeywords)
          ? parsed.customKeywords
          : [...DEFAULT_STATE.customKeywords],
        dailyLimitMinutes: clampNumber(parsed.dailyLimitMinutes, 30, 150, DEFAULT_STATE.dailyLimitMinutes),
        dailyVideoGoal: clampNumber(parsed.dailyVideoGoal, 5, 60, DEFAULT_STATE.dailyVideoGoal),
        bedtime: typeof parsed.bedtime === 'string' && /^\d{2}:\d{2}$/.test(parsed.bedtime)
          ? parsed.bedtime
          : DEFAULT_STATE.bedtime,
        checkInDates: sanitizeCheckInDates(parsed.checkInDates),
        lastChallengeAt: typeof parsed.lastChallengeAt === 'string' ? parsed.lastChallengeAt : null
      };
    } catch (_err) {
      return cloneDefaultState();
    }
  }

  function cloneDefaultState() {
    return {
      blacklistedCategories: [...DEFAULT_STATE.blacklistedCategories],
      customKeywords: [...DEFAULT_STATE.customKeywords],
      dailyLimitMinutes: DEFAULT_STATE.dailyLimitMinutes,
      dailyVideoGoal: DEFAULT_STATE.dailyVideoGoal,
      bedtime: DEFAULT_STATE.bedtime,
      checkInDates: [],
      lastChallengeAt: null
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function clampNumber(val, min, max, fallback) {
    const n = Number(val);
    if (Number.isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMMSS(totalSec) {
    const safe = Math.max(0, Math.floor(totalSec));
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function formatDateSlash(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}/${m}/${d}`;
  }

  function formatTimeHM(dateObj) {
    const hh = String(dateObj.getHours()).padStart(2, '0');
    const mm = String(dateObj.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function formatNowLabel() {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${mm}/${dd} ${formatTimeHM(now)}`;
  }

  function calcPct(numerator, denominator) {
    if (!denominator || numerator <= 0) {
      return { raw: 0, text: '0%' };
    }
    const raw = (numerator / denominator) * 100;
    if (raw > 0 && raw < 1) {
      const oneDec = Math.round(raw * 10) / 10;
      if (oneDec === 0) return { raw, text: '<0.1%' };
      if (oneDec >= 1) return { raw, text: '1%' };
      return { raw, text: `${oneDec.toFixed(1)}%` };
    }
    return { raw, text: `${Math.round(raw)}%` };
  }

  function getBrowserTimeZoneLabel() {
    let tzName = '';
    try {
      tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (_err) {
      tzName = '';
    }
    const offsetMin = -new Date().getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const absMin = Math.abs(offsetMin);
    const hrs = Math.floor(absMin / 60);
    const mins = absMin % 60;
    const utcStr = mins === 0
      ? `UTC${sign}${hrs}`
      : `UTC${sign}${hrs}:${String(mins).padStart(2, '0')}`;
    return tzName ? `${tzName}（${utcStr}）` : utcStr;
  }

  // ========================================================================
  // Google Takeout YouTube History Parser (100% client-side, local timezone)
  // ========================================================================
  function cleanTakeoutTitle(rawTitle) {
    if (typeof rawTitle !== 'string') return '';
    return rawTitle
      .replace(/^Watched\s+/i, '')
      .replace(/^觀看了\s*/, '')
      .trim();
  }

  function isRemovedOrInvalidEntry(entry, cleanedTitle) {
    const rawTitle = typeof entry.title === 'string' ? entry.title.trim() : '';
    const titleUrl = typeof entry.titleUrl === 'string' ? entry.titleUrl.trim() : '';

    // Strictly require a non-empty titleUrl
    if (!titleUrl) return true;

    // Strictly exclude searches and Viewed entries
    if (/^(Searched for\s+|搜尋了\s*|Viewed\s+)/i.test(rawTitle)) return true;
    if (titleUrl.toLowerCase().includes('/results?search_query=')) return true;

    if (!cleanedTitle) return true;
    const lower = cleanedTitle.toLowerCase();
    if (lower.startsWith('http://') || lower.startsWith('https://')) return true;
    const removedPhrases = [
      'a video that has been removed',
      'deleted video',
      'private video',
      '已移除的影片',
      '已刪除的影片',
      '私人影片',
      '無法播放的影片'
    ];
    if (removedPhrases.some((p) => lower.includes(p))) return true;
    // Skip ad entries where details indicate "From Google Ads"
    if (Array.isArray(entry.details) && entry.details.some((d) => typeof d?.name === 'string' && d.name.toLowerCase().includes('google ads'))) {
      return true;
    }
    return false;
  }

  function parseGoogleTakeout(rawJson) {
    if (!Array.isArray(rawJson)) {
      throw new Error('JSON 格式不符：Google Takeout 的 watch-history.json 應為紀錄陣列（[...]）。');
    }

    const parsedValid = [];
    let skippedCount = 0;

    for (let i = 0; i < rawJson.length; i += 1) {
      const entry = rawJson[i];
      if (!entry || typeof entry !== 'object') {
        skippedCount += 1;
        continue;
      }

      const cleanedTitle = cleanTakeoutTitle(entry.title);
      if (isRemovedOrInvalidEntry(entry, cleanedTitle)) {
        skippedCount += 1;
        continue;
      }

      const timeVal = entry.time ? new Date(entry.time) : null;
      if (!timeVal || Number.isNaN(timeVal.getTime())) {
        skippedCount += 1;
        continue;
      }

      const titleUrl = entry.titleUrl.trim();
      const channel = (Array.isArray(entry.subtitles) && entry.subtitles[0] && typeof entry.subtitles[0].name === 'string' && entry.subtitles[0].name.trim())
        ? entry.subtitles[0].name.trim()
        : '未知頻道';

      // Strictly use browser local timezone methods (never getUTCHours)
      const hour = timeVal.getHours();
      const isLateNight = hour >= 23 || hour < 5; // 23:00–05:00 local time
      const jsDay = timeVal.getDay(); // 0=Sun..6=Sat
      const dayIndex = jsDay === 0 ? 6 : jsDay - 1; // 0=Mon..6=Sun
      const isWeekend = jsDay === 0 || jsDay === 6;

      const lowerTitle = cleanedTitle.toLowerCase();
      const lowerUrl = titleUrl.toLowerCase();
      const isSuspectedShorts = lowerUrl.includes('/shorts/') || lowerTitle.includes('#shorts') || /\bshorts\b/.test(lowerTitle);

      parsedValid.push({
        id: `yt_${i}`,
        title: cleanedTitle,
        creator: channel,
        titleUrl,
        timeObj: timeVal,
        timestampMs: timeVal.getTime(),
        date: formatDateSlash(timeVal),
        time: formatTimeHM(timeVal),
        dayIndex,
        dayLabel: WEEKDAY_LABELS[dayIndex],
        isWeekend,
        isLateNight,
        isSuspectedShorts
      });
    }

    if (parsedValid.length === 0) {
      throw new Error('找不到有效的 YouTube 觀看紀錄（已排除搜尋、Viewed、無連結、已移除或格式不符的項目）。');
    }

    // Sort newest first; keep ALL valid records (no 1,000 hard cap)
    parsedValid.sort((a, b) => b.timestampMs - a.timestampMs);

    return {
      allValidRecords: parsedValid,
      totalRawCount: rawJson.length,
      skippedCount,
      timeZoneLabel: getBrowserTimeZoneLabel()
    };
  }

  function summarizeTakeoutRecords(parsedBundle, rangeKey) {
    const allRecords = parsedBundle.allValidRecords;
    const newestMs = allRecords[0].timestampMs;
    let windowed = allRecords;

    if (rangeKey === '30d') {
      const cutoffMs = newestMs - 30 * 24 * 60 * 60 * 1000;
      windowed = allRecords.filter((r) => r.timestampMs >= cutoffMs);
    } else if (rangeKey === '90d') {
      const cutoffMs = newestMs - 90 * 24 * 60 * 60 * 1000;
      windowed = allRecords.filter((r) => r.timestampMs >= cutoffMs);
    }

    const oldestMs = windowed[windowed.length - 1].timestampMs;
    const latestMs = windowed[0].timestampMs;
    const rangeLabel = `${formatDateSlash(new Date(oldestMs))} – ${formatDateSlash(new Date(latestMs))}`;

    const totalCount = windowed.length;
    const lateNightRecords = windowed.filter((r) => r.isLateNight);
    const lateNightCount = lateNightRecords.length;
    const shortsCount = windowed.filter((r) => r.isSuspectedShorts).length;
    const weekdayCount = windowed.filter((r) => !r.isWeekend).length;
    const weekendCount = windowed.filter((r) => r.isWeekend).length;

    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    const weekdayLateCounts = [0, 0, 0, 0, 0, 0, 0];
    const channelMap = new Map();

    windowed.forEach((r) => {
      weekdayCounts[r.dayIndex] += 1;
      if (r.isLateNight) weekdayLateCounts[r.dayIndex] += 1;
      channelMap.set(r.creator, (channelMap.get(r.creator) || 0) + 1);
    });

    const topChannels = Array.from(channelMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    return {
      rangeKey,
      rangeTitle: RANGE_LABELS[rangeKey] || '全部',
      records: windowed,
      lateNightRecords,
      totalRawCount: parsedBundle.totalRawCount,
      totalValidAllCount: allRecords.length,
      skippedCount: parsedBundle.skippedCount,
      timeZoneLabel: parsedBundle.timeZoneLabel,
      rangeLabel,
      totalCount,
      lateNightCount,
      shortsCount,
      weekdayCount,
      weekendCount,
      weekdayCounts,
      weekdayLateCounts,
      topChannels
    };
  }

  function applyTakeoutRange(rangeKey) {
    if (!takeoutRawParsed || !RANGE_LABELS[rangeKey]) return;
    takeoutRange = rangeKey;
    takeoutData = summarizeTakeoutRecords(takeoutRawParsed, takeoutRange);
    syncConnectionUI();
    renderAnalytics();
    renderQuickChannelBlock();
    renderHistoryBlacklistMatches();
    updateReadingDynamicText();
  }

  function handleTakeoutFileChange(event) {
    const file = event.target.files && event.target.files[0];
    const errEl = document.getElementById('import-error-banner');
    errEl.hidden = true;
    errEl.textContent = '';

    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').replace(/^\uFEFF/, '');
        const parsed = JSON.parse(text);
        takeoutRawParsed = parseGoogleTakeout(parsed);
        takeoutData = summarizeTakeoutRecords(takeoutRawParsed, takeoutRange);
        dataMode = 'takeout';
        syncConnectionUI();
        renderShieldPage();
        renderAnalytics();
        renderQuickChannelBlock();
        renderHistoryBlacklistMatches();
        updateReadingDynamicText();
      } catch (err) {
        errEl.textContent = `無法解析檔案：${err instanceof Error ? err.message : '請確認是否為 Google Takeout 匯出的 watch-history.json'}`;
        errEl.hidden = false;
      } finally {
        event.target.value = '';
      }
    };
    reader.onerror = () => {
      errEl.textContent = '讀取檔案失敗，請重試一次。';
      errEl.hidden = false;
      event.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  function revertToDefaultData() {
    dataMode = 'default';
    takeoutRawParsed = null;
    takeoutData = null;
    takeoutRange = '90d';
    document.getElementById('import-error-banner').hidden = true;
    syncConnectionUI();
    renderShieldPage();
    renderAnalytics();
    renderQuickChannelBlock();
    renderHistoryBlacklistMatches();
    updateReadingDynamicText();
  }

  function syncConnectionUI() {
    const pill = document.getElementById('header-status-pill');
    const pillIcon = document.getElementById('header-status-icon');
    const pillText = document.getElementById('header-status-text');
    const importBar = document.querySelector('.import-bar');
    const importIcon = document.getElementById('import-status-icon');
    const importTitle = document.getElementById('import-status-title');
    const importDesc = document.getElementById('import-status-desc');
    const importBtnLabel = document.getElementById('import-btn-label');
    const revertBtn = document.getElementById('revert-default-btn');
    const sampleBanner = document.getElementById('sample-mode-banner');
    const rangeSwitcher = document.getElementById('takeout-range-switcher');
    const validationCard = document.getElementById('validation-summary-card');
    const latePreviewCard = document.getElementById('late-night-preview-card');

    if (dataMode === 'takeout' && takeoutData) {
      pill.className = 'status-pill is-connected';
      pillIcon.textContent = 'verified_user';
      pillText.textContent = '已連接本機紀錄';
      importBar.classList.add('is-loaded');
      importIcon.textContent = 'check_circle';
      importTitle.textContent = `已載入本機 YouTube 紀錄（${takeoutData.totalCount} 筆）`;
      importDesc.textContent = `目前範圍：${takeoutData.rangeTitle} · 已略過 ${takeoutData.skippedCount} 筆搜尋／Viewed／無連結／無效項目。`;
      importBtnLabel.textContent = '重新匯入 (.json)';
      revertBtn.hidden = false;
      sampleBanner.hidden = true;
      rangeSwitcher.hidden = false;
      validationCard.hidden = false;
      latePreviewCard.hidden = false;

      rangeSwitcher.querySelectorAll('.range-tab').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.range === takeoutRange));
      });
    } else {
      pill.className = 'status-pill is-idle';
      pillIcon.textContent = 'cloud_off';
      pillText.textContent = '未匯入';
      importBar.classList.remove('is-loaded');
      importIcon.textContent = 'folder_open';
      importTitle.textContent = '尚未匯入本機紀錄';
      importDesc.innerHTML = '支援 Google Takeout 的 <code>watch-history.json</code>，資料僅於瀏覽器本機解析。';
      importBtnLabel.textContent = '匯入 YouTube 紀錄 (.json)';
      revertBtn.hidden = true;
      sampleBanner.hidden = false;
      rangeSwitcher.hidden = true;
      validationCard.hidden = true;
      latePreviewCard.hidden = true;
    }
  }

  // ========================================================================
  // Shared Blacklist Matching Engine
  // ========================================================================
  function detectCategoryFromText(text) {
    const lower = text.toLowerCase();
    for (const cat of FILTER_CATEGORIES) {
      if (cat.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
        return cat.id;
      }
    }
    return '學習與音樂';
  }

  function evaluateFeedVideo(video) {
    const combinedText = `${video.title || ''} ${video.tagsText || ''}`.toLowerCase();
    const resolvedCategory = (!video.selectedCategory || video.selectedCategory === 'AUTO')
      ? detectCategoryFromText(combinedText)
      : video.selectedCategory;

    const matchedRules = [];

    // 1. Check blacklisted category
    if (state.blacklistedCategories.includes(resolvedCategory)) {
      matchedRules.push(resolvedCategory);
    } else if (!video.selectedCategory || video.selectedCategory === 'AUTO') {
      FILTER_CATEGORIES.forEach((cat) => {
        if (state.blacklistedCategories.includes(cat.id) &&
            cat.keywords.some((kw) => combinedText.includes(kw.toLowerCase())) &&
            !matchedRules.includes(cat.id)) {
          matchedRules.push(cat.id);
        }
      });
    }

    // 2. Check custom keywords (match "#開箱" or bare "開箱")
    state.customKeywords.forEach((kw) => {
      const normalized = kw.trim().toLowerCase();
      if (!normalized) return;
      const bare = normalized.replace(/^#/, '');
      if (combinedText.includes(normalized) || (bare.length > 0 && combinedText.includes(bare))) {
        if (!matchedRules.includes(kw)) {
          matchedRules.push(kw);
        }
      }
    });

    return {
      allowed: matchedRules.length === 0,
      matchedRules,
      resolvedCategory
    };
  }

  function getActiveRecordsForMatching() {
    if (dataMode === 'takeout' && takeoutData) {
      return takeoutData.records.map((r) => ({
        title: r.title,
        creator: r.creator,
        timeLabel: `${r.date} ${r.time}`,
        isLateNight: r.isLateNight,
        isSuspectedShorts: r.isSuspectedShorts,
        tagsText: `${r.creator} ${r.titleUrl}`,
        selectedCategory: 'AUTO'
      }));
    }
    return (appData.watchHistory || []).map((r) => ({
      title: r.title,
      creator: r.creator,
      timeLabel: `${r.dayLabel} ${r.time}`,
      isLateNight: Boolean(r.after23),
      isSuspectedShorts: (r.titleUrl || '').toLowerCase().includes('/shorts/') || (r.title || '').toLowerCase().includes('#shorts'),
      tagsText: `${(r.hashtags || []).join(' ')} ${r.creator || ''}`,
      selectedCategory: r.category || 'AUTO'
    }));
  }

  function computeRecordBlacklistMatches() {
    const records = getActiveRecordsForMatching();
    const matched = [];
    const ruleCounts = new Map();

    records.forEach((rec) => {
      const verdict = evaluateFeedVideo({
        title: rec.title,
        tagsText: rec.tagsText,
        selectedCategory: rec.selectedCategory
      });
      if (!verdict.allowed) {
        matched.push({
          ...rec,
          matchedRules: verdict.matchedRules
        });
        verdict.matchedRules.forEach((rule) => {
          ruleCounts.set(rule, (ruleCounts.get(rule) || 0) + 1);
        });
      }
    });

    return {
      totalRecords: records.length,
      matchedCount: matched.length,
      matched,
      ruleBreakdown: Array.from(ruleCounts.entries()).sort((a, b) => b[1] - a[1])
    };
  }

  // ========================================================================
  // Data Loading
  // ========================================================================
  async function loadSampleData() {
    try {
      const resp = await fetch('./sample_data.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (json && json.meta && Array.isArray(json.dailyLogs) && Array.isArray(json.categorySummary)) {
        appData = json;
      }
    } catch (_err) {
      appData = FALLBACK_DATA;
    }
  }

  // ========================================================================
  // Navigation
  // ========================================================================
  function switchPage(pageId) {
    const views = {
      analytics: document.getElementById('page-analytics'),
      filter: document.getElementById('page-filter'),
      shield: document.getElementById('page-shield'),
      reading: document.getElementById('page-reading')
    };
    Object.keys(views).forEach((key) => {
      if (views[key]) views[key].hidden = key !== pageId;
    });

    document.querySelectorAll('.nav-item').forEach((btn) => {
      if (btn.dataset.nav === pageId) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    window.scrollTo({ top: 0, behavior: 'auto' });

    if (pageId === 'analytics') {
      renderAnalytics();
      if (categoryChart) categoryChart.resize();
      if (trendChart) trendChart.resize();
    } else if (pageId === 'filter') {
      renderQuickChannelBlock();
      renderHistoryBlacklistMatches();
    } else if (pageId === 'shield') {
      renderShieldPage();
    } else if (pageId === 'reading') {
      updateReadingDynamicText();
    }
  }

  // ========================================================================
  // Page 1: Analytics (Honest Dual-Mode Rendering)
  // ========================================================================
  function renderAnalytics() {
    if (dataMode === 'takeout' && takeoutData) {
      renderAnalyticsTakeout();
    } else {
      renderAnalyticsDefault();
    }
  }

  function renderAnalyticsDefault() {
    const meta = appData.meta;
    const weekdayLogs = appData.dailyLogs.filter((d) => !d.isWeekend);
    const overLimitWeekdays = weekdayLogs.filter((d) => d.totalMinutes > state.dailyLimitMinutes).length;

    document.getElementById('title-analytics').textContent = '本週觀看分析';
    document.getElementById('analytics-week-range').textContent = meta.weekRange;
    document.getElementById('analytics-source-label').textContent = '預設範例資料（未匯入本機紀錄）';

    // KPIs (minutes — baseline research profile)
    document.getElementById('kpi-1-label').textContent = '平日平均';
    document.getElementById('kpi-1-value').textContent = String(meta.weekdayAvgMinutes);
    document.getElementById('kpi-1-unit').textContent = '分鐘/日';
    document.getElementById('kpi-1-note').textContent = '週一至週五合計 340 分';

    document.getElementById('kpi-2-label').textContent = '週末平均';
    document.getElementById('kpi-2-wrap').className = 'kpi-value accent-amber';
    document.getElementById('kpi-2-value').textContent = String(meta.weekendAvgMinutes);
    document.getElementById('kpi-2-unit').textContent = '分鐘/日';
    document.getElementById('kpi-2-note').className = 'kpi-note up-warn';
    document.getElementById('kpi-2-note').textContent = `比平日多 +${meta.weekendDiffMinutes} 分鐘`;

    document.getElementById('kpi-3-label').textContent = '23:00 後觀看';
    document.getElementById('kpi-3-value').textContent = String(meta.totalLateNightMinutes);
    document.getElementById('kpi-3-unit').textContent = '分鐘/週';
    document.getElementById('kpi-3-note').textContent = `集中於 ${meta.lateNightNightsCount} 個平日深夜`;

    document.getElementById('kpi-4-label').textContent = '目前每日上限';
    document.getElementById('kpi-4-value').textContent = String(state.dailyLimitMinutes);
    document.getElementById('kpi-4-unit').textContent = '分鐘/日';
    document.getElementById('kpi-4-note').textContent =
      overLimitWeekdays === 0 ? '平日 5 天皆在上限內' : `平日有 ${overLimitWeekdays} 天超過上限`;

    // Risk Banner
    document.getElementById('risk-banner-text').innerHTML =
      `研究指出，睡前 1 小時接觸高節奏短影音與螢幕藍光，會抑制褪黑激素並平均造成 <strong>58 分鐘</strong>入睡延遲風險。預設資料顯示 <span id="risk-threshold-text" class="mono">${escapeHtml(state.bedtime)}</span> 後共觀看 <strong id="risk-late-value">${meta.totalLateNightMinutes} 分鐘</strong>，建議提早開啟睡前護盾。`;

    // Dynamic Progress Bars
    document.getElementById('progress-card-title').textContent = '本週自主上限與過濾進度';
    document.getElementById('progress-card-subtitle').textContent = '隨每日上限與黑名單開關即時動態計算';

    const limit = Math.max(1, state.dailyLimitMinutes);
    const totalWeekly = Math.max(1, meta.totalWeeklyMinutes);
    const weekdayPct = calcPct(meta.weekdayAvgMinutes, limit);
    const weekendPct = calcPct(meta.weekendAvgMinutes, limit);
    const blockedMinutes = appData.categorySummary
      .filter((c) => state.blacklistedCategories.includes(c.category))
      .reduce((sum, c) => sum + c.minutes, 0);
    const filterPct = calcPct(blockedMinutes, totalWeekly);

    setProgressRow(1, '平日平均佔每日上限', weekdayPct, weekdayPct.raw > 100 ? 'is-red' : 'is-teal',
      `平日平均 ${meta.weekdayAvgMinutes} 分 / 每日上限 ${limit} 分${weekdayPct.raw > 100 ? '（已超過上限）' : '（在自主範圍內）'}`);
    setProgressRow(2, '週末平均佔每日上限', weekendPct, weekendPct.raw > 100 ? 'is-red' : 'is-amber',
      `週末平均 ${meta.weekendAvgMinutes} 分 / 每日上限 ${limit} 分${weekendPct.raw > 100 ? `（超出 ${meta.weekendAvgMinutes - limit} 分）` : '（在自主範圍內）'}`);
    setProgressRow(3, '已啟用黑名單可攔截時長', filterPct, 'is-teal',
      `目前黑名單可攔截 ${blockedMinutes} 分 / 本週總時長 ${totalWeekly} 分（已選 ${state.blacklistedCategories.length} 類）`);

    // Charts Metadata
    document.getElementById('chart-1-title').textContent = '觀看類別分佈';
    document.getElementById('chart-1-subtitle').textContent = '單位：分鐘（磚紅色標示已加入黑名單類別）';
    document.getElementById('analytics-total-badge').textContent = `${meta.totalWeeklyMinutes} 分`;
    document.getElementById('category-chart-note').textContent =
      state.blacklistedCategories.length > 0
        ? `目前有 ${state.blacklistedCategories.length} 個類別已設為黑名單（長條圖以「已過濾」標示），可在「過濾」頁調整。`
        : '目前尚未開啟任何類別黑名單，可至「過濾」頁勾選想攔截的內容。';

    document.getElementById('chart-2-title').textContent = '每日觀看趨勢與深夜時長';
    document.getElementById('chart-2-subtitle').textContent = '對比每日總時長、23:00 後觀看與自主上限';
    document.getElementById('trend-chart-note').innerHTML =
      `目前本機連續睡前打卡：<strong id="analytics-streak-inline">${getCurrentStreak()}</strong> 天（上方折線為範例趨勢，週四起深夜歸零）。`;

    document.getElementById('history-card-title').textContent = '近期觀看紀錄';
    document.getElementById('history-card-subtitle').textContent = '預設範例資料（顯示最新 8 筆）';

    renderWatchHistoryDefault();
    renderChartsDefault();
  }

  function renderAnalyticsTakeout() {
    const td = takeoutData;
    const matchStats = computeRecordBlacklistMatches();
    const total = Math.max(1, td.totalCount);
    const latePct = calcPct(td.lateNightCount, total);
    const topChannel = td.topChannels[0] || { name: '無頻道', count: 0 };
    const topChannelPct = calcPct(topChannel.count, total);
    const hitPct = calcPct(matchStats.matchedCount, total);

    document.getElementById('title-analytics').textContent = '近期觀看分析';
    document.getElementById('analytics-week-range').textContent = td.rangeLabel;
    document.getElementById('analytics-source-label').textContent = '本機 YouTube 紀錄（以支數誠實統計，不含觀看秒數）';

    // KPIs (honest counts — no fabricated minutes)
    document.getElementById('kpi-1-label').textContent = '觀看支數';
    document.getElementById('kpi-1-value').textContent = String(td.totalCount);
    document.getElementById('kpi-1-unit').textContent = '支';
    document.getElementById('kpi-1-note').textContent = `含疑似 Shorts ${td.shortsCount} 支（關鍵字粗略識別）`;

    document.getElementById('kpi-2-label').textContent = '平日 vs 週末';
    document.getElementById('kpi-2-wrap').className = 'kpi-value accent-amber';
    document.getElementById('kpi-2-value').textContent = `${td.weekdayCount}/${td.weekendCount}`;
    document.getElementById('kpi-2-unit').textContent = '支';
    document.getElementById('kpi-2-note').className = 'kpi-note';
    document.getElementById('kpi-2-note').textContent = `平日 ${td.weekdayCount} 支 · 週末 ${td.weekendCount} 支`;

    document.getElementById('kpi-3-label').textContent = '23:00–05:00 活躍';
    document.getElementById('kpi-3-value').textContent = String(td.lateNightCount);
    document.getElementById('kpi-3-unit').textContent = '支';
    document.getElementById('kpi-3-note').textContent = `佔近期觀看 ${latePct.text}`;

    document.getElementById('kpi-4-label').textContent = '命中黑名單';
    document.getElementById('kpi-4-value').textContent = String(matchStats.matchedCount);
    document.getElementById('kpi-4-unit').textContent = '支';
    document.getElementById('kpi-4-note').textContent = `佔近期觀看 ${hitPct.text}（可至過濾頁檢視）`;

    // Risk Banner
    document.getElementById('risk-banner-text').innerHTML =
      `研究指出，睡前 1 小時接觸高節奏短影音與螢幕藍光，會平均造成 <strong>58 分鐘</strong>入睡延遲風險。你的本機紀錄在 <strong>23:00–05:00</strong> 共有 <strong>${td.lateNightCount} 支</strong>活躍紀錄（因 Takeout 不含觀看秒數，僅統計支數）。`;

    // Dynamic Progress Bars
    document.getElementById('progress-card-title').textContent = '本機紀錄結構佔比';
    document.getElementById('progress-card-subtitle').textContent = '依 Google Takeout 原始時間戳與標題關鍵字計算';

    setProgressRow(1, '深夜 23:00–05:00 活躍佔比', latePct, latePct.raw >= 20 ? 'is-red' : 'is-amber',
      `${td.lateNightCount} 支 / ${td.totalCount} 支（Takeout 不含觀看時長）`);
    setProgressRow(2, '第 1 名頻道佔比', topChannelPct, topChannelPct.raw >= 40 ? 'is-amber' : 'is-teal',
      `「${topChannel.name}」共 ${topChannel.count} 支 / ${td.totalCount} 支（另依 #shorts 粗略辨識 ${td.shortsCount} 支疑似 Shorts）`);
    setProgressRow(3, '命中黑名單關鍵字佔比', hitPct, hitPct.raw >= 30 ? 'is-red' : 'is-teal',
      `${matchStats.matchedCount} 支 / ${td.totalCount} 支（依目前 ${state.blacklistedCategories.length} 類與 ${state.customKeywords.length} 個關鍵字）`);

    // Data Validation Summary
    document.getElementById('val-range-label').textContent = `目前區間：${td.rangeTitle}（原始 JSON 共 ${td.totalRawCount} 筆）`;
    document.getElementById('val-tz-badge').textContent = td.timeZoneLabel.split('（')[0] || td.timeZoneLabel;
    document.getElementById('val-valid-count').textContent = td.rangeKey === 'all'
      ? `${td.totalCount} 筆`
      : `${td.totalCount} 筆（全檔有效 ${td.totalValidAllCount} 筆）`;
    document.getElementById('val-skipped-count').textContent = `${td.skippedCount} 筆`;
    document.getElementById('val-date-range').textContent = td.rangeLabel;
    document.getElementById('val-timezone').textContent = td.timeZoneLabel;

    // Charts Metadata
    document.getElementById('chart-1-title').textContent = '常看頻道 Top 5';
    document.getElementById('chart-1-subtitle').textContent = `單位：支（${td.rangeTitle} · ${td.totalCount} 筆有效紀錄）`;
    document.getElementById('analytics-total-badge').textContent = `${td.totalCount} 支`;
    document.getElementById('category-chart-note').textContent =
      td.topChannels.length > 0
        ? `最常觀看頻道為「${td.topChannels[0].name}」（${td.topChannels[0].count} 支）。`
        : '無頻道資訊。';

    document.getElementById('chart-2-title').textContent = '星期分布：總支數 vs 深夜活躍';
    document.getElementById('chart-2-subtitle').textContent = `對比週一至週日（時區：${td.timeZoneLabel}）`;
    document.getElementById('trend-chart-note').textContent =
      'Google Takeout 僅記錄點擊時間與影片標題，不包含實際停留秒數，故以「支數」誠實呈現。';

    document.getElementById('history-card-title').textContent = '最新匯入紀錄';
    document.getElementById('history-card-subtitle').textContent = `已解析 ${td.totalCount} 筆有效紀錄（顯示最新 8 筆）`;

    renderLateNightPreview(td);
    renderWatchHistoryTakeout();
    renderChartsTakeout();
  }

  function renderLateNightPreview(td) {
    const badge = document.getElementById('late-night-preview-badge');
    const tzNote = document.getElementById('late-night-preview-tz');
    const listEl = document.getElementById('late-night-preview-list');
    if (!badge || !tzNote || !listEl) return;

    badge.textContent = `${td.lateNightCount} 支`;
    tzNote.textContent = `依瀏覽器本地時區 ${td.timeZoneLabel} 計算`;

    if (td.lateNightRecords.length === 0) {
      listEl.innerHTML = '<li class="history-item"><div class="history-main"><span class="section-meta">此時間範圍內沒有 23:00–05:00 的深夜觀看紀錄。</span></div></li>';
      return;
    }

    listEl.innerHTML = td.lateNightRecords.slice(0, 5).map((item) => `
      <li class="history-item">
        <div class="history-main">
          <span class="history-title">${escapeHtml(item.title)}</span>
          <div class="history-meta">
            <span class="mono">${escapeHtml(item.date)} ${escapeHtml(item.time)}</span>
            <span class="badge navy">${escapeHtml(item.creator)}</span>
            ${item.isSuspectedShorts ? '<span class="badge amber">疑似 Shorts</span>' : ''}
          </div>
        </div>
        <span class="history-dur mono" style="color:#C04A4A;">${escapeHtml(item.time)}</span>
      </li>
    `).join('');
  }

  function setProgressRow(idx, label, pctObj, toneClass, detail) {
    document.getElementById(`progress-${idx}-label`).textContent = label;
    const pctEl = document.getElementById(`progress-${idx}-pct`);
    const barEl = document.getElementById(`progress-${idx}-bar`);
    const rawPct = typeof pctObj === 'object' ? pctObj.raw : Number(pctObj);
    const pctText = typeof pctObj === 'object' ? pctObj.text : `${pctObj}%`;
    const barWidth = rawPct > 0 ? Math.min(100, Math.max(1, rawPct)) : 0;
    pctEl.textContent = pctText;
    pctEl.className = `progress-pct mono ${toneClass === 'is-red' ? 'is-red' : toneClass === 'is-amber' ? 'is-amber' : ''}`;
    barEl.style.width = `${barWidth}%`;
    barEl.className = `progress-fill ${toneClass}`;
    document.getElementById(`progress-${idx}-detail`).textContent = detail;
  }

  function renderWatchHistoryDefault() {
    const listEl = document.getElementById('watch-history-list');
    if (!listEl) return;
    const items = (appData.watchHistory || []).slice(0, 8);
    listEl.innerHTML = items.map((item) => {
      const isBlocked = state.blacklistedCategories.includes(item.category);
      const isShorts = (item.titleUrl || '').toLowerCase().includes('/shorts/') || (item.title || '').toLowerCase().includes('#shorts');
      return `
        <li class="history-item">
          <div class="history-main">
            <span class="history-title">${escapeHtml(item.title)}</span>
            <div class="history-meta">
              <span class="mono">${escapeHtml(item.dayLabel)} ${escapeHtml(item.time)}</span>
              <span>${escapeHtml(item.creator || '')}</span>
              <span class="badge ${isBlocked ? 'red' : 'muted'}">${escapeHtml(item.category)}${isBlocked ? ' · 已過濾' : ''}</span>
              ${isShorts ? '<span class="badge amber">疑似 Shorts</span>' : ''}
              ${item.after23 ? '<span class="badge red">23:00 後</span>' : ''}
            </div>
          </div>
          <span class="history-dur">${item.durationMinutes} 分</span>
        </li>
      `;
    }).join('');
  }

  function renderWatchHistoryTakeout() {
    const listEl = document.getElementById('watch-history-list');
    if (!listEl || !takeoutData) return;
    const items = takeoutData.records.slice(0, 8);
    listEl.innerHTML = items.map((item) => {
      const verdict = evaluateFeedVideo({
        title: item.title,
        tagsText: `${item.creator} ${item.titleUrl}`,
        selectedCategory: 'AUTO'
      });
      return `
        <li class="history-item">
          <div class="history-main">
            <span class="history-title">${escapeHtml(item.title)}</span>
            <div class="history-meta">
              <span class="mono">${escapeHtml(item.date)} ${escapeHtml(item.time)}</span>
              <span class="badge navy">${escapeHtml(item.creator)}</span>
              ${item.isSuspectedShorts ? '<span class="badge amber">疑似 Shorts</span>' : ''}
              ${item.isLateNight ? '<span class="badge red">23:00–05:00</span>' : ''}
              ${!verdict.allowed ? `<span class="badge red">命中：${escapeHtml(verdict.matchedRules[0])}</span>` : ''}
            </div>
          </div>
          <span class="history-dur">1 支</span>
        </li>
      `;
    }).join('');
  }

  function destroyCharts() {
    if (categoryChart) {
      categoryChart.destroy();
      categoryChart = null;
    }
    if (trendChart) {
      trendChart.destroy();
      trendChart = null;
    }
  }

  function renderChartsDefault() {
    if (typeof Chart === 'undefined') return;
    destroyCharts();

    const catCtx = document.getElementById('category-chart');
    if (catCtx) {
      const tooltipLabels = appData.categorySummary.map((c) =>
        state.blacklistedCategories.includes(c.category) ? `${c.category}（已過濾）` : c.category
      );
      const displayLabels = appData.categorySummary.map((c) =>
        state.blacklistedCategories.includes(c.category) ? [c.category, '已過濾'] : c.category
      );
      const values = appData.categorySummary.map((c) => c.minutes);
      const bgColors = appData.categorySummary.map((c) => {
        if (state.blacklistedCategories.includes(c.category)) return 'rgba(192, 74, 74, 0.85)';
        if (c.category === '學習與音樂') return '#1E7F7F';
        return 'rgba(29, 53, 87, 0.72)';
      });
      const borderColors = appData.categorySummary.map((c) => {
        if (state.blacklistedCategories.includes(c.category)) return '#C04A4A';
        if (c.category === '學習與音樂') return '#1E7F7F';
        return '#1D3557';
      });

      categoryChart = new Chart(catCtx, {
        type: 'bar',
        data: {
          labels: displayLabels,
          datasets: [{
            label: '觀看分鐘數',
            data: values,
            backgroundColor: bgColors,
            borderColor: borderColors,
            borderWidth: 1,
            borderRadius: 6,
            maxBarThickness: 38
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => tooltipLabels[items[0]?.dataIndex ?? 0],
                label: (ctx) => ` ${ctx.parsed.y} 分鐘`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#475559', font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' } }
            },
            y: {
              beginAtZero: true,
              suggestedMax: 160,
              grid: { color: '#EAEFF2' },
              ticks: { color: '#475559', font: { family: '"Spline Sans Mono", monospace', size: 11 }, callback: (v) => `${v}m` }
            }
          }
        }
      });
    }

    const trendCtx = document.getElementById('trend-chart');
    if (trendCtx) {
      trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
          labels: appData.dailyLogs.map((d) => d.dayLabel),
          datasets: [
            {
              label: '每日總時長',
              data: appData.dailyLogs.map((d) => d.totalMinutes),
              borderColor: '#1E7F7F',
              backgroundColor: 'rgba(30, 127, 127, 0.12)',
              fill: true,
              tension: 0.32,
              pointRadius: 4,
              pointBackgroundColor: '#1E7F7F',
              borderWidth: 2.5
            },
            {
              label: '23:00 後觀看',
              data: appData.dailyLogs.map((d) => d.lateNightMinutes),
              borderColor: '#C04A4A',
              backgroundColor: 'rgba(192, 74, 74, 0.12)',
              fill: false,
              tension: 0.25,
              pointRadius: 4,
              pointBackgroundColor: '#C04A4A',
              borderWidth: 2
            },
            {
              label: `每日上限 (${state.dailyLimitMinutes}分)`,
              data: appData.dailyLogs.map(() => state.dailyLimitMinutes),
              borderColor: '#D99B38',
              borderDash: [6, 4],
              borderWidth: 2,
              pointRadius: 0,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                usePointStyle: true,
                boxWidth: 8,
                padding: 12,
                color: '#475559',
                font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' }
              }
            },
            tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}：${ctx.parsed.y} 分鐘` } }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#475559', font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' } }
            },
            y: {
              beginAtZero: true,
              suggestedMax: Math.max(130, state.dailyLimitMinutes + 15),
              grid: { color: '#EAEFF2' },
              ticks: { color: '#475559', font: { family: '"Spline Sans Mono", monospace', size: 11 }, callback: (v) => `${v}m` }
            }
          }
        }
      });
    }
  }

  function renderChartsTakeout() {
    if (typeof Chart === 'undefined' || !takeoutData) return;
    destroyCharts();

    const catCtx = document.getElementById('category-chart');
    if (catCtx) {
      const channels = takeoutData.topChannels;
      const shortLabels = channels.map((c) => (c.name.length > 8 ? `${c.name.slice(0, 8)}…` : c.name));
      categoryChart = new Chart(catCtx, {
        type: 'bar',
        data: {
          labels: shortLabels,
          datasets: [{
            label: '觀看支數',
            data: channels.map((c) => c.count),
            backgroundColor: ['#1D3557', '#1E7F7F', '#D99B38', '#4A7C7D', '#6E7979'],
            borderRadius: 6,
            maxBarThickness: 40
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => channels[items[0]?.dataIndex ?? 0]?.name || '',
                label: (ctx) => ` ${ctx.parsed.y} 支`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#475559', font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' } }
            },
            y: {
              beginAtZero: true,
              grid: { color: '#EAEFF2' },
              ticks: { color: '#475559', precision: 0, font: { family: '"Spline Sans Mono", monospace', size: 11 }, callback: (v) => `${v}支` }
            }
          }
        }
      });
    }

    const trendCtx = document.getElementById('trend-chart');
    if (trendCtx) {
      trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
          labels: WEEKDAY_LABELS,
          datasets: [
            {
              label: '總觀看支數',
              data: takeoutData.weekdayCounts,
              borderColor: '#1E7F7F',
              backgroundColor: 'rgba(30, 127, 127, 0.12)',
              fill: true,
              tension: 0.3,
              pointRadius: 4,
              pointBackgroundColor: '#1E7F7F',
              borderWidth: 2.5
            },
            {
              label: '23:00–05:00 活躍支數',
              data: takeoutData.weekdayLateCounts,
              borderColor: '#C04A4A',
              backgroundColor: 'rgba(192, 74, 74, 0.1)',
              fill: false,
              tension: 0.25,
              pointRadius: 4,
              pointBackgroundColor: '#C04A4A',
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                usePointStyle: true,
                boxWidth: 8,
                padding: 12,
                color: '#475559',
                font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' }
              }
            },
            tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}：${ctx.parsed.y} 支` } }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#475559', font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' } }
            },
            y: {
              beginAtZero: true,
              grid: { color: '#EAEFF2' },
              ticks: { color: '#475559', precision: 0, font: { family: '"Spline Sans Mono", monospace', size: 11 }, callback: (v) => `${v}支` }
            }
          }
        }
      });
    }
  }

  // ========================================================================
  // Page 2: Content Blacklist, Real Record Match & Tester
  // ========================================================================
  function renderCategoryChips() {
    const container = document.getElementById('category-chips');
    const countBadge = document.getElementById('active-cat-count');
    if (!container) return;

    container.innerHTML = FILTER_CATEGORIES.map((cat) => {
      const pressed = state.blacklistedCategories.includes(cat.id);
      return `
        <button type="button" class="cat-chip" data-cat="${escapeHtml(cat.id)}" aria-pressed="${pressed}">
          <span class="material-symbols-outlined" aria-hidden="true">${pressed ? 'block' : cat.icon}</span>
          <span>${escapeHtml(cat.id)}</span>
        </button>
      `;
    }).join('');

    countBadge.textContent = `已開啟 ${state.blacklistedCategories.length}/${FILTER_CATEGORIES.length}`;

    container.querySelectorAll('.cat-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.dataset.cat;
        const idx = state.blacklistedCategories.indexOf(catId);
        if (idx >= 0) {
          state.blacklistedCategories.splice(idx, 1);
        } else {
          state.blacklistedCategories.push(catId);
        }
        saveState();
        renderCategoryChips();
        renderHistoryBlacklistMatches();
        evaluateCurrentFeedInput();
        renderAnalytics();
        updateReadingDynamicText();
      });
    });
  }

  function renderKeywordList() {
    const listEl = document.getElementById('keyword-list');
    const countBadge = document.getElementById('active-kw-count');
    if (!listEl) return;

    countBadge.textContent = `${state.customKeywords.length} 個`;

    if (state.customKeywords.length === 0) {
      listEl.innerHTML = '<span class="section-meta">尚未設定自訂關鍵字，可在上方新增（例如 #開箱）。</span>';
      return;
    }

    listEl.innerHTML = state.customKeywords.map((kw, idx) => `
      <span class="kw-pill">
        <span>${escapeHtml(kw)}</span>
        <button type="button" class="kw-remove" data-kw-index="${idx}" aria-label="刪除關鍵字 ${escapeHtml(kw)}">
          <span class="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
      </span>
    `).join('');

    listEl.querySelectorAll('.kw-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.kwIndex);
        if (!Number.isNaN(i)) {
          state.customKeywords.splice(i, 1);
          saveState();
          renderKeywordList();
          renderQuickChannelBlock();
          renderHistoryBlacklistMatches();
          evaluateCurrentFeedInput();
          if (dataMode === 'takeout') renderAnalytics();
        }
      });
    });
  }

  function handleAddKeyword(event) {
    event.preventDefault();
    const input = document.getElementById('keyword-input');
    const feedback = document.getElementById('keyword-feedback');
    const raw = (input.value || '').trim();

    if (!raw) {
      feedback.textContent = '請輸入要過濾的關鍵字或 Hashtag。';
      input.focus();
      return;
    }

    const exists = state.customKeywords.some((k) => k.toLowerCase() === raw.toLowerCase());
    if (exists) {
      feedback.textContent = `「${raw}」已經在黑名單內。`;
      return;
    }

    state.customKeywords.push(raw);
    saveState();
    input.value = '';
    feedback.textContent = '';
    renderKeywordList();
    renderQuickChannelBlock();
    renderHistoryBlacklistMatches();
    evaluateCurrentFeedInput();
    if (dataMode === 'takeout') renderAnalytics();
  }

  function renderQuickChannelBlock() {
    const listEl = document.getElementById('quick-channel-list');
    if (!listEl) return;

    if (dataMode !== 'takeout' || !takeoutData || takeoutData.topChannels.length === 0) {
      listEl.innerHTML = '<span class="section-meta">匯入本機 YouTube 紀錄後，可從最常看的前 3 名頻道一鍵加入黑名單。</span>';
      return;
    }

    const top3 = takeoutData.topChannels.slice(0, 3);
    listEl.innerHTML = top3.map((ch) => {
      const added = state.customKeywords.some((k) => k.toLowerCase() === ch.name.toLowerCase());
      return `
        <button type="button" class="quick-channel-btn ${added ? 'is-added' : ''}" data-channel-name="${escapeHtml(ch.name)}" aria-pressed="${added}">
          <span class="material-symbols-outlined" aria-hidden="true">${added ? 'check_circle' : 'add_circle'}</span>
          <span>${escapeHtml(ch.name)}</span>
          <span class="quick-channel-count">${ch.count}支</span>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.quick-channel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chName = btn.dataset.channelName;
        if (!chName) return;
        const idx = state.customKeywords.findIndex((k) => k.toLowerCase() === chName.toLowerCase());
        if (idx >= 0) {
          state.customKeywords.splice(idx, 1);
        } else {
          state.customKeywords.push(chName);
        }
        saveState();
        renderKeywordList();
        renderQuickChannelBlock();
        renderHistoryBlacklistMatches();
        evaluateCurrentFeedInput();
        renderAnalytics();
      });
    });
  }

  function renderHistoryBlacklistMatches() {
    const subtitle = document.getElementById('history-match-subtitle');
    const badge = document.getElementById('history-match-badge');
    const summaryEl = document.getElementById('history-match-summary');
    const listEl = document.getElementById('history-match-list');
    if (!summaryEl || !listEl) return;

    const stats = computeRecordBlacklistMatches();
    const pct = calcPct(stats.matchedCount, stats.totalRecords);

    subtitle.textContent = dataMode === 'takeout'
      ? `即時掃描本機匯入的 ${stats.totalRecords} 筆 YouTube 紀錄`
      : `即時掃描預設範例中的 ${stats.totalRecords} 筆 YouTube 紀錄`;
    badge.textContent = `${stats.matchedCount} 支 (${pct.text})`;

    if (stats.matchedCount === 0) {
      summaryEl.innerHTML = '目前規則未命中任何觀看紀錄。你可以勾選更多類別或新增關鍵字重新比對。';
      listEl.innerHTML = '';
      return;
    }

    const ruleTagsHtml = stats.ruleBreakdown.slice(0, 6).map(([rule, count]) =>
      `<span class="badge red">${escapeHtml(rule)} · ${count} 支</span>`
    ).join('');

    summaryEl.innerHTML = `
      <div>在 <strong>${stats.totalRecords}</strong> 支紀錄中共命中 <strong>${stats.matchedCount}</strong> 支（<strong>${pct.text}</strong>），以下顯示前 ${Math.min(5, stats.matched.length)} 筆範例：</div>
      <div class="match-rule-tags">${ruleTagsHtml}</div>
    `;

    listEl.innerHTML = stats.matched.slice(0, 5).map((item) => `
      <li class="match-item">
        <span class="match-item-title">${escapeHtml(item.title)}</span>
        <div class="match-item-meta">
          <span class="mono">${escapeHtml(item.timeLabel)}</span>
          <span>${escapeHtml(item.creator)}</span>
          ${item.isSuspectedShorts ? '<span class="badge amber">疑似 Shorts</span>' : ''}
          ${item.isLateNight ? '<span class="badge red">深夜</span>' : ''}
          ${item.matchedRules.map((r) => `<span class="badge red">命中：${escapeHtml(r)}</span>`).join('')}
        </div>
      </li>
    `).join('');
  }

  function renderSampleDots() {
    const container = document.getElementById('sample-dots');
    if (!container) return;
    const samples = appData.sampleFeedVideos || [];
    container.innerHTML = samples.map((_video, idx) => `
      <button type="button" class="sample-btn ${idx === currentSampleIndex ? 'is-active' : ''}" data-sample-index="${idx}" aria-label="載入範例影片 ${idx + 1}">
        ${idx + 1}
      </button>
    `).join('');

    container.querySelectorAll('.sample-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadSampleVideo(Number(btn.dataset.sampleIndex));
      });
    });
  }

  function loadSampleVideo(index) {
    const samples = appData.sampleFeedVideos || [];
    if (samples.length === 0) return;
    currentSampleIndex = (index + samples.length) % samples.length;
    const video = samples[currentSampleIndex];

    document.getElementById('test-title-input').value = video.title;
    document.getElementById('test-tags-input').value = (video.hashtags || []).join(' ');
    document.getElementById('test-cat-select').value = video.category || 'AUTO';

    const preview = document.getElementById('feed-preview-visual');
    preview.dataset.theme = video.accentTheme || 'teal';
    document.getElementById('feed-duration-badge').textContent = video.durationLabel || '0:45';
    document.getElementById('feed-creator-text').textContent = `${video.creator} · ${video.views} 次觀看`;

    renderSampleDots();
    evaluateCurrentFeedInput();
  }

  function evaluateCurrentFeedInput() {
    const title = (document.getElementById('test-title-input').value || '').trim();
    const tagsText = (document.getElementById('test-tags-input').value || '').trim();
    const selectedCategory = document.getElementById('test-cat-select').value;

    const result = evaluateFeedVideo({ title, tagsText, selectedCategory });

    const statusBar = document.getElementById('feed-status-bar');
    const statusIcon = document.getElementById('feed-status-icon');
    const statusText = document.getElementById('feed-status-text');
    const stage = document.getElementById('feed-card-stage');
    const blockOverlay = document.getElementById('feed-block-overlay');
    const blockReason = document.getElementById('feed-block-reason');

    document.getElementById('feed-cat-badge').textContent = result.resolvedCategory;
    document.getElementById('feed-title-text').textContent = title || '（未輸入標題）';
    document.getElementById('feed-tags-text').textContent = tagsText || '#無標籤';

    if (result.allowed) {
      statusBar.className = 'feed-status-bar is-allowed';
      statusIcon.textContent = 'check_circle';
      statusText.textContent = '允許播放';
      stage.classList.remove('is-blocked');
      blockOverlay.hidden = true;
    } else {
      const displayHit = result.matchedRules[0];
      const extraNote = result.matchedRules.length > 1
        ? `（共命中 ${result.matchedRules.length} 項：${result.matchedRules.join('、')}）`
        : '';
      const msg = `已過濾：命中『${displayHit}』黑名單${extraNote}`;
      statusBar.className = 'feed-status-bar is-blocked';
      statusIcon.textContent = 'block';
      statusText.textContent = msg;
      stage.classList.add('is-blocked');
      blockOverlay.hidden = false;
      blockReason.textContent = msg;
    }
  }

  // ========================================================================
  // Page 3: Bedtime Shield, System Grayscale Guide & Real Check-ins
  // ========================================================================
  function renderShieldPage() {
    const titleEl = document.getElementById('limit-card-title');
    const subtitleEl = document.getElementById('limit-card-subtitle');
    const valueEl = document.getElementById('daily-limit-value');
    const unitEl = document.getElementById('daily-limit-unit');
    const sliderEl = document.getElementById('daily-limit-slider');
    const ticksEl = document.getElementById('limit-range-ticks');

    if (dataMode === 'takeout') {
      titleEl.textContent = '每日觀看目標';
      subtitleEl.textContent = '依本機 YouTube 紀錄設定每日理想觀看支數（不含時長推測）';
      valueEl.textContent = String(state.dailyVideoGoal);
      unitEl.textContent = '支 / 日';
      sliderEl.min = '5';
      sliderEl.max = '60';
      sliderEl.step = '5';
      sliderEl.value = String(state.dailyVideoGoal);
      ticksEl.innerHTML = '<span>5支</span><span>15支</span><span>30支</span><span>45支</span><span>60支</span>';
    } else {
      titleEl.textContent = '每日 YouTube / Shorts 上限';
      subtitleEl.textContent = '同步套用於預設分析圖表與每日目標提醒';
      valueEl.textContent = String(state.dailyLimitMinutes);
      unitEl.textContent = '分鐘 / 日';
      sliderEl.min = '30';
      sliderEl.max = '150';
      sliderEl.step = '5';
      sliderEl.value = String(state.dailyLimitMinutes);
      ticksEl.innerHTML = '<span>30m</span><span>60m</span><span>90m</span><span>120m</span><span>150m</span>';
    }

    document.getElementById('bedtime-input').value = state.bedtime;
    document.getElementById('lock-time-display').textContent = state.bedtime;

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bedtime === state.bedtime);
    });

    renderStreakSection();
  }

  function renderStreakSection() {
    const streak = getCurrentStreak();
    const checkedToday = hasCheckedInToday();
    const totalCount = state.checkInDates.length;

    document.getElementById('streak-days-value').textContent = String(streak);
    document.getElementById('lock-streak-display').textContent = `${streak} 天`;
    const streakInline = document.getElementById('analytics-streak-inline');
    if (streakInline) streakInline.textContent = String(streak);

    const badge = document.getElementById('streak-status-badge');
    const btnText = document.getElementById('start-challenge-btn-text');
    if (checkedToday) {
      badge.className = 'badge teal';
      badge.textContent = '今日已打卡';
      btnText.textContent = '今日已完成睡前放手機打卡';
    } else {
      badge.className = 'badge muted';
      badge.textContent = streak > 0 ? '待今日打卡' : '尚未打卡';
      btnText.textContent = '手機已放房外，完成今日打卡';
    }

    document.getElementById('streak-last-saved').textContent = state.lastChallengeAt
      ? `上次打卡：${state.lastChallengeAt}（累計 ${totalCount} 天）`
      : '尚未打卡（完成今日打卡即開始累計）';

    const dotsContainer = document.getElementById('streak-dots');
    const dayLabels = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];
    const completedInCycle = streak === 0 ? 0 : (streak % 7 === 0 ? 7 : streak % 7);
    dotsContainer.innerHTML = dayLabels.map((lbl, idx) => {
      const done = idx < completedInCycle;
      return `
        <div class="streak-dot ${done ? 'is-done' : ''}" aria-label="第 ${idx + 1} 天${done ? '已完成' : '未完成'}">
          <span class="material-symbols-outlined" aria-hidden="true">${done ? 'check' : 'bedtime'}</span>
          <span>${lbl}</span>
        </div>
      `;
    }).join('');
  }

  function updateDailyLimit(newVal) {
    if (dataMode === 'takeout') {
      state.dailyVideoGoal = clampNumber(newVal, 5, 60, DEFAULT_STATE.dailyVideoGoal);
      saveState();
      renderShieldPage();
      updateReadingDynamicText();
    } else {
      state.dailyLimitMinutes = clampNumber(newVal, 30, 150, DEFAULT_STATE.dailyLimitMinutes);
      saveState();
      renderShieldPage();
      renderAnalytics();
    }
  }

  function updateBedtime(newTime) {
    if (!/^\d{2}:\d{2}$/.test(newTime)) return;
    state.bedtime = newTime;
    saveState();
    renderShieldPage();
    updateReadingDynamicText();
    const riskThreshold = document.getElementById('risk-threshold-text');
    if (riskThreshold) riskThreshold.textContent = state.bedtime;
  }

  function completeTodayCheckIn(sourceNote) {
    const todayStr = formatLocalYMD(new Date());
    const alreadyDone = state.checkInDates.includes(todayStr);

    if (!alreadyDone) {
      state.checkInDates.push(todayStr);
      state.checkInDates = sanitizeCheckInDates(state.checkInDates);
      state.lastChallengeAt = formatNowLabel();
      saveState();
    }

    const streak = getCurrentStreak();
    renderStreakSection();
    updateReadingDynamicText();

    const feedback = document.getElementById('challenge-feedback');
    const feedbackText = document.getElementById('challenge-feedback-text');
    feedback.hidden = false;
    feedbackText.textContent = alreadyDone
      ? `今天已完成打卡囉！目前連續睡前挑戰 ${streak} 天。`
      : `${sourceNote}太棒了！已完成今日打卡，連續睡前挑戰累積 ${streak} 天。`;
    return { alreadyDone, streak };
  }

  function showShieldToolToast(message) {
    const toast = document.getElementById('shield-tool-toast');
    document.getElementById('shield-tool-toast-text').textContent = message;
    toast.hidden = false;
  }

  function downloadBedtimeIcs() {
    const [hhStr, mmStr] = state.bedtime.split(':');
    const hh = clampNumber(hhStr, 0, 23, 23);
    const mm = clampNumber(mmStr, 0, 59, 0);

    const start = new Date();
    start.setHours(hh, mm, 0, 0);
    if (start.getTime() < Date.now()) {
      start.setDate(start.getDate() + 1);
    }
    const end = new Date(start.getTime() + 15 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const fmtLocal = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const nowUtcStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Buhuale//YouTube Bedtime Shield//ZH-HANT',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:buhuale-bedtime-${pad(hh)}${pad(mm)}@buhuale.local`,
      `DTSTAMP:${nowUtcStamp}`,
      `DTSTART:${fmtLocal(start)}`,
      `DTEND:${fmtLocal(end)}`,
      'RRULE:FREQ=DAILY',
      'SUMMARY:不滑了｜睡前護盾時間（把手機放房外）',
      'DESCRIPTION:開啟手機整機灰階／睡眠模式，離開 YouTube / Shorts，先慢呼吸 60 秒再安心睡覺。',
      'BEGIN:VALARM',
      'TRIGGER:-PT10M',
      'ACTION:DISPLAY',
      'DESCRIPTION:還有 10 分鐘進入睡前護盾，準備收手機囉！',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    const filename = `buhuale-bedtime-${pad(hh)}${pad(mm)}.ics`;
    triggerDownload(icsLines.join('\r\n') + '\r\n', filename, 'text/calendar;charset=utf-8;');
    showShieldToolToast(`已下載每日 ${state.bedtime} 睡前日曆提醒（${filename}），點開即可加入手機行事曆。`);
  }

  async function copyBedtimeReminder() {
    const text = `【不滑了睡前提醒】今晚 ${state.bedtime} 開始睡前 1 小時護盾：開啟手機灰階／睡眠模式、離開 YouTube / Shorts，先慢呼吸 60 秒再把手機放到房外充電。`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('clipboard unavailable');
      }
    } catch (_err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showShieldToolToast('已複製睡前提醒文字，可貼到手機提醒事項、捷徑或鬧鐘備忘。');
  }

  // ========================================================================
  // Page 4: Fullscreen 60-Second Slow Breathing Cooldown Overlay
  // ========================================================================
  function openLockOverlay() {
    document.getElementById('lock-overlay').hidden = false;
    document.body.style.overflow = 'hidden';

    document.getElementById('lock-time-display').textContent = state.bedtime;
    document.getElementById('lock-streak-display').textContent = `${getCurrentStreak()} 天`;
    document.getElementById('lock-state-breathing').hidden = false;
    document.getElementById('lock-state-done').hidden = true;
    startBreathingCooldown();
  }

  function closeLockOverlay() {
    stopBreathingCooldown();
    document.getElementById('lock-overlay').hidden = true;
    document.body.style.overflow = '';
  }

  function startBreathingCooldown() {
    stopBreathingCooldown();
    breathRemainingSec = BREATH_DURATION_SEC;
    updateBreathingUI();

    breathTimerId = window.setInterval(() => {
      breathRemainingSec -= 1;
      if (breathRemainingSec <= 0) {
        breathRemainingSec = 0;
        updateBreathingUI();
        stopBreathingCooldown();
        document.getElementById('breath-phase-text').textContent = '已完成 60 秒降溫';
        return;
      }
      updateBreathingUI();
    }, 1000);
  }

  function stopBreathingCooldown() {
    if (breathTimerId !== null) {
      window.clearInterval(breathTimerId);
      breathTimerId = null;
    }
  }

  function updateBreathingUI() {
    const formatted = formatMMSS(breathRemainingSec);
    const pct = Math.max(0, Math.min(100, (breathRemainingSec / BREATH_DURATION_SEC) * 100));
    const elapsed = BREATH_DURATION_SEC - breathRemainingSec;
    const cyclePos = elapsed % 12; // 4s inhale -> 4s hold -> 4s exhale

    const circleEl = document.getElementById('breath-circle');
    const phaseEl = document.getElementById('breath-phase-text');
    document.getElementById('breath-countdown-display').textContent = formatted;
    document.getElementById('breath-progress-bar').style.width = `${pct}%`;

    if (cyclePos < 4) {
      circleEl.className = 'breath-circle phase-inhale';
      phaseEl.textContent = '緩慢吸氣';
    } else if (cyclePos < 8) {
      circleEl.className = 'breath-circle phase-hold';
      phaseEl.textContent = '輕輕停留';
    } else {
      circleEl.className = 'breath-circle phase-exhale';
      phaseEl.textContent = '慢慢吐氣';
    }
  }

  // ========================================================================
  // Page 5: Dual-Path Reading & Dual-Mode CSV BOM / TXT Export
  // ========================================================================
  function selectReadingTab(mode) {
    const tabTeen = document.getElementById('tab-teen');
    const tabParent = document.getElementById('tab-parent');
    const panelTeen = document.getElementById('panel-teen');
    const panelParent = document.getElementById('panel-parent');

    const isTeen = mode === 'teen';
    tabTeen.setAttribute('aria-selected', String(isTeen));
    tabTeen.tabIndex = isTeen ? 0 : -1;
    tabParent.setAttribute('aria-selected', String(!isTeen));
    tabParent.tabIndex = !isTeen ? 0 : -1;
    panelTeen.hidden = !isTeen;
    panelParent.hidden = isTeen;
  }

  function updateReadingDynamicText() {
    const blockedText = state.blacklistedCategories.length > 0
      ? state.blacklistedCategories.join('、')
      : '高刺激類別（尚未勾選）';
    const streak = getCurrentStreak();
    const streakTeenPhrase = streak > 0
      ? `目前已連續 ${streak} 天完成睡前放手機打卡！`
      : '今天想一起開始第 1 天的睡前放手機挑戰！';
    const streakParentPhrase = streak > 0
      ? `試著先肯定孩子已連續 ${streak} 天完成睡前打卡，`
      : '試著先用好奇取代責備，';

    document.getElementById('reading-teen-bedtime').textContent = state.bedtime;
    const parentSleepEl = document.getElementById('reading-parent-sleep-text');

    if (dataMode === 'takeout' && takeoutData) {
      const topName = takeoutData.topChannels[0]?.name || '常看頻道';
      parentSleepEl.innerHTML =
        `最近最常出現的是 <strong>${escapeHtml(topName)}</strong>，<strong>23:00–05:00</strong> 共有 <strong>${takeoutData.lateNightCount} 支</strong>活躍紀錄。建議與孩子約定「客廳充電區」，在 <span id="reading-parent-bedtime" class="mono">${escapeHtml(state.bedtime)}</span> 護盾啟動時一起把手機放房外。`;
      document.getElementById('reading-teen-prompt').textContent =
        `主動和家人分享本機紀錄，你可以這樣說：「我最近最常看的是 ${topName}，23:00–05:00 有 ${takeoutData.lateNightCount} 支；我有把${blockedText}設進黑名單，目標每天控制在 ${state.dailyVideoGoal} 支內，${streakTeenPhrase}」`;
      document.getElementById('reading-parent-prompt').textContent =
        `${streakParentPhrase}再一起聊聊：「最近最常出現的是 ${topName}，23:00–05:00 共有 ${takeoutData.lateNightCount} 支，我們要不要一起挑幾個白天看的頻道、晚上留給休息？」`;
    } else {
      parentSleepEl.innerHTML =
        `預設資料顯示 <span id="reading-parent-bedtime" class="mono">${escapeHtml(state.bedtime)}</span> 後累計 ${appData.meta.totalLateNightMinutes} 分鐘使用。建議與孩子約定「客廳充電區」，在睡前護盾啟動時一起把手機放房外。`;
      document.getElementById('reading-teen-prompt').textContent =
        `主動和家人分享本週報表，你可以這樣說：「我有把${blockedText}過濾掉了，平日也控制在 ${appData.meta.weekdayAvgMinutes} 分鐘左右，${streakTeenPhrase}」`;
      document.getElementById('reading-parent-prompt').textContent =
        `${streakParentPhrase}再一起討論：「我發現週末比平日多滑了 ${appData.meta.weekendDiffMinutes} 分鐘，我們週末可以一起安排什麼好玩的活動嗎？」`;
    }
  }

  function buildDateStamp() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}${m}${d}`;
  }

  function csvCell(val) {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function triggerDownload(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsvReport() {
    let rows;
    if (dataMode === 'takeout' && takeoutData) {
      const td = takeoutData;
      const matchStats = computeRecordBlacklistMatches();
      rows = [
        ['不滑了｜YouTube / Shorts 自主護盾 — 本機紀錄統計報表'],
        ['資料來源', 'Google Takeout（watch-history.json，100% 本機解析）'],
        ['統計說明', 'Takeout 不含觀看秒數，故以下皆以「觀看支數」誠實統計；疑似 Shorts 係依關鍵字與網址粗略識別'],
        ['統計範圍', td.rangeTitle],
        ['紀錄區間', td.rangeLabel],
        ['偵測時區（本地時間）', td.timeZoneLabel],
        ['目前範圍有效支數', td.totalCount],
        ['全檔有效總筆數', td.totalValidAllCount],
        ['已略過筆數', td.skippedCount],
        ['疑似 Shorts 支數', td.shortsCount],
        ['深夜 23:00–05:00 活躍支數', td.lateNightCount],
        ['平日觀看支數', td.weekdayCount],
        ['週末觀看支數', td.weekendCount],
        ['命中黑名單支數', matchStats.matchedCount],
        ['每日觀看目標（支/日）', state.dailyVideoGoal],
        ['睡前護盾設定時間', state.bedtime],
        ['連續睡眠挑戰打卡天數', getCurrentStreak()],
        ['累計打卡天數', state.checkInDates.length],
        ['已開啟類別黑名單', state.blacklistedCategories.join(' / ') || '無'],
        ['自訂過濾關鍵字', state.customKeywords.join(' / ') || '無'],
        [],
        ['常看頻道 Top 5', '觀看支數'],
        ...td.topChannels.map((c) => [c.name, c.count]),
        [],
        ['星期', '總觀看支數', '23:00–05:00 活躍支數'],
        ...WEEKDAY_LABELS.map((lbl, idx) => [lbl, td.weekdayCounts[idx], td.weekdayLateCounts[idx]]),
        [],
        ['黑名單命中規則', '命中支數'],
        ...matchStats.ruleBreakdown.map(([rule, count]) => [rule, count])
      ];
    } else {
      const meta = appData.meta;
      rows = [
        ['不滑了｜YouTube / Shorts 自主護盾 — 本週自主調節報表（預設範例資料）'],
        ['統計區間', meta.weekRange],
        ['平台', meta.platform],
        ['平日平均觀看（分鐘/日）', meta.weekdayAvgMinutes],
        ['週末平均觀看（分鐘/日）', meta.weekendAvgMinutes],
        ['週末與平日差距（分鐘）', `+${meta.weekendDiffMinutes}`],
        ['23:00 後觀看總計（分鐘）', meta.totalLateNightMinutes],
        ['睡前 1 小時入睡延遲風險（分鐘）', meta.sleepDelayRiskMinutes],
        ['目前每日自主上限（分鐘）', state.dailyLimitMinutes],
        ['睡前溫和鎖定時間', state.bedtime],
        ['連續睡眠挑戰打卡天數', getCurrentStreak()],
        ['累計打卡天數', state.checkInDates.length],
        ['已開啟類別黑名單', state.blacklistedCategories.join(' / ') || '無'],
        ['自訂過濾關鍵字', state.customKeywords.join(' / ') || '無'],
        [],
        ['日期', '星期', '當日總時長(分鐘)', '23:00後觀看(分鐘)', '是否週末', '睡前挑戰達成'],
        ...appData.dailyLogs.map((d) => [
          d.date,
          d.dayLabel,
          d.totalMinutes,
          d.lateNightMinutes,
          d.isWeekend ? '是' : '否',
          d.challengeDone ? '達成' : '未達成'
        ]),
        [],
        ['觀看類別', '累計時長(分鐘)', '黑名單狀態'],
        ...appData.categorySummary.map((c) => [
          c.category,
          c.minutes,
          state.blacklistedCategories.includes(c.category) ? '已過濾' : '允許'
        ])
      ];
    }

    const csv = '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const prefix = dataMode === 'takeout' ? 'buhuale-youtube-report' : 'buhuale-weekly-report';
    const filename = `${prefix}-${buildDateStamp()}.csv`;
    triggerDownload(csv, filename, 'text/csv;charset=utf-8;');
    showExportToast(`已匯出 CSV 報表（${filename}），可直接用 Excel 開啟共讀。`);
  }

  function exportTextSummary() {
    let lines;
    if (dataMode === 'takeout' && takeoutData) {
      const td = takeoutData;
      const matchStats = computeRecordBlacklistMatches();
      lines = [
        '【不滑了｜YouTube / Shorts 自主護盾】本機紀錄共讀摘要',
        `紀錄區間：${td.rangeLabel}（${td.rangeTitle}）`,
        `偵測時區：${td.timeZoneLabel}`,
        `資料驗證：有效 ${td.totalCount} 筆（全檔 ${td.totalValidAllCount} 筆）／已略過 ${td.skippedCount} 筆`,
        '說明：Google Takeout 不含觀看秒數，以下均以觀看支數呈現。',
        '--------------------------------------------',
        `1. 有效觀看支數：${td.totalCount} 支（含疑似 Shorts ${td.shortsCount} 支）`,
        `2. 平日 vs 週末：平日 ${td.weekdayCount} 支 / 週末 ${td.weekendCount} 支`,
        `3. 深夜 23:00–05:00 活躍：${td.lateNightCount} 支`,
        `4. 命中黑名單關鍵字：${matchStats.matchedCount} 支`,
        `5. 每日觀看目標：${state.dailyVideoGoal} 支/日｜睡前護盾：${state.bedtime}（連續打卡 ${getCurrentStreak()} 天）`,
        `6. 常看頻道 Top 5：${td.topChannels.map((c) => `${c.name}(${c.count})`).join('、')}`,
        '--------------------------------------------',
        '【非衝突式親子共讀建議】',
        `試著先${getCurrentStreak() > 0 ? `肯定孩子已連續 ${getCurrentStreak()} 天完成睡前打卡` : '用好奇取代責備'}，再一起聊聊：「最近最常出現的是 ${td.topChannels[0]?.name || '常看頻道'}，23:00–05:00 共有 ${td.lateNightCount} 支，我們要不要一起設定晚上休息的約定？」`
      ];
    } else {
      const meta = appData.meta;
      lines = [
        '【不滑了｜YouTube / Shorts 自主護盾】本週自主調節摘要（預設範例）',
        `統計區間：${meta.weekRange}`,
        '--------------------------------------------',
        `1. 平日平均觀看：${meta.weekdayAvgMinutes} 分鐘/日`,
        `2. 週末平均觀看：${meta.weekendAvgMinutes} 分鐘/日（比平日多 +${meta.weekendDiffMinutes} 分鐘）`,
        `3. ${state.bedtime} 後觀看總計：${meta.totalLateNightMinutes} 分鐘（集中於 ${meta.lateNightNightsCount} 晚）`,
        `4. 睡眠風險提醒：睡前 1 小時滑手機平均延遲入睡 ${meta.sleepDelayRiskMinutes} 分鐘`,
        `5. 自主護盾設定：每日上限 ${state.dailyLimitMinutes} 分鐘｜睡前鎖定 ${state.bedtime}`,
        `6. 連續睡眠挑戰打卡：${getCurrentStreak()} 天`,
        `7. 已封鎖類別：${state.blacklistedCategories.join('、') || '無'}`,
        `8. 自訂關鍵字：${state.customKeywords.join('、') || '無'}`,
        '--------------------------------------------',
        '【非衝突式親子共讀建議】',
        `試著先${getCurrentStreak() > 0 ? `肯定孩子已連續 ${getCurrentStreak()} 天完成睡前打卡` : '用好奇取代責備'}，再一起討論：「週末比平日多滑了 ${meta.weekendDiffMinutes} 分鐘，我們週末可以一起安排什麼好玩的活動嗎？」`
      ];
    }

    const filename = `buhuale-summary-${buildDateStamp()}.txt`;
    triggerDownload(lines.join('\n'), filename, 'text/plain;charset=utf-8;');
    showExportToast(`已下載文字摘要（${filename}），方便與家人共讀分享。`);
  }

  function resetAllData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore restricted storage mode
    }
    stopBreathingCooldown();
    closeLockOverlay();
    state = cloneDefaultState();
    dataMode = 'default';
    takeoutRange = '90d';
    takeoutRawParsed = null;
    takeoutData = null;

    const shieldToast = document.getElementById('shield-tool-toast');
    if (shieldToast) shieldToast.hidden = true;

    const feedback = document.getElementById('challenge-feedback');
    if (feedback) feedback.hidden = true;
    const kwFeedback = document.getElementById('keyword-feedback');
    if (kwFeedback) kwFeedback.textContent = '';
    const errEl = document.getElementById('import-error-banner');
    if (errEl) errEl.hidden = true;

    syncConnectionUI();
    renderCategoryChips();
    renderKeywordList();
    renderQuickChannelBlock();
    renderHistoryBlacklistMatches();
    loadSampleVideo(0);
    renderShieldPage();
    updateReadingDynamicText();
    renderAnalytics();
    showExportToast('已重設所有本機設定與紀錄狀態。');
  }

  function showExportToast(message) {
    const toast = document.getElementById('export-toast');
    document.getElementById('export-toast-text').textContent = message;
    toast.hidden = false;
  }

  // ========================================================================
  // Event Wiring
  // ========================================================================
  function bindEvents() {
    // Bottom Navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchPage(btn.dataset.nav));
    });

    // Analytics -> Shield shortcut
    document.getElementById('goto-shield-btn').addEventListener('click', () => switchPage('shield'));

    // Google Takeout import controls
    const fileInput = document.getElementById('takeout-file-input');
    document.getElementById('import-takeout-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleTakeoutFileChange);
    document.getElementById('revert-default-btn').addEventListener('click', revertToDefaultData);
    document.querySelectorAll('#takeout-range-switcher .range-tab').forEach((btn) => {
      btn.addEventListener('click', () => applyTakeoutRange(btn.dataset.range));
    });

    // Filter page events
    document.getElementById('keyword-form').addEventListener('submit', handleAddKeyword);
    document.getElementById('prev-sample-btn').addEventListener('click', () => loadSampleVideo(currentSampleIndex - 1));
    document.getElementById('next-sample-btn').addEventListener('click', () => loadSampleVideo(currentSampleIndex + 1));
    document.getElementById('test-title-input').addEventListener('input', evaluateCurrentFeedInput);
    document.getElementById('test-tags-input').addEventListener('input', evaluateCurrentFeedInput);
    document.getElementById('test-cat-select').addEventListener('change', evaluateCurrentFeedInput);

    // Shield page events
    document.getElementById('daily-limit-slider').addEventListener('input', (e) => {
      updateDailyLimit(e.target.value);
    });
    document.getElementById('limit-minus-btn').addEventListener('click', () => {
      const current = dataMode === 'takeout' ? state.dailyVideoGoal : state.dailyLimitMinutes;
      updateDailyLimit(current - 5);
    });
    document.getElementById('limit-plus-btn').addEventListener('click', () => {
      const current = dataMode === 'takeout' ? state.dailyVideoGoal : state.dailyLimitMinutes;
      updateDailyLimit(current + 5);
    });

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => updateBedtime(btn.dataset.bedtime));
    });
    document.getElementById('bedtime-input').addEventListener('change', (e) => {
      updateBedtime(e.target.value);
    });

    document.getElementById('preview-lock-btn').addEventListener('click', () => {
      openLockOverlay();
    });

    document.getElementById('download-ics-btn').addEventListener('click', downloadBedtimeIcs);
    document.getElementById('copy-reminder-btn').addEventListener('click', copyBedtimeReminder);

    document.getElementById('start-challenge-btn').addEventListener('click', () => {
      completeTodayCheckIn('已確認手機放房外，');
    });

    // 60s Breathing Cooldown overlay events
    document.getElementById('lock-close-btn').addEventListener('click', closeLockOverlay);
    document.getElementById('breath-restart-btn').addEventListener('click', startBreathingCooldown);
    document.getElementById('lock-checkin-btn').addEventListener('click', () => {
      stopBreathingCooldown();
      const result = completeTodayCheckIn('完成 60 秒慢呼吸降溫，');
      document.getElementById('lock-done-streak-note').textContent = result.alreadyDone
        ? `晚安！今天已完成打卡，目前連續：${result.streak} 天`
        : `晚安！已完成今日打卡，目前連續：${result.streak} 天`;
      document.getElementById('lock-state-breathing').hidden = true;
      document.getElementById('lock-state-done').hidden = false;
    });
    document.getElementById('lock-done-return-btn').addEventListener('click', () => {
      closeLockOverlay();
      switchPage('shield');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.getElementById('lock-overlay').hidden) {
        closeLockOverlay();
      }
    });

    // Reading page events
    document.getElementById('tab-teen').addEventListener('click', () => selectReadingTab('teen'));
    document.getElementById('tab-parent').addEventListener('click', () => selectReadingTab('parent'));
    document.getElementById('export-csv-btn').addEventListener('click', exportCsvReport);
    document.getElementById('export-txt-btn').addEventListener('click', exportTextSummary);
    document.getElementById('reset-demo-btn').addEventListener('click', resetAllData);
  }

  // ========================================================================
  // Initialize
  // ========================================================================
  async function init() {
    await loadSampleData();
    bindEvents();
    syncConnectionUI();
    renderCategoryChips();
    renderKeywordList();
    renderQuickChannelBlock();
    renderHistoryBlacklistMatches();
    loadSampleVideo(0);
    renderShieldPage();
    updateReadingDynamicText();
    renderAnalytics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
