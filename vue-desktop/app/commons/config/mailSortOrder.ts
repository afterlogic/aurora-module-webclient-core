export const SortOrder = {
  Asc: 0,
  Desc: 1,
} as const

export type SortOrderValue = (typeof SortOrder)[keyof typeof SortOrder]
