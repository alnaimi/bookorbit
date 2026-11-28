import type { BookCard, BookMetadataLockField, CustomMetadataFieldSummary, CustomMetadataFieldType, SortField } from '@bookorbit/types'
import { customSortField } from '@bookorbit/types'
import { readingDateToDateKey } from '@/features/book/lib/reading-date'
import { formatBytes } from '@/lib/formatting'

function getPrimaryFile(book: BookCard) {
  return book.files.find((f) => f.role === 'primary') ?? book.files[0] ?? null
}

export type StaticColumnId =
  | 'lockRow'
  | 'cover'
  | 'title'
  | 'authors'
  | 'seriesName'
  | 'seriesIndex'
  | 'publishedDate'
  | 'publishedYear'
  | 'language'
  | 'rating'
  | 'metadataScore'
  | 'genres'
  | 'tags'
  | 'subtitle'
  | 'publisher'
  | 'pageCount'
  | 'isbn13'
  | 'narrators'
  | 'readingProgress'
  | 'finishedAt'
  | 'readStatus'
  | 'format'
  | 'fileSize'
  | 'read'
  | 'updatedAt'
  | 'addedAt'
  | 'actions'

export type CustomColumnId = `custom:${number}`

export type ColumnId = StaticColumnId | CustomColumnId

export type CellType =
  'lockRow' | 'cover' | 'text' | 'number' | 'rating' | 'chips' | 'readStatus' | 'format' | 'read' | 'date' | 'progress' | 'actions' | 'customBoolean'

export type ColumnDef = {
  id: string
  header: string
  headerKey?: string
  cellType: CellType
  isEditable: boolean
  sortField: SortField | null
  defaultWidth: number
  minWidth: number
  defaultVisible: boolean
  pinned: 'left' | 'right' | null
  accessor?: (book: BookCard) => unknown
  lockField?: BookMetadataLockField
  customFieldId?: number
  customFieldType?: CustomMetadataFieldType
}

export function isCustomColumnId(id: string): id is CustomColumnId {
  return id.startsWith('custom:')
}

export function parseCustomFieldId(id: string): number | null {
  if (!isCustomColumnId(id)) return null
  const n = parseInt(id.slice(7), 10)
  return Number.isFinite(n) ? n : null
}

function customFieldCellType(type: CustomMetadataFieldType): CellType {
  switch (type) {
    case 'number':
      return 'number'
    case 'date':
      return 'date'
    case 'boolean':
      return 'customBoolean'
    default:
      return 'text'
  }
}

export function buildCustomColumnDef(field: CustomMetadataFieldSummary): ColumnDef {
  const id: CustomColumnId = `custom:${field.id}`
  // date fields use BookTableDateCell which is display-only (no edit UI in the table).
  const isEditable = field.type !== 'date'
  return {
    id,
    header: field.label,
    cellType: customFieldCellType(field.type),
    isEditable,
    sortField: customSortField(field.id),
    defaultWidth: 160,
    minWidth: 80,
    defaultVisible: false,
    pinned: null,
    customFieldId: field.id,
    customFieldType: field.type,
    accessor: (book: BookCard) => book.customMetadata.find((f) => f.fieldId === field.id)?.value ?? null,
  }
}

export const LOCK_ROW_COLUMN_DEF: ColumnDef = {
  id: 'lockRow',
  header: '',
  cellType: 'lockRow',
  isEditable: false,
  sortField: null,
  defaultWidth: 36,
  minWidth: 36,
  defaultVisible: false,
  pinned: 'left',
}

export const COLUMN_DEFS: ColumnDef[] = [
  {
    id: 'cover',
    header: '',
    cellType: 'cover',
    isEditable: false,
    sortField: null,
    defaultWidth: 48,
    minWidth: 48,
    defaultVisible: true,
    pinned: 'left',
  },
  {
    id: 'read',
    header: '',
    cellType: 'read',
    isEditable: false,
    sortField: null,
    defaultWidth: 72,
    minWidth: 72,
    defaultVisible: false,
    pinned: null,
  },
  {
    id: 'title',
    header: 'Title',
    headerKey: 'book.table.columns.title',
    cellType: 'text',
    isEditable: true,
    sortField: 'title',
    defaultWidth: 240,
    minWidth: 120,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.title,
    lockField: 'title',
  },
  {
    id: 'authors',
    header: 'Authors',
    headerKey: 'book.table.columns.authors',
    cellType: 'chips',
    isEditable: true,
    sortField: 'author',
    defaultWidth: 180,
    minWidth: 100,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.authors,
    lockField: 'authors',
  },
  {
    id: 'seriesName',
    header: 'Series',
    headerKey: 'book.table.columns.seriesName',
    cellType: 'text',
    isEditable: true,
    sortField: 'series',
    defaultWidth: 160,
    minWidth: 100,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.seriesName,
    lockField: 'seriesName',
  },
  {
    id: 'seriesIndex',
    header: '#',
    headerKey: 'book.table.columns.seriesIndex',
    cellType: 'number',
    isEditable: true,
    sortField: 'seriesIndex',
    defaultWidth: 60,
    minWidth: 48,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.seriesIndex,
    lockField: 'seriesIndex',
  },
  {
    id: 'publishedDate',
    header: 'Published',
    headerKey: 'book.table.columns.publishedDate',
    cellType: 'date',
    isEditable: false,
    sortField: 'publishedDate',
    defaultWidth: 132,
    minWidth: 108,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.publishedDate,
    lockField: 'publishedYear',
  },
  {
    id: 'publishedYear',
    header: 'Year',
    headerKey: 'book.table.columns.publishedYear',
    cellType: 'number',
    isEditable: true,
    sortField: 'publishedYear',
    defaultWidth: 110,
    minWidth: 95,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.publishedYear,
    lockField: 'publishedYear',
  },
  {
    id: 'language',
    header: 'Language',
    headerKey: 'book.table.columns.language',
    cellType: 'text',
    isEditable: true,
    sortField: 'language',
    defaultWidth: 100,
    minWidth: 72,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.language,
    lockField: 'language',
  },
  {
    id: 'rating',
    header: 'Rating',
    headerKey: 'book.table.columns.rating',
    cellType: 'rating',
    isEditable: true,
    sortField: 'rating',
    defaultWidth: 110,
    minWidth: 88,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.rating,
    lockField: 'rating',
  },
  {
    id: 'metadataScore',
    header: 'Metadata Score',
    headerKey: 'book.table.columns.metadataScore',
    cellType: 'number',
    isEditable: false,
    sortField: 'metadataScore',
    defaultWidth: 126,
    minWidth: 110,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.metadataScore,
  },
  {
    id: 'genres',
    header: 'Genres',
    headerKey: 'book.table.columns.genres',
    cellType: 'chips',
    isEditable: true,
    sortField: null,
    defaultWidth: 160,
    minWidth: 100,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.genres,
    lockField: 'genres',
  },
  {
    id: 'tags',
    header: 'Tags',
    headerKey: 'book.table.columns.tags',
    cellType: 'chips',
    isEditable: true,
    sortField: null,
    defaultWidth: 160,
    minWidth: 100,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.tags ?? [],
    lockField: 'tags',
  },
  {
    id: 'subtitle',
    header: 'Subtitle',
    headerKey: 'book.table.columns.subtitle',
    cellType: 'text',
    isEditable: true,
    sortField: null,
    defaultWidth: 200,
    minWidth: 100,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.subtitle,
    lockField: 'subtitle',
  },
  {
    id: 'publisher',
    header: 'Publisher',
    headerKey: 'book.table.columns.publisher',
    cellType: 'text',
    isEditable: true,
    sortField: 'publisher',
    defaultWidth: 140,
    minWidth: 80,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.publisher,
    lockField: 'publisher',
  },
  {
    id: 'pageCount',
    header: 'Pages',
    headerKey: 'book.table.columns.pageCount',
    cellType: 'number',
    isEditable: true,
    sortField: 'pageCount',
    defaultWidth: 80,
    minWidth: 60,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.pageCount,
    lockField: 'pageCount',
  },
  {
    id: 'isbn13',
    header: 'ISBN-13',
    headerKey: 'book.table.columns.isbn13',
    cellType: 'text',
    isEditable: false,
    sortField: null,
    defaultWidth: 150,
    minWidth: 100,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.isbn13,
  },
  {
    id: 'narrators',
    header: 'Narrators',
    headerKey: 'book.table.columns.narrators',
    cellType: 'chips',
    isEditable: true,
    sortField: null,
    defaultWidth: 180,
    minWidth: 100,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.narrators,
    lockField: 'narrators',
  },
  {
    id: 'readingProgress',
    header: 'Progress',
    headerKey: 'book.table.columns.readingProgress',
    cellType: 'progress',
    isEditable: false,
    sortField: 'readProgress',
    defaultWidth: 120,
    minWidth: 80,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.readingProgress,
  },
  {
    id: 'finishedAt',
    header: 'Date Read',
    headerKey: 'book.table.columns.finishedAt',
    cellType: 'date',
    isEditable: false,
    sortField: 'finishedAt',
    defaultWidth: 110,
    minWidth: 80,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => readingDateToDateKey(book.readStatus?.finishedAt) || null,
  },
  {
    id: 'readStatus',
    header: 'Status',
    headerKey: 'book.table.columns.readStatus',
    cellType: 'readStatus',
    isEditable: true,
    sortField: 'readStatus',
    defaultWidth: 130,
    minWidth: 100,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => book.readStatus,
  },
  {
    id: 'format',
    header: 'Format',
    headerKey: 'book.table.columns.format',
    cellType: 'format',
    isEditable: false,
    sortField: 'format',
    defaultWidth: 80,
    minWidth: 64,
    defaultVisible: true,
    pinned: null,
  },
  {
    id: 'fileSize',
    header: 'File Size',
    headerKey: 'book.table.columns.fileSize',
    cellType: 'text',
    isEditable: false,
    sortField: 'fileSize',
    defaultWidth: 100,
    minWidth: 84,
    defaultVisible: true,
    pinned: null,
    accessor: (book) => formatBytes(getPrimaryFile(book)?.sizeBytes ?? null),
  },
  {
    id: 'updatedAt',
    header: 'Updated',
    headerKey: 'book.table.columns.updatedAt',
    cellType: 'date',
    isEditable: false,
    sortField: 'updatedAt',
    defaultWidth: 110,
    minWidth: 84,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.updatedAt ?? null,
  },
  {
    id: 'addedAt',
    header: 'Added',
    headerKey: 'book.table.columns.addedAt',
    cellType: 'date',
    isEditable: false,
    sortField: 'addedAt',
    defaultWidth: 100,
    minWidth: 80,
    defaultVisible: false,
    pinned: null,
    accessor: (book) => book.addedAt,
  },
  {
    id: 'actions',
    header: '',
    cellType: 'actions',
    isEditable: false,
    sortField: null,
    defaultWidth: 48,
    minWidth: 48,
    defaultVisible: true,
    pinned: 'right',
  },
]

export const COLUMN_DEF_MAP = new Map<string, ColumnDef>(COLUMN_DEFS.map((c) => [c.id, c]))

export const DEFAULT_ORDER: string[] = COLUMN_DEFS.map((c) => c.id)
export const DEFAULT_HIDDEN: string[] = COLUMN_DEFS.filter((c) => !c.defaultVisible).map((c) => c.id)
export const DEFAULT_WIDTHS: Record<string, number> = Object.fromEntries(COLUMN_DEFS.map((c) => [c.id, c.defaultWidth]))
