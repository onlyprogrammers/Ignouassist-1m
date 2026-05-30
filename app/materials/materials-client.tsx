'use client'

import { useState, useEffect, useRef, type ClipboardEvent } from 'react'
import {
  Loader2, Upload, Lock, CheckCircle, Clock, XCircle,
  Link2, ImageIcon, FileText, Eye, EyeOff, AlertCircle,
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { pdfFileToThumbnailFile } from '@/lib/pdf-thumbnail-client'
import { useAuth } from '@/components/auth-provider'

type Material = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  subject?: string | null
  semester: string | null
  assignment_code?: string | null
  session?: string | null
  exam_year?: string | null
  exam_type?: string | null
  access_type?: string
  price_paise: number
  currency: string
  file_url: string
  preview_url?: string | null
  thumbnail_url?: string | null
  seller_name: string | null
  status?: string
}

type ResolveResult = {
  resolvedFileUrl: string
  previewEmbedUrl?: string
  driveId?: string
  detectedTitle?: string
  isGoogleDrive?: boolean
}

function statusBadge(status: string | undefined) {
  if (status === 'approved') return (
    <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
      <CheckCircle className="h-3 w-3" /> Approved
    </span>
  )
  if (status === 'rejected') return (
    <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
      <XCircle className="h-3 w-3" /> Rejected
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
      <Clock className="h-3 w-3" /> Pending
    </span>
  )
}

// ── Preview Panel ─────────────────────────────────────────────────────────────

type PreviewPanelProps = {
  fileUrl: string
  previewEmbedUrl: string | null
  isGoogleDrive: boolean
  thumbnailUrl: string
}

function PreviewPanel({ fileUrl, previewEmbedUrl, isGoogleDrive, thumbnailUrl }: PreviewPanelProps) {
  const [mode, setMode] = useState<'idle' | 'loading' | 'embed' | 'thumbnail' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  // Reset when source changes
  useEffect(() => { setMode('idle'); setErrorMsg('') }, [fileUrl, previewEmbedUrl, thumbnailUrl])

  function showPreview() {
    if (previewEmbedUrl) {
      setMode('embed')
    } else if (thumbnailUrl) {
      setMode('thumbnail')
    } else if (fileUrl && (fileUrl.includes('amazonaws.com') || /\.pdf($|\?)/i.test(fileUrl))) {
      // S3 or direct PDF — use Google Docs viewer
      setMode('embed')
    } else if (fileUrl) {
      // Fallback to embed any direct file URL rather than rendering an empty image src.
      setMode('embed')
    } else {
      setErrorMsg('No file available to preview.')
      setMode('error')
    }
  }

  const embedSrc = previewEmbedUrl ||
    (fileUrl && /\.pdf($|\?)/i.test(fileUrl)
      ? `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`
      : fileUrl && fileUrl.includes('amazonaws.com')
        ? `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`
        : ''
    )

  if (mode === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 gap-3 min-h-[220px]">
        <FileText className="h-10 w-10 text-gray-300" />
        <p className="text-sm text-gray-400 text-center">Preview will appear here</p>
        {fileUrl && (
          <Button type="button" size="sm" variant="outline" onClick={showPreview} className="gap-1.5">
            <Eye className="h-4 w-4" />
            Preview first page
          </Button>
        )}
      </div>
    )
  }

  if (mode === 'error') {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6 gap-2 min-h-[220px]">
        <AlertCircle className="h-8 w-8 text-red-400" />
        <p className="text-sm text-red-600">{errorMsg}</p>
        <Button type="button" size="sm" variant="outline" onClick={() => setMode('idle')}>Dismiss</Button>
      </div>
    )
  }

  if (mode === 'thumbnail') {
    return (
      <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 min-h-[220px] flex items-center justify-center">
        <img src={thumbnailUrl} alt="Preview" className="max-h-64 w-full object-contain" />
        <button
          type="button"
          onClick={() => setMode('idle')}
          className="absolute top-2 right-2 rounded-full bg-white/80 p-1 hover:bg-white shadow"
        >
          <EyeOff className="h-4 w-4 text-gray-500" />
        </button>
      </div>
    )
  }

  // embed mode
  return (
    <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-100 border-b border-gray-200">
        <span className="text-xs text-gray-500 font-medium">
          {isGoogleDrive ? 'Google Drive preview' : 'PDF preview'}
        </span>
        <button
          type="button"
          onClick={() => setMode('idle')}
          className="rounded p-0.5 hover:bg-gray-200"
        >
          <EyeOff className="h-4 w-4 text-gray-500" />
        </button>
      </div>
      <iframe
        src={embedSrc}
        className="w-full"
        style={{ height: '420px', border: 'none' }}
        title="PDF Preview"
        allow="autoplay"
        onLoad={() => setMode('embed')}
      />
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export function MaterialsClient() {
  // ── form meta state ──
  const [materialType, setMaterialType] = useState('assignment')
  const [sellerNameInput, setSellerNameInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [descriptionInput, setDescriptionInput] = useState('')
  const [programmeInput, setProgrammeInput] = useState('')
  const [courseCodeInput, setCourseCodeInput] = useState('')
  const [subjectInput, setSubjectInput] = useState('')
  const [languageInput, setLanguageInput] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [detectedSemester, setDetectedSemester] = useState('')
  const [manualSemester, setManualSemester] = useState('')
  const [accessType, setAccessType] = useState('free')
  const [priceInput, setPriceInput] = useState('0')
  const [discountPriceInput, setDiscountPriceInput] = useState('')
  const [ownMaterial, setOwnMaterial] = useState(false)
  const [notCopyright, setNotCopyright] = useState(false)
  const [agreeRules, setAgreeRules] = useState(false)
  const [assignmentCodeInput, setAssignmentCodeInput] = useState('')
  const [assignmentSessionInput, setAssignmentSessionInput] = useState('')
  const [solvedStatus, setSolvedStatus] = useState<'unsolved' | 'solved' | ''>('')
  const [handwritingStatus, setHandwritingStatus] = useState<'handwritten' | 'typed' | ''>('')
  const [marksObtainedInput, setMarksObtainedInput] = useState('')
  const [unitNumberInput, setUnitNumberInput] = useState('')
  const [blockNumberInput, setBlockNumberInput] = useState('')
  const [topicNameInput, setTopicNameInput] = useState('')
  const [totalPagesInput, setTotalPagesInput] = useState('')
  const [authorInput, setAuthorInput] = useState('')
  const [publisherInput, setPublisherInput] = useState('')
  const [editionInput, setEditionInput] = useState('')
  const [isbnInput, setIsbnInput] = useState('')
  const [bookPagesInput, setBookPagesInput] = useState('')
  const [examYearInput, setExamYearInput] = useState('')
  const [examSessionInput, setExamSessionInput] = useState('')
  const [examTypeInput, setExamTypeInput] = useState('')
  const [subjectCodeInput, setSubjectCodeInput] = useState('')
  const [documentCategoryInput, setDocumentCategoryInput] = useState('')
  const [courseDurationInput, setCourseDurationInput] = useState('')
  const [courseLessonsInput, setCourseLessonsInput] = useState('')
  const [skillLevelInput, setSkillLevelInput] = useState('')
  const [instructorNameInput, setInstructorNameInput] = useState('')
  const [courseBannerInput, setCourseBannerInput] = useState('')
  const [videoUrlInput, setVideoUrlInput] = useState('')
  const [technologyUsedInput, setTechnologyUsedInput] = useState('')
  const [projectTypeInput, setProjectTypeInput] = useState('')
  const [sourceCodeIncluded, setSourceCodeIncluded] = useState(false)
  const [documentationIncluded, setDocumentationIncluded] = useState(false)
  const [practicalNumberInput, setPracticalNumberInput] = useState('')
  const [labSubjectInput, setLabSubjectInput] = useState('')
  const [softwareUsedInput, setSoftwareUsedInput] = useState('')
  const [previousYearInput, setPreviousYearInput] = useState('')
  const [previousSessionInput, setPreviousSessionInput] = useState('')
  const [previousSubjectCodeInput, setPreviousSubjectCodeInput] = useState('')
  const [materialCategoryInput, setMaterialCategoryInput] = useState('')
  const [programmesList, setProgrammesList] = useState<any[]>([])
  const [courseSuggestions, setCourseSuggestions] = useState<Array<{course_code:string,course_title:string,programme_code:string,semester?:string}>>([])

  // ── file source mode: 'upload' | 'link' ──
  const [fileMode, setFileMode] = useState<'upload' | 'link'>('upload')

  // ── upload mode state ──
  const [fileUrl, setFileUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [thumbnailUploading, setThumbnailUploading] = useState(false)
  const [generatingThumb, setGeneratingThumb] = useState(false)

  // ── link mode state ──
  const [linkInput, setLinkInput] = useState('')
  const [resolvedFileUrl, setResolvedFileUrl] = useState('')
  const [previewEmbedUrl, setPreviewEmbedUrl] = useState<string | null>(null)
  const [isGoogleDrive, setIsGoogleDrive] = useState(false)
  const [linkIsPdf, setLinkIsPdf] = useState(false)
  const [resolvingLink, setResolvingLink] = useState(false)
  const [uploadingFromUrl, setUploadingFromUrl] = useState(false)
  const [linkUploaded, setLinkUploaded] = useState(false)
  const autoFetchTimer = useRef<number | null>(null)

  // ── submission ──
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'info' | 'error' | 'success' }>({ text: '', type: 'info' })

  // ── auth + my materials ──
  const { user, loading: authLoading } = useAuth()
  const isLoggedIn = authLoading ? null : Boolean(user)
  const [myMaterials, setMyMaterials] = useState<Material[]>([])
  const [myMaterialsLoading, setMyMaterialsLoading] = useState(false)

  // The effective file URL used for submission and preview
  const effectiveFileUrl = fileMode === 'upload' ? fileUrl : (resolvedFileUrl || linkInput)
  const effectiveThumbnail = thumbnailUrl

  useEffect(() => {
    if (user) loadMyMaterials()
  }, [user])

  useEffect(() => {
    if (user && !sellerNameInput) {
      setSellerNameInput(String(user.firstName || user.lastName || user.email || ''))
    }
  }, [user, sellerNameInput])

  useEffect(() => {
    fetch('/programmes_with_courses.json')
      .then((r) => r.json())
      .then((data) => Array.isArray(data) ? setProgrammesList(data) : setProgrammesList([]))
      .catch(() => setProgrammesList([]))
  }, [])

  async function loadMyMaterials() {
    setMyMaterialsLoading(true)
    try {
      const res = await fetch('/api/materials?mine=true&status=all')
      const data = await res.json()
      setMyMaterials(data.materials || [])
    } catch {
      setMyMaterials([])
    } finally {
      setMyMaterialsLoading(false)
    }
  }

  async function handleCourseCodeChange(value: string) {
    setCourseCodeInput(value)
    if (value.trim().length < 3) { setDetectedSemester(''); return }
    try {
      const res = await fetch(`/api/programmes?courseCode=${encodeURIComponent(value.trim())}`)
      const data = await res.json()
      if (data.semester) setDetectedSemester(data.semester)
      else setDetectedSemester('')
      if (data.programmeCode) setProgrammeInput(String(data.programmeCode).toUpperCase())
    } catch {
      setDetectedSemester('')
    }

    // local suggestions from programmes JSON
    try {
      const q = value.trim().toLowerCase()
      const matches: Array<any> = []
      for (const p of programmesList) {
        for (const c of p.courses || []) {
          const text = `${c.course_code} ${c.course_title} ${p.programme_code}`.toLowerCase()
          if (text.includes(q)) {
            matches.push({ course_code: c.course_code, course_title: c.course_title, programme_code: p.programme_code, semester: c.semester })
            if (matches.length >= 8) break
          }
        }
        if (matches.length >= 8) break
      }
      setCourseSuggestions(matches)
    } catch {
      setCourseSuggestions([])
    }
  }

  async function uploadToStorage(
    file: File,
    onProgress?: (pct: number) => void,
  ): Promise<string> {
    const folder = file.type.startsWith('image/') ? 'thumbnails' : 'materials'

    const presignRes = await fetch('/api/uploads/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name, contentType: file.type, folder }),
    })
    const presignData = await presignRes.json()
    if (!presignRes.ok) {
      throw new Error(presignData.error || 'Could not get upload URL. Check storage environment variables on Vercel.')
    }

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('PUT', presignData.uploadUrl)
      xhr.setRequestHeader('Content-Type', file.type)
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100))
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve()
        else reject(new Error(`S3 upload failed (${xhr.status}). Ensure the bucket has CORS configured.`))
      }
      xhr.onerror = () => reject(new Error('Network error during file upload.'))
      xhr.send(file)
    })

    return String(presignData.fileUrl)
  }

  async function generateThumbnailFromPdfFile(file: File) {
    setGeneratingThumb(true)
    try {
      const thumbFile = await pdfFileToThumbnailFile(file)
      const url = await uploadToStorage(thumbFile)
      setThumbnailUrl(url)
      return url
    } finally {
      setGeneratingThumb(false)
    }
  }

  async function generateThumbnailFromUrl(pdfUrl: string) {
    setGeneratingThumb(true)
    try {
      const res = await fetch('/api/uploads/thumbnail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfUrl }),
      })
      const data = await res.json()
      if (res.ok && data.thumbnailUrl) {
        setThumbnailUrl(data.thumbnailUrl)
        return data.thumbnailUrl as string
      }
    } catch {
    } finally {
      setGeneratingThumb(false)
    }
    return null
  }

  async function uploadPdfWithThumbnail(
    file: File,
    onProgress?: (pct: number) => void,
  ): Promise<{ fileUrl: string; thumbnailUrl: string | null }> {
    const formData = new FormData()
    formData.append('file', file)

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/uploads/direct')
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100))
        }
      }
      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText)
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({
              fileUrl: String(data.fileUrl),
              thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : null,
            })
            return
          }
          reject(new Error(data.error || 'Upload failed'))
        } catch {
          reject(new Error('Upload failed'))
        }
      }
      xhr.onerror = () => reject(new Error('Network error during file upload.'))
      xhr.send(formData)
    })
  }

  async function handleFileChange(file: File) {
    try {
      setUploading(true)
      setUploadProgress(0)
      setThumbnailUrl('')
      setMessage({ text: 'Uploading file…', type: 'info' })

      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        setMessage({ text: 'Uploading PDF and generating thumbnail from first page…', type: 'info' })
        const { fileUrl, thumbnailUrl } = await uploadPdfWithThumbnail(file, setUploadProgress)
        setFileUrl(fileUrl)
        setUploadProgress(100)

        if (thumbnailUrl) {
          setThumbnailUrl(thumbnailUrl)
          setMessage({ text: 'PDF and thumbnail uploaded successfully.', type: 'success' })
        } else {
          setMessage({ text: 'PDF uploaded. Creating thumbnail…', type: 'info' })
          let thumb = await generateThumbnailFromPdfFile(file).catch(() => null)
          if (!thumb) {
            thumb = await generateThumbnailFromUrl(fileUrl)
          }
          setMessage({
            text: thumb
              ? 'PDF and thumbnail ready.'
              : 'PDF uploaded (add a thumbnail manually if needed).',
            type: thumb ? 'success' : 'info',
          })
        }
        return
      }

      const uploadedUrl = await uploadToStorage(file, setUploadProgress)
      setFileUrl(uploadedUrl)
      setUploadProgress(100)
      setMessage({ text: 'File uploaded successfully.', type: 'success' })
    } catch (err: any) {
      setMessage({ text: err?.message || 'Upload failed. Please try again.', type: 'error' })
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  async function handleThumbnailChange(file: File) {
    try {
      setThumbnailUploading(true)
      const url = await uploadToStorage(file)
      setThumbnailUrl(url)
      setMessage({ text: 'Thumbnail uploaded.', type: 'success' })
    } catch (err: any) {
      setMessage({ text: err?.message || 'Thumbnail upload failed.', type: 'error' })
    } finally {
      setThumbnailUploading(false)
    }
  }

  function clearAutoFetchTimer() {
    if (autoFetchTimer.current) {
      window.clearTimeout(autoFetchTimer.current)
      autoFetchTimer.current = null
    }
  }

  async function resolveLink(url?: string) {
    const link = String(url ?? linkInput).trim()
    if (!link) return false

    setResolvingLink(true)
    setMessage({ text: '', type: 'info' })
    setResolvedFileUrl('')
    setPreviewEmbedUrl(null)
    setIsGoogleDrive(false)
    setLinkIsPdf(false)

    try {
      const res = await fetch('/api/materials/resolve-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: link }),
      })
      const data: ResolveResult & { error?: string } = await res.json()
      if (!res.ok) {
        setMessage({ text: data.error || 'Could not fetch data from link', type: 'error' })
        return false
      }
      setResolvedFileUrl(data.resolvedFileUrl)
      setPreviewEmbedUrl(data.previewEmbedUrl || null)
      setIsGoogleDrive(!!data.isGoogleDrive)
      setLinkIsPdf(/\.pdf($|\?)/i.test(data.resolvedFileUrl) || !!data.isGoogleDrive)
      if (!titleInput && data.detectedTitle && data.detectedTitle !== 'Google Drive PDF') {
        setTitleInput(data.detectedTitle)
      }
      setMessage({
        text: data.isGoogleDrive
          ? 'Google Drive link detected. We will upload the PDF to storage automatically.'
          : 'Link resolved. We will upload the PDF and create a thumbnail automatically.',
        type: 'success',
      })
      return true
    } catch {
      setMessage({ text: 'Could not fetch data from link', type: 'error' })
      return false
    } finally {
      setResolvingLink(false)
    }
  }

  async function autoResolveAndUploadLink(url?: string) {
    const link = String(url ?? linkInput).trim()
    if (!link || resolvingLink || uploadingFromUrl || linkUploaded) return

    setMessage({ text: 'Auto-fetching and uploading your link…', type: 'info' })
    const resolved = await resolveLink(link)
    if (!resolved) return
    await uploadPdfFromUrl()
    setLinkUploaded(true)
  }

  function handleLinkPaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').trim()
    if (!pasted) return

    setLinkInput(pasted)
    setLinkUploaded(false)
    setResolvedFileUrl('')
    setPreviewEmbedUrl(null)
    setIsGoogleDrive(false)
    setLinkIsPdf(false)
    clearAutoFetchTimer()
    autoFetchTimer.current = window.setTimeout(() => {
      void autoResolveAndUploadLink(pasted)
    }, 700)
  }

  async function uploadPdfFromUrl() {
    const urlToUpload = resolvedFileUrl || linkInput.trim()
    if (!urlToUpload) return
    setUploadingFromUrl(true)
    setMessage({ text: '', type: 'info' })
    try {
      const res = await fetch('/api/uploads/from-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToUpload }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ text: data.error || 'Could not upload PDF from URL', type: 'error' })
        return
      }
      setResolvedFileUrl(data.fileUrl)
      setPreviewEmbedUrl(null)
      setIsGoogleDrive(false)
      setLinkUploaded(true)
      if (data.thumbnailUrl) setThumbnailUrl(data.thumbnailUrl)
      setMessage({
        text: data.thumbnailUrl
          ? 'PDF uploaded with thumbnail preview.'
          : 'PDF uploaded to our storage successfully.',
        type: 'success',
      })
    } catch {
      setMessage({ text: 'Failed to upload PDF from link', type: 'error' })
    } finally {
      setUploadingFromUrl(false)
    }
  }

  function switchMode(mode: 'upload' | 'link') {
    clearAutoFetchTimer()
    setFileMode(mode)
    setFileUrl('')
    setThumbnailUrl('')
    setLinkInput('')
    setResolvedFileUrl('')
    setPreviewEmbedUrl(null)
    setIsGoogleDrive(false)
    setLinkIsPdf(false)
    setLinkUploaded(false)
    setMessage({ text: '', type: 'info' })
  }

  async function submitMaterial(formData: FormData) {
    setMessage({ text: '', type: 'info' })
    const title = titleInput.trim()
    if (!title) { setMessage({ text: 'Please enter a title.', type: 'error' }); return }
    if (!descriptionInput.trim()) { setMessage({ text: 'Please add a short description.', type: 'error' }); return }
    if (!sellerNameInput.trim()) { setMessage({ text: 'Please provide your name for the listing.', type: 'error' }); return }
    if (!ownMaterial || !notCopyright || !agreeRules) {
      setMessage({ text: 'Please confirm ownership and agree to the marketplace policies.', type: 'error' }); return }

    const finalFileUrl = effectiveFileUrl.trim()
    if (!finalFileUrl) {
      setMessage({
        text: fileMode === 'upload'
          ? 'Please choose a file to upload first.'
          : 'Please paste a link and click "Fetch link" first.',
        type: 'error',
      })
      return
    }

    if (materialType === 'assignment' && !assignmentCodeInput.trim()) {
      setMessage({ text: 'Assignment uploads require an assignment code.', type: 'error' }); return }
    if (materialType === 'paper' && !examYearInput.trim()) {
      setMessage({ text: 'Please add the exam year for paper uploads.', type: 'error' }); return }
    if (materialType === 'book' && !authorInput.trim()) {
      setMessage({ text: 'Please add the author for book uploads.', type: 'error' }); return }

    const selectedSemester = detectedSemester || manualSemester || new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })
    const tags = tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean)
    const formattedPrice = Math.max(0, Number(priceInput) || 0)
    const pricePaise = Math.round(formattedPrice * 100)

    setLoading(true)
    const response = await fetch('/api/materials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title,
        description: descriptionInput.trim(),
        materialType,
        programme: programmeInput.trim().toUpperCase() || null,
        courseCode: courseCodeInput.trim().toUpperCase() || null,
        subject: subjectInput.trim() || null,
        semester: selectedSemester,
        assignmentCode: assignmentCodeInput.trim() || null,
        session: assignmentSessionInput.trim() || null,
        examYear: examYearInput.trim() || null,
        examType: examTypeInput.trim() || null,
        accessType,
        pricePaise,
        currency: 'INR',
        fileUrl: finalFileUrl,
        previewUrl: effectiveThumbnail.trim() || null,
        thumbnailUrl: effectiveThumbnail.trim() || null,
        sellerName: sellerNameInput.trim(),
        sellerEmail: user?.email || null,
        tags: tags,
      }),
    })

    const data = await response.json()
    setLoading(false)

    if (!response.ok) {
      setMessage({ text: data.error || 'Upload failed', type: 'error' })
      return
    }

    setMessage({ text: 'Material submitted for admin review!', type: 'success' })
    setTitleInput('')
    setDescriptionInput('')
    setProgrammeInput('')
    setCourseCodeInput('')
    setSubjectInput('')
    setLanguageInput('')
    setTagsInput('')
    setDetectedSemester('')
    setManualSemester('')
    setAccessType('free')
    setPriceInput('0')
    setDiscountPriceInput('')
    setOwnMaterial(false)
    setNotCopyright(false)
    setAgreeRules(false)
    setAssignmentCodeInput('')
    setAssignmentSessionInput('')
    setSolvedStatus('')
    setHandwritingStatus('')
    setMarksObtainedInput('')
    setUnitNumberInput('')
    setBlockNumberInput('')
    setTopicNameInput('')
    setTotalPagesInput('')
    setAuthorInput('')
    setPublisherInput('')
    setEditionInput('')
    setIsbnInput('')
    setBookPagesInput('')
    setExamYearInput('')
    setExamSessionInput('')
    setExamTypeInput('')
    setSubjectCodeInput('')
    setDocumentCategoryInput('')
    setCourseDurationInput('')
    setCourseLessonsInput('')
    setSkillLevelInput('')
    setInstructorNameInput('')
    setCourseBannerInput('')
    setVideoUrlInput('')
    setTechnologyUsedInput('')
    setProjectTypeInput('')
    setSourceCodeIncluded(false)
    setDocumentationIncluded(false)
    setPracticalNumberInput('')
    setLabSubjectInput('')
    setSoftwareUsedInput('')
    setPreviousYearInput('')
    setPreviousSessionInput('')
    setPreviousSubjectCodeInput('')
    setMaterialCategoryInput('')
    setFileUrl('')
    setThumbnailUrl('')
    setLinkInput('')
    setResolvedFileUrl('')
    setPreviewEmbedUrl(null)
    setIsGoogleDrive(false)
    setLinkIsPdf(false)
    setLinkUploaded(false)
    if (isLoggedIn) loadMyMaterials()
  }

  const msgColor =
    message.type === 'error' ? 'text-red-600 bg-red-50 border-red-200' :
    message.type === 'success' ? 'text-green-700 bg-green-50 border-green-200' :
    'text-blue-700 bg-blue-50 border-blue-200'

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      {/* ── Left: Form ── */}
      <div className="flex flex-col gap-6">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Upload className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Upload material</h2>
          </div>

          {isLoggedIn === null && (
            <div className="mb-4 flex items-center justify-center rounded-lg border border-blue-100 bg-blue-50 p-6 text-blue-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Checking your account…
            </div>
          )}

          {isLoggedIn === false && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 text-center mb-4">
              <Lock className="h-8 w-8 text-blue-500 mx-auto mb-3" />
              <p className="font-semibold text-gray-800 mb-1">Login required to upload</p>
              <p className="text-sm text-gray-600 mb-4">You must be signed in to upload study materials.</p>
              <div className="flex gap-3 justify-center">
                <Link href="/signin"><Button size="sm">Sign In</Button></Link>
                <Link href="/signup"><Button size="sm" variant="outline">Create Account</Button></Link>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); submitMaterial(new FormData(e.currentTarget)) }}
            className="space-y-4"
            style={{ display: isLoggedIn ? undefined : 'none' }}
          >
            {/* Material type */}
            <div className="space-y-2">
              <Label>Material type</Label>
              <Select value={materialType} onValueChange={setMaterialType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="assignment">Assignment</SelectItem>
                  <SelectItem value="notes">Notes</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="book">Book</SelectItem>
                  <SelectItem value="paper">Paper</SelectItem>
                  <SelectItem value="course">Course</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Seller info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sellerName">Uploader name</Label>
                <Input
                  id="sellerName"
                  name="sellerName"
                  placeholder="Your name"
                  value={sellerNameInput}
                  onChange={(e) => setSellerNameInput(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Input
                  id="language"
                  name="language"
                  placeholder="English"
                  value={languageInput}
                  onChange={(e) => setLanguageInput(e.target.value)}
                />
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title" name="title"
                placeholder="MCS-011 solved assignment"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description" name="description"
                placeholder="Short details, session, language, and contents"
                value={descriptionInput}
                onChange={(e) => setDescriptionInput(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Semester / Year</Label>
                <Select value={manualSemester} onValueChange={(v) => { setManualSemester(v); setDetectedSemester('') }}>
                  <SelectTrigger><SelectValue placeholder="Select semester" /></SelectTrigger>
                  <SelectContent>
                    {['Semester 1','Semester 2','Semester 3','Semester 4','Semester 5','Semester 6','Semester 7','Semester 8',
                      'Year 1','Year 2','Year 3','Year 4','Half Year 1','Half Year 2','Other'].map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {detectedSemester && <p className="text-xs text-green-600">Auto-detected: {detectedSemester}</p>}
                {!detectedSemester && !manualSemester && (
                  <p className="text-xs text-gray-400">Defaults to current month/year if not selected.</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="programme">Programme</Label>
                <Input id="programme" name="programme" placeholder="BCA"
                  value={programmeInput} onChange={(e) => setProgrammeInput(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2 relative">
              <Label htmlFor="courseCode">Course code</Label>
              <Input id="courseCode" name="courseCode" placeholder="BCS-011"
                value={courseCodeInput} onChange={(e) => handleCourseCodeChange(e.target.value)} autoComplete="off" />
              {detectedSemester && <p className="text-xs text-green-600">Semester auto-detected from code</p>}

              {courseSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 z-40 mt-1 rounded-md border bg-white shadow-lg">
                  {courseSuggestions.map((s) => (
                    <button
                      key={`${s.programme_code}-${s.course_code}`}
                      type="button"
                      onClick={() => {
                        setCourseCodeInput(s.course_code)
                        setProgrammeInput(String(s.programme_code).toUpperCase())
                        if (s.semester) setDetectedSemester(s.semester)
                        setCourseSuggestions([])
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-sm">{s.course_code}</div>
                          <div className="text-[12px] text-gray-500">{s.course_title} • {s.programme_code}</div>
                        </div>
                        {s.semester && <div className="text-[11px] text-green-600">{s.semester}</div>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  name="subject"
                  placeholder="Computer basics"
                  value={subjectInput}
                  onChange={(e) => setSubjectInput(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Keywords / tags</Label>
                <Input
                  id="tags"
                  name="tags"
                  placeholder="assignments, mcs-011, solved"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Access</Label>
                <Select value={accessType} onValueChange={setAccessType}>
                  <SelectTrigger><SelectValue placeholder="Select access" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="subscription">Subscription</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (INR)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="discountPrice">Discount price (optional)</Label>
              <Input
                id="discountPrice"
                name="discountPrice"
                type="number"
                min="0"
                step="1"
                placeholder="Optional discounted price"
                value={discountPriceInput}
                onChange={(e) => setDiscountPriceInput(e.target.value)}
              />
            </div>

            {materialType === 'assignment' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="assignmentCode">Assignment code</Label>
                  <Input
                    id="assignmentCode"
                    name="assignmentCode"
                    placeholder="BCS-011/TMA/2026"
                    value={assignmentCodeInput}
                    onChange={(e) => setAssignmentCodeInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignmentSession">Session</Label>
                  <Input
                    id="assignmentSession"
                    name="session"
                    placeholder="January 2026"
                    value={assignmentSessionInput}
                    onChange={(e) => setAssignmentSessionInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Answer type</Label>
                  <Select value={solvedStatus} onValueChange={(value) => setSolvedStatus(value as 'solved' | 'unsolved' | '')}>
                    <SelectTrigger><SelectValue placeholder="Solved status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solved">Solved</SelectItem>
                      <SelectItem value="unsolved">Unsolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Format</Label>
                  <Select value={handwritingStatus} onValueChange={(value) => setHandwritingStatus(value as 'handwritten' | 'typed' | '')}>
                    <SelectTrigger><SelectValue placeholder="Handwritten or typed" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="handwritten">Handwritten</SelectItem>
                      <SelectItem value="typed">Typed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="marksObtained">Marks / weightage</Label>
                  <Input
                    id="marksObtained"
                    name="marksObtained"
                    placeholder="20 / 100"
                    value={marksObtainedInput}
                    onChange={(e) => setMarksObtainedInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            {materialType === 'notes' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="unitNumber">Unit / chapter</Label>
                  <Input
                    id="unitNumber"
                    name="unitNumber"
                    placeholder="Unit 3"
                    value={unitNumberInput}
                    onChange={(e) => setUnitNumberInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blockNumber">Block / section</Label>
                  <Input
                    id="blockNumber"
                    name="blockNumber"
                    placeholder="Block 2"
                    value={blockNumberInput}
                    onChange={(e) => setBlockNumberInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="topicName">Topic</Label>
                  <Input
                    id="topicName"
                    name="topicName"
                    placeholder="Digital electronics"
                    value={topicNameInput}
                    onChange={(e) => setTopicNameInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalPages">Total pages</Label>
                  <Input
                    id="totalPages"
                    name="totalPages"
                    type="number"
                    min="1"
                    placeholder="24"
                    value={totalPagesInput}
                    onChange={(e) => setTotalPagesInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            {materialType === 'book' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="author">Author</Label>
                  <Input
                    id="author"
                    name="author"
                    placeholder="Author name"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="publisher">Publisher</Label>
                  <Input
                    id="publisher"
                    name="publisher"
                    placeholder="Publisher name"
                    value={publisherInput}
                    onChange={(e) => setPublisherInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edition">Edition</Label>
                  <Input
                    id="edition"
                    name="edition"
                    placeholder="First edition"
                    value={editionInput}
                    onChange={(e) => setEditionInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="isbn">ISBN / identifier</Label>
                  <Input
                    id="isbn"
                    name="isbn"
                    placeholder="ISBN or book code"
                    value={isbnInput}
                    onChange={(e) => setIsbnInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            {materialType === 'paper' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="examYear">Exam year</Label>
                  <Input
                    id="examYear"
                    name="examYear"
                    placeholder="2025"
                    value={examYearInput}
                    onChange={(e) => setExamYearInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="examType">Exam type</Label>
                  <Input
                    id="examType"
                    name="examType"
                    placeholder="TEE / term-end"
                    value={examTypeInput}
                    onChange={(e) => setExamTypeInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="previousSession">Session</Label>
                  <Input
                    id="previousSession"
                    name="session"
                    placeholder="July 2025"
                    value={examSessionInput}
                    onChange={(e) => setExamSessionInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subjectCode">Subject / course code</Label>
                  <Input
                    id="subjectCode"
                    name="subjectCode"
                    placeholder="MCS-022"
                    value={subjectCodeInput}
                    onChange={(e) => setSubjectCodeInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            {materialType === 'pdf' && (
              <div className="space-y-2">
                <Label htmlFor="documentCategory">Document category</Label>
                <Input
                  id="documentCategory"
                  name="documentCategory"
                  placeholder="Lecture notes / cheat sheet / formula book"
                  value={documentCategoryInput}
                  onChange={(e) => setDocumentCategoryInput(e.target.value)}
                />
              </div>
            )}

            {materialType === 'course' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="courseDuration">Course duration</Label>
                  <Input
                    id="courseDuration"
                    name="courseDuration"
                    placeholder="4 weeks"
                    value={courseDurationInput}
                    onChange={(e) => setCourseDurationInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="courseLessons">Lessons / modules</Label>
                  <Input
                    id="courseLessons"
                    name="courseLessons"
                    placeholder="12 lessons"
                    value={courseLessonsInput}
                    onChange={(e) => setCourseLessonsInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skillLevel">Skill level</Label>
                  <Input
                    id="skillLevel"
                    name="skillLevel"
                    placeholder="Beginner / Advanced"
                    value={skillLevelInput}
                    onChange={(e) => setSkillLevelInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instructorName">Instructor</Label>
                  <Input
                    id="instructorName"
                    name="instructorName"
                    placeholder="Instructor or creator"
                    value={instructorNameInput}
                    onChange={(e) => setInstructorNameInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="courseBanner">Course banner URL</Label>
                  <Input
                    id="courseBanner"
                    name="courseBanner"
                    placeholder="Optional banner image link"
                    value={courseBannerInput}
                    onChange={(e) => setCourseBannerInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="videoUrl">Course demo / video URL</Label>
                  <Input
                    id="videoUrl"
                    name="videoUrl"
                    placeholder="https://..."
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            {materialType === 'other' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="materialCategory">Category</Label>
                  <Input
                    id="materialCategory"
                    name="materialCategory"
                    placeholder="Project, practical, previous year, etc."
                    value={materialCategoryInput}
                    onChange={(e) => setMaterialCategoryInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="technologyUsed">Keywords / technology</Label>
                  <Input
                    id="technologyUsed"
                    name="technologyUsed"
                    placeholder="Python, SQL, practical lab"
                    value={technologyUsedInput}
                    onChange={(e) => setTechnologyUsedInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="projectType">Project type</Label>
                  <Input
                    id="projectType"
                    name="projectType"
                    placeholder="Mini project, dissertation"
                    value={projectTypeInput}
                    onChange={(e) => setProjectTypeInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="previousYear">Previous year</Label>
                  <Input
                    id="previousYear"
                    name="previousYear"
                    placeholder="2023"
                    value={previousYearInput}
                    onChange={(e) => setPreviousYearInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="previousSession">Session</Label>
                  <Input
                    id="previousSession"
                    name="previousSession"
                    placeholder="July 2023"
                    value={previousSessionInput}
                    onChange={(e) => setPreviousSessionInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="previousSubjectCode">Subject code</Label>
                  <Input
                    id="previousSubjectCode"
                    name="previousSubjectCode"
                    placeholder="MCS-044"
                    value={previousSubjectCodeInput}
                    onChange={(e) => setPreviousSubjectCodeInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="practicalNumber">Practical / lab number</Label>
                  <Input
                    id="practicalNumber"
                    name="practicalNumber"
                    placeholder="Practical 5"
                    value={practicalNumberInput}
                    onChange={(e) => setPracticalNumberInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="labSubject">Lab subject</Label>
                  <Input
                    id="labSubject"
                    name="labSubject"
                    placeholder="Physics practical"
                    value={labSubjectInput}
                    onChange={(e) => setLabSubjectInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="softwareUsed">Software used</Label>
                  <Input
                    id="softwareUsed"
                    name="softwareUsed"
                    placeholder="AutoCAD, MATLAB"
                    value={softwareUsedInput}
                    onChange={(e) => setSoftwareUsedInput(e.target.value)}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sourceCodeIncluded}
                        onChange={(e) => setSourceCodeIncluded(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">Source code included</span>
                    </label>
                    <label className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={documentationIncluded}
                        onChange={(e) => setDocumentationIncluded(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">Documentation included</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ownMaterial}
                    onChange={(e) => setOwnMaterial(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">I own this material or have permission to sell it.</span>
                </label>
                <label className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notCopyright}
                    onChange={(e) => setNotCopyright(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">This content does not violate copyright or academic rules.</span>
                </label>
                <label className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeRules}
                    onChange={(e) => setAgreeRules(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">I agree to marketplace rules and admin review.</span>
                </label>
              </div>
            </div>

            {/* ── File source toggle ── */}
            <div className="space-y-2">
              <Label>File source</Label>
              <div className="flex h-9 rounded-lg border border-gray-200 overflow-hidden text-sm font-medium">
                <button
                  type="button"
                  onClick={() => switchMode('upload')}
                  className={`flex flex-1 items-center justify-center gap-1.5 transition-colors ${
                    fileMode === 'upload'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload a file
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('link')}
                  className={`flex flex-1 items-center justify-center gap-1.5 transition-colors border-l border-gray-200 ${
                    fileMode === 'link'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Paste a link
                </button>
              </div>
            </div>

            {/* ── Upload mode ── */}
            {fileMode === 'upload' && (
              <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="materialFile">PDF file <span className="text-red-500">*</span></Label>
                  <input
                    id="materialFile" type="file" accept=".pdf,application/pdf"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileChange(f) }}
                    className="block w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                  {uploading && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm text-blue-600">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {uploadProgress > 0 && uploadProgress < 100
                          ? `Uploading… ${uploadProgress}%`
                          : generatingThumb
                            ? 'Generating thumbnail…'
                            : 'Uploading file…'}
                      </div>
                      {uploadProgress > 0 && (
                        <div className="h-1.5 w-full rounded-full bg-blue-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-500 transition-all duration-200"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                  {fileUrl && !uploading && (
                    <div className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 rounded-md p-2">
                      <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                      {generatingThumb ? 'Generating thumbnail…' : 'File uploaded successfully'}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="thumbnailFile" className="inline-flex items-center gap-1.5">
                    <ImageIcon className="h-4 w-4" /> Thumbnail image <span className="text-xs font-normal text-gray-500">(auto-created from PDF page 1)</span>
                    <span className="text-xs font-normal text-gray-400">(optional — auto-generated if empty)</span>
                  </Label>
                  <input
                    id="thumbnailFile" type="file" accept="image/*"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleThumbnailChange(f) }}
                    className="block w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:font-medium file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200 cursor-pointer"
                  />
                  {thumbnailUploading && <p className="text-sm text-blue-600">Uploading thumbnail…</p>}
                  {thumbnailUrl && !thumbnailUploading && (
                    <div className="flex gap-2 items-center">
                      <img src={thumbnailUrl} alt="Thumbnail" className="h-12 w-12 rounded object-cover border border-gray-200" />
                      <p className="text-xs text-green-600">Thumbnail ready</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Link mode ── */}
            {fileMode === 'link' && (
              <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="linkUrl">
                    File URL <span className="text-red-500">*</span>
                    <span className="ml-1 text-xs font-normal text-gray-400">
                      — Google Drive, direct PDF, or any public link
                    </span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="linkUrl"
                      value={linkInput}
                      onChange={(e) => {
                        setLinkInput(e.target.value)
                        setLinkUploaded(false)
                        clearAutoFetchTimer()
                        setResolvedFileUrl('')
                        setPreviewEmbedUrl(null)
                        setIsGoogleDrive(false)
                        setLinkIsPdf(false)
                      }}
                      onPaste={handleLinkPaste}
                      placeholder="https://drive.google.com/... or direct PDF URL"
                      className="flex-1"
                    />
                    <Button
                      type="button" variant="outline" size="sm"
                      onClick={() => void resolveLink()}
                      disabled={resolvingLink || !linkInput.trim() || linkUploaded}
                      className="shrink-0"
                    >
                      {resolvingLink ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                      {linkUploaded ? 'Link uploaded' : 'Fetch link'}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">Paste a material link and we will automatically fetch it, upload it to our database, and generate a thumbnail.</p>

                  {/* Status after resolving */}
                  {resolvedFileUrl && (
                    <div className="flex items-start gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 rounded-md p-2">
                      <CheckCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>
                        {isGoogleDrive ? 'Google Drive PDF detected.' : 'Link resolved to PDF.'}
                        {' '}You can preview it on the right, or upload it to our storage for better reliability.
                      </span>
                    </div>
                  )}

                  {/* Upload to storage button — shown after resolving */}
                  {(resolvedFileUrl || linkIsPdf) && !linkUploaded && (
                    <Button
                      type="button" variant="outline" size="sm"
                      onClick={uploadPdfFromUrl}
                      disabled={uploadingFromUrl}
                      className="border-green-500 text-green-700 hover:bg-green-50 gap-1.5"
                    >
                      {uploadingFromUrl
                        ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading…</>
                        : <><Upload className="h-4 w-4" /> Upload PDF to our storage</>
                      }
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="previewUrl" className="inline-flex items-center gap-1.5">
                    <ImageIcon className="h-4 w-4" /> Thumbnail URL
                    <span className="text-xs font-normal text-gray-400">(optional)</span>
                  </Label>
                  <Input
                    id="previewUrl" name="previewUrl"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://... (auto-generated if empty)"
                  />
                </div>
              </div>
            )}

            {/* Price */}
            <div className="space-y-2">
              <Label htmlFor="price">Price in INR</Label>
              <Input id="price" name="price" type="number" min="0" step="1" placeholder="0 for free" />
            </div>

            {/* Message */}
            {message.text && (
              <div className={`text-sm rounded-md border px-3 py-2 ${msgColor}`}>
                {message.text}
              </div>
            )}

            <Button disabled={loading || uploading || uploadingFromUrl} className="w-full gap-2">
              {loading
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
                : <><Upload className="h-4 w-4" /> Submit for review</>
              }
            </Button>
          </form>
        </section>

        {/* My uploads */}
        {isLoggedIn && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">Your uploads</h2>
            </div>
            {myMaterialsLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : myMaterials.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No materials yet. Submit something above!</p>
            ) : (
              <div className="space-y-3">
                {myMaterials.map((m) => (
                  <div key={m.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-1 mb-1">
                          <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">{m.material_type}</span>
                          {m.programme && <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{m.programme}</span>}
                          {m.course_code && <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">{m.course_code}</span>}
                          {m.access_type && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">{m.access_type}</span>}
                          {statusBadge(m.status)}
                        </div>
                        <p className="font-medium text-sm text-gray-900 truncate">{m.title}</p>
                        {m.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{m.description}</p>}
                      </div>
                      <span className="text-xs font-bold text-blue-600 shrink-0">
                        {m.price_paise === 0 ? 'Free' : `₹${m.price_paise / 100}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* ── Right: Preview ── */}
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-semibold text-gray-900">Preview</h2>
            <span className="text-xs text-gray-400 ml-auto">First page of your PDF</span>
          </div>
          <PreviewPanel
            fileUrl={effectiveFileUrl}
            previewEmbedUrl={previewEmbedUrl}
            isGoogleDrive={isGoogleDrive}
            thumbnailUrl={effectiveThumbnail}
          />
          {effectiveFileUrl && (
            <p className="mt-2 text-xs text-gray-400 break-all line-clamp-1" title={effectiveFileUrl}>
              {effectiveFileUrl}
            </p>
          )}
        </div>

        {/* Tips */}
        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 space-y-2">
          <p className="text-sm font-semibold text-indigo-800">Tips</p>
          <ul className="text-xs text-indigo-700 space-y-1 list-disc list-inside">
            <li>Use <strong>Upload a file</strong> to upload a PDF directly from your device.</li>
            <li>Use <strong>Paste a link</strong> for Google Drive, Dropbox, or any public PDF URL.</li>
            <li>After pasting a link, we will automatically fetch it and upload the material for you. Use <strong>Fetch link</strong> only if you want to retry or refresh.</li>
            <li>Uploading to our storage ensures the file is always accessible to buyers.</li>
            <li>Only one source is needed — file OR link, not both.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
