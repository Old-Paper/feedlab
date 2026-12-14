import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { FeedVideo, PlatformEnv } from '../../types'
import { useAssetUrl } from '../../hooks/useAssetUrl'
import { getThumbTransform } from '../../lib/crop'
import { makePlaceholderThumb } from '../../mock/generators'
import { useFrameScale } from '../DeviceViewport'
import { measureTitle } from '../../lib/textMeasure'

// ---------------------------------------------------------------------------
// Thumbnail + avatar primitives shared by all four platform feeds.
// ---------------------------------------------------------------------------

export function ThumbImage({ video, env, className }: { video: FeedVideo; env: PlatformEnv; className?: string }) {
  const assetUrl = useAssetUrl(video.thumbAssetId)
  const rawSrc = video.thumbSrc ?? assetUrl ?? makePlaceholderThumb('无封面')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setFailed(false)
  }, [rawSrc])
  const src = failed ? makePlaceholderThumb('封面加载失败') : rawSrc
  const transform = video.kind === 'candidate' ? getThumbTransform(video.thumbCrop, env) : undefined
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className={className}
      // Bilibili 图片 CDN 按 Referer 防盗链(第三方站返回 403,空 Referer 放行),
      // 因此封面一律不带 Referer 加载
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={transform ? { transform, transformOrigin: 'center center' } : undefined}
    />
  )
}

export function FeedAvatar({ name, assetId, src, size }: { name: string; assetId?: string; src?: string; size: number }) {
  const url = useAssetUrl(assetId)
  const rawSrc = url ?? src
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [rawSrc])
  if (rawSrc && !failed) {
    return (
      <img
        src={rawSrc}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, backgroundColor: 'hsl(215, 15%, 38%)', fontSize: size * 0.45 }}
    >
      {(name || '频').slice(0, 1)}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Inspect Mode — measures the candidate card at its true device-pixel size.
// ---------------------------------------------------------------------------

export interface InspectInfo {
  candidateId: string
  title: string
  displayedWidth: number
  displayedHeight: number
  sourceWidth: number | null
  sourceHeight: number | null
  imageScalePct: number | null
  titleLines: number
  titleClamped: boolean
  visibleChars: number
  totalChars: number
  hiddenText: string
  titleFontSize: number
}

interface InspectContextValue {
  enabled: boolean
  report: (info: InspectInfo | null) => void
}

const InspectContext = createContext<InspectContextValue>({ enabled: false, report: () => {} })

export function InspectProvider({ enabled, report, children }: { enabled: boolean; report: (info: InspectInfo | null) => void; children: ReactNode }) {
  const value = useMemo(() => ({ enabled, report }), [enabled, report])
  return <InspectContext.Provider value={value}>{children}</InspectContext.Provider>
}

export function InspectProbe({ video, children, className }: { video: FeedVideo; children: ReactNode; className?: string }) {
  const { enabled, report } = useContext(InspectContext)
  const scale = useFrameScale()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const thumb = ref.current?.querySelector<HTMLElement>('[data-inspect="thumb"]')
    const title = ref.current?.querySelector<HTMLElement>('[data-inspect="title"]')
    if (!enabled || !thumb || !title || scale <= 0) return
    const measure = () => {
      const rect = thumb.getBoundingClientRect()
      const displayedWidth = Math.round(rect.width / scale)
      report({
        candidateId: video.candidateId ?? '',
        title: video.title,
        displayedWidth,
        displayedHeight: Math.round(rect.height / scale),
        sourceWidth: video.sourceWidth ?? null,
        sourceHeight: video.sourceHeight ?? null,
        imageScalePct: video.sourceWidth ? (displayedWidth / video.sourceWidth) * 100 : null,
        ...measureTitle(title),
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(thumb)
    observer.observe(title)
    document.fonts.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', measure)
      report(null)
    }
  }, [enabled, report, scale, video.candidateId, video.title, video.sourceWidth, video.sourceHeight])

  return <div ref={ref} className={className} data-candidate="">{children}</div>
}
