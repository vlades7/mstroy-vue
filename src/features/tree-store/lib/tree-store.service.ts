import type { Id } from '@/shared/lib/models'
import type { Item } from './models'

export class TreeStore {
  private mapItems: Map<Id, Item> = new Map()
  private childrenIndex: Map<Id | null, Set<Id>> = new Map()

  constructor(items: Item[]) {
    items.forEach((item) => this.addToIndex(item))
  }

  private addToIndex(item: Item) {
    this.mapItems.set(item.id, item)
    if (!this.childrenIndex.has(item.parent)) {
      this.childrenIndex.set(item.parent, new Set())
    }
    this.childrenIndex.get(item.parent)!.add(item.id)
  }

  getAll() {
    return [...this.mapItems.values()]
  }

  getItem(id: Id) {
    return this.mapItems.get(id)
  }

  getChildren(id: Id) {
    const ids = this.childrenIndex.get(id)
    if (!ids) return []
    return [...ids].map((id) => this.mapItems.get(id)!)
  }

  getAllChildren(id: Id) {
    const result: Item[] = []
    const queue: Id[] = [id]

    while (queue.length) {
      const current = queue.shift()!
      const children = this.getChildren(current)
      result.push(...children)
      children.forEach((child) => queue.push(child.id))
    }

    return result
  }

  getAllParents(id: Id) {
    const result: Item[] = []
    let currentItem: Item | null | undefined = this.getItem(id)

    do {
      if (!currentItem) {
        break
      }

      result.push(currentItem)

      currentItem = currentItem.parent ? this.getItem(currentItem.parent) : null
    } while (currentItem)

    return result
  }

  addItem(item: Item) {
    if (this.mapItems.has(item.id) || (item.parent !== null && !this.mapItems.has(item.parent)))
      return
    this.addToIndex(item)
  }

  removeItem(id: Id) {
    this.getAllChildren(id).forEach((child) => {
      this.mapItems.delete(child.id)
      this.childrenIndex.get(child.parent)?.delete(child.id)
    })
    const item = this.mapItems.get(id)
    if (item) {
      this.childrenIndex.get(item.parent)?.delete(id)
      this.mapItems.delete(id)
    }
  }

  updateItem(item: Item) {
    const oldItem = this.getItem(item.id)
    if (!oldItem) return

    if (oldItem.parent !== item.parent) {
      this.childrenIndex.get(oldItem.parent)?.delete(item.id)
      if (!this.childrenIndex.has(item.parent)) {
        this.childrenIndex.set(item.parent, new Set())
      }
      this.childrenIndex.get(item.parent)!.add(item.id)
    }
    this.mapItems.set(item.id, { ...oldItem, ...item })
  }
}
