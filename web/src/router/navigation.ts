// Navigation configuration: menu items and helper functions for coach app navigation.

export interface NavItem {
  label: string
  routeName: string
  adminOnly?: boolean
}

export const navItems: NavItem[] = [
  { label: 'Dashboard', routeName: 'dashboard' },
  { label: 'Scouts', routeName: 'scouts' },
  { label: 'Units', routeName: 'units' },
]

// Filter navigation items based on user role (hides admin-only items from non-admins).
export function visibleNavItems(items: NavItem[], isAdmin: boolean): NavItem[] {
  return items.filter(item => !item.adminOnly || isAdmin)
}