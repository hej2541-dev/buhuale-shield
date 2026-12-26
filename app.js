/* ==========================================================================
   不滑了｜短影音自主護盾 — Client-side Interactive Logic
   Pure frontend (no backend required). Persists settings in localStorage.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'buhuale_shield_state_v1';
  const BUFFER_DURATION_SEC = 5 * 60; // 5 minutes

  const FILTER_CATEGORIES = [
    { id: '美妝穿搭', icon: 'face_retouching_natural', keywords: ['美妝', '穿搭', '彩妝', '唇釉', '底妝', '顯瘦', '妝容', '偽素顏', '護膚'] },
    { id: '兒童內容', icon: 'child_care', keywords: ['兒童', '卡通', '兒歌', '黏土', '寶寶', '動畫', '小恐龍', '玩具故事'] },
    { id: '帶貨開箱', icon: 'shopping_bag', keywords: ['帶貨', '開箱', '限時', '搶購', '禮包', '盲盒', '團購', '下單', '好物', '平價'] },
    { id: '深夜高刺激影片', icon: 'bolt', keywords: ['深夜', '凌晨', '宵夜', '吃播', '驚悚', '高能', '電音', '恐怖', '反轉', '刺激', '爆辣'] },
    { id: '挑戰惡搞', icon: 'celebration', keywords: ['挑戰', '惡搞', '整人', '懲罰', '憋笑', 'prank'] }
  ];

  // Fallback embedded dataset so file:// or offline open still works identically to sample_data.json
  const FALLBACK_DATA = {
    meta: {
      appName: '不滑了｜短影音自主護盾',
      userProfile: '12–15 歲青少年自主調節示範帳號（小宇）',
      weekRange: '2026/12/20 – 2026/12/26',
      platform: 'TikTok',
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
      { id: 'w01', date: '2026-12-26', dayLabel: '週日', time: '16:20', after23: false, title: '3 分鐘學會 Lo-fi 吉他和弦轉換', creator: '@guitar.notes', category: '學習與音樂', hashtags: ['#音樂學習', '#吉他練習'], durationMinutes: 18 },
      { id: 'w02', date: '2026-12-26', dayLabel: '週日', time: '15:05', after23: false, title: '冬季顯瘦穿搭 5 套平價示範', creator: '@momo.style', category: '美妝穿搭', hashtags: ['#穿搭', '#美妝穿搭', '#冬季'], durationMinutes: 24 },
      { id: 'w03', date: '2026-12-25', dayLabel: '週六', time: '21:15', after23: false, title: '超狂盲盒限時開箱！最後一件竟然中隱藏版', creator: '@unbox.daily', category: '帶貨開箱', hashtags: ['#開箱', '#限時搶購', '#盲盒'], durationMinutes: 29 },
      { id: 'w04', date: '2026-12-25', dayLabel: '週六', time: '19:40', after23: false, title: '校園 10 秒憋笑挑戰，最後一個太狠了', creator: '@prank.crew', category: '挑戰惡搞', hashtags: ['#挑戰', '#惡搞', '#校園'], durationMinutes: 26 },
      { id: 'w05', date: '2026-12-24', dayLabel: '週五', time: '20:10', after23: false, title: '段考物理必背公式動畫記憶法', creator: '@study.spark', category: '學習與音樂', hashtags: ['#讀書筆記', '#物理', '#國中'], durationMinutes: 22 },
      { id: 'w06', date: '2026-12-24', dayLabel: '週五', time: '18:30', after23: false, title: '開架唇釉 6 色黃皮實測無濾鏡', creator: '@lip.lab', category: '美妝穿搭', hashtags: ['#美妝', '#唇釉試色'], durationMinutes: 20 },
      { id: 'w07', date: '2026-12-23', dayLabel: '週四', time: '21:45', after23: false, title: '超可愛兒童卡通黏土故事合集', creator: '@kid.clay', category: '兒童內容', hashtags: ['#兒童卡通', '#手作'], durationMinutes: 16 },
      { id: 'w08', date: '2026-12-22', dayLabel: '週三', time: '23:18', after23: true, title: '深夜極限爆吃辣火雞麵 ASMR 宵夜吃播', creator: '@midnight.bite', category: '深夜高刺激影片', hashtags: ['#宵夜吃播', '#深夜', '#ASMR'], durationMinutes: 14 },
      { id: 'w09', date: '2026-12-22', dayLabel: '週三', time: '19:20', after23: false, title: '夜市百元神奇小物帶貨開箱實測', creator: '@shop.now.tw', category: '帶貨開箱', hashtags: ['#開箱', '#帶貨', '#好物推薦'], durationMinutes: 21 },
      { id: 'w10', date: '2026-12-21', dayLabel: '週二', time: '23:32', after23: true, title: '15 秒反轉都市傳說驚悚音效版', creator: '@twist.zone', category: '深夜高刺激影片', hashtags: ['#深夜高刺激', '#反轉', '#都市傳說'], durationMinutes: 22 },
      { id: 'w11', date: '2026-12-21', dayLabel: '週二', time: '18:55', after23: false, title: '雙人默契接歌懲罰大挑戰', creator: '@fun.duo', category: '挑戰惡搞', hashtags: ['#挑戰惡搞', '#接歌'], durationMinutes: 19 },
      { id: 'w12', date: '2026-12-20', dayLabel: '週一', time: '23:12', after23: true, title: '快節奏電音霓虹視覺衝擊合集（停不下來）', creator: '@neon.pulse', category: '深夜高刺激影片', hashtags: ['#深夜', '#高能剪輯', '#電音'], durationMinutes: 15 },
      { id: 'w13', date: '2026-12-20', dayLabel: '週一', time: '17:45', after23: false, title: '英文單字詞根速記 5 分鐘挑戰', creator: '@eng.bites', category: '學習與音樂', hashtags: ['#英文學習', '#會考'], durationMinutes: 14 },
      { id: 'w14', date: '2026-12-20', dayLabel: '週一', time: '16:30', after23: false, title: '早八偽素顏 5 分鐘快速底妝教學', creator: '@daily.glow', category: '美妝穿搭', hashtags: ['#美妝', '#偽素顏', '#穿搭'], durationMinutes: 17 }
    ],
    sampleFeedVideos: [
      { id: 'f01', creator: '@shop.now.tw', title: '直播限定！99 元超狂手機殼大禮包開箱實測', category: '帶貨開箱', hashtags: ['#開箱', '#限時搶購', '#帶貨'], durationLabel: '0:48', views: '18.4 萬', accentTheme: 'amber' },
      { id: 'f02', creator: '@momo.style', title: '韓系秋冬氛圍感妝容與百搭針織穿搭', category: '美妝穿搭', hashtags: ['#美妝', '#穿搭', '#冬季妝容'], durationLabel: '0:55', views: '12.6 萬', accentTheme: 'rose' },
      { id: 'f03', creator: '@midnight.bite', title: '凌晨 1 點爆辣起司麵雙倍音效宵夜吃播', category: '深夜高刺激影片', hashtags: ['#宵夜吃播', '#深夜', '#高能'], durationLabel: '1:02', views: '24.1 萬', accentTheme: 'navy' },
      { id: 'f04', creator: '@study.spark', title: '3 分鐘搞懂牛頓三大運動定律生活圖解', category: '學習與音樂', hashtags: ['#物理', '#讀書筆記', '#國中'], durationLabel: '0:58', views: '6.2 萬', accentTheme: 'teal' },
      { id: 'f05', creator: '@prank.crew', title: '整人挑戰！假裝打翻珍奶看同學 10 秒反應', category: '挑戰惡搞', hashtags: ['#挑戰', '#惡搞', '#整人'], durationLabel: '0:36', views: '31.5 萬', accentTheme: 'plum' },
      { id: 'f06', creator: '@kid.clay', title: '會唱歌的小恐龍睡前卡通動畫兒歌', category: '兒童內容', hashtags: ['#兒童卡通', '#兒歌', '#動畫'], durationLabel: '1:15', views: '9.8 萬', accentTheme: 'slate' },
      { id: 'f07', creator: '@guitar.notes', title: '睡前放鬆木吉他指彈：雨聲與和弦循環', category: '學習與音樂', hashtags: ['#吉他', '#輕音樂', '#放鬆'], durationLabel: '1:20', views: '4.5 萬', accentTheme: 'teal' },
      { id: 'f08', creator: '@unbox.daily', title: '超便宜文具組開箱，居然能抽到隱藏款？', category: '學習與音樂', hashtags: ['#開箱', '#文具', '#生活'], durationLabel: '0:42', views: '7.9 萬', accentTheme: 'amber' }
    ]
  };

  const DEFAULT_STATE = {
    blacklistedCategories: ['美妝穿搭', '帶貨開箱', '深夜高刺激影片'],
    customKeywords: ['#開箱', '#限時搶購', '#宵夜吃播'],
    dailyLimitMinutes: 75,
    bedtime: '23:00',
    grayscaleEnabled: false,
    streakDays: 4,
    lastChallengeAt: null
  };

  let appData = FALLBACK_DATA;
  let state = loadState();
  let activePage = 'analytics';
  let currentSampleIndex = 0;
  let categoryChart = null;
  let trendChart = null;
  let bufferTimerId = null;
  let bufferRemainingSec = 0;
  let challengeCompletedInModal = false;

  // ========================================================================
  // State Persistence
  // ========================================================================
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
        bedtime: typeof parsed.bedtime === 'string' && /^\d{2}:\d{2}$/.test(parsed.bedtime)
          ? parsed.bedtime
          : DEFAULT_STATE.bedtime,
        grayscaleEnabled: Boolean(parsed.grayscaleEnabled),
        streakDays: clampNumber(parsed.streakDays, 0, 999, DEFAULT_STATE.streakDays),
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
      bedtime: DEFAULT_STATE.bedtime,
      grayscaleEnabled: DEFAULT_STATE.grayscaleEnabled,
      streakDays: DEFAULT_STATE.streakDays,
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

  function formatNowLabel() {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${mm}/${dd} ${hh}:${min}`;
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
      // Gracefully keep FALLBACK_DATA when opened via file:// or offline
      appData = FALLBACK_DATA;
    }
  }

  // ========================================================================
  // Navigation
  // ========================================================================
  function switchPage(pageId) {
    activePage = pageId;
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
    } else if (pageId === 'reading') {
      updateReadingDynamicText();
    }
  }

  // ========================================================================
  // Page 1: Analytics & Chart.js
  // ========================================================================
  function renderAnalytics() {
    const meta = appData.meta;
    const weekdayLogs = appData.dailyLogs.filter((d) => !d.isWeekend);
    const overLimitWeekdays = weekdayLogs.filter((d) => d.totalMinutes > state.dailyLimitMinutes).length;

    document.getElementById('analytics-week-range').textContent = meta.weekRange;
    document.getElementById('kpi-weekday-avg').textContent = String(meta.weekdayAvgMinutes);
    document.getElementById('kpi-weekend-avg').textContent = String(meta.weekendAvgMinutes);
    document.getElementById('kpi-weekend-diff').textContent = `比平日多 +${meta.weekendDiffMinutes} 分鐘`;
    document.getElementById('kpi-late-night').textContent = String(meta.totalLateNightMinutes);
    document.getElementById('kpi-late-nights-note').textContent = `集中於 ${meta.lateNightNightsCount} 個平日深夜`;
    document.getElementById('kpi-daily-limit').textContent = String(state.dailyLimitMinutes);
    document.getElementById('kpi-limit-status').textContent =
      overLimitWeekdays === 0 ? '平日 5 天皆在上限內' : `平日有 ${overLimitWeekdays} 天超過上限`;

    document.getElementById('risk-threshold-text').textContent = state.bedtime;
    document.getElementById('risk-late-minutes').textContent = String(meta.totalLateNightMinutes);
    document.getElementById('analytics-total-badge').textContent = `${meta.totalWeeklyMinutes} 分`;
    document.getElementById('analytics-streak-inline').textContent = String(state.streakDays);

    const blockedCount = state.blacklistedCategories.length;
    document.getElementById('category-chart-note').textContent =
      blockedCount > 0
        ? `目前有 ${blockedCount} 個類別已設為黑名單（長條圖以「已過濾」標示），可在「過濾」頁調整。`
        : '目前尚未開啟任何類別黑名單，可至「過濾」頁勾選想攔截的內容。';

    renderAnalyticsProgress();
    renderWatchHistoryList();
    renderCharts();
  }

  function renderAnalyticsProgress() {
    const meta = appData.meta;
    const limit = Math.max(1, state.dailyLimitMinutes);
    const totalWeekly = Math.max(1, meta.totalWeeklyMinutes);

    // 1. Weekday avg vs daily limit
    const weekdayPct = Math.round((meta.weekdayAvgMinutes / limit) * 100);
    const weekdayTone = weekdayPct > 100 ? 'is-red' : 'is-teal';
    const weekdayPctEl = document.getElementById('progress-weekday-pct');
    const weekdayBarEl = document.getElementById('progress-weekday-bar');
    weekdayPctEl.textContent = `${weekdayPct}%`;
    weekdayPctEl.className = `progress-pct mono ${weekdayTone === 'is-red' ? 'is-red' : ''}`;
    weekdayBarEl.style.width = `${Math.min(100, weekdayPct)}%`;
    weekdayBarEl.className = `progress-fill ${weekdayTone}`;
    document.getElementById('progress-weekday-detail').textContent =
      `平日平均 ${meta.weekdayAvgMinutes} 分 / 每日上限 ${limit} 分${weekdayPct > 100 ? '（已超過上限）' : '（在自主範圍內）'}`;

    // 2. Weekend avg vs daily limit
    const weekendPct = Math.round((meta.weekendAvgMinutes / limit) * 100);
    const weekendTone = weekendPct > 100 ? 'is-red' : 'is-amber';
    const weekendPctEl = document.getElementById('progress-weekend-pct');
    const weekendBarEl = document.getElementById('progress-weekend-bar');
    weekendPctEl.textContent = `${weekendPct}%`;
    weekendPctEl.className = `progress-pct mono ${weekendTone}`;
    weekendBarEl.style.width = `${Math.min(100, weekendPct)}%`;
    weekendBarEl.className = `progress-fill ${weekendTone}`;
    document.getElementById('progress-weekend-detail').textContent =
      `週末平均 ${meta.weekendAvgMinutes} 分 / 每日上限 ${limit} 分${weekendPct > 100 ? `（超出 ${meta.weekendAvgMinutes - limit} 分）` : '（在自主範圍內）'}`;

    // 3. Filterable blocked minutes share
    const blockedMinutes = appData.categorySummary
      .filter((c) => state.blacklistedCategories.includes(c.category))
      .reduce((sum, c) => sum + c.minutes, 0);
    const filterPct = Math.round((blockedMinutes / totalWeekly) * 100);
    const filterPctEl = document.getElementById('progress-filter-pct');
    const filterBarEl = document.getElementById('progress-filter-bar');
    filterPctEl.textContent = `${filterPct}%`;
    filterPctEl.className = 'progress-pct mono';
    filterBarEl.style.width = `${Math.min(100, filterPct)}%`;
    filterBarEl.className = 'progress-fill is-teal';
    document.getElementById('progress-filter-detail').textContent =
      `目前黑名單可攔截 ${blockedMinutes} 分 / 本週總時長 ${totalWeekly} 分（已選 ${state.blacklistedCategories.length} 類）`;
  }

  function renderWatchHistoryList() {
    const listEl = document.getElementById('watch-history-list');
    if (!listEl) return;
    const items = (appData.watchHistory || []).slice(0, 8);
    listEl.innerHTML = items.map((item) => {
      const isBlocked = state.blacklistedCategories.includes(item.category);
      return `
        <li class="history-item">
          <div class="history-main">
            <span class="history-title">${escapeHtml(item.title)}</span>
            <div class="history-meta">
              <span class="mono">${escapeHtml(item.dayLabel)} ${escapeHtml(item.time)}</span>
              <span class="badge ${isBlocked ? 'red' : 'muted'}">${escapeHtml(item.category)}${isBlocked ? ' · 已封鎖' : ''}</span>
              ${item.after23 ? '<span class="badge red">23:00 後</span>' : ''}
            </div>
          </div>
          <span class="history-dur">${item.durationMinutes} 分</span>
        </li>
      `;
    }).join('');
  }

  function renderCharts() {
    if (typeof Chart === 'undefined') {
      return;
    }

    // Chart 1: Category Distribution Bar Chart
    const catCtx = document.getElementById('category-chart');
    if (catCtx) {
      const labels = appData.categorySummary.map((c) =>
        state.blacklistedCategories.includes(c.category) ? `${c.category}\n(已過濾)` : c.category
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

      if (categoryChart) {
        categoryChart.data.labels = displayLabels;
        categoryChart.data.datasets[0].data = values;
        categoryChart.data.datasets[0].backgroundColor = bgColors;
        categoryChart.data.datasets[0].borderColor = borderColors;
        categoryChart.update();
      } else {
        categoryChart = new Chart(catCtx, {
          type: 'bar',
          data: {
            labels: displayLabels,
            datasets: [
              {
                label: '觀看分鐘數',
                data: values,
                backgroundColor: bgColors,
                borderColor: borderColors,
                borderWidth: 1,
                borderRadius: 6,
                maxBarThickness: 38
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  title: (items) => {
                    const idx = items[0]?.dataIndex ?? 0;
                    return labels[idx].replace('\n', ' ');
                  },
                  label: (ctx) => ` ${ctx.parsed.y} 分鐘`
                }
              }
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: {
                  color: '#475559',
                  font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' }
                }
              },
              y: {
                beginAtZero: true,
                suggestedMax: 160,
                grid: { color: '#EAEFF2' },
                ticks: {
                  color: '#475559',
                  font: { family: '"Spline Sans Mono", monospace', size: 11 },
                  callback: (v) => `${v}m`
                }
              }
            }
          }
        });
      }
    }

    // Chart 2: Daily Trend Line Chart
    const trendCtx = document.getElementById('trend-chart');
    if (trendCtx) {
      const days = appData.dailyLogs.map((d) => d.dayLabel);
      const totals = appData.dailyLogs.map((d) => d.totalMinutes);
      const lateNights = appData.dailyLogs.map((d) => d.lateNightMinutes);
      const limitLine = appData.dailyLogs.map(() => state.dailyLimitMinutes);

      if (trendChart) {
        trendChart.data.labels = days;
        trendChart.data.datasets[0].data = totals;
        trendChart.data.datasets[1].data = lateNights;
        trendChart.data.datasets[2].data = limitLine;
        trendChart.data.datasets[2].label = `每日上限 (${state.dailyLimitMinutes}分)`;
        trendChart.options.scales.y.suggestedMax = Math.max(130, state.dailyLimitMinutes + 15);
        trendChart.update();
      } else {
        trendChart = new Chart(trendCtx, {
          type: 'line',
          data: {
            labels: days,
            datasets: [
              {
                label: '每日總時長',
                data: totals,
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
                data: lateNights,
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
                data: limitLine,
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
              tooltip: {
                callbacks: {
                  label: (ctx) => ` ${ctx.dataset.label}：${ctx.parsed.y} 分鐘`
                }
              }
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: {
                  color: '#475559',
                  font: { family: '"Noto Sans TC", sans-serif', size: 11, weight: '500' }
                }
              },
              y: {
                beginAtZero: true,
                suggestedMax: Math.max(130, state.dailyLimitMinutes + 15),
                grid: { color: '#EAEFF2' },
                ticks: {
                  color: '#475559',
                  font: { family: '"Spline Sans Mono", monospace', size: 11 },
                  callback: (v) => `${v}m`
                }
              }
            }
          }
        });
      }
    }
  }

  // ========================================================================
  // Page 2: Content Blacklist & Simulated Feed Tester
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
        evaluateCurrentFeedInput();
        renderCharts();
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
          evaluateCurrentFeedInput();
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
    evaluateCurrentFeedInput();
  }

  function renderSampleDots() {
    const container = document.getElementById('sample-dots');
    if (!container) return;
    const samples = appData.sampleFeedVideos || [];
    container.innerHTML = samples.map((video, idx) => `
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
    const combinedText = `${video.title} ${video.tagsText}`.toLowerCase();
    const resolvedCategory = video.selectedCategory === 'AUTO'
      ? detectCategoryFromText(combinedText)
      : video.selectedCategory;

    const matchedRules = [];

    // 1. Check blacklisted category
    if (state.blacklistedCategories.includes(resolvedCategory)) {
      matchedRules.push(resolvedCategory);
    } else if (video.selectedCategory === 'AUTO') {
      // Also check any blacklisted category keyword match in auto mode
      FILTER_CATEGORIES.forEach((cat) => {
        if (state.blacklistedCategories.includes(cat.id) &&
            cat.keywords.some((kw) => combinedText.includes(kw.toLowerCase())) &&
            !matchedRules.includes(cat.id)) {
          matchedRules.push(cat.id);
        }
      });
    }

    // 2. Check custom keywords (support matching #開箱 as either "#開箱" or "開箱")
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
  // Page 3: Bedtime Shield, Grayscale & Sleep Challenge
  // ========================================================================
  function renderShieldPage() {
    document.getElementById('daily-limit-value').textContent = String(state.dailyLimitMinutes);
    document.getElementById('daily-limit-slider').value = String(state.dailyLimitMinutes);

    document.getElementById('bedtime-input').value = state.bedtime;
    document.getElementById('preview-lock-btn-text').textContent = `預覽 ${state.bedtime} 溫和鎖定畫面`;
    document.getElementById('lock-time-display').textContent = state.bedtime;

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bedtime === state.bedtime);
    });

    const appShell = document.getElementById('app-shell');
    const graySwitch = document.getElementById('grayscale-switch');
    appShell.classList.toggle('grayscale-mode', state.grayscaleEnabled);
    graySwitch.setAttribute('aria-checked', String(state.grayscaleEnabled));

    renderStreakSection();
  }

  function renderStreakSection() {
    document.getElementById('streak-days-value').textContent = String(state.streakDays);
    document.getElementById('lock-streak-display').textContent = `${state.streakDays} 天`;
    document.getElementById('analytics-streak-inline').textContent = String(state.streakDays);

    const lastSavedEl = document.getElementById('streak-last-saved');
    lastSavedEl.textContent = state.lastChallengeAt
      ? `上次紀錄：${state.lastChallengeAt}`
      : '上次紀錄：示範初始狀態';

    const dotsContainer = document.getElementById('streak-dots');
    const dayLabels = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];
    const completedInCycle = state.streakDays % 7 === 0 && state.streakDays > 0 ? 7 : state.streakDays % 7;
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
    state.dailyLimitMinutes = clampNumber(newVal, 30, 150, 75);
    saveState();
    renderShieldPage();
    renderAnalytics();
  }

  function updateBedtime(newTime) {
    if (!/^\d{2}:\d{2}$/.test(newTime)) return;
    state.bedtime = newTime;
    saveState();
    renderShieldPage();
    updateReadingDynamicText();
    document.getElementById('risk-threshold-text').textContent = state.bedtime;
  }

  function incrementSleepStreak(sourceNote) {
    state.streakDays += 1;
    state.lastChallengeAt = formatNowLabel();
    saveState();
    renderStreakSection();
    updateReadingDynamicText();

    const feedback = document.getElementById('challenge-feedback');
    const feedbackText = document.getElementById('challenge-feedback-text');
    feedback.hidden = false;
    feedbackText.textContent = `${sourceNote}太棒了！連續睡前挑戰已推進至第 ${state.streakDays} 天（已存於 localStorage）。`;
  }

  // ========================================================================
  // Page 4: Fullscreen Gentle Lock Overlay & 5-Min Buffer Timer
  // ========================================================================
  function openLockOverlay(initialSubState) {
    const overlay = document.getElementById('lock-overlay');
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';

    document.getElementById('lock-time-display').textContent = state.bedtime;
    document.getElementById('lock-streak-display').textContent = `${state.streakDays} 天`;
    challengeCompletedInModal = false;

    const target = initialSubState || (bufferRemainingSec > 0 ? 'buffer' : 'prompt');
    showLockSubState(target);
  }

  function closeLockOverlay() {
    document.getElementById('lock-overlay').hidden = true;
    document.body.style.overflow = '';
  }

  function showLockSubState(subState) {
    document.getElementById('lock-state-prompt').hidden = subState !== 'prompt';
    document.getElementById('lock-state-buffer').hidden = subState !== 'buffer';
    document.getElementById('lock-state-done').hidden = subState !== 'done';

    if (subState === 'done') {
      document.getElementById('lock-done-streak-note').textContent =
        `晚安！目前連續挑戰：${state.streakDays} 天`;
      const recordBtn = document.getElementById('lock-done-record-btn');
      recordBtn.innerHTML = `
        <span class="material-symbols-outlined" aria-hidden="true">emoji_events</span>
        <span>${challengeCompletedInModal ? '已紀錄今晚挑戰，返回護盾頁' : '紀錄今晚挑戰 +1 天並返回'}</span>
      `;
    }
  }

  function startBufferCountdown() {
    stopBufferCountdown();
    bufferRemainingSec = BUFFER_DURATION_SEC;
    updateBufferUI();
    showLockSubState('buffer');

    bufferTimerId = window.setInterval(() => {
      bufferRemainingSec -= 1;
      if (bufferRemainingSec <= 0) {
        stopBufferCountdown();
        openLockOverlay('prompt');
        return;
      }
      updateBufferUI();
    }, 1000);
  }

  function stopBufferCountdown() {
    if (bufferTimerId !== null) {
      window.clearInterval(bufferTimerId);
      bufferTimerId = null;
    }
    bufferRemainingSec = 0;
    const pill = document.getElementById('header-buffer-pill');
    if (pill) pill.hidden = true;
  }

  function updateBufferUI() {
    const formatted = formatMMSS(bufferRemainingSec);
    const pct = Math.max(0, Math.min(100, (bufferRemainingSec / BUFFER_DURATION_SEC) * 100));

    document.getElementById('buffer-countdown-display').textContent = formatted;
    document.getElementById('buffer-progress-bar').style.width = `${pct}%`;

    const pill = document.getElementById('header-buffer-pill');
    const pillText = document.getElementById('header-buffer-text');
    pill.hidden = false;
    pillText.textContent = formatted;
  }

  // ========================================================================
  // Page 5: Dual-Path Reading & Report Export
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

    document.getElementById('reading-teen-bedtime').textContent = state.bedtime;
    document.getElementById('reading-parent-bedtime').textContent = state.bedtime;

    document.getElementById('reading-teen-prompt').textContent =
      `主動和家人分享本週報表，你可以這樣說：「我有把${blockedText}過濾掉了，平日也控制在 ${appData.meta.weekdayAvgMinutes} 分鐘左右，這週已經連續 ${state.streakDays} 天完成睡前放手機挑戰！」`;

    document.getElementById('reading-parent-prompt').textContent =
      `試著先肯定孩子已連續 ${state.streakDays} 天完成睡前挑戰，再一起討論：「我發現週末比平日多滑了 ${appData.meta.weekendDiffMinutes} 分鐘，我們週末可以一起安排什麼好玩的活動嗎？」`;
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
    const meta = appData.meta;
    const rows = [
      ['不滑了｜短影音自主護盾 — 本週自主調節報表'],
      ['統計區間', meta.weekRange],
      ['平台', meta.platform],
      ['平日平均觀看（分鐘/日）', meta.weekdayAvgMinutes],
      ['週末平均觀看（分鐘/日）', meta.weekendAvgMinutes],
      ['週末與平日差距（分鐘）', `+${meta.weekendDiffMinutes}`],
      ['23:00 後觀看總計（分鐘）', meta.totalLateNightMinutes],
      ['睡前 1 小時入睡延遲風險（分鐘）', meta.sleepDelayRiskMinutes],
      ['目前每日自主上限（分鐘）', state.dailyLimitMinutes],
      ['睡前溫和鎖定時間', state.bedtime],
      ['連續睡眠挑戰天數', state.streakDays],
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

    const csv = '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const filename = `buhuale-weekly-report-${buildDateStamp()}.csv`;
    triggerDownload(csv, filename, 'text/csv;charset=utf-8;');
    showExportToast(`已匯出 CSV 報表（${filename}），可與家人共讀分享。`);
  }

  function exportTextSummary() {
    const meta = appData.meta;
    const lines = [
      '【不滑了｜短影音自主護盾】本週自主調節摘要',
      `統計區間：${meta.weekRange}`,
      `模擬帳號：${meta.userProfile}`,
      '--------------------------------------------',
      `1. 平日平均觀看：${meta.weekdayAvgMinutes} 分鐘/日`,
      `2. 週末平均觀看：${meta.weekendAvgMinutes} 分鐘/日（比平日多 +${meta.weekendDiffMinutes} 分鐘）`,
      `3. ${state.bedtime} 後觀看總計：${meta.totalLateNightMinutes} 分鐘（集中於 ${meta.lateNightNightsCount} 晚）`,
      `4. 睡眠風險提醒：睡前 1 小時滑手機平均延遲入睡 ${meta.sleepDelayRiskMinutes} 分鐘`,
      `5. 自主護盾設定：每日上限 ${state.dailyLimitMinutes} 分鐘｜睡前鎖定 ${state.bedtime}`,
      `6. 連續睡眠挑戰：${state.streakDays} 天`,
      `7. 已封鎖類別：${state.blacklistedCategories.join('、') || '無'}`,
      `8. 自訂關鍵字：${state.customKeywords.join('、') || '無'}`,
      '--------------------------------------------',
      '【非衝突式親子共讀建議】',
      `試著先肯定孩子已連續 ${state.streakDays} 天完成睡前挑戰，再一起討論：「週末比平日多滑了 ${meta.weekendDiffMinutes} 分鐘，我們週末可以一起安排什麼好玩的活動嗎？」`
    ];
    const filename = `buhuale-weekly-summary-${buildDateStamp()}.txt`;
    triggerDownload(lines.join('\n'), filename, 'text/plain;charset=utf-8;');
    showExportToast(`已下載文字摘要（${filename}），適合直接貼上與家人分享。`);
  }

  function resetAllDemoState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore restricted storage mode
    }
    stopBufferCountdown();
    closeLockOverlay();
    state = cloneDefaultState();
    const feedback = document.getElementById('challenge-feedback');
    if (feedback) feedback.hidden = true;
    const kwFeedback = document.getElementById('keyword-feedback');
    if (kwFeedback) kwFeedback.textContent = '';

    renderCategoryChips();
    renderKeywordList();
    loadSampleVideo(0);
    renderShieldPage();
    updateReadingDynamicText();
    renderAnalytics();
    showExportToast('已重設所有 Demo 狀態（localStorage 已清除），可重新上台示範。');
  }

  function showExportToast(message) {
    const toast = document.getElementById('export-toast');
    const toastText = document.getElementById('export-toast-text');
    toastText.textContent = message;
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

    // Header buffer countdown pill -> reopen countdown modal
    document.getElementById('header-buffer-pill').addEventListener('click', () => {
      openLockOverlay('buffer');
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
      updateDailyLimit(state.dailyLimitMinutes - 5);
    });
    document.getElementById('limit-plus-btn').addEventListener('click', () => {
      updateDailyLimit(state.dailyLimitMinutes + 5);
    });

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => updateBedtime(btn.dataset.bedtime));
    });
    document.getElementById('bedtime-input').addEventListener('change', (e) => {
      updateBedtime(e.target.value);
    });

    document.getElementById('grayscale-switch').addEventListener('click', () => {
      state.grayscaleEnabled = !state.grayscaleEnabled;
      saveState();
      renderShieldPage();
    });

    document.getElementById('preview-lock-btn').addEventListener('click', () => {
      openLockOverlay('prompt');
    });

    document.getElementById('start-challenge-btn').addEventListener('click', () => {
      incrementSleepStreak('已確認手機放房外，');
    });

    document.getElementById('reset-streak-btn').addEventListener('click', () => {
      state.streakDays = DEFAULT_STATE.streakDays;
      state.lastChallengeAt = null;
      saveState();
      renderStreakSection();
      updateReadingDynamicText();
      const feedback = document.getElementById('challenge-feedback');
      const feedbackText = document.getElementById('challenge-feedback-text');
      feedback.hidden = false;
      feedbackText.textContent = '已重設為預設連續 4 天（方便重新測試挑戰流程）。';
    });

    // Lock overlay events
    document.getElementById('lock-close-btn').addEventListener('click', closeLockOverlay);
    document.getElementById('lock-sleep-btn').addEventListener('click', () => {
      stopBufferCountdown();
      showLockSubState('done');
    });
    document.getElementById('lock-buffer-btn').addEventListener('click', startBufferCountdown);
    document.getElementById('buffer-sleep-now-btn').addEventListener('click', () => {
      stopBufferCountdown();
      showLockSubState('done');
    });
    document.getElementById('buffer-minimize-btn').addEventListener('click', closeLockOverlay);

    document.getElementById('lock-done-record-btn').addEventListener('click', () => {
      if (!challengeCompletedInModal) {
        incrementSleepStreak('完成睡前鎖定並放手機，');
        challengeCompletedInModal = true;
      }
      closeLockOverlay();
      switchPage('shield');
    });
    document.getElementById('lock-done-return-btn').addEventListener('click', () => {
      closeLockOverlay();
      switchPage('shield');
    });

    // Close lock overlay with Escape key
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
    document.getElementById('reset-demo-btn').addEventListener('click', resetAllDemoState);
  }

  // ========================================================================
  // Initialize
  // ========================================================================
  async function init() {
    await loadSampleData();
    bindEvents();
    renderCategoryChips();
    renderKeywordList();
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
