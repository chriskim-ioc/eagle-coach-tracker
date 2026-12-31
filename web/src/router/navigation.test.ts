// Tests for navigation configuration and helper functions.
import { describe, it, expect } from 'vitest'
import { navItems, visibleNavItems } from './navigation'

describe('navItems', () => {
  it('contains Dashboard, Scouts, and Units', () => {
    expect(navItems).toHaveLength(3)
    expect(navItems.map(item => item.label)).toEqual(['Dashboard', 'Scouts', 'Units'])
  })

  it('has routeName for each item', () => {
    navItems.forEach(item => {
      expect(item.routeName).toBeDefined()
      expect(typeof item.routeName).toBe('string')
    })
  })
})

describe('visibleNavItems', () => {
  it('returns all items for admin', () => {
    const itemsWithAdmin = [
      { label: 'Dashboard', routeName: 'dashboard' },
      { label: 'Scouts', routeName: 'scouts' },
      { label: 'Units', routeName: 'units' },
      { label: 'Admin', routeName: 'admin', adminOnly: true },
    ]
    
    const result = visibleNavItems(itemsWithAdmin, true)
    expect(result).toHaveLength(4)
    expect(result.map(item => item.label)).toContain('Admin')
  })

  it('hides admin-only items for non-admin', () => {
    const itemsWithAdmin = [
      { label: 'Dashboard', routeName: 'dashboard' },
      { label: 'Scouts', routeName: 'scouts' },
      { label: 'Units', routeName: 'units' },
      { label: 'Admin', routeName: 'admin', adminOnly: true },
    ]
    
    const result = visibleNavItems(itemsWithAdmin, false)
    expect(result).toHaveLength(3)
    expect(result.map(item => item.label)).not.toContain('Admin')
  })

  it('returns all items when no admin-only items exist', () => {
    const result = visibleNavItems(navItems, false)
    expect(result).toHaveLength(3)
  })

  it('filters multiple admin-only items correctly', () => {
    const itemsWithMultipleAdmin = [
      { label: 'Dashboard', routeName: 'dashboard' },
      { label: 'Admin', routeName: 'admin', adminOnly: true },
      { label: 'Reports', routeName: 'reports', adminOnly: true },
    ]
    
    const resultAsCoach = visibleNavItems(itemsWithMultipleAdmin, false)
    expect(resultAsCoach).toHaveLength(1)
    expect(resultAsCoach[0].label).toBe('Dashboard')
    
    const resultAsAdmin = visibleNavItems(itemsWithMultipleAdmin, true)
    expect(resultAsAdmin).toHaveLength(3)
  })
})