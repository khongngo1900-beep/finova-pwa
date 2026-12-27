import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'

export const RECEIPT_BUCKET = 'finova-receipts'
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxBytes = 5 * 1024 * 1024

export async function uploadReceipt(user: User, transactionId: string, file: File): Promise<string> {
  const client = supabase
  if (!client) throw new Error('Dịch vụ lưu trữ chưa được cấu hình.')
  validateImage(file)

  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${user.id}/${transactionId}/${crypto.randomUUID()}.${extension}`
  const { error } = await client.storage.from(RECEIPT_BUCKET).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error
  return path
}

export async function removeReceipt(path: string): Promise<void> {
  const client = supabase
  if (!client) throw new Error('Dịch vụ lưu trữ chưa được cấu hình.')
  const { error } = await client.storage.from(RECEIPT_BUCKET).remove([path])
  if (error) throw error
}

export async function getReceiptUrl(path: string): Promise<string> {
  const client = supabase
  if (!client) throw new Error('Dịch vụ lưu trữ chưa được cấu hình.')
  const { data, error } = await client.storage.from(RECEIPT_BUCKET).createSignedUrl(path, 60 * 60)
  if (error) throw error
  return data.signedUrl
}

export function validateImage(file: File) {
  if (!allowedTypes.has(file.type)) throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP.')
  if (file.size > maxBytes) throw new Error('Ảnh chứng từ tối đa 5 MB.')
}
