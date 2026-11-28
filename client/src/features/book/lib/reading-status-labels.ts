import type { ReadStatus } from '@bookorbit/types'

export const STATUS_LABEL_KEYS: Record<ReadStatus, string> = {
  unread: 'book.readStatus.unread',
  want_to_read: 'book.readStatus.wantToRead',
  reading: 'book.readStatus.reading',
  on_hold: 'book.readStatus.onHold',
  rereading: 'book.readStatus.rereading',
  read: 'book.readStatus.read',
  skimmed: 'book.readStatus.skimmed',
  abandoned: 'book.readStatus.abandoned',
}
