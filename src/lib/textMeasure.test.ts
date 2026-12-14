import { describe, it, expect } from 'vitest'
import { splitTitle, fittingPrefix } from './textMeasure'

describe('标题省略位置', () => {
  it('不会把组合 emoji 或带重音的字母拆成两半', () => {
    expect(splitTitle('看👩‍💻e\u0301')).toEqual(['看','👩‍💻','e\u0301'])
  })
  it('预留省略号空间', () => {
    expect(fittingPrefix(splitTitle('春夏秋冬'), text => text.length <= 3)).toBe(2)
  })
  it('极窄容器也能安全返回', () => {
    expect(fittingPrefix(splitTitle('ABC'), () => false)).toBe(0)
  })
})
