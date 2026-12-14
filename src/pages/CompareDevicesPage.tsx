import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, Monitor, Smartphone, ArrowRight } from 'lucide-react'
import { Button, Checkbox, Segmented, Select, TextInput } from '../components/ui'
import { InspectProvider, type InspectInfo } from '../components/feed/primitives'
import { BilibiliMobileCard } from '../platforms/bilibili/mobile/BilibiliMobileFeed'
import { BilibiliVideoCard } from '../platforms/bilibili/desktop/BilibiliDesktopFeed'
import { MobileCard } from '../platforms/youtube/mobile/YouTubeMobileFeed'
import { YouTubeVideoCard } from '../platforms/youtube/desktop/YouTubeDesktopFeed'
import { BILI_THEMES, BILIBILI_MOBILE_PRESET as BM, biliGrid } from '../platforms/bilibili/presets'
import { YT_THEMES, YOUTUBE_MOBILE_PRESETS, youtubeGrid } from '../platforms/youtube/presets'
import { DESKTOP_VIEWPORTS, MOBILE_VIEWPORTS, type FeedVideo, type ThemeMode, type PlatformEnv } from '../types'
import { useCoverPool } from '../hooks/useCoverPool'
import { buildStoredAsset } from '../lib/image'
import { assetRepository } from '../db/repositories/projectRepository'
import { toast } from '../stores/toastStore'
import { errorMessage } from '../lib/format'
import type { StoredAsset } from '../types'

function Preview({ env, width, video, theme }: {
  env: PlatformEnv; width: number; video: FeedVideo; theme: ThemeMode
}) {
  const [info, report] = useState<InspectInfo | null>(null)
  const bili = env.startsWith('bilibili')
  const mobile = env.endsWith('mobile')
  const Icon = mobile ? Smartphone : Monitor
  const t = bili ? BILI_THEMES[theme] : YT_THEMES[theme]
  const p = YOUTUBE_MOBILE_PRESETS.standard
  const grid = bili ? biliGrid(width) : youtubeGrid(width)
  const cardWidth = mobile
    ? bili ? (width - 2 * BM.contentPaddingX - BM.gridGapX) / BM.gridColumns : width
    : grid.cardWidth
  const props = { video, t, clickable: false }
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#14161c]">
      <header className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm">
        <Icon size={16} color={bili ? '#fb7299' : '#ff5555'} />
        <strong>{bili ? 'B 站' : 'YouTube'} · {mobile ? '手机' : '电脑'}</strong>
        <span className="text-xs text-zinc-400">{mobile ? bili ? 2 : 1 : grid.columns} 列</span>
        <span className="ml-auto text-xs tabular-nums text-zinc-400">{info && `封面 ${info.displayedWidth} × ${info.displayedHeight} px`}</span>
      </header>
      <div className="flex flex-1 items-center overflow-x-auto py-4" style={{ background: bili && mobile ? t.searchBg : t.pageBg, fontFamily: bili ? BM.font : p.font }}>
        <div className="relative mx-auto shrink-0" style={{ width: cardWidth }}>
          <InspectProvider enabled report={report}>
            {env === 'bilibili-mobile' ? <BilibiliMobileCard {...props} />
              : env === 'bilibili-desktop' ? <BilibiliVideoCard {...props} />
              : mobile ? <MobileCard {...props} p={p} /> : <YouTubeVideoCard {...props} />}
          </InspectProvider>
        </div>
      </div>
      <div className="flex items-baseline gap-2 px-4 py-3 text-xs">
        {info && <>
          <span className="shrink-0 text-zinc-400">{info.titleFontSize} px · {info.titleLines} 行</span>
          {info.titleClamped
            ? <span className="break-all text-amber-300">预计被截断「{info.hiddenText}」</span>
            : <span className="text-emerald-300">标题完整</span>}
        </>}
      </div>
    </section>
  )
}

export function CompareDevicesPage() {
  const navigate = useNavigate()
  const [mobile, setMobile] = useState(390)
  const [desktop, setDesktop] = useState(1600)
  const [theme, setTheme] = useState<ThemeMode>('light')
  const [overlay, setOverlay] = useState(false)
  const [title, setTitle] = useState(() => localStorage.getItem('quick.title') ?? '')
  const [channel, setChannel] = useState(() => localStorage.getItem('quick.channel') ?? '我的频道')
  const [savedId] = useState(() => localStorage.getItem('quick.assetId'))
  const [asset, setAsset] = useState<StoredAsset>()
  const [url, setUrl] = useState<string>()
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const sample = useCoverPool('bilibili', !asset && !savedId)?.[1]
  useEffect(() => {
    if (!asset) return
    const src = URL.createObjectURL(asset.blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [asset])
  const choose = async (file?: File) => {
    if (!file || busy) return
    setBusy(true)
    try { setAsset(await buildStoredAsset(file, 'thumbnail', '__quick__')) }
    catch (e) { toast.error(errorMessage(e)) }
    finally { setBusy(false) }
  }
  const apply = async () => {
    setBusy(true)
    try {
      if (asset) {
        await assetRepository.put(asset)
        localStorage.setItem('quick.assetId', asset.id)
      }
      localStorage.setItem('quick.title', title.trim())
      localStorage.setItem('quick.channel', channel.trim() || '我的频道')
      navigate('/')
    } catch (e) { toast.error(errorMessage(e)); setBusy(false) }
  }
  const video: FeedVideo = {
    id: 'preview', candidateId: 'preview', kind: 'candidate',
    title: title.trim() || sample?.title || '在上方输入视频标题，检查哪些字会被隐藏',
    channel: channel || '我的频道', avatarName: channel || '我的频道',
    thumbAssetId: asset ? undefined : savedId ?? undefined,
    thumbSrc: url ?? sample?.thumbSrcUrl,
    avatarAssetId: localStorage.getItem('quick.avatarAssetId') ?? undefined,
    views: 128000, danmaku: 2100, durationSec: 615, publishedHoursAgo: 26,
  }
  return (
    <div className="h-full overflow-y-auto" onDragOver={e => e.preventDefault()} onDrop={e => {
      e.preventDefault()
      void choose(e.dataTransfer.files[0])
    }}>
      <div className="mx-auto max-w-[1240px] px-3 pb-8 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-3 pt-5">
          <div>
            <h1 className="text-xl font-bold text-white">四端对照</h1>
            <p className="mt-1 text-xs text-zinc-400">同一张封面，按模拟信息流的卡片原尺寸展示。窄屏可横滑查看。</p>
          </div>
          <Button variant="primary" disabled={busy || !title.trim() || !(savedId || asset)} onClick={apply}>
            保存到快速测试 <ArrowRight size={15} />
          </Button>
        </header>
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 bg-[#0b0d11] py-2">
          <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e => {
            void choose(e.target.files?.[0])
            e.target.value = ''
          }} />
          <Button onClick={() => input.current?.click()} disabled={busy}><ImagePlus size={15} />{savedId || asset ? '换封面' : '选择封面'}</Button>
          <TextInput className="min-w-[140px] flex-1" aria-label="视频标题" placeholder="输入标题，实时比较截断位置" value={title} onChange={e => setTitle(e.target.value)} />
          <TextInput className="w-28" aria-label="频道名称" placeholder="频道名称" value={channel} onChange={e => setChannel(e.target.value)} />
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-zinc-300">
          <label>手机 <Select value={mobile} onChange={e => setMobile(+e.target.value)}>
            {MOBILE_VIEWPORTS.map(v => <option value={v.width} key={v.id}>{v.width} px</option>)}
          </Select></label>
          <label>电脑 <Select value={desktop} onChange={e => setDesktop(+e.target.value)}>
            {[...DESKTOP_VIEWPORTS.map(v => v.width), 1600].sort((a,b) => a-b).map(w => <option key={w} value={w}>{w} px</option>)}
          </Select></label>
          <Segmented<ThemeMode> value={theme} options={[{value:'light',label:'浅色'}, {value:'dark',label:'深色'}]} onChange={setTheme} />
          <Checkbox checked={overlay} onChange={setOverlay} label="标出遮挡区" />
          <span className="text-zinc-400">{asset ? `原图 ${asset.width} × ${asset.height}` : savedId ? '已载入快速测试封面' : '当前为示例封面 · 可拖入图片'}</span>
        </div>
        <div className={`grid gap-4 md:grid-cols-2 ${overlay ? 'show-overlays' : ''}`}>
          {(['bilibili-mobile','youtube-mobile','bilibili-desktop','youtube-desktop'] as const).map(env =>
            <Preview key={env} env={env} width={env.endsWith('mobile') ? mobile : desktop} video={video} theme={theme} />)}
        </div>
        <p className="mt-4 text-xs leading-5 text-zinc-400">检查要点 · 重要词放在标题前半段，封面文字避开时长与播放量。模拟数据与平台实际推荐无关，字体、设备和版本会影响换行。仅点击保存后更新快速测试。</p>
      </div>
    </div>
  )
}
