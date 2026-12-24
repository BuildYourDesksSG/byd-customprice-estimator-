// Manual SGD price, represented by integer cents until the final conversion.
// Return null for a blank, malformed, non-positive or unsupported amount.
export function parseManualFramePrice(value) {
  const text = String(value ?? '').trim()
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(text)) return null
  const [dollars, cents = ''] = text.split('.')
  const minor = Number(dollars || '0') * 100 + Number(cents.padEnd(2, '0'))
  return Number.isSafeInteger(minor) && minor > 0 ? minor / 100 : null
}
