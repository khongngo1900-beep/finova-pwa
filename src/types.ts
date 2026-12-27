export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  type: TransactionType
  icon: string
  color: string
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  date: string
  note: string
  createdAt: string
  counterparty?: string
  handledBy?: string
  source?: string
  taxRate?: number
  paymentMethod?: string
  referenceNo?: string
  receiptPath?: string
  receiptPreview?: string
}

export interface Budget {
  categoryId: string
  amount: number
}

export interface AppData {
  version: 1
  categories: Category[]
  transactions: Transaction[]
  budgets: Budget[]
  settings: {
    theme: 'light' | 'dark'
    defaultTaxRate?: number
  }
}
