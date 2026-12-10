import { z } from 'zod'
import { PAGE_SIZE } from './queries'

/** `?page=N`, 1-based; anything invalid falls back to page 1. */
export const pageSearchSchema = z.object({
  page: z.number().int().min(1).optional().catch(undefined),
})

export function pageOffset(page: number | undefined) {
  return { limit: PAGE_SIZE, offset: ((page ?? 1) - 1) * PAGE_SIZE }
}
