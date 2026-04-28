import { describe, it, expect, beforeEach } from 'vitest'
import {
  getAssetPath,
  setAssetsBasePath,
  getApplicationByName,
  getIconByKey,
  ASURE_APPLICATIONS,
  APPLICATION_ICONS,
} from '../../src/common/Applications'

describe('Applications utilities', () => {
  beforeEach(() => {
    // Reset to default base path before each test
    setAssetsBasePath('./assets/svg/asure-central/')
  })

  it('getAssetPath returns absolute URLs as-is', () => {
    expect(getAssetPath('https://example.com/icon.svg')).toBe(
      'https://example.com/icon.svg'
    )
    expect(getAssetPath('/icon.svg')).toBe('/icon.svg')
  })

  it('getAssetPath prepends base path for relative asset names', () => {
    expect(getAssetPath('myicon.svg')).toBe('./assets/svg/asure-central/myicon.svg')
    expect(getAssetPath('./assets/myicon.svg')).toBe(
      './assets/svg/asure-central/myicon.svg'
    )
  })

  it('setAssetsBasePath changes the base path', () => {
    setAssetsBasePath('/static/icons/')
    expect(getAssetPath('icon.svg')).toBe('/static/icons/icon.svg')
    setAssetsBasePath('/static/icons') // without trailing slash
    expect(getAssetPath('icon.svg')).toBe('/static/icons/icon.svg')
  })

  it('getApplicationByName finds the correct application', () => {
    const app = getApplicationByName('Asure Compliance')
    expect(app).toBeDefined()
    expect(app?.subtitle).toBe('Regulatory Risk Management')
    expect(getApplicationByName('Nonexistent')).toBeUndefined()
  })

  it('getIconByKey returns the correct icon filename', () => {
    expect(getIconByKey('CENTRAL')).toBe(APPLICATION_ICONS.CENTRAL)
    expect(getIconByKey('PAYROLL')).toBe(APPLICATION_ICONS.PAYROLL)
  })

  it('ASURE_APPLICATIONS has expected structure', () => {
    expect(Array.isArray(ASURE_APPLICATIONS)).toBe(true)
    expect(ASURE_APPLICATIONS.length).toBeGreaterThan(0)
    for (const app of ASURE_APPLICATIONS) {
      expect(app).toHaveProperty('name')
      expect(app).toHaveProperty('description')
      expect(app).toHaveProperty('icon')
      expect(app).toHaveProperty('url')
    }
  })
})
