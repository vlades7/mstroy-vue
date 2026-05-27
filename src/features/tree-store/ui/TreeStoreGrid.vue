<template>
  <ag-grid-vue
    dom-layout="normal"
    :style="{ height: '500px' }"
    :columnDefs="columnDefs"
    :rowData="rowData"
    :gridOptions="gridOptions"
  ></ag-grid-vue>
</template>

<script setup lang="ts">
import { AgGridVue } from 'ag-grid-vue3'
import { computed, ref } from 'vue'
import {
  type ColDef,
  type GridOptions,
  type RowClassParams,
  type ValueGetterParams,
} from 'ag-grid-enterprise'
import { TreeStore } from '../lib/tree-store.service'
import { items } from '../lib/const'
import { CategoryType, type GridItem, type Item } from '../lib/models'

const treeStore = new TreeStore(items)

const gridOptions: GridOptions<GridItem> = {
  treeData: true,
  animateRows: true,
  suppressMovableColumns: true,
  suppressContextMenu: true,
  groupDisplayType: 'custom',
  groupDefaultExpanded: -1,
  defaultColDef: {
    sortable: false,
    filter: false,
    resizable: false,
    suppressHeaderMenuButton: true,
    suppressHeaderContextMenu: true,
    suppressFiltersToolPanel: true,
  },
  getDataPath: (data: Item) => {
    return treeStore
      .getAllParents(data.id)
      .map((item) => item.label)
      .reverse()
  },
  getRowStyle: (params: RowClassParams<GridItem>) => {
    const styles = {
      border: '1px solid #ccc',
    }

    if (params.node.data?.categoryType === CategoryType.Group) {
      return { ...styles, fontWeight: 'bold' }
    }

    return styles
  },
}

const rowData = computed<GridItem[]>(() => {
  return treeStore.getAll().map((item) => ({
    ...item,
    name: item.label,
    categoryType: treeStore.getChildren(item.id).length ? CategoryType.Group : CategoryType.Element,
    categoryLabel: treeStore.getChildren(item.id).length ? 'Группа' : 'Элемент',
  }))
})

const columnDefs = ref<ColDef[]>([
  {
    field: 'index',
    headerName: '№ п\\п',
    width: 80,
    headerStyle: { borderRight: '2px solid #ccc' },
    cellStyle: { fontWeight: 'bold' },
    valueGetter: (params: ValueGetterParams) => {
      return params.node?.rowIndex !== null ? params.node!.rowIndex + 1 : ''
    },
  },
  {
    field: 'categoryLabel',
    headerName: 'Категория',
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    width: 300,
    headerStyle: { borderRight: '2px solid #ccc' },
    cellRendererParams: {
      suppressCount: true,
    },
    cellClass: 'custom-ag-group-cell',
  },
  {
    field: 'name',
    headerName: 'Наименование',
    minWidth: 300,
    flex: 1,
  },
])
</script>
<style lang="css" scoped>
:deep(.custom-ag-group-cell) {
  .ag-cell-expandable {
    display: flex;
    padding-left: 0;
    gap: calc(var(--ag-indentation-level) * var(--ag-row-group-indent-size) / 2);
  }
}
</style>
