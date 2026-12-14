/** Keep emoji and combining characters intact when estimating the ellipsis boundary. */
export function splitTitle(text: string) {
  if (typeof Intl.Segmenter !== 'function') return Array.from(text)
  return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), s => s.segment)
}

export function fittingPrefix(chars: string[], fits: (s: string) => boolean) {
  let low = 0
  let high = chars.length
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    if (fits(chars.slice(0, mid).join('') + '…')) low = mid
    else high = mid - 1
  }
  return low
}

// Use the actual browser font, word wrapping and padding. Only the exact ellipsis
// position is estimated, since native line-clamp does not expose a text offset.
export function measureTitle(title: HTMLElement) {
  const cs = getComputedStyle(title)
  const lineHeight = parseFloat(cs.lineHeight)
  const chars = splitTitle(title.textContent ?? '')
  const titleLines = Math.round(title.clientHeight / lineHeight)
  const titleClamped = title.scrollHeight > title.clientHeight + 1
  let visibleChars = chars.length
  if (titleClamped) {
    const copy = title.cloneNode(false) as HTMLElement
    Object.assign(copy.style, {
      position: 'absolute', visibility: 'hidden', pointerEvents: 'none',
      top: '0', left: '0', display: 'block', width: cs.width, height: 'auto',
      minHeight: '0', maxHeight: 'none', webkitLineClamp: 'unset',
    })
    title.after(copy)
    try {
      const limit = title.clientHeight
      visibleChars = fittingPrefix(chars, text => {
        copy.textContent = text
        return copy.offsetHeight <= limit + 1
      })
    } finally {
      copy.remove()
    }
  }
  return { titleLines, titleClamped, visibleChars, totalChars: chars.length,
    titleFontSize: parseFloat(cs.fontSize), hiddenText: chars.slice(visibleChars).join('') }
}
