'use client'

import { FileText } from 'lucide-react'
import { PdfButton } from '@/components/ui/PdfButton'
import { studyLibraryPdfUrl } from '@/lib/study-library-pdf'

interface StudyLibraryPdfProps {
  studySlug: string
  pdfTitle: string
  description: string
}

export function StudyLibraryPdf({ studySlug, pdfTitle, description }: StudyLibraryPdfProps) {
  const url = studyLibraryPdfUrl(studySlug)
  if (!url) return null

  return (
    <section
      className="mt-8 rounded-xl border border-gold-500/30 bg-gold-500/[0.06] dark:bg-petroleum-900/40 p-5 space-y-3"
      aria-labelledby="study-pdf-heading"
    >
      <div className="flex items-start gap-3">
        <span
          className="w-10 h-10 rounded-lg bg-petroleum-800 dark:bg-gold-500/20 flex items-center justify-center flex-shrink-0"
          aria-hidden="true"
        >
          <FileText className="w-5 h-5 text-gold-600 dark:text-gold-400" />
        </span>
        <div className="space-y-1 min-w-0">
          <h2
            id="study-pdf-heading"
            className="font-cinzel text-lg font-semibold text-petroleum-800 dark:text-parchment-100"
          >
            {pdfTitle}
          </h2>
          <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      <PdfButton url={url} title={pdfTitle} label="Abrir o PDF no visualizador" className="w-full sm:w-auto justify-center" />
    </section>
  )
}
