'use client'

import { useProgramme } from '@/hooks/use-programme'
import { GraduationCap } from 'lucide-react'

export function ProgrammeBanner() {
  const { programme, ready } = useProgramme()

  if (!ready || !programme) return null

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-6 flex items-center gap-2">
      <GraduationCap className="h-4 w-4 text-blue-600 shrink-0" />
      <p className="text-sm text-blue-900">
        Showing content for <span className="font-semibold">{programme}</span>
      </p>
    </div>
  )
}
