import { it, expect } from 'vitest'
import { biliGrid } from './bilibili/presets'
import { youtubeGrid } from './youtube/presets'

it.each([[1280, 271, 371], [1600, 245, 422], [1920, 309, 528]])(
  '电脑端 %i px 卡片宽度对照', (width, bili, yt) => {
    expect(Math.round(biliGrid(width).cardWidth)).toBe(bili)
    expect(Math.round(youtubeGrid(width).cardWidth)).toBe(yt)
  },
)
