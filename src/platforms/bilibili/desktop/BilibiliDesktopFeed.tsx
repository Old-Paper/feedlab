import { Search, Upload, Tv, Crown, Mail, Sparkles, Star, History, Lightbulb, Flame, BookOpen, Flag, Users, Radio, GraduationCap, Disc3 } from 'lucide-react'
import type { FeedProps } from '../../types'
import { BILIBILI_DESKTOP_PRESET as P, BILI_THEMES, biliGrid } from '../presets'
import { ThumbImage, FeedAvatar, InspectProbe } from '../../../components/feed/primitives'
import { formatCount, formatDuration, formatPublishTime } from '../../../lib/format'
import type { FeedVideo } from '../../../types'

const entries = [Crown, Mail, Sparkles, Star, History, Lightbulb]
const channels = [BookOpen, Flag, Users, Radio, GraduationCap, Disc3]

// Original autumn park illustration. Deterministic details keep the backdrop stable across rounds.
function HeroBackdrop({ dark }: { dark: boolean }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1600 180" preserveAspectRatio="xMidYMid slice" style={{ filter: dark ? 'brightness(.45)' : undefined }}>
      <defs>
        <linearGradient id="park-sky" x2="0" y2="1">
          <stop stopColor="#697284" /><stop offset=".75" stopColor="#ffdc9a" /><stop offset="1" stopColor="#ffbd65" />
        </linearGradient>
        <linearGradient id="park-haze">
          <stop stopColor="#23172d" stopOpacity=".42" /><stop offset=".54" stopColor="#fff6c7" stopOpacity=".48" />
          <stop offset="1" stopColor="#511d20" stopOpacity=".22" />
        </linearGradient>
        <g id="park-tree">
          <path fill="#573539" d="M-20 185L-8 134 -6 87 -51 24 -9 64 -13 -20 15 -20 6 46 55 5 9 66 11 128 23 185Z"/>
          {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={(i * 127 % 191) - 94} cy={i * 31 % 81 - 28}
            rx={26 + i % 19} ry={14 + i % 13} fill={['#8b3a28','#ca5425','#ff9732','#ffbc34','#ec7024'][i % 5]} />)}
        </g>
      </defs>
      <rect width="1600" height="180" fill="url(#park-sky)" />
      <path fill="#826e69" d="M0 124Q460 65 870 134Q1200 70 1600 115V180H0Z"/>
      <path fill="#d78638" d="M0 128Q570 146 1600 122V180H0Z" />
      <path fill="#ffdb80" d="M640 180L840 133 915 133 1070 180Z" />
      {Array.from({ length: 28 }, (_, i) => <use key={i} href="#park-tree" opacity=".52" transform={`translate(${i * 61} 55) scale(.48)`} />)}
      {[24,196,324,516,699,987,1140,1290,1420,1555].map((x,i) =>
        <use key={x} href="#park-tree" transform={`translate(${x} ${i % 3 * 11 - 20}) scale(${i % 2 ? -1 : 1} 1.16)`} />)}
      <rect width="1600" height="180" fill="url(#park-haze)" />
      {Array.from({length: 105}, (_, i) => <ellipse key={i} rx="5" ry="2" fill={i % 2 ? '#ffe087' : '#ff9a32'}
        transform={`translate(${i * 257 % 1600} ${i * 71 % 180}) rotate(${i * 37})`} />)}
    </svg>
  )
}

/** 封面底部渐变信息条: 播放/弹幕靠左, 时长靠右 (实测 padding 16px 8px 6px, 13px/18px 白) */
function CoverStats({ video, t }: { video: FeedVideo; t: (typeof BILI_THEMES)['light'] }) {
  return (
    <div
      data-overlay="" className="absolute inset-x-0 bottom-0 flex items-end justify-between"
      style={{
        padding: '16px 8px 6px',
        background: 'linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0))',
        fontSize: P.statsFontSize,
        lineHeight: `${P.statsLineHeight}px`,
        color: t.badgeText,
      }}
    >
      <div className="flex items-center">
        <span className="flex items-center gap-0.5" style={{ marginRight: 12 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 2.5v19l16-9.5z" />
          </svg>
          {formatCount(video.views)}
        </span>
        {video.danmaku !== undefined ? (
          <span className="flex items-center gap-0.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5 8.38 8.38 0 0 1 8.5 8.5z" />
            </svg>
            {formatCount(video.danmaku)}
          </span>
        ) : null}
      </div>
      <span>{formatDuration(video.durationSec)}</span>
    </div>
  )
}

export function BilibiliVideoCard({ video, t, clickable, onSelect }: { video: FeedVideo; t: (typeof BILI_THEMES)['light']; clickable: boolean; onSelect?: (v: FeedVideo) => void }) {
  const inner = (
    <div className="group" onClick={clickable ? () => onSelect?.(video) : undefined} style={{ cursor: clickable ? 'pointer' : undefined }}>
      <div className="relative overflow-hidden" data-inspect="thumb" style={{ borderRadius: P.thumbnailRadius, aspectRatio: '16 / 9', background: '#d8dadc' }}>
        <ThumbImage video={video} env="bilibili-desktop" className="h-full w-full object-cover" />
        <CoverStats video={video} t={t} />
      </div>
      <div style={{ marginTop: P.infoMarginTop }}>
        <div className="relative">
          <div
            data-inspect="title"
            className="line-clamp-2"
            style={{
              fontSize: P.titleFontSize,
              lineHeight: `${P.titleLineHeight}px`,
              fontWeight: P.titleWeight,
              color: t.textPrimary,
              paddingRight: P.titlePaddingRight,
            }}
          >
            {video.title}
          </div>
          <span className="absolute right-1 top-0 opacity-0 transition-opacity group-hover:opacity-60">
            <svg width="18" height="18" viewBox="0 0 24 24" fill={t.textSecondary}>
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </span>
        </div>
        <div
          className="flex items-center"
          style={{ marginTop: P.metaMarginTop, fontSize: P.metaFontSize, lineHeight: `${P.metaLineHeight}px`, color: t.textSecondary }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 rounded-sm border border-current px-0.5 text-[10px] font-bold leading-3">UP</span>
            <span className="truncate">{video.channel}</span>
          </span>
          <span className="shrink-0 pl-1">· {formatPublishTime(video.publishedHoursAgo)}</span>
        </div>
      </div>
    </div>
  )

  return video.candidateId ? (
    <InspectProbe video={video} className="relative">
      {inner}
    </InspectProbe>
  ) : (
    inner
  )
}

export function BilibiliDesktopFeed({ feed, theme, frameWidth, onSelectVideo }: FeedProps) {
  const t = BILI_THEMES[theme]
  const clickable = !!onSelectVideo
  const { columns, contentWidth, heroHeight } = biliGrid(frameWidth)
  const compact = frameWidth < P.wideHeader
  const chipCount = Math.max(4, Math.min(P.chipsRow1.length, Math.floor((contentWidth - P.channelExtras) / P.chipSlot)))

  return (
    <main className="feed-scroll relative h-full w-full overflow-y-auto" style={{ background: t.pageBg, fontFamily: P.font, color: t.textPrimary }}>
      <header className="relative overflow-hidden text-white" style={{ height: heroHeight }}>
        <HeroBackdrop dark={theme === 'dark'} />
        <div className="relative flex items-center gap-4 bg-gradient-to-b from-black/50 to-transparent px-6" style={{ height: P.headerHeight }}>
          <nav className="flex items-center gap-3 whitespace-nowrap text-sm drop-shadow">
            <Tv size={18} />
            {P.navLinks.slice(0, compact ? 6 : undefined).map(link => <span key={link}>{link}</span>)}
          </nav>
          <div className="mx-auto flex h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg bg-white/90 px-3 text-sm text-zinc-600" style={{ maxWidth: P.searchMaxWidth }}>
            <span className="truncate">搜索你感兴趣的视频</span><Search size={18} />
          </div>
          <FeedAvatar name="我" size={34} />
          <div className="flex items-center gap-3 text-xs drop-shadow">
            {P.rightEntryLinks.map((l,i) => {
              const Icon = entries[i]
              return <span key={l} className="flex flex-col items-center gap-1"><Icon size={19} />{!compact && l}</span>
            })}
          </div>
          <span className="flex h-9 items-center gap-2 rounded-lg px-4 text-sm" style={{ background: t.accent }}>
            <Upload size={16} /> 投稿
          </span>
        </div>
        <div className="absolute bottom-4 text-5xl font-black tracking-tighter text-white drop-shadow-md" style={{ left: (frameWidth - contentWidth) / 2, transform: 'rotate(-6deg)' }}>bilibili</div>
      </header>
      <div className="mx-auto flex items-center gap-5" style={{ width: contentWidth, height: P.channelBarHeight }}>
        {[Sparkles, Flame].map((Icon, i) => <div key={i} className="flex shrink-0 flex-col items-center gap-1 text-sm">
          <span className={`flex h-10 w-10 items-center justify-center rounded-full text-white ${i ? 'bg-rose-500' : 'bg-orange-400'}`}><Icon size={23} /></span>
          {i ? '热门' : '动态'}
        </div>)}
        <div className="grid min-w-0 flex-1" style={{ gridTemplateColumns: `repeat(${chipCount}, minmax(0, 1fr))`, gap: P.pillGap }}>
          {[P.chipsRow1, P.chipsRow2].flatMap((row,i) => row.slice(0,chipCount).map((chip,j) =>
            <span key={chip} className="truncate rounded-md text-center text-sm" style={{ lineHeight: `${P.pillHeight}px`, background: t.chipBg, color: t.navInactive }}>
              {i && j === chipCount - 1 ? '更多 ﹀' : chip}
            </span>))}
        </div>
        <div className="grid shrink-0 grid-cols-3 gap-x-4 gap-y-4 border-l pl-5 text-sm" style={{ borderColor: t.border, color: t.navInactive }}>
          {P.sideLinks.map((l, i) => {
            const Icon = channels[i]
            return <span key={l} className="flex items-center gap-1"><Icon size={17} color={t.textSecondary} />{l}</span>
          })}
        </div>
      </div>
        <div
          className="mx-auto grid"
          style={{
            width: contentWidth,
            maxWidth: P.contentMaxWidth,
            paddingBottom: 40,
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            columnGap: P.gridGapX,
            rowGap: P.gridGapY,
          }}
        >
          {feed.map((v) => (
            <BilibiliVideoCard key={v.id} video={v} t={t} clickable={clickable} onSelect={onSelectVideo} />
          ))}
        </div>
    </main>
  )
}
