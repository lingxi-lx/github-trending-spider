<template>
  <div class="app">
    <header class="top">
      <a class="name" href="./">{{ t('siteTitle') }}</a>
      <nav class="top-nav">
        <button type="button" :aria-expanded="archiveOpen ? 'true' : 'false'" @click="toggleArchive">
          {{ t('archiveNav') }}
        </button>
        <span class="lang">
          <button type="button" :class="{ active: lang === 'zh' }" @click="switchLang('zh')">中</button>
          <span aria-hidden="true">/</span>
          <button type="button" :class="{ active: lang === 'en' }" @click="switchLang('en')">EN</button>
        </span>
        <button
          class="theme-toggle"
          type="button"
          :aria-label="themeToggleLabel"
          :title="themeToggleLabel"
          @click="toggleTheme"
        >
          <svg v-if="theme === 'dark'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></svg>
          <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" /></svg>
        </button>
        <a :href="githubUrl" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
    </header>

    <div class="frame">
      <nav ref="toc" class="toc" :aria-label="t('tocLabel')">
        <p class="toc-label">{{ t('tocLabel') }}</p>
        <!--
          每日 AI 播客已停用，首页不再展示入口；播客视图和相关逻辑保留，恢复时取消注释并按新版样式补充即可。
        <button
          class="source-tab"
          :class="{ active: podcastMode }"
          type="button"
          @click="selectPodcast"
        >
          <span>{{ t('podcastNavLabel') }}</span>
          <small>{{ t('podcastNavCategory') }}</small>
        </button>
        -->
        <button
          v-for="source in sources"
          :key="source.id"
          type="button"
          :class="{ active: source.id === activeSourceId }"
          :aria-pressed="source.id === activeSourceId ? 'true' : 'false'"
          @click="selectSource(source.id)"
        >
          {{ getDisplayLabel(source) }}
        </button>
      </nav>

      <main class="column">
        <!--
          中国昼夜地图入口横幅已停用；中英文文案保留，恢复时取消注释并按新版样式补充即可。
        <a
          class="daylight-banner"
          href="https://www.gdufe888.top/sun/"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="t('daylightLinkLabel')"
        >
          <svg class="daylight-banner-icon" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="23" fill="currentColor" opacity="0.08" />
            <path d="M24 11a13 13 0 0 0 0 26V11Z" fill="#23485E" />
            <path d="M24 11a13 13 0 0 1 0 26V11Z" fill="#D9A441" />
            <path d="M24 5v3m0 32v3M5 24h3m32 0h3M10.5 10.5l2 2m23 23 2 2m0-27-2 2m-23 23-2 2" stroke="#D9A441" stroke-width="2" stroke-linecap="round" />
          </svg>
          <div class="daylight-banner-copy">
            <strong>{{ t('daylightTitle') }}</strong>
            <span>{{ t('daylightDescription') }}</span>
          </div>
          <span class="daylight-banner-action">{{ t('daylightAction') }} <span aria-hidden="true">↗</span></span>
        </a>
        -->
        <div class="dateline">
          <p class="dateline-text">
            <span class="dateline-mode">{{ historyMode ? t('modeArchive') : t('modeLatest') }}</span>
            <span v-if="batchText">{{ batchText }}</span>
            <span v-if="!historyMode && nextUpdateText">{{ t('nextUpdate') }} {{ nextUpdateText }}</span>
          </p>
          <p class="dateline-actions">
            <button type="button" :aria-expanded="archiveOpen ? 'true' : 'false'" @click="toggleArchive">
              {{ t('modeArchive') }}<span aria-hidden="true">{{ archiveOpen ? ' ▴' : ' ▾' }}</span>
            </button>
            <button v-if="historyMode" type="button" @click="backToToday">{{ t('backToLatest') }}</button>
          </p>
        </div>

        <div v-if="archiveOpen" class="archive">
          <p v-if="historyDatesLoading" class="archive-state">{{ t('historyLoading') }}</p>
          <p v-else-if="historyDatesError" class="archive-state">{{ historyDatesError }}</p>
          <p v-else-if="historyDates.length === 0" class="archive-state">{{ t('archiveEmpty') }}</p>
          <template v-else>
            <button
              v-for="dateInfo in historyDates"
              :key="dateInfo.date"
              class="archive-date"
              :class="{ active: historyMode && selectedHistoryDate === dateInfo.date }"
              type="button"
              :disabled="!dateInfo.has_archive"
              :title="dateInfo.has_archive ? '' : t('noArchive')"
              @click="selectHistoryDate(dateInfo)"
            >
              {{ formatHistoryDate(dateInfo.date) }}
            </button>
          </template>
        </div>

        <!--
          每日 AI 播客视图已停用（podcastMode 不会再为 true），模板保留供恢复参考。
        <div v-if="podcastMode" class="podcast-view">
          <div v-if="podcastLoading" class="skeleton-list">
            <div v-for="n in 2" :key="n" class="skeleton-card">
              <div class="skeleton-line title"></div>
              <div class="skeleton-line body"></div>
              <div class="skeleton-line body short"></div>
            </div>
          </div>
          <div v-else-if="podcastError" class="state-box error">{{ podcastError }}</div>
          <div v-else-if="!latestPodcast" class="state-box">
            {{ podcastEmptyText }}
          </div>
          <div v-else>
            <section class="podcast-episode">
              <div class="podcast-episode-main">
                <span class="podcast-kicker">{{ t('podcastKicker') }}</span>
                <h3>{{ latestPodcast.title }}</h3>
                <p v-if="latestPodcast.summary" class="podcast-summary">{{ latestPodcast.summary }}</p>
                <div class="podcast-meta-row">
                  <span>{{ latestPodcast.date }}</span>
                  <span>{{ formatDuration(latestPodcast.duration_seconds) }}</span>
                  <span>{{ latestPodcast.source_count }} {{ t('podcastSources') }}</span>
                  <span>{{ latestPodcast.item_count }} {{ t('podcastItems') }}</span>
                </div>
                <div class="podcast-player-row">
                  <audio
                    ref="podcastPlayer"
                    class="podcast-player"
                    controls
                    preload="metadata"
                    :src="latestPodcast.audio_url"
                    @loadedmetadata="restorePodcastPlaybackState"
                    @play="applyPodcastPlaybackRate"
                    @timeupdate="handlePodcastTimeUpdate"
                    @pause="savePodcastPlaybackProgress"
                    @ended="handlePodcastEnded"
                  ></audio>
                  <div
                    class="podcast-speed-control"
                    role="group"
                    :aria-label="t('podcastPlaybackSpeed')"
                  >
                    <span class="podcast-speed-label">{{ t('podcastPlaybackSpeed') }}</span>
                    <button
                      v-for="rate in podcastPlaybackRates"
                      :key="rate"
                      class="podcast-speed-button"
                      :class="{ active: podcastPlaybackRate === rate }"
                      type="button"
                      :aria-pressed="podcastPlaybackRate === rate"
                      @click="setPodcastPlaybackRate(rate)"
                    >
                      {{ formatPlaybackRate(rate) }}
                    </button>
                  </div>
                </div>
              </div>
              <aside class="podcast-chapters" v-if="latestPodcast.chapters && latestPodcast.chapters.length">
                <h4>{{ t('podcastChapters') }}</h4>
                <div
                  v-for="chapter in latestPodcast.chapters"
                  :key="chapter.time + chapter.title"
                  class="podcast-chapter"
                >
                  <span>{{ chapter.time }}</span>
                  <strong>{{ chapter.title }}</strong>
                </div>
              </aside>
            </section>
          </div>
        </div>
        -->
        <header ref="opener" class="opener">
          <h1>{{ activeSourceLabel }}</h1>
          <p v-if="activeSourceDesc" class="standfirst">{{ activeSourceDesc }}</p>
          <p v-if="!loading && !errorMessage && items.length" class="opener-meta">
            {{ items.length }}{{ t('itemsUnit') }}
          </p>
        </header>

        <p v-if="loading" class="state">{{ t('loadingText') }}</p>
        <p v-else-if="errorMessage" class="state state-error">{{ errorMessage }}</p>
        <p v-else-if="items.length === 0" class="state">{{ t('noContent') }}</p>
        <ol v-else class="entries">
          <li v-for="(entry, index) in entryViews" :key="entry.key" class="entry">
            <div class="entry-main">
              <span class="num">{{ index + 1 }}</span>
              <h2>
                <a :href="entry.url" target="_blank" rel="noreferrer">
                  <template v-if="entry.repo"><span class="owner">{{ entry.owner }}/</span>{{ entry.repo }}</template>
                  <template v-else>{{ entry.title }}</template>
                </a>
              </h2>
              <p v-if="entry.subtitle" class="orig">{{ entry.subtitle }}</p>
              <p v-if="entry.lead" class="body">{{ entry.lead }}</p>
              <ul v-if="entry.quotes.length" class="voices">
                <li v-for="(quote, quoteIndex) in entry.quotes" :key="quoteIndex">
                  {{ quote.text }}<cite>— {{ quote.user }}</cite>
                </li>
              </ul>
              <p v-for="(note, noteIndex) in entry.notes" :key="'note-' + noteIndex" class="note">{{ note }}</p>
            </div>
            <aside class="margin">
              <span v-for="note in entry.margin" :key="note">{{ note }}</span>
              <a
                v-for="link in entry.links"
                :key="link.label + link.url"
                :href="link.url"
                target="_blank"
                rel="noreferrer"
              >
                {{ link.label }} ↗
              </a>
            </aside>
          </li>
        </ol>
      </main>
    </div>

    <footer class="colophon">
      <div class="colophon-in">
        <p>{{ t('colophonText') }}</p>
        <p class="colophon-links">
          <button type="button" @click="openArchiveFromFooter">{{ t('historyArchive') }}</button>
          <a :href="rssUrl" target="_blank" rel="noreferrer">{{ t('rssFeed') }}</a>
          <button type="button" @click="showEmailHint">{{ t('emailDigest') }}</button>
          <a :href="githubUrl" target="_blank" rel="noreferrer">GitHub</a>
        </p>
      </div>
    </footer>
  </div>
</template>

<script>
const API_PREFIX = '/api';
const PODCAST_SOURCE_ID = '__podcast__';
const THEME_STORAGE_KEY = 'theme';
const PODCAST_PLAYBACK_RATE_STORAGE_KEY = 'podcastPlaybackRate';
const PODCAST_PLAYBACK_RATES = [1, 1.25, 1.5, 2];
const PODCAST_PROGRESS_STORAGE_KEY = 'podcastPlaybackProgress:v1';
const PODCAST_PROGRESS_STORAGE_VERSION = 1;
const PODCAST_PROGRESS_SAVE_INTERVAL_MS = 2000;
const PODCAST_PROGRESS_COMPLETION_THRESHOLD_SECONDS = 3;
const PODCAST_PROGRESS_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;
const PODCAST_PROGRESS_MAX_EPISODES = 30;
// 与样式里目录改为吸顶横排的断点保持一致。
const NARROW_LAYOUT_QUERY = '(max-width: 1100px)';
const GITHUB_URL = 'https://github.com/wenbochang888/github-trending-spider';

function getLocalStorageItem(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function setLocalStorageItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // 浏览器禁用或清理 localStorage 时，保留当前页面内的正常交互。
  }
}

// ── i18n：语言优先级 URL 参数 > localStorage > 默认 'zh' ──
function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang === 'en' || urlLang === 'zh') return urlLang;
  const stored = getLocalStorageItem('lang');
  if (stored === 'en' || stored === 'zh') return stored;
  return 'zh';
}

function getInitialTheme() {
  const stored = getLocalStorageItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;

  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getInitialPodcastPlaybackRate() {
  const stored = Number(getLocalStorageItem(PODCAST_PLAYBACK_RATE_STORAGE_KEY));
  return PODCAST_PLAYBACK_RATES.includes(stored) ? stored : 1;
}

function createEmptyPodcastProgressStore() {
  return {
    version: PODCAST_PROGRESS_STORAGE_VERSION,
    episodes: {}
  };
}

function normalizePodcastProgressStore(value, now = Date.now()) {
  const normalized = createEmptyPodcastProgressStore();
  if (
    !value ||
    value.version !== PODCAST_PROGRESS_STORAGE_VERSION ||
    !value.episodes ||
    typeof value.episodes !== 'object' ||
    Array.isArray(value.episodes)
  ) {
    return normalized;
  }

  const validEntries = Object.entries(value.episodes)
    .filter(([key, progress]) => {
      if (!key || !progress || typeof progress !== 'object') {
        return false;
      }
      const position = Number(progress.position);
      const duration = Number(progress.duration);
      const updatedAt = Number(progress.updatedAt);
      return (
        Number.isFinite(position) &&
        position > 0 &&
        Number.isFinite(duration) &&
        duration > 0 &&
        position < duration - PODCAST_PROGRESS_COMPLETION_THRESHOLD_SECONDS &&
        Number.isFinite(updatedAt) &&
        updatedAt > 0 &&
        now - updatedAt <= PODCAST_PROGRESS_RETENTION_MS
      );
    })
    .sort(([, left], [, right]) => Number(right.updatedAt) - Number(left.updatedAt))
    .slice(0, PODCAST_PROGRESS_MAX_EPISODES);

  validEntries.forEach(([key, progress]) => {
    normalized.episodes[key] = {
      position: Number(progress.position),
      duration: Number(progress.duration),
      updatedAt: Number(progress.updatedAt)
    };
  });
  return normalized;
}

function loadPodcastProgressStore() {
  try {
    const stored = getLocalStorageItem(PODCAST_PROGRESS_STORAGE_KEY);
    if (!stored) {
      return createEmptyPodcastProgressStore();
    }
    return normalizePodcastProgressStore(JSON.parse(stored));
  } catch (error) {
    return createEmptyPodcastProgressStore();
  }
}

function writePodcastProgressStore(store) {
  try {
    const normalized = normalizePodcastProgressStore(store);
    setLocalStorageItem(PODCAST_PROGRESS_STORAGE_KEY, JSON.stringify(normalized));
  } catch (error) {
    // 数据异常时不影响播放器本身。
  }
}

const I18N = {
  zh: {
    siteTitle: '每日AI前沿信息',
    subtitle: '开源趋势 · 社区热议 · AI 动态',
    tocLabel: '目录',
    archiveNav: '归档',
    modeLatest: '最新',
    modeArchive: '往期',
    updatedSuffix: ' 更新',
    nextUpdate: '下次',
    backToLatest: '回到最新',
    historyLoading: '正在载入往期……',
    historyLoadErr: '载入往期失败：',
    historyApiErr: '历史接口返回 ',
    archiveEmpty: '暂无往期',
    noArchive: '当天没有归档',
    loadingText: '正在载入……',
    noContent: '这个来源暂时没有内容。',
    loadSourceErr: '载入来源失败：',
    loadContentErr: '载入内容失败：',
    sourceApiErr: '来源接口返回 ',
    dataApiErr: '数据接口返回 ',
    defaultLabel: '最新内容',
    itemsUnit: ' 条',
    readOriginal: '阅读原文',
    viewDiscussion: '查看讨论',
    hnDiscussion: 'HN 讨论',
    points: ' 分',
    comments: ' 评论',
    replies: ' 回复',
    gainToday: '今日',
    gainWeek: '本周',
    colophonText: '本页每日 07:50、15:50、23:50 更新。内容收集自 GitHub Trending、Linux.do、V2EX、Hacker News、OpenAI、Anthropic、InfoQ 与 TLDR AI，中文摘要由模型撰写，或有出入，请以原文为准。',
    historyArchive: '历史归档',
    rssFeed: 'RSS',
    emailDigest: '邮件接收',
    emailHint: '请将您的邮箱发送至727987105@qq.com',
    switchToDark: '切换到深色模式',
    switchToLight: '切换到浅色模式',
    // 以下为已停用的昼夜地图横幅、每日播客文案，保留供恢复。
    daylightTitle: '中国昼夜地图',
    daylightDescription: '看日光如何掠过中国，探索二十四节气',
    daylightAction: '探索地图',
    daylightLinkLabel: '探索中国昼夜地图（在新标签页打开）',
    podcastNavLabel: '今日 AI 播客',
    podcastNavCategory: '自动音频日报',
    podcastTitle: '今日 AI 播客',
    podcastEmpty: '今日播客生成中',
    podcastHistoryEmpty: '该日期播客尚未生成或生成失败',
    podcastLoadErr: '加载播客失败：',
    podcastKicker: '最新一期 · 自动生成',
    podcastSources: '个来源',
    podcastItems: '条内容',
    podcastChapters: '本期章节',
    podcastPlaybackSpeed: '播放速度',
  },
  en: {
    siteTitle: 'Daily AI Frontier',
    subtitle: 'Open Source · Community · AI Updates',
    tocLabel: 'Contents',
    archiveNav: 'Archive',
    modeLatest: 'Latest',
    modeArchive: 'Archive',
    updatedSuffix: '',
    nextUpdate: 'Next',
    backToLatest: 'Back to latest',
    historyLoading: 'Loading archive…',
    historyLoadErr: 'Failed to load archive: ',
    historyApiErr: 'History API returned ',
    archiveEmpty: 'No archive yet',
    noArchive: 'No archive for this day',
    loadingText: 'Loading…',
    noContent: 'Nothing here yet.',
    loadSourceErr: 'Failed to load sources: ',
    loadContentErr: 'Failed to load content: ',
    sourceApiErr: 'Sources API returned ',
    dataApiErr: 'Data API returned ',
    defaultLabel: 'Latest',
    itemsUnit: ' items',
    readOriginal: 'Read original',
    viewDiscussion: 'Discussion',
    hnDiscussion: 'HN thread',
    points: ' points',
    comments: ' comments',
    replies: ' replies',
    gainToday: 'today',
    gainWeek: 'this week',
    colophonText: 'Updated daily at 07:50, 15:50 and 23:50 (UTC+8). Collected from GitHub Trending, Linux.do, V2EX, Hacker News, OpenAI, Anthropic, InfoQ and TLDR AI. Chinese summaries are written by a model and may be inaccurate; please refer to the original sources.',
    historyArchive: 'Archive',
    rssFeed: 'RSS',
    emailDigest: 'Email digest',
    emailHint: 'Please send your email address to 727987105@qq.com',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    // Disabled daylight banner and daily podcast copy, kept for recovery.
    daylightTitle: 'China Daylight Map',
    daylightDescription: 'Watch daylight move across China and explore the 24 solar terms',
    daylightAction: 'Explore map',
    daylightLinkLabel: 'Explore the China Daylight Map (opens in a new tab)',
    podcastNavLabel: 'Daily AI Podcast',
    podcastNavCategory: 'Auto audio digest',
    podcastTitle: 'Daily AI Podcast',
    podcastEmpty: 'Podcast is being generated',
    podcastHistoryEmpty: 'Podcast has not been generated or failed for this date',
    podcastLoadErr: 'Failed to load podcast: ',
    podcastKicker: 'Latest episode · Auto-generated',
    podcastSources: 'sources',
    podcastItems: 'items',
    podcastChapters: 'Chapters',
    podcastPlaybackSpeed: 'Speed',
  }
};

// 来源展示名使用原名，并附一句话简介；来源顺序以后端 /api/sources 为准。
const SOURCE_DISPLAY_MAP = {
  'github-daily':  { label: 'GitHub 日榜',  desc: 'GitHub Trending 当日榜单，按今日新增 Star 排序。' },
  'github-weekly': { label: 'GitHub 周榜',  desc: 'GitHub Trending 本周榜单，按本周新增 Star 排序。' },
  'linux-do':      { label: 'Linux.do',    desc: 'Linux.do 社区技术日报收录的原帖，摘要基于日报内容整理。' },
  'v2ex':          { label: 'V2EX',        desc: 'V2EX 全站热帖，附回复里有信息量的观点。' },
  'hacker-news':   { label: 'Hacker News', desc: 'Hacker News 首页热帖，附评论区的主要观点。' },
  'openai':        { label: 'OpenAI',      desc: 'OpenAI 官方新闻与产品发布。' },
  'anthropic':     { label: 'Anthropic',   desc: 'Anthropic 官方新闻。' },
  'infoq':         { label: 'InfoQ',       desc: 'InfoQ 的 AI 工程实践报道。' },
  'tldr-ai':       { label: 'TLDR AI',     desc: 'TLDR AI 最新一期精选。' },
};

const TLDR_CATEGORY_MAP = {
  'BIG TECH & STARTUPS': '大厂动态',
  'SCIENCE & FUTURISTIC TECHNOLOGY': '前沿科技',
  'PROGRAMMING, DESIGN & DATA SCIENCE': '编程与数据',
  'AI': 'AI 快讯',
};

const CONTENT_TYPE_MAP = {
  'Product': '产品发布',
  'Research': '研究',
  'Safety': '安全',
  'Announcements': '公告',
  'Company': '公司动态',
};

const INFOQ_CATEGORY_MAP = {
  'InfoQ Artificial Intelligence': '人工智能',
  'InfoQ Generative AI': '生成式 AI',
  'InfoQ AI Development': 'AI 工程实践',
  'AI 工程实践': 'AI 工程实践',
  'Artificial Intelligence': '人工智能',
  'Generative AI': '生成式 AI',
  'AI Development': 'AI 工程实践',
  'Machine Learning': '机器学习',
};

// ── 英文版来源映射 ──
const SOURCE_DISPLAY_MAP_EN = {
  'github-daily':  { label: 'GitHub Daily',  desc: 'Trending repositories on GitHub today, ranked by stars gained today.' },
  'github-weekly': { label: 'GitHub Weekly', desc: 'Trending repositories on GitHub this week, ranked by stars gained this week.' },
  'linux-do':      { label: 'Linux.do',      desc: 'Posts featured in the Linux.do community tech digest.' },
  'v2ex':          { label: 'V2EX',          desc: 'Hot topics across V2EX.' },
  'hacker-news':   { label: 'Hacker News',   desc: 'Top stories on the Hacker News front page.' },
  'openai':        { label: 'OpenAI',        desc: 'News and product releases from OpenAI.' },
  'anthropic':     { label: 'Anthropic',     desc: 'News from Anthropic.' },
  'infoq':         { label: 'InfoQ',         desc: 'AI engineering coverage from InfoQ.' },
  'tldr-ai':       { label: 'TLDR AI',       desc: 'Picks from the latest TLDR AI issue.' },
};

const GITHUB_SOURCES = ['GitHub Trending Daily', 'GitHub Trending Weekly'];
// 摘要按「【短标题】概述 / 用户 xxx：观点 / 争议」结构生成的讨论类来源。
const THREAD_SOURCES = ['Hacker News', 'V2EX'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_EN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CN_DIGITS = '〇一二三四五六七八九';
const MAX_QUOTES = 4;

// 每日定时更新时间（24小时制）
const SCHEDULE_TIMES = [
  { hour: 7, minute: 50 },
  { hour: 15, minute: 50 },
  { hour: 23, minute: 50 },
];

function padTwo(value) {
  return String(value).padStart(2, '0');
}

// 1-31 的中文数字：3 → 三，12 → 十二，20 → 二十，23 → 二十三。
function cnNumber(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 99) return String(value);
  if (n < 10) return CN_DIGITS[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return (tens === 1 ? '' : CN_DIGITS[tens]) + '十' + (ones ? CN_DIGITS[ones] : '');
}

function formatNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString('en-US') : String(value || '');
}

// 解析后端 generated_at（如 2026-12-13T23:51:58.973695）。不用 new Date()，
// 避免 Safari 不认 6 位小数秒，也避免按浏览器时区换算。
function parseLocalDateTime(text) {
  const match = String(text || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: match[4] === undefined ? null : Number(match[4]),
    minute: match[5] === undefined ? null : Number(match[5])
  };
}

// "1,067 stars today" → { count: '1,067', period: 'today' }
function parseStarsPeriod(text) {
  const match = String(text || '').match(/([\d,]+)\s+stars?\s+(today|this week)/i);
  if (!match) return null;
  return { count: match[1], period: match[2].toLowerCase() === 'today' ? 'today' : 'week' };
}

// 把 HN / V2EX 摘要拆成短标题、概述、观点和争议；结构对不上时返回 null，由调用方整段显示。
function parseDiscussionSummary(text) {
  const lines = String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) return null;

  const result = { kicker: '', lead: '', quotes: [], notes: [] };
  const head = lines[0].match(/^【([^】]+)】\s*(.*)$/);
  if (head) {
    result.kicker = head[1].trim();
    result.lead = head[2].trim();
  } else {
    result.lead = lines[0];
  }

  lines.slice(1).forEach((line) => {
    const quote = line.match(/^用户\s*([^：:]+?)\s*[：:]\s*(.+)$/);
    if (quote) {
      if (result.quotes.length < MAX_QUOTES) {
        result.quotes.push({ user: quote[1].trim(), text: quote[2].trim() });
      }
      return;
    }
    if (!result.notes.length) {
      const note = line.replace(/^【?(争议\/亮点|争议|亮点)】?\s*[：:]?\s*/, '').trim();
      if (note) result.notes.push(note);
    }
  });

  if (!result.kicker && !result.quotes.length) return null;
  return result;
}

export default {
  name: 'App',
  data() {
    return {
      lang: getInitialLang(),
      theme: getInitialTheme(),
      sources: [],
      activeSourceId: '',
      items: [],
      generatedAt: '',
      loading: false,
      errorMessage: '',
      archiveOpen: false,
      historyDates: [],
      historyDatesLoading: false,
      historyDatesError: '',
      historyMode: false,
      selectedHistoryDate: '',
      latestPodcast: null,
      podcastLoading: false,
      podcastError: '',
      podcastPlaybackRate: getInitialPodcastPlaybackRate(),
      podcastPlaybackRates: PODCAST_PLAYBACK_RATES,
      podcastLastProgressPosition: 0,
      podcastLastProgressSavedAt: 0,
      nextUpdateText: '',
      nextUpdateTimer: null,
      githubUrl: GITHUB_URL,
      rssUrl: `${API_PREFIX}/rss.xml`
    };
  },
  computed: {
    activeSourceLabel() {
      const map = this.lang === 'en' ? SOURCE_DISPLAY_MAP_EN : SOURCE_DISPLAY_MAP;
      const override = map[this.activeSourceId];
      if (override) return override.label;
      const source = this.sources.find((s) => s.id === this.activeSourceId);
      return source ? source.label : this.t('defaultLabel');
    },
    activeSourceDesc() {
      const map = this.lang === 'en' ? SOURCE_DISPLAY_MAP_EN : SOURCE_DISPLAY_MAP;
      const override = map[this.activeSourceId];
      return override ? override.desc : '';
    },
    podcastMode() {
      return this.activeSourceId === PODCAST_SOURCE_ID;
    },
    podcastEmptyText() {
      if (this.podcastMode && this.historyMode) {
        return this.t('podcastHistoryEmpty');
      }
      return this.t('podcastEmpty');
    },
    themeToggleLabel() {
      return this.theme === 'dark' ? this.t('switchToLight') : this.t('switchToDark');
    },
    // 日期行显示当前快照的批次时间，而不是“今天”：避免 0 点后日期和数据对不上。
    batchText() {
      const parts = parseLocalDateTime(this.generatedAt);
      if (!parts) return '';
      const time = parts.hour === null ? '' : `${padTwo(parts.hour)}:${padTwo(parts.minute)}`;
      if (this.lang === 'en') {
        const date = `${parts.day} ${MONTHS_EN[parts.month - 1]}`;
        const stamp = time ? `${date}, ${time}` : date;
        return this.historyMode ? stamp : `Updated ${stamp}`;
      }
      const date = `${cnNumber(parts.month)}月${cnNumber(parts.day)}日`;
      const stamp = time ? `${date} ${time}` : date;
      return this.historyMode ? stamp : `${stamp}${this.t('updatedSuffix')}`;
    },
    entryViews() {
      return this.items.map((item) => this.getEntryView(item));
    }
  },
  watch: {
    theme: {
      immediate: true,
      handler(value) {
        document.documentElement.setAttribute('data-theme', value);
      }
    },
    lang: {
      immediate: true,
      handler(value) {
        document.documentElement.setAttribute('lang', value === 'en' ? 'en' : 'zh-CN');
      }
    }
  },
  async created() {
    document.title = this.t('siteTitle');
    this.updateNextUpdate();
    await this.loadSources();
  },
  mounted() {
    this.nextUpdateTimer = setInterval(() => {
      this.updateNextUpdate();
    }, 60000);
    window.addEventListener('pagehide', this.handlePodcastPageExit);
    document.addEventListener('visibilitychange', this.handlePodcastVisibilityChange);
  },
  beforeUnmount() {
    this.savePodcastPlaybackProgress();
    window.removeEventListener('pagehide', this.handlePodcastPageExit);
    document.removeEventListener('visibilitychange', this.handlePodcastVisibilityChange);
    if (this.nextUpdateTimer) {
      clearInterval(this.nextUpdateTimer);
      this.nextUpdateTimer = null;
    }
  },
  methods: {
    t(key) {
      return (I18N[this.lang] && I18N[this.lang][key]) || I18N['zh'][key] || key;
    },
    switchLang(newLang) {
      this.lang = newLang;
      setLocalStorageItem('lang', newLang);
      const url = new URL(window.location);
      url.searchParams.set('lang', newLang);
      history.replaceState(null, '', url);
      document.title = this.t('siteTitle');
      this.updateNextUpdate();
    },
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      setLocalStorageItem(THEME_STORAGE_KEY, this.theme);
    },
    showEmailHint() {
      window.alert(this.t('emailHint'));
    },
    async toggleArchive() {
      if (this.archiveOpen) {
        this.archiveOpen = false;
        return;
      }
      await this.openArchive();
    },
    async openArchive() {
      this.archiveOpen = true;
      if (this.historyDates.length === 0 && !this.historyDatesLoading) {
        await this.loadHistoryDates();
      }
    },
    async openArchiveFromFooter() {
      window.scrollTo({ top: 0, behavior: 'auto' });
      await this.openArchive();
    },
    // 只往上滚：已经滚过来源标题时回到标题处；没滚过就不动，
    // 兼顾桌面端回到列表顶部、移动端切换来源时页面不向下跳。
    resetFeedScroll() {
      const opener = this.$refs.opener;
      if (!opener) {
        return;
      }
      let offset = 16;
      const toc = this.$refs.toc;
      if (toc && window.matchMedia && window.matchMedia(NARROW_LAYOUT_QUERY).matches) {
        offset += toc.offsetHeight;
      }
      const top = opener.getBoundingClientRect().top;
      if (top < offset) {
        window.scrollTo({ top: Math.max(0, window.scrollY + top - offset), behavior: 'auto' });
      }
    },
    async loadHistoryDates() {
      this.historyDatesLoading = true;
      this.historyDatesError = '';
      try {
        const response = await fetch(`${API_PREFIX}/history/dates`);
        if (!response.ok) {
          throw new Error(`${this.t('historyApiErr')}${response.status}`);
        }
        const payload = await response.json();
        this.historyDates = payload.dates || [];
      } catch (error) {
        this.historyDates = [];
        this.historyDatesError = `${this.t('historyLoadErr')}${error.message}`;
      } finally {
        this.historyDatesLoading = false;
      }
    },
    async selectHistoryDate(dateInfo) {
      if (!dateInfo || !dateInfo.has_archive) {
        return;
      }
      this.selectedHistoryDate = dateInfo.date;
      this.historyMode = true;
      this.archiveOpen = false;
      if (this.podcastMode) {
        await this.loadPodcastByDate(this.selectedHistoryDate);
        return;
      }
      await this.loadHistorySource(this.activeSourceId);
    },
    async loadHistorySource(sourceId) {
      this.activeSourceId = sourceId;
      this.loading = true;
      this.errorMessage = '';
      let shouldResetScroll = false;
      try {
        const response = await fetch(`${API_PREFIX}/history/sources/${sourceId}/dates/${this.selectedHistoryDate}`);
        if (!response.ok) {
          throw new Error(`${this.t('dataApiErr')}${response.status}`);
        }
        const payload = await response.json();
        this.items = payload.items || [];
        this.generatedAt = payload.generated_at || '';
        shouldResetScroll = true;
      } catch (error) {
        this.items = [];
        this.generatedAt = '';
        this.errorMessage = `${this.t('loadContentErr')}${error.message}`;
        shouldResetScroll = true;
      } finally {
        this.loading = false;
      }
      if (shouldResetScroll) {
        await this.$nextTick();
        this.resetFeedScroll();
      }
    },
    async backToToday() {
      this.historyMode = false;
      this.selectedHistoryDate = '';
      if (this.podcastMode) {
        await this.loadPodcast();
        await this.$nextTick();
        this.resetFeedScroll();
        return;
      }
      await this.selectSource(this.activeSourceId);
    },
    async selectPodcast() {
      this.activeSourceId = PODCAST_SOURCE_ID;
      this.items = [];
      this.errorMessage = '';
      if (this.historyMode && this.selectedHistoryDate) {
        await this.loadPodcastByDate(this.selectedHistoryDate);
      } else {
        this.historyMode = false;
        this.selectedHistoryDate = '';
        await this.loadPodcast();
      }
      await this.$nextTick();
      this.resetFeedScroll();
    },
    async loadPodcast() {
      this.savePodcastPlaybackProgress();
      this.podcastLoading = true;
      this.podcastError = '';
      try {
        const latestResponse = await fetch(`${API_PREFIX}/podcast/latest`);
        if (!latestResponse.ok) {
          throw new Error(`${this.t('dataApiErr')}${latestResponse.status}`);
        }
        const latestPayload = await latestResponse.json();
        this.latestPodcast = latestPayload.podcast || null;
      } catch (error) {
        this.latestPodcast = null;
        this.podcastError = `${this.t('podcastLoadErr')}${error.message}`;
      } finally {
        this.podcastLoading = false;
      }
      await this.$nextTick();
      this.applyPodcastPlaybackRate();
    },
    async loadPodcastByDate(dateText) {
      this.savePodcastPlaybackProgress();
      this.podcastLoading = true;
      this.podcastError = '';
      try {
        const response = await fetch(`${API_PREFIX}/podcast/dates/${dateText}`);
        if (response.status === 404) {
          this.latestPodcast = null;
          return;
        }
        if (!response.ok) {
          throw new Error(`${this.t('dataApiErr')}${response.status}`);
        }
        const payload = await response.json();
        this.latestPodcast = payload.podcast || null;
      } catch (error) {
        this.latestPodcast = null;
        this.podcastError = `${this.t('podcastLoadErr')}${error.message}`;
      } finally {
        this.podcastLoading = false;
      }
      await this.$nextTick();
      this.applyPodcastPlaybackRate();
      this.resetFeedScroll();
    },
    setPodcastPlaybackRate(rate) {
      const normalizedRate = Number(rate);
      if (!PODCAST_PLAYBACK_RATES.includes(normalizedRate)) {
        return;
      }
      this.podcastPlaybackRate = normalizedRate;
      setLocalStorageItem(PODCAST_PLAYBACK_RATE_STORAGE_KEY, String(normalizedRate));
      this.applyPodcastPlaybackRate();
    },
    getPodcastProgressKey(podcast = this.latestPodcast) {
      if (!podcast || !podcast.date || !podcast.audio_url) {
        return '';
      }
      const duration = Math.max(0, Math.round(Number(podcast.duration_seconds) || 0));
      return `${podcast.date}|${podcast.audio_url}|${duration}`;
    },
    savePodcastPlaybackProgress() {
      const player = this.$refs.podcastPlayer;
      const progressKey = this.getPodcastProgressKey();
      if (!player || !progressKey || player.readyState < 1) {
        return;
      }

      const position = Number(player.currentTime);
      const duration = Number(player.duration);
      if (!Number.isFinite(position) || !Number.isFinite(duration) || duration <= 0) {
        return;
      }

      const savedAt = Date.now();
      const store = loadPodcastProgressStore();
      if (
        position <= 0 ||
        position >= duration - PODCAST_PROGRESS_COMPLETION_THRESHOLD_SECONDS
      ) {
        delete store.episodes[progressKey];
        writePodcastProgressStore(store);
        this.podcastLastProgressPosition = 0;
        this.podcastLastProgressSavedAt = savedAt;
        return;
      }

      store.episodes[progressKey] = {
        position,
        duration,
        updatedAt: savedAt
      };
      writePodcastProgressStore(store);
      this.podcastLastProgressPosition = position;
      this.podcastLastProgressSavedAt = savedAt;
    },
    restorePodcastPlaybackState() {
      this.applyPodcastPlaybackRate();
      const player = this.$refs.podcastPlayer;
      const progressKey = this.getPodcastProgressKey();
      this.podcastLastProgressPosition = 0;
      this.podcastLastProgressSavedAt = Date.now();
      if (!player || !progressKey) {
        return;
      }

      const store = loadPodcastProgressStore();
      writePodcastProgressStore(store);
      const progress = store.episodes[progressKey];
      const duration = Number(player.duration);
      if (!progress || !Number.isFinite(duration) || duration <= 0) {
        return;
      }

      if (
        progress.position <= 0 ||
        progress.position >= duration - PODCAST_PROGRESS_COMPLETION_THRESHOLD_SECONDS
      ) {
        delete store.episodes[progressKey];
        writePodcastProgressStore(store);
        return;
      }

      try {
        player.currentTime = progress.position;
        this.podcastLastProgressPosition = progress.position;
      } catch (error) {
        // 音频元数据暂不可 seek 时保持从头播放，不阻断播放器。
      }
    },
    clearPodcastPlaybackProgress() {
      const progressKey = this.getPodcastProgressKey();
      if (!progressKey) {
        return;
      }
      const store = loadPodcastProgressStore();
      delete store.episodes[progressKey];
      writePodcastProgressStore(store);
      this.podcastLastProgressPosition = 0;
      this.podcastLastProgressSavedAt = Date.now();
    },
    handlePodcastTimeUpdate() {
      const player = this.$refs.podcastPlayer;
      if (!player) {
        return;
      }
      if (Date.now() - this.podcastLastProgressSavedAt < PODCAST_PROGRESS_SAVE_INTERVAL_MS) {
        return;
      }
      this.savePodcastPlaybackProgress();
    },
    handlePodcastEnded() {
      this.clearPodcastPlaybackProgress();
    },
    handlePodcastPageExit() {
      this.savePodcastPlaybackProgress();
    },
    handlePodcastVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        this.savePodcastPlaybackProgress();
      }
    },
    applyPodcastPlaybackRate() {
      const player = this.$refs.podcastPlayer;
      if (!player) {
        return;
      }
      player.defaultPlaybackRate = this.podcastPlaybackRate;
      player.playbackRate = this.podcastPlaybackRate;
    },
    formatPlaybackRate(rate) {
      return `${rate}×`;
    },
    formatDuration(seconds) {
      const totalSeconds = Number(seconds || 0);
      if (!totalSeconds) {
        return this.lang === 'en' ? 'Unknown duration' : '时长未知';
      }
      const minutes = Math.floor(totalSeconds / 60);
      const restSeconds = totalSeconds % 60;
      if (this.lang === 'en') {
        return `${minutes}m ${restSeconds}s`;
      }
      return `${minutes}分${restSeconds}秒`;
    },
    formatHistoryDate(dateText) {
      const parts = parseLocalDateTime(dateText);
      if (!parts) {
        return dateText || '';
      }
      if (this.lang === 'en') {
        return `${MONTHS_EN_SHORT[parts.month - 1]} ${parts.day}`;
      }
      return `${parts.month}月${parts.day}日`;
    },
    getDisplaySummary(item) {
      if (this.lang === 'zh') {
        return item.chinese_summary || item.original_summary || '';
      }
      let text = item.original_summary || item.chinese_summary || '';
      // 替换后端 original_summary 中的中文标签为英文
      text = text.replace(/语言:\s*/g, 'Language: ');
      text = text.replace(/分数:\s*/g, 'Score: ');
      text = text.replace(/评论数:\s*/g, 'Comments: ');
      text = text.replace(/作者:\s*/g, 'Author: ');
      text = text.replace(/节点:\s*/g, 'Node: ');
      text = text.replace(/分组:\s*/g, 'Section: ');
      text = text.replace(/回复数:\s*/g, 'Replies: ');
      return text;
    },
    // 计算下一次定时更新的时刻（HH:MM），每分钟刷新一次。
    updateNextUpdate() {
      const now = new Date();
      const minutesNow = now.getHours() * 60 + now.getMinutes();
      const next = SCHEDULE_TIMES.find((slot) => slot.hour * 60 + slot.minute > minutesNow) || SCHEDULE_TIMES[0];
      this.nextUpdateText = `${padTwo(next.hour)}:${padTwo(next.minute)}`;
    },
    getDisplayLabel(source) {
      const map = this.lang === 'en' ? SOURCE_DISPLAY_MAP_EN : SOURCE_DISPLAY_MAP;
      return (map[source.id] || source).label;
    },
    // 统一产出一条的展示数据：标题、副标题、正文、观点、争议、边注和链接。
    getEntryView(item) {
      const source = item.source || '';
      const view = {
        key: (item.url || '') + (item.title || ''),
        url: item.url || '',
        title: item.title || '',
        owner: '',
        repo: '',
        subtitle: '',
        lead: '',
        quotes: [],
        notes: [],
        margin: this.getMarginNotes(item),
        links: this.getEntryLinks(item)
      };

      const isRepo = GITHUB_SOURCES.includes(source);
      if (isRepo) {
        const slash = view.title.indexOf('/');
        if (slash > 0) {
          view.owner = view.title.slice(0, slash);
          view.repo = view.title.slice(slash + 1);
        }
      }

      const isThread = THREAD_SOURCES.includes(source);
      if (this.lang === 'en') {
        if (isRepo) {
          // original_summary 形如「描述 | 语言: X | Stars: ...」，统计数字已在边注里，只保留描述。
          view.lead = String(item.original_summary || '').split(' | ')[0].trim();
        } else if (!isThread) {
          view.lead = this.getDisplaySummary(item);
        }
        return view;
      }

      const text = item.chinese_summary || item.original_summary || '';
      if (isThread) {
        const parsed = parseDiscussionSummary(text);
        if (parsed) {
          if (parsed.kicker) {
            view.subtitle = view.title;
            view.title = parsed.kicker;
          }
          view.lead = parsed.lead;
          view.quotes = parsed.quotes;
          view.notes = parsed.notes;
          return view;
        }
      }
      view.lead = text;
      return view;
    },
    // 右侧边注：只放数据，不用 emoji。
    getMarginNotes(item) {
      const meta = item.meta || {};
      const source = item.source || '';
      const zh = this.lang !== 'en';
      const notes = [];

      if (GITHUB_SOURCES.includes(source)) {
        if (meta.language) notes.push(meta.language);
        if (meta.stars != null) {
          notes.push(zh ? `Star ${formatNumber(meta.stars)}` : `${formatNumber(meta.stars)} stars`);
        }
        const gain = parseStarsPeriod(meta.stars_period);
        if (gain) {
          const period = gain.period === 'today' ? this.t('gainToday') : this.t('gainWeek');
          notes.push(zh ? `${period} +${gain.count}` : `+${gain.count} ${period}`);
        }
      } else if (source === 'Hacker News') {
        if (meta.score != null) notes.push(`${meta.score}${this.t('points')}`);
        if (meta.comments != null) notes.push(`${meta.comments}${this.t('comments')}`);
      } else if (source === 'V2EX') {
        const node = zh ? meta.node_title : (meta.node || meta.node_title);
        if (node) notes.push(node);
        if (meta.replies_count != null) notes.push(`${meta.replies_count}${this.t('replies')}`);
      } else if (source === 'Linux.do') {
        if (meta.section_title) notes.push(meta.section_title);
        if (meta.reply_count != null) notes.push(`${meta.reply_count}${this.t('replies')}`);
      } else if (source === 'OpenAI' || source === 'Anthropic') {
        const date = this.formatShortDate(item.published_at);
        if (date) notes.push(date);
        const contentType = zh ? CONTENT_TYPE_MAP[meta.content_type] : meta.content_type;
        if (contentType) notes.push(contentType);
      } else if (source === 'InfoQ AI Development') {
        const date = this.formatShortDate(item.published_at);
        if (date) notes.push(date);
        // InfoQ 的 category 多是话题标签，只显示能映射上的大类。
        const category = INFOQ_CATEGORY_MAP[item.category];
        if (category) notes.push(zh ? category : item.category);
      } else if (source === 'TLDR AI') {
        const category = TLDR_CATEGORY_MAP[item.category];
        if (category) notes.push(zh ? category : item.category);
      }
      return notes;
    },
    getEntryLinks(item) {
      const meta = item.meta || {};
      const source = item.source || '';
      const links = [];
      if (!item.url) {
        return links;
      }
      if (source === 'V2EX' || source === 'Linux.do') {
        links.push({ label: this.t('viewDiscussion'), url: item.url });
        return links;
      }
      links.push({ label: this.t('readOriginal'), url: item.url });
      if (source === 'Hacker News' && meta.hn_url && meta.hn_url !== item.url) {
        links.push({ label: this.t('hnDiscussion'), url: meta.hn_url });
      }
      return links;
    },
    // 边注里的短日期：中文「12月11日」，英文「Dec 11」。
    formatShortDate(value) {
      if (!value) return '';
      const text = String(value).trim();
      let date = null;
      if (/^\d{9,10}$/.test(text)) {
        date = new Date(Number(text) * 1000);
      } else {
        const parsed = new Date(text);
        if (!isNaN(parsed.getTime())) date = parsed;
      }
      if (!date) return '';
      if (this.lang === 'en') {
        return `${MONTHS_EN_SHORT[date.getMonth()]} ${date.getDate()}`;
      }
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    },
    async loadSources() {
      this.loading = true;
      this.errorMessage = '';
      try {
        const response = await fetch(`${API_PREFIX}/sources`);
        if (!response.ok) {
          throw new Error(`${this.t('sourceApiErr')}${response.status}`);
        }
        const payload = await response.json();
        this.sources = payload.sources || [];
        if (this.sources.length > 0) {
          await this.selectSource(this.sources[0].id, false);
        }
      } catch (error) {
        this.errorMessage = `${this.t('loadSourceErr')}${error.message}`;
      } finally {
        this.loading = false;
      }
    },
    async selectSource(sourceId, resetScroll = true) {
      this.savePodcastPlaybackProgress();
      if (this.historyMode && this.selectedHistoryDate) {
        await this.loadHistorySource(sourceId);
        return;
      }
      this.activeSourceId = sourceId;
      this.loading = true;
      this.errorMessage = '';
      let shouldResetScroll = false;
      try {
        const response = await fetch(`${API_PREFIX}/sources/${sourceId}/latest`);
        if (!response.ok) {
          throw new Error(`${this.t('dataApiErr')}${response.status}`);
        }
        const payload = await response.json();
        this.items = payload.items || [];
        this.generatedAt = payload.generated_at || '';
        shouldResetScroll = true;
      } catch (error) {
        this.items = [];
        this.generatedAt = '';
        this.errorMessage = `${this.t('loadContentErr')}${error.message}`;
        shouldResetScroll = true;
      } finally {
        this.loading = false;
      }
      if (shouldResetScroll && resetScroll) {
        await this.$nextTick();
        this.resetFeedScroll();
      }
    }
  }
};
</script>

<style>
/* ── 方案 D「书页」：只有墨色，没有点缀色 ───────────────── */

:root {
  --paper: #fbfaf7;
  --ink: #1b1a18;
  --text: #302e2a;
  --muted: #8b867d;
  --hair: #e6e2da;
  --line: rgba(27, 26, 24, 0.3);
  /* 不写 SimSun：Windows 上中文回退到微软雅黑，避免小字号宋体发虚。 */
  --serif: "Charter", "Iowan Old Style", Georgia, "Songti SC", "Noto Serif SC", "Source Han Serif SC", "Microsoft YaHei", sans-serif;
  --sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --gutter: clamp(20px, 4vw, 40px);
  color-scheme: light;
}

:root[data-theme='dark'] {
  --paper: #171614;
  --ink: #ece8df;
  --text: #d2cdc3;
  --muted: #8d877d;
  --hair: #2c2a26;
  --line: rgba(236, 232, 223, 0.35);
  color-scheme: dark;
}

* {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--paper);
  color: var(--text);
  font: 17px/1.9 var(--serif);
  font-variant-numeric: oldstyle-nums;
  -webkit-font-smoothing: antialiased;
  transition: background-color 0.2s, color 0.2s;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  color: inherit;
}

:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 3px;
  border-radius: 2px;
}

/* ── 顶栏 ───────────────────────────────── */

.top {
  max-width: 1120px;
  margin: 0 auto;
  padding: 26px var(--gutter) 0;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 12px 16px;
}

.name {
  font: 600 17px/1.2 var(--serif);
  color: var(--ink);
  letter-spacing: 0.03em;
}

.top-nav {
  display: flex;
  align-items: center;
  gap: 20px;
  font: 13px/1 var(--sans);
  color: var(--muted);
}

.top-nav a,
.top-nav button {
  display: inline-flex;
  align-items: center;
  padding: 0;
  border: 0;
  background: none;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.15s;
}

.top-nav a:hover,
.top-nav button:hover,
.top-nav .lang button.active {
  color: var(--ink);
}

.lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.lang button.active {
  font-weight: 500;
}

/* ── 版心：目录 + 正文栏 ───────────────────── */

.frame {
  max-width: 1120px;
  margin: 0 auto;
  padding: 72px var(--gutter) 24px;
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  gap: 0 64px;
}

.toc {
  position: sticky;
  top: 44px;
  align-self: start;
  padding-top: 4px;
  font-family: var(--sans);
}

.toc-label {
  margin: 0 0 14px;
  font-size: 12px;
  letter-spacing: 0.2em;
  color: var(--muted);
}

.toc button {
  display: block;
  width: 100%;
  padding: 5px 0;
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.6;
  text-align: left;
  cursor: pointer;
  transition: color 0.15s;
}

.toc button:hover {
  color: var(--ink);
}

.toc button.active {
  color: var(--ink);
  font-weight: 600;
}

.column {
  min-width: 0;
}

/* ── 日期行与往期 ─────────────────────────── */

.dateline {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px 24px;
  font: 13.5px/1.6 var(--sans);
  color: var(--muted);
  letter-spacing: 0.04em;
}

.dateline p {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 16px;
}

.dateline-mode {
  color: var(--ink);
  font-weight: 500;
  letter-spacing: 0.2em;
}

.dateline-actions button,
.colophon-links a,
.colophon-links button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  cursor: pointer;
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

.dateline-actions button:hover,
.colophon-links a:hover,
.colophon-links button:hover {
  text-decoration-thickness: 2px;
}

.archive {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 22px;
  margin-top: 14px;
  padding: 12px 0;
  border-top: 1px solid var(--hair);
  border-bottom: 1px solid var(--hair);
  font: 14px/1.6 var(--sans);
}

.archive-state {
  margin: 0;
  color: var(--muted);
}

.archive-date {
  padding: 2px 0;
  border: 0;
  background: none;
  color: var(--text);
  cursor: pointer;
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 4px;
  transition: color 0.15s, text-decoration-color 0.15s;
}

.archive-date:hover {
  color: var(--ink);
  text-decoration-color: var(--line);
}

.archive-date.active {
  color: var(--ink);
  font-weight: 600;
}

.archive-date:disabled {
  color: var(--muted);
  opacity: 0.5;
  cursor: default;
  text-decoration: none;
}

/* ── 来源标题 ───────────────────────────── */

.opener {
  max-width: 600px;
  margin: 44px 0 60px;
}

.opener h1 {
  margin: 0;
  font: 400 clamp(38px, 5vw, 56px)/1.12 var(--serif);
  color: var(--ink);
  letter-spacing: 0.01em;
}

.standfirst {
  margin: 20px 0 0;
  font-size: 19px;
  line-height: 1.75;
}

.opener-meta {
  margin: 14px 0 0;
  font: 13px/1.6 var(--sans);
  color: var(--muted);
  letter-spacing: 0.04em;
}

.state {
  max-width: 600px;
  margin: 0 0 80px;
  font: 15px/1.8 var(--sans);
  color: var(--muted);
}

.state-error {
  color: var(--ink);
}

/* ── 条目：正文 + 右侧边注 ───────────────────── */

.entries {
  margin: 0;
  padding: 0;
  list-style: none;
}

.entry {
  display: grid;
  grid-template-columns: minmax(0, 600px) 170px;
  gap: 0 56px;
  margin-bottom: 56px;
}

.entry-main {
  position: relative;
  min-width: 0;
}

.num {
  position: absolute;
  left: -46px;
  top: 1px;
  width: 30px;
  text-align: right;
  font: 400 20px/1.5 var(--serif);
  color: var(--muted);
}

.entry h2 {
  margin: 0;
  font: 600 23px/1.45 var(--serif);
  color: var(--ink);
  letter-spacing: 0.005em;
  overflow-wrap: anywhere;
}

.entry h2 a {
  text-decoration: underline;
  text-decoration-color: transparent;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
  transition: text-decoration-color 0.15s;
}

.entry h2 a:hover {
  text-decoration-color: var(--line);
}

.owner {
  font-weight: 400;
  color: var(--muted);
}

.orig {
  margin: 4px 0 0;
  font: italic 16px/1.5 var(--serif);
  color: var(--muted);
  overflow-wrap: anywhere;
}

.body {
  margin: 12px 0 0;
  text-align: justify;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.voices {
  margin: 18px 0 0;
  padding: 0 0 0 22px;
  border-left: 1px solid var(--hair);
  list-style: none;
}

.voices li {
  margin: 0 0 10px;
  font-size: 16px;
  line-height: 1.85;
}

.voices cite {
  margin-left: 8px;
  font: normal 13px/1 var(--sans);
  color: var(--muted);
  white-space: nowrap;
}

.note {
  margin: 14px 0 0;
  font-size: 15.5px;
  color: var(--muted);
}

.margin {
  padding-top: 7px;
  font: 13px/1.8 var(--sans);
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.margin span {
  display: block;
}

.margin a {
  display: block;
  width: max-content;
  max-width: 100%;
  margin-top: 6px;
  color: var(--ink);
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 4px;
}

.margin a:hover {
  text-decoration-thickness: 2px;
}

/* ── 页脚 ───────────────────────────────── */

.colophon {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 var(--gutter) 72px;
}

.colophon-in {
  max-width: 600px;
  margin-left: 214px;
  padding-top: 28px;
  border-top: 1px solid var(--hair);
  font-size: 15px;
  line-height: 1.9;
  color: var(--muted);
}

.colophon-in p {
  margin: 0 0 10px;
}

.colophon-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 22px;
}

.colophon-links a,
.colophon-links button {
  color: var(--text);
}

/* ── 窄屏：目录吸顶横排 ───────────────────── */

@media (max-width: 1100px) {
  .frame {
    grid-template-columns: 1fr;
    padding-top: 28px;
  }

  .toc {
    top: 0;
    z-index: 10;
    display: flex;
    gap: 22px;
    margin: 0 calc(-1 * var(--gutter)) 28px;
    padding: 10px var(--gutter);
    overflow-x: auto;
    scrollbar-width: none;
    background: var(--paper);
    border-bottom: 1px solid var(--hair);
  }

  .toc::-webkit-scrollbar {
    display: none;
  }

  .toc-label {
    display: none;
  }

  .toc button {
    flex: none;
    width: auto;
    padding: 4px 0;
    white-space: nowrap;
  }

  .toc button.active {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 8px;
  }

  .colophon-in {
    margin-left: 0;
  }
}

@media (max-width: 860px) {
  .opener {
    margin: 32px 0 44px;
  }

  .entry {
    grid-template-columns: 1fr;
    margin-bottom: 44px;
  }

  .num {
    position: static;
    display: block;
    width: auto;
    margin-bottom: 2px;
    text-align: left;
    font-size: 17px;
  }

  .margin {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 16px;
    padding-top: 12px;
  }

  .margin span {
    display: inline;
  }

  .margin a {
    display: inline;
    margin-top: 0;
  }
}

@media (max-width: 480px) {
  body {
    font-size: 16px;
  }

  .opener h1 {
    font-size: 34px;
  }

  .standfirst {
    font-size: 17px;
  }

  .entry h2 {
    font-size: 21px;
  }

  .body {
    text-align: left;
  }
}
</style>
