import type { AppData, Transaction } from './types'

export function formatMoney(value: number) {
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 0,
  }).format(value) + ' ₫'
}

export function toISODate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function calculateTax(transaction: Transaction) {
  const rate = Math.max(0, Math.min(100, transaction.taxRate || 0))
  return transaction.type === 'income' ? Math.round(transaction.amount * rate / 100) : 0
}

export function exportJSON(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `finova-du-lieu-${toISODate(new Date())}.json`)
}

export function exportCSV(data: AppData) {
  const categoryMap = new Map(data.categories.map((category) => [category.id, category.name]))
  const rows = [
    ['Loai', 'Ngay', 'Danh muc', 'So tien', 'Ghi chu', 'Doi tac', 'Nguoi thu chi', 'Nguon thu', 'Thue phan tram', 'Phuong thuc thanh toan', 'Ma chung tu'],
    ...data.transactions.map((item) => [
      item.type === 'income' ? 'Thu' : 'Chi',
      item.date,
      categoryMap.get(item.categoryId) || 'Khac',
      String(item.amount),
      item.note,
      item.counterparty || '',
      item.handledBy || '',
      item.source || '',
      item.type === 'income' ? String(item.taxRate || 0) : '0',
      item.paymentMethod || '',
      item.referenceNo || '',
    ]),
  ]
  const csv = '\ufeff' + rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `finova-giao-dich-${toISODate(new Date())}.csv`)
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function validateImportedData(value: unknown): value is AppData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<AppData>
  return data.version === 1 &&
    Array.isArray(data.categories) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.budgets)
}
