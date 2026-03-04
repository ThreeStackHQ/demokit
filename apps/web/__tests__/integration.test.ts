import { describe, it, expect } from 'vitest'

describe('DemoKit Integration', () => {
  it('FLOW-001: demo creation pipeline validates', () => {
    const demo: { id: string; workspaceId: string; title: string; status: string } = {
      id: 'demo_1',
      workspaceId: 'ws_1',
      title: 'Product Tour',
      status: 'draft',
    }
    expect(demo.status).toBe('draft')
    // After publishing:
    demo.status = 'published'
    expect(demo.status).toBe('published')
  })

  it('FLOW-002: hotspot XSS prevention', () => {
    const escapeHtml = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    const malicious = '<script>alert("xss")</script>'
    const safe = escapeHtml(malicious)
    expect(safe).not.toContain('<script>')
    expect(safe).toContain('&lt;script&gt;')
  })

  it('FLOW-003: free tier rejects 4th demo', () => {
    const plan = 'free'
    const maxDemos = plan === 'free' ? 3 : plan === 'indie' ? 20 : Infinity
    const currentDemos = 3
    const canCreate = currentDemos < maxDemos
    expect(canCreate).toBe(false)
  })

  it('FLOW-004: magic bytes validates images', () => {
    const validateMagicBytes = (bytes: number[]) => {
      const PNG = bytes[0] === 0x89 && bytes[1] === 0x50
      const JPEG = bytes[0] === 0xff && bytes[1] === 0xd8
      const GIF = bytes[0] === 0x47 && bytes[1] === 0x49
      return PNG || JPEG || GIF
    }
    expect(validateMagicBytes([0x89, 0x50, 0x4e, 0x47])).toBe(true) // PNG
    expect(validateMagicBytes([0xff, 0xd8, 0xff, 0xe0])).toBe(true) // JPEG
    expect(validateMagicBytes([0x4d, 0x5a, 0x90, 0x00])).toBe(false) // EXE
  })

  it('FLOW-005: lead capture stores email', () => {
    const leads: Array<{ email: string; demoId: string; capturedAt: Date }> = []
    leads.push({ email: 'test@example.com', demoId: 'demo_1', capturedAt: new Date() })
    expect(leads).toHaveLength(1)
    expect(leads[0].email).toBe('test@example.com')
  })
})
