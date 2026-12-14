import type { ThemeMode } from '../../types'
import { type FeedTheme } from '../types'

// 字体栈直接取自 bilibili.com 线上 computed style (2026-09 实测)
export const BILI_FONT = `-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`

export interface BilibiliThemePalette extends FeedTheme {}

// 颜色取自 bilibili.com 线上实测: 页面底 rgb(241,242,243), 标题 rgb(24,25,28),
// 次要文字 rgb(148,153,160), 分类 pill 背景 rgb(246,247,248) 文字 rgb(97,102,109)
const light: BilibiliThemePalette = {
  pageBg: '#ffffff',
  surface: '#ffffff',
  headerBg: '#ffffff',
  border: '#e3e5e7',
  textPrimary: '#18191c',
  textSecondary: '#9499a0',
  accent: '#fb7299',
  accentText: '#ffffff',
  chipBg: '#f6f7f8',
  chipActiveBg: '#fb7299',
  chipActiveText: '#ffffff',
  searchBg: '#f1f2f3',
  searchBorder: '#e3e5e7',
  badgeBg: 'rgba(0, 0, 0, 0.55)',
  badgeText: '#ffffff',
  hoverBg: 'rgba(0, 0, 0, 0.04)',
  navBg: '#ffffff',
  navInactive: '#61666d',
  sidebarBg: '#ffffff',
}

const dark: BilibiliThemePalette = {
  pageBg: '#111214',
  surface: '#1e2022',
  headerBg: '#18191c',
  border: '#2d2f33',
  textPrimary: '#e3e5e7',
  textSecondary: '#9499a0',
  accent: '#fb7299',
  accentText: '#ffffff',
  chipBg: '#26282b',
  chipActiveBg: '#fb7299',
  chipActiveText: '#ffffff',
  searchBg: '#000000',
  searchBorder: '#2d2f33',
  badgeBg: 'rgba(0, 0, 0, 0.6)',
  badgeText: '#ffffff',
  hoverBg: 'rgba(255, 255, 255, 0.06)',
  navBg: '#18191c',
  navInactive: '#9499a0',
  sidebarBg: '#18191c',
}

export const BILI_THEMES: Record<ThemeMode, BilibiliThemePalette> = { light, dark }

export interface BilibiliDesktopPreset {
  font: string
  /** 实测 header 64px (bili-header__bar) */
  headerHeight: number
  channelBarHeight: number
  /** 分类入口两行 pill: 实测 pill 高 32 / 圆角 6 / gap 10 / 字 14 #61666d bg #f6f7f8 */
  pillHeight: number
  pillGap: number
  pillRows: number
  /** 1920px 截图实测: 内容区 1625px，5 × 309px 卡片 + 4 × 20px 间距。 */
  wideHeader: number
  channelExtras: number
  chipSlot: number
  contentMaxWidth: number
  gridGapX: number
  gridGapY: number
  thumbnailRadius: number
  /** 实测标题 15px / 22px / weight 400 / #18191c / clamp 2 / padding-right 30 */
  titleFontSize: number
  titleLineHeight: number
  titleLines: number
  titleWeight: number
  titlePaddingRight: number
  infoMarginTop: number
  /** 实测 UP 行 13px / 17px / #9499a0 / margin-top 4, UP 左 + 日期右 */
  metaFontSize: number
  metaLineHeight: number
  metaMarginTop: number
  /** 实测图内 stats: 13px / 18px 白字, padding 16px 8px 6px, item 间 12px */
  statsFontSize: number
  statsLineHeight: number
  durationFontSize: number
  searchMaxWidth: number
  navLinks: string[]
  chipsRow1: string[]
  chipsRow2: string[]
  sideLinks: string[]
  rightEntryLinks: string[]
}

export const BILIBILI_DESKTOP_PRESET: BilibiliDesktopPreset = {
  font: BILI_FONT,
  headerHeight: 64,
  channelBarHeight: 100,
  pillHeight: 32,
  pillGap: 10,
  pillRows: 2,
  wideHeader: 1350,
  channelExtras: 376,
  chipSlot: 76,
  contentMaxWidth: 1625,
  gridGapX: 20,
  gridGapY: 20,
  thumbnailRadius: 6,
  titleFontSize: 15,
  titleLineHeight: 22,
  titleLines: 2,
  titleWeight: 400,
  titlePaddingRight: 30,
  infoMarginTop: 10,
  metaFontSize: 13,
  metaLineHeight: 17,
  metaMarginTop: 4,
  statsFontSize: 13,
  statsLineHeight: 18,
  durationFontSize: 13,
  searchMaxWidth: 420,
  navLinks: ['首页', '番剧', '直播', '游戏中心', '会员购', '漫画', '赛事', '下载客户端'],
  chipsRow1: ['番剧', '国创', '综艺', '动画', '鬼畜', '舞蹈', '娱乐', '科技数码', '美食', '汽车', '运动', 'vlog'],
  chipsRow2: ['电影', '电视剧', '纪录片', '游戏', '音乐', '影视', '知识', '资讯', '小剧场', '时尚美妆', '动物', '更多'],
  sideLinks: ['专栏', '活动', '社区中心', '直播', '课堂', '新歌热榜'],
  rightEntryLinks: ['大会员', '消息', '动态', '收藏', '历史', '创作中心'],
}

export interface BilibiliMobilePreset {
  font: string
  /** APP 顶栏与频道标签栏是两层独立结构。 */
  topBarHeight: number
  tabsHeight: number
  bottomNavHeight: number
  cardInset: number
  gridColumns: number
  /** APP 风格紧凑间距 (m 站设计语言, 卡宽随视口自适应) */
  contentPaddingX: number
  gridGapX: number
  gridGapY: number
  thumbnailRadius: number
  /** m.bilibili.com 实测: 标题 15px/22px weight 400 clamp 2 padding-right 30 */
  titleFontSize: number
  titleLineHeight: number
  titleLines: number
  titleWeight: number
  titlePaddingRight: number
  infoMarginTop: number
  /** m.bilibili.com 实测: UP 行 13px/17px #9499a0 margin-top 4 */
  metaFontSize: number
  metaLineHeight: number
  metaMarginTop: number
  /** m.bilibili.com 实测: 图内 stats 13px/18px 白字 padding 16px 8px 6px */
  statsFontSize: number
  statsLineHeight: number
  durationFontSize: number
  navLinks: string[]
}

export const BILIBILI_MOBILE_PRESET: BilibiliMobilePreset = {
  font: BILI_FONT,
  topBarHeight: 48,
  tabsHeight: 40,
  bottomNavHeight: 54,
  cardInset: 8,
  gridColumns: 2,
  contentPaddingX: 8,
  gridGapX: 8,
  gridGapY: 9,
  thumbnailRadius: 6,
  titleFontSize: 14,
  titleLineHeight: 20,
  titleLines: 2,
  titleWeight: 400,
  titlePaddingRight: 0,
  infoMarginTop: 6,
  metaFontSize: 12,
  metaLineHeight: 16,
  metaMarginTop: 6,
  statsFontSize: 11,
  statsLineHeight: 15,
  durationFontSize: 11,
  navLinks: ['直播', '推荐', '热门', '动画', '影视', '新征程'],
}

export function biliGrid(width: number) {
  const p = BILIBILI_DESKTOP_PRESET
  const columns = width >= 1560 ? 5 : width >= 1200 ? 4 : 3
  // Browser samples: 1280 → 271px, 1600 → 245px, 1920 → 309px.
  const gutter = columns === 5 ? 295 : width >= 1100 ? 135 : 48
  const contentWidth = Math.min(p.contentMaxWidth, width - gutter)
  const headerHeight = width >= 1900 ? 300 : width >= 1560 ? 265 : 255
  const heroHeight = headerHeight - p.channelBarHeight
  return { columns, heroHeight, contentWidth, cardWidth: (contentWidth - (columns - 1) * p.gridGapX) / columns }
}
