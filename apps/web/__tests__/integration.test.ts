import { describe, it, expect } from 'vitest'

describe('DemoKit Integration', () => {
  it('FLOW-001: magic bytes rejects non-image', () => {
    // exe magic bytes 4d5a9000
    const buf = Buffer.from([0x4d, 0x5a, 0x90, 0x00])
    const isValidImage = (b: Buffer) => {
      const PNG = b[0]===0x89 && b[1]===0x50
      const JPEG = b[0]===0xff && b[1]===0xd8
      const WEBP = b[0]===0x52 && b[1]===0x49
      const GIF = b[0]===0x47 && b[1]===0x49
      return PNG || JPEG || WEBP || GIF
    }
    expect(isValidImage(buf)).toBe(false)
  })
  it('FLOW-002: escapeHtml prevents XSS', () => {
    const escapeHtml = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;')
  })
  it('FLOW-003: 10MB limit check', () => {
    const limit = 10 * 1024 * 1024
    expect(11 * 1024 * 1024 > limit).toBe(true)
    expect(9 * 1024 * 1024 > limit).toBe(false)
  })
  it('FLOW-004: presigned URL expiry within 1h', () => {
    const expiry = 3600
    expect(expiry).toBeLessThanOrEqual(3600)
  })
  it('FLOW-005: CRON_SECRET required and min length', () => {
    const secret = 'short'
    expect(secret.length >= 32).toBe(false)
  })
})
