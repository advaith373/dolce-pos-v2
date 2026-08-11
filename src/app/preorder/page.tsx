// src/app/preorder/page.tsx
// Preorders are handled within the Orders page (Phase 3)
// This page redirects there

import { redirect } from 'next/navigation'

export default function PreorderPage() {
  redirect('/orders')
}
