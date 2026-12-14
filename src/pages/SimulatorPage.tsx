import { useMemo, useRef, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import { useProjectStore } from '../stores/projectStore'
import { useSimulationStore, resolvePreviewPosition } from '../stores/simulationStore'
import { candidateById, derivePosition, generateFeed } from '../features/testing/feedGenerator'
import { useCoverPool } from '../hooks/useCoverPool'
import { DeviceViewport } from '../components/DeviceViewport'
import { FeedRenderer } from '../platforms'
import { InspectProvider, type InspectInfo } from '../components/feed/primitives'
import { TestSetupBar } from '../components/TestSetupBar'
import { EmptyState } from '../components/ui'

export function SimulatorPage() {
  const project = useProjectStore((s) => s.project)!
  const sim = useSimulationStore()
  const [inspectInfo, setInspectInfo] = useState<InspectInfo | null>(null)

  const stage = useRef<HTMLDivElement>(null)
  const candidate = candidateById(project, sim.candidateId)
  const totalSlots = sim.mockCount + (candidate ? 1 : 0)
  const position = resolvePreviewPosition(sim, totalSlots, sim.seed, derivePosition)
  const pool = useCoverPool(
        sim.platform,
        sim.useRealPool && sim.competitionEnvironment !== 'competitors',
        sim.competitionEnvironment === 'minecraft' ? 'minecraft' : 'site',
      )

  const feed = useMemo(
    () =>
      generateFeed({
        project,
        options: {
          platform: sim.platform,
          mockCount: sim.mockCount,
          randomizeFeedOrder: sim.randomizeFeedOrder,
          randomizeMetadata: sim.randomizeMetadata,
          category: sim.competitionEnvironment,
          poolVideos: pool ?? undefined,
        },
        candidate,
        seed: sim.seed,
        position,
      }),
    [project, sim.platform, sim.mockCount, sim.randomizeFeedOrder, sim.randomizeMetadata, sim.seed, candidate, position, pool, sim.competitionEnvironment],
  )

  return (
    <div className="flex h-full flex-col">
      <TestSetupBar project={project} sim={sim} patch={sim.patch} onShuffle={sim.shuffle} />
      <div ref={stage} className="relative flex min-h-0 flex-1 flex-col p-2">
        {candidate ? (
          <>
            <DeviceViewport width={sim.viewportWidth} height={sim.viewportHeight} mobile={sim.device === 'mobile'}>
              <InspectProvider enabled={sim.inspectEnabled} report={setInspectInfo}>
                <div className="h-full" key={feed.seed}>
                  <FeedRenderer
                    platform={sim.platform}
                    device={sim.device}
                    theme={sim.theme}
                    feed={feed.items}
                    candidateIndex={feed.candidateIndex}
                    frameWidth={sim.viewportWidth}
                    frameHeight={sim.viewportHeight}
                    ytMobileStyle={sim.ytMobileStyle}
                  />
                </div>
              </InspectProvider>
            </DeviceViewport>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-2 py-1 text-xs text-zinc-300">
              <button className="flex items-center gap-1 rounded-md bg-indigo-400/10 px-3 py-2 text-indigo-200 hover:bg-indigo-400/20"
                onClick={() => {
                  const card = stage.current?.querySelector<HTMLElement>('[data-candidate]')
                  card?.scrollIntoView({ block: 'center', inline: 'nearest' })
                  card?.animate([{ outline: '3px solid #818cf8' }, { outline: '3px solid transparent' }], 1500)
                }}>
                <LocateFixed size={15} /> 定位我的视频 · 第 {feed.candidateIndex + 1} / {feed.items.length} 位
              </button>
              {sim.inspectEnabled && inspectInfo && (
                <>
                  <span>封面 {inspectInfo.displayedWidth} × {inspectInfo.displayedHeight} px</span>
                  {inspectInfo.sourceWidth && <span>原图 {inspectInfo.sourceWidth} × {inspectInfo.sourceHeight} · 缩放 {inspectInfo.imageScalePct?.toFixed(1)}%</span>}
                  <span>标题 {inspectInfo.titleFontSize} px · {inspectInfo.titleLines} 行 · 约 {inspectInfo.visibleChars}/{inspectInfo.totalChars} 字</span>
                  {inspectInfo.titleClamped
                    ? <span className="max-w-sm truncate text-amber-300" title={inspectInfo.hiddenText}>预计被截断「{inspectInfo.hiddenText}」</span>
                    : <span className="text-emerald-300">标题完整</span>}
                </>
              )}
            </div>
          </>
        ) : (
          <EmptyState
            title="还没有可选的 Candidate"
            hint="先到「项目编辑器 → Candidate 组合」里至少启用一个组合,再回到这里预览它在真实信息流中的样子。"
          />
        )}
      </div>
    </div>
  )
}
