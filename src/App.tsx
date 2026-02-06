import { useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnSizingState,
  SortingState,
  VisibilityState,
} from '@tanstack/react-table'
import './App.css'

type Person = {
  id: number
  name: string
  email: string
  status: string
  role: string
  region: string
  createdAt: string
}

const getLineage = (column: Column<Person, unknown>) => {
  const lineage: string[] = []
  let current: Column<Person, unknown> | undefined = column
  while (current) {
    lineage.unshift(current.id)
    current = current.parent
  }
  return lineage
}

const getChangeDepth = (current: string[], previous: string[]) => {
  const maxDepth = Math.max(current.length, previous.length)
  for (let index = 0; index < maxDepth; index += 1) {
    if (current[index] !== previous[index]) {
      return index
    }
  }
  return -1
}

const getDepthClass = (depth: number) => {
  if (depth < 0) {
    return ''
  }
  if (depth >= 2) {
    return 'depth-2'
  }
  return `depth-${depth}`
}

const statuses = ['Active', 'Trial', 'Paused', 'Churned']
const roles = ['Designer', 'Engineer', 'Analyst', 'Lead', 'PM']
const regions = ['North', 'South', 'East', 'West', 'Central']
const names = [
  'Aria Sandoval',
  'Miles Reed',
  'Naomi Park',
  'Ezra Patel',
  'Lena Ortiz',
  'Jonah Kim',
  'Soren Ivers',
  'Chloe Adams',
  'Ravi Bhat',
  'Maya Chen',
  'Kira Wallace',
  'Tomas Silva',
  'Nadia Brooks',
  'Owen Hart',
  'Priya Das',
  'Andre Young',
  'Sasha Ivanova',
  'Brielle Fox',
  'Theo Park',
  'Isla Green',
]

const makePeople = (): Person[] => {
  const baseDate = new Date('2024-02-01T00:00:00Z')
  return Array.from({ length: 36 }, (_, index) => {
    const name = names[index % names.length]
    const [first, last] = name.split(' ')
    const created = new Date(baseDate)
    created.setDate(baseDate.getDate() + index * 6)
    return {
      id: 1000 + index,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@auroraco.studio`,
      status: statuses[index % statuses.length],
      role: roles[index % roles.length],
      region: regions[(index + 2) % regions.length],
      createdAt: created.toISOString().slice(0, 10),
    }
  })
}

function App() {
  const data = useMemo(() => makePeople(), [])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})

  const columns = useMemo<ColumnDef<Person>[]>(
    () => [
      {
        header: 'Identity',
        columns: [
          {
            header: 'Profile',
            columns: [
              { accessorKey: 'name', header: 'Name' },
              { accessorKey: 'email', header: 'Email' },
            ],
          },
        ],
      },
      { accessorKey: 'id', header: 'ID' },
      {
        header: 'Profile',
        columns: [
          { accessorKey: 'status', header: 'Status' },
          { accessorKey: 'role', header: 'Role' },
        ],
      },
      { accessorKey: 'region', header: 'Region' },
      { accessorKey: 'createdAt', header: 'Created' },
    ],
    [],
  )

  const table = useReactTable({
    data,
    columns,
    state: {
      columnFilters,
      columnVisibility,
      sorting,
      columnSizing,
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    defaultColumn: {
      enableColumnFilter: true,
      enableSorting: true,
      size: 180,
    },
    columnResizeMode: 'onChange',
  })

  const visibleColumns = table.getAllLeafColumns().filter((column) => column.getCanHide())
  const filteredCount = table.getFilteredRowModel().rows.length

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Aurora Ops</p>
          <h1>Teams activity ledger</h1>
          <p className="subtitle">Filter each column, sort on demand, and curate your view.</p>
        </div>
        <div className="header-actions">
          <button className="ghost-button" onClick={() => setSidebarOpen(true)}>
            Columns
          </button>
          <button
            className="primary-button"
            onClick={() => table.resetColumnFilters()}
          >
            Reset filters
          </button>
        </div>
      </header>

      <div className={`content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <div>
              <p className="sidebar-title">Column studio</p>
              <p className="sidebar-subtitle">Toggle visibility to shape your view.</p>
            </div>
            <button className="icon-button" onClick={() => setSidebarOpen(false)}>
              Close
            </button>
          </div>

          <div className="sidebar-actions">
            <button
              className="secondary-button"
              onClick={() => table.toggleAllColumnsVisible(true)}
            >
              Show all
            </button>
            <button
              className="secondary-button"
              onClick={() => table.toggleAllColumnsVisible(false)}
            >
              Hide all
            </button>
          </div>

          <div className="sidebar-list">
            {visibleColumns.map((column) => (
              <label key={column.id} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={column.getIsVisible()}
                  onChange={column.getToggleVisibilityHandler()}
                />
                <span>{String(column.columnDef.header ?? column.id)}</span>
              </label>
            ))}
          </div>
        </aside>
        <div
          className={`backdrop ${sidebarOpen ? 'show' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        <main className="table-panel">
          <div className="panel-meta">
            <div className="meta-chip">
              Showing {filteredCount} of {data.length} rows
            </div>
            <div className="meta-chip">Sorted by {sorting[0]?.id ?? 'none'}</div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header, index) => {
                      if (header.isPlaceholder) {
                        return <th key={header.id} colSpan={header.colSpan} />
                      }

                      const column = header.column
                      const canSort = column.getCanSort()
                      const canFilter = column.getCanFilter()
                      const lineage = getLineage(column)
                      const prevLineage = headerGroup.headers[index - 1]
                        ? getLineage(headerGroup.headers[index - 1].column)
                        : []
                      const changeDepth = index > 0 ? getChangeDepth(lineage, prevLineage) : -1
                      const depthClass = getDepthClass(changeDepth)
                      const isGroupStart = changeDepth >= 0
                      return (
                        <th
                          key={header.id}
                          colSpan={header.colSpan}
                          className={
                            header.depth === 0
                              ? isGroupStart
                                ? `group-header-cell group-start ${depthClass}`
                                : 'group-header-cell'
                              : isGroupStart
                                ? `leaf-header-cell group-start ${depthClass}`
                                : 'leaf-header-cell'
                          }
                          style={{ width: header.getSize() }}
                        >
                          <div className="header-cell">
                            {canSort ? (
                              <button
                                className="sort-button"
                                onClick={column.getToggleSortingHandler()}
                              >
                                <span>
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                  )}
                                </span>
                                <span className="sort-indicator">
                                  {column.getIsSorted() === 'asc' && '↑'}
                                  {column.getIsSorted() === 'desc' && '↓'}
                                  {!column.getIsSorted() && '↕'}
                                </span>
                              </button>
                            ) : (
                              <span className="group-title">
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                              </span>
                            )}
                            {canFilter && (
                              <input
                                className="column-filter"
                                value={(column.getFilterValue() ?? '') as string}
                                onChange={(event) => column.setFilterValue(event.target.value)}
                                placeholder="Filter"
                              />
                            )}
                          </div>
                          {header.column.getCanResize() && (
                            <div
                              onDoubleClick={() => header.column.resetSize()}
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                              className={`resizer ${
                                header.column.getIsResizing() ? 'is-resizing' : ''
                              }`}
                            />
                          )}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => {
                  const cells = row.getVisibleCells()
                  return (
                    <tr key={row.id}>
                      {cells.map((cell, index) => {
                        const lineage = getLineage(cell.column)
                        const prevLineage = index > 0 ? getLineage(cells[index - 1].column) : []
                        const changeDepth = index > 0 ? getChangeDepth(lineage, prevLineage) : -1
                        const depthClass = getDepthClass(changeDepth)
                        const isGroupStart = changeDepth >= 0
                        return (
                          <td
                            key={cell.id}
                            className={isGroupStart ? `group-start ${depthClass}` : undefined}
                            style={{ width: cell.column.getSize() }}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
