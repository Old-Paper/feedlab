import type { ThemeMode } from '../../types'
import { YT_FONT, type FeedTheme } from '../types'

export interface YouTubeThemePalette extends FeedTheme {}

const light: YouTubeThemePalette = {
  pageBg: '#ffffff',
  surface: '#f2f2f2',
  headerBg: '#ffffff',
  border: '#e5e5e5',
  textPrimary: '#0f0f0f',
  textSecondary: '#606060',
  accent: '#ff0000',
  accentText: '#ffffff',
  chipBg: '#f2f2f2',
  chipActiveBg: '#0f0f0f',
  chipActiveText: '#ffffff',
  searchBg: '#ffffff',
  searchBorder: '#cccccc',
  badgeBg: 'rgba(0, 0, 0, 0.8)',
  badgeText: '#ffffff',
  hoverBg: 'rgba(0, 0, 0, 0.05)',
  navBg: '#ffffff',
  navInactive: '#606060',
  sidebarBg: '#ffffff',
}

const dark: YouTubeThemePalette = {
  pageBg: '#0f0f0f',
  surface: '#272727',
  headerBg: '#0f0f0f',
  border: '#303030',
  textPrimary: '#f1f1f1',
  textSecondary: '#aaaaaa',
  accent: '#ff0000',
  accentText: '#ffffff',
  chipBg: '#272727',
  chipActiveBg: '#f1f1f1',
  chipActiveText: '#0f0f0f',
  searchBg: '#121212',
  searchBorder: '#303030',
  badgeBg: 'rgba(0, 0, 0, 0.8)',
  badgeText: '#f1f1f1',
  hoverBg: 'rgba(255, 255, 255, 0.1)',
  navBg: '#0f0f0f',
  navInactive: '#aaaaaa',
  sidebarBg: '#0f0f0f',
}

export const YT_THEMES: Record<ThemeMode, YouTubeThemePalette> = { light, dark }

export interface YouTubeDesktopPreset {
  font: string
  headerHeight: number
  headerSideWidth: number
  sidebarWidth: number
  miniSidebarWidth: number
  /** 实测 1366/1920/2560 侧栏均为展开 240px,更窄才收起 */
  sidebarAutoExpandMin: number
  chipsHeight: number
  contentPaddingX: number
  scrollbar: number
  /** 首页按可用内容宽度响应式切换列数。 */
  minCardWidth: number
  maxColumns: number
  gridGapX: number
  gridGapY: number
  thumbnailRadius: number
  titleFontSize: number
  titleLineHeight: number
  titleLines: number
  titleWeight: number
  metaFontSize: number
  metaLineHeight: number
  avatarSize: number
  durationFontSize: number
  searchMaxWidth: number
  chips: string[]
}

export const YOUTUBE_DESKTOP_PRESET: YouTubeDesktopPreset = {
  font: YT_FONT,
  headerHeight: 56,
  headerSideWidth: 208,
  sidebarWidth: 240,
  miniSidebarWidth: 72,
  sidebarAutoExpandMin: 1312,
  chipsHeight: 56,
  contentPaddingX: 24,
  scrollbar: 15,
  minCardWidth: 300,
  maxColumns: 4,
  gridGapX: 16,
  gridGapY: 40,
  thumbnailRadius: 12,
  titleFontSize: 16,
  titleLineHeight: 22,
  titleLines: 2,
  titleWeight: 500,
  metaFontSize: 14,
  metaLineHeight: 20,
  avatarSize: 36,
  durationFontSize: 12,
  searchMaxWidth: 656,
  chips: ['全部', '音乐', '游戏', '合辑', '播客', '《我的世界》模组', '直播', '动画', '动作冒险游戏', '烹饪', '最近上传', '已观看', '发现新视频'],
}

export interface YouTubeMobilePreset {
  font: string
  headerHeight: number
  chipsHeight: number
  bottomNavHeight: number
  thumbnailRadius: number
  titleFontSize: number
  titleLineHeight: number
  titleLines: number
  titleWeight: number
  metaFontSize: number
  metaLineHeight: number
  /** 频道行 + 播放量·时间行 与标题左缘对齐的缩进 (头像 + 间距) */
  metaIndent: number
  avatarSize: number
  paddingX: number
  showChips: boolean
  bottomNavLabels: boolean
  durationFontSize: number
  thumbnailInset: number
  cardGap: number
}

// 卡片数值按 m.youtube.com (390×844) 线上实测: 缩略图圆角 12、标题 16px/22 weight 500
// clamp 2、meta 14px/20 两行(频道行 + 播放量·时间行,与标题对齐)、头像 40。
export const YOUTUBE_MOBILE_PRESETS: Record<'standard' | 'experimental', YouTubeMobilePreset> = {
  standard: {
    font: YT_FONT,
    headerHeight: 56,
    chipsHeight: 44,
    bottomNavHeight: 56,
    thumbnailRadius: 0,
    titleFontSize: 16,
    titleLineHeight: 22,
    titleLines: 2,
    titleWeight: 500,
    metaFontSize: 14,
    metaLineHeight: 20,
    metaIndent: 52,
    avatarSize: 40,
    paddingX: 12,
    showChips: true,
    bottomNavLabels: true,
    durationFontSize: 12,
    thumbnailInset: 0,
    cardGap: 8,
  },
  experimental: {
    font: YT_FONT,
    headerHeight: 56,
    chipsHeight: 44,
    bottomNavHeight: 56,
    thumbnailRadius: 12,
    titleFontSize: 15,
    titleLineHeight: 20,
    titleLines: 2,
    titleWeight: 600,
    metaFontSize: 13,
    metaLineHeight: 18,
    metaIndent: 48,
    avatarSize: 36,
    paddingX: 12,
    showChips: false,
    bottomNavLabels: false,
    durationFontSize: 12,
    thumbnailInset: 8,
    cardGap: 8,
  },
}

export function youtubeGrid(width: number) {
  const p = YOUTUBE_DESKTOP_PRESET
  const expanded = width >= p.sidebarAutoExpandMin
  const sidebarW = expanded ? p.sidebarWidth : p.miniSidebarWidth
  const usable = width - p.scrollbar - sidebarW - 2 * p.contentPaddingX
  const columns = Math.min(p.maxColumns, width >= 2200 ? 4 : Math.max(1, Math.min(3,
    Math.floor((usable + p.gridGapX) / (p.minCardWidth + p.gridGapX)))))
  return { expanded, sidebarW, columns, cardWidth: (usable - (columns - 1) * p.gridGapX) / columns }
}
