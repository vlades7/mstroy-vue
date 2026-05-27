import type { Id } from '@/shared/lib/models'

export interface Item {
  id: Id
  parent: Id | null
  label: string
}

export enum CategoryType {
  Group = 'Group',
  Element = 'Element',
}

export interface GridItem extends Item {
  categoryType: CategoryType
  categoryLabel: string
}
