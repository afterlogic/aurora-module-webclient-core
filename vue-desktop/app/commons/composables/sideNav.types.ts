export interface SideNavItemCounts {
  total?: number
  unseen?: number
}

export interface SideNavItem {
  id: string
  label: string
  iconClass?: string | string[] | Record<string, boolean>
  selected?: boolean
  selectable?: boolean
  expanded?: boolean
  children?: SideNavItem[]
  level?: number
  cssClass?: string | string[] | Record<string, boolean>
  counts?: SideNavItemCounts
  showTotalCount?: boolean
  showUnseenCount?: boolean
  accordion?: boolean
}
