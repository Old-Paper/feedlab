import { describe, expect, it } from 'vitest'
import { visibleAreaRatio, historicalEnvironment, applyFilter, computeBlindMetrics, computeFindMetrics, NO_FILTER, summarizeExperimentSnapshots } from './metrics'
import type { TestSession } from '../../types'

let seq = 0
function makeSession(partial: Partial<TestSession>): TestSession {
  seq += 1
  return {
    id: `s${seq}`,
    projectId: 'p1',
    startedAt: 0,
    finishedAt: 0,
    platform: 'youtube',
    device: 'desktop',
    viewport: { width: 1920, height: 1080 },
    mode: 'blind',
    candidateId: 'cand-A',
    thumbnailId: null,
    titleId: null,
    candidatePosition: 1,
    seed: 'seed',
    clickedVideoId: null,
    targetClicked: false,
    reactionTime: null,
    wrongClicks: 0,
    exposureDuration: 5,
    ...partial,
  }
}

describe('首屏封面露出', () => {
  const frame = { top: 0, bottom: 100, left: 0, right: 100 }
  it('按相交面积计算，缩放不影响比例', () => {
    expect(visibleAreaRatio(frame, frame)).toBe(1)
    expect(visibleAreaRatio({ ...frame, top: 50, bottom: 150 }, frame)).toBe(0.5)
    expect(visibleAreaRatio({ ...frame, top: 110, bottom: 210 }, frame)).toBe(0)
    expect(visibleAreaRatio({ ...frame, right: 0 }, frame)).toBeUndefined()
  })
  it('只保留首屏露出至少一半的盲测，未知数据不补值', () => {
    const half = makeSession({initialVisibleRatio: 0.5})
    const rows = [half, makeSession({}), makeSession({initialVisibleRatio: 0.49}),
      makeSession({mode: 'find', initialVisibleRatio: 1})]
    expect(applyFilter(rows, { ...NO_FILTER, firstScreenOnly: true })).toEqual([half])
    expect(applyFilter(rows, NO_FILTER)).toHaveLength(4)
  })
})

describe('历史竞争环境', () => {
  const snap = {
    competitionEnvironment: 'site', lockCompetitionEnvironment: false, useFixedSeed: false,
    randomizeFeedOrder: true, randomizeMetadata: false, mockCount: 12, useRealPool: true,
  } as const
  const real = makeSession({ experimentSnapshot: { ...snap, poolSource: 'real' } })
  const local = makeSession({ experimentSnapshot: { ...snap, poolSource: 'local' } })
  const legacy = makeSession({ experimentSnapshot: snap })

  it('回退到本地时以实际来源为准，旧版偏好不能证明来源', () => {
    expect(historicalEnvironment(real)).toBe('全站 · 真实池')
    expect(historicalEnvironment(local)).toBe('全站 · 本地池')
    expect(historicalEnvironment(legacy)).toBe('全站 · 来源未记录')
    expect(historicalEnvironment(makeSession({}))).toBe('未记录环境')
  })

  it('竞争环境与其他条件取交集，重置后恢复所有记录', () => {
    const rows = [real, local, legacy, { ...real, mode: 'find' as const }]
    expect(applyFilter(rows, { ...NO_FILTER, mode: 'blind', environment: historicalEnvironment(real) })).toEqual([real])
    expect(applyFilter(rows, NO_FILTER)).toEqual(rows)
  })
})

describe('computeBlindMetrics', () => {
  it('空数据返回空数组, 不会产生 NaN', () => {
    expect(computeBlindMetrics([])).toEqual([])
  })

  it('impressions 只统计盲测轮数, 不混入找目标', () => {
    const sessions = [
      makeSession({ mode: 'blind', candidateId: 'X' }),
      makeSession({ mode: 'blind', candidateId: 'X' }),
      makeSession({ mode: 'find', candidateId: 'X' }),
    ]
    const rows = computeBlindMetrics(sessions)
    expect(rows).toHaveLength(1)
    expect(rows[0].impressions).toBe(2)
  })

  it('firstChoices 与 firstChoiceRate 正确', () => {
    const sessions = [
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 1000 }),
      makeSession({ candidateId: 'X', targetClicked: false }),
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 3000 }),
    ]
    const rows = computeBlindMetrics(sessions)
    expect(rows[0].firstChoices).toBe(2)
    expect(rows[0].firstChoiceRate).toBeCloseTo(2 / 3)
  })

  it('平均/中位反应时间只统计命中轮次 (奇数个样本)', () => {
    const sessions = [
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 3000 }),
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 1000 }),
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 2000 }),
      makeSession({ candidateId: 'X', targetClicked: false, reactionTime: 99999 }),
    ]
    const rows = computeBlindMetrics(sessions)
    expect(rows[0].averageReactionTime).toBe(2000)
    expect(rows[0].medianReactionTime).toBe(2000)
  })

  it('中位反应时间 (偶数个样本取中间均值)', () => {
    const sessions = [
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 1000 }),
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 2000 }),
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 3000 }),
      makeSession({ candidateId: 'X', targetClicked: true, reactionTime: 4000 }),
    ]
    const rows = computeBlindMetrics(sessions)
    expect(rows[0].medianReactionTime).toBe(2500)
    expect(rows[0].averageReactionTime).toBe(2500)
  })

  it('单条数据: 未命中时反应时间为 null 而非 NaN', () => {
    const rows = computeBlindMetrics([makeSession({ candidateId: 'X', targetClicked: false })])
    expect(rows[0].impressions).toBe(1)
    expect(rows[0].firstChoices).toBe(0)
    expect(rows[0].firstChoiceRate).toBe(0)
    expect(rows[0].averageReactionTime).toBeNull()
    expect(rows[0].medianReactionTime).toBeNull()
  })

  it('不同 Candidate 分别统计', () => {
    const sessions = [
      makeSession({ candidateId: 'A', targetClicked: true }),
      makeSession({ candidateId: 'B', targetClicked: false }),
      makeSession({ candidateId: 'B', targetClicked: true }),
    ]
    const rows = computeBlindMetrics(sessions)
    expect(rows).toHaveLength(2)
    const byId = new Map(rows.map((r) => [r.candidateId, r]))
    expect(byId.get('A')?.firstChoiceRate).toBe(1)
    expect(byId.get('B')?.firstChoiceRate).toBeCloseTo(0.5)
  })
})

describe('computeFindMetrics', () => {
  it('空数据返回空数组', () => {
    expect(computeFindMetrics([])).toEqual([])
  })

  it('findRate / 寻找用时 / 错点指标正确', () => {
    const sessions = [
      makeSession({ mode: 'find', candidateId: 'X', targetClicked: true, reactionTime: 10000, wrongClicks: 2 }),
      makeSession({ mode: 'find', candidateId: 'X', targetClicked: true, reactionTime: 20000, wrongClicks: 0 }),
      makeSession({ mode: 'find', candidateId: 'X', targetClicked: true, reactionTime: 30000, wrongClicks: 1 }),
      makeSession({ mode: 'find', candidateId: 'X', targetClicked: false, reactionTime: null, wrongClicks: 3 }),
    ]
    const rows = computeFindMetrics(sessions)
    expect(rows).toHaveLength(1)
    const m = rows[0]
    expect(m.impressions).toBe(4)
    expect(m.successfulFinds).toBe(3)
    expect(m.findRate).toBeCloseTo(3 / 4)
    expect(m.averageFindTime).toBe(20000) // 只统计成功的 3 轮
    expect(m.medianFindTime).toBe(20000)
    expect(m.wrongClickSessions).toBe(3) // 2,0,1,3 → 3 轮有错点
    expect(m.wrongClickRate).toBeCloseTo(3 / 4)
    expect(m.averageWrongClicks).toBeCloseTo(6 / 4)
  })

  it('单条成功数据: 平均 = 中位 = 该轮用时', () => {
    const rows = computeFindMetrics([
      makeSession({ mode: 'find', candidateId: 'X', targetClicked: true, reactionTime: 5250 }),
    ])
    expect(rows[0].impressions).toBe(1)
    expect(rows[0].successfulFinds).toBe(1)
    expect(rows[0].findRate).toBe(1)
    expect(rows[0].averageFindTime).toBe(5250)
    expect(rows[0].medianFindTime).toBe(5250)
    expect(rows[0].wrongClickRate).toBe(0)
    expect(rows[0].averageWrongClicks).toBe(0)
  })

  it('不混入盲测数据', () => {
    const rows = computeFindMetrics([
      makeSession({ mode: 'blind', candidateId: 'X' }),
      makeSession({ mode: 'blind', candidateId: 'X', targetClicked: true, reactionTime: 100 }),
    ])
    expect(rows).toEqual([])
  })
})

describe('applyFilter — 混合 platform/device/mode', () => {
  const sessions = [
    makeSession({ platform: 'youtube', device: 'desktop', mode: 'blind', candidateId: 'A' }),
    makeSession({ platform: 'youtube', device: 'mobile', mode: 'blind', candidateId: 'A' }),
    makeSession({ platform: 'bilibili', device: 'desktop', mode: 'blind', candidateId: 'B' }),
    makeSession({ platform: 'bilibili', device: 'mobile', mode: 'find', candidateId: 'B' }),
    makeSession({ platform: 'bilibili', device: 'mobile', mode: 'find', candidateId: 'C' }),
  ]

  it('NO_FILTER 返回全部', () => {
    expect(applyFilter(sessions, NO_FILTER)).toHaveLength(5)
  })

  it('按平台 + 设备 + 模式精确过滤', () => {
    const rows = applyFilter(sessions, { platform: 'bilibili', device: 'mobile', mode: 'find' })
    expect(rows).toHaveLength(2)
    expect(rows.every((s) => s.platform === 'bilibili' && s.device === 'mobile' && s.mode === 'find')).toBe(true)
  })

  it('只按平台过滤', () => {
    const rows = applyFilter(sessions, { platform: 'youtube', device: 'all', mode: 'all' })
    expect(rows).toHaveLength(2)
  })

  it('只按模式过滤', () => {
    const rows = applyFilter(sessions, { platform: 'all', device: 'all', mode: 'blind' })
    expect(rows).toHaveLength(3)
  })
})


describe('summarizeExperimentSnapshots', () => {
  it('全部为旧记录(无快照)时返回 unknown, 不猜测环境', () => {
    const result = summarizeExperimentSnapshots([
      makeSession({ candidateId: 'A' }),
      makeSession({ candidateId: 'B' }),
    ])
    expect(result.competitionEnvironment).toBe('unknown')
    expect(result.lockCompetitionEnvironment).toBe('unknown')
    expect(result.useFixedSeed).toBe('unknown')
    expect(result.mockCount).toBe('unknown')
    expect(result.legacyCount).toBe(2)
    expect(result.snapshotCount).toBe(0)
  })

  it('空数据同样返回 unknown', () => {
    const result = summarizeExperimentSnapshots([])
    expect(result.competitionEnvironment).toBe('unknown')
    expect(result.legacyCount).toBe(0)
  })

  it('快照一致时返回具体值', () => {
    const snap = {
      competitionEnvironment: 'minecraft' as const,
      lockCompetitionEnvironment: true,
      useFixedSeed: true,
      randomizeFeedOrder: true,
      randomizeMetadata: false,
      mockCount: 12,
    }
    const result = summarizeExperimentSnapshots([
      makeSession({ candidateId: 'A', experimentSnapshot: snap }),
      makeSession({ candidateId: 'B', experimentSnapshot: snap }),
    ])
    expect(result.competitionEnvironment).toBe('minecraft')
    expect(result.lockCompetitionEnvironment).toBe(true)
    expect(result.useFixedSeed).toBe(true)
    expect(result.mockCount).toBe(12)
    expect(result.legacyCount).toBe(0)
  })

  it('不同环境混合时返回 mixed', () => {
    const snapA = {
      competitionEnvironment: 'minecraft' as const,
      lockCompetitionEnvironment: false,
      useFixedSeed: false,
      randomizeFeedOrder: true,
      randomizeMetadata: true,
      mockCount: 12,
    }
    const snapB = {
      competitionEnvironment: 'competitors' as const,
      lockCompetitionEnvironment: false,
      useFixedSeed: false,
      randomizeFeedOrder: true,
      randomizeMetadata: true,
      mockCount: 12,
    }
    const result = summarizeExperimentSnapshots([
      makeSession({ candidateId: 'A', experimentSnapshot: snapA }),
      makeSession({ candidateId: 'B', experimentSnapshot: snapB }),
    ])
    expect(result.competitionEnvironment).toBe('mixed')
  })

  it('同环境但锁定状态不同 → lock 为 mixed', () => {
    const snapA = {
      competitionEnvironment: 'site' as const,
      lockCompetitionEnvironment: true,
      useFixedSeed: false,
      randomizeFeedOrder: true,
      randomizeMetadata: true,
      mockCount: 12,
    }
    const snapB = {
      competitionEnvironment: 'site' as const,
      lockCompetitionEnvironment: false,
      useFixedSeed: false,
      randomizeFeedOrder: true,
      randomizeMetadata: true,
      mockCount: 12,
    }
    const result = summarizeExperimentSnapshots([
      makeSession({ experimentSnapshot: snapA }),
      makeSession({ experimentSnapshot: snapB }),
    ])
    expect(result.competitionEnvironment).toBe('site')
    expect(result.lockCompetitionEnvironment).toBe('mixed')
  })

  it('混合新旧记录: 有快照部分参与汇总, 旧记录数单独提示', () => {
    const snap = {
      competitionEnvironment: 'site' as const,
      lockCompetitionEnvironment: false,
      useFixedSeed: false,
      randomizeFeedOrder: true,
      randomizeMetadata: true,
      mockCount: 12,
    }
    const result = summarizeExperimentSnapshots([
      makeSession({ experimentSnapshot: snap }),
      makeSession({}), // 旧记录
    ])
    expect(result.competitionEnvironment).toBe('site')
    expect(result.snapshotCount).toBe(1)
    expect(result.legacyCount).toBe(1)
  })
})
