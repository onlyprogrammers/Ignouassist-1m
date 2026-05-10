'use client'

import { useState, useEffect } from 'react'
import { Loader2, Upload, Lock, CheckCircle, Clock, XCircle, Link2, ImageIcon } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type Material = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  currency: string
  file_url: string
  preview_url?: string | null
  seller_name: string | null
  status?: string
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

export function MaterialsClient() {
  const [materialType, setMaterialType] = useState('assignment')
  const [fileUrl, setFileUrl] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [thumbnailUploading, setThumbnailUploading] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null)
  const [myMaterials, setMyMaterials] = useState<Material[]>([])
  const [myMaterialsLoading, setMyMaterialsLoading] = useState(false)
  const [detectedSemester, setDetectedSemester] = useState('')
  const [courseCodeInput, setCourseCodeInput] = useState('')
  const [manualSemester, setManualSemester] = useState('')
  const [fileMode, setFileMode] = useState<'link' | 'upload'>('upload')
  const [titleInput, setTitleInput] = useState('')
  const [resolvingLink, setResolvingLink] = useState(false)
  const [programmeInput, setProgrammeInput] = useState('')
  const [uploadingFromUrl, setUploadingFromUrl] = useState(false)
  const [linkIsPdf, setLinkIsPdf] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        setIsLoggedIn(!!data.user)
        if (data.user) {
          loadMyMaterials()
        }
      })
      .catch(() => setIsLoggedIn(false))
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
    if (value.trim().length < 3) {
      setDetectedSemester('')
      return
    }
    try {
      const res = await fetch(`/api/programmes?courseCode=${encodeURIComponent(value.trim())}`)
      const data = await res.json()
      if (data.semester) {
        setDetectedSemester(data.semester)
      } else {
        setDetectedSemester('')
      }
      if (data.programmeCode) {
        setProgrammeInput(String(data.programmeCode).toUpperCase())
      }
    } catch {
      setDetectedSemester('')
    }
  }

  async function uploadToStorage(file: File) {
    const presignResponse = await fetch('/api/uploads/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name, contentType: file.type || 'application/octet-stream' }),
    })
    const presign = await presignResponse.json()

    if (!presignResponse.ok) {
      throw new Error(presign.error || 'File upload is not configured')
    }

    const uploadResponse = await fetch(presign.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    })

    if (!uploadResponse.ok) {
      throw new Error('File upload failed')
    }

    return String(presign.fileUrl)
  }

  async function uploadFile(file: File) {
    try {
      setUploading(true)
      setMessage('')
      const uploadedFileUrl = await uploadToStorage(file)
      setFileUrl(uploadedFileUrl)

      if (!thumbnailUrl) {
        const autoThumbnailUrl =
          `https://api.microlink.io/?url=${encodeURIComponent(uploadedFileUrl)}&screenshot=true&meta=false&embed=screenshot.url`
        setThumbnailUrl(autoThumbnailUrl)
        setMessage('File uploaded. Thumbnail auto-set from file first preview page.')
      } else {
        setMessage('File uploaded. Submit it for admin review.')
      }
    } catch {
      setMessage('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  async function uploadThumbnail(file: File) {
    try {
      setThumbnailUploading(true)
      setMessage('')
      const uploadedThumbnailUrl = await uploadToStorage(file)
      setThumbnailUrl(uploadedThumbnailUrl)
      setMessage('Thumbnail uploaded.')
    } catch {
      setMessage('Thumbnail upload failed.')
    } finally {
      setThumbnailUploading(false)
    }
  }

  function handleLinkInput(value: string) {
    setFileUrl(value)
    setLinkIsPdf(/\.pdf($|\?)/i.test(value.trim()))
  }

  async function resolveLink() {
    if (!fileUrl.trim()) return
    setResolvingLink(true)
    setMessage('')
    try {
      const res = await fetch('/api/materials/resolve-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: fileUrl.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Could not fetch data from link')
        return
      }
      if (data.resolvedFileUrl) {
        setFileUrl(data.resolvedFileUrl)
        setLinkIsPdf(/\.pdf($|\?)/i.test(data.resolvedFileUrl))
      }
      if (!titleInput && data.detectedTitle) setTitleInput(data.detectedTitle)
      setMessage('Link data fetched. If it is a PDF you can upload it to our storage below.')
    } catch {
      setMessage('Could not fetch data from link')
    } finally {
      setResolvingLink(false)
    }
  }

  async function uploadPdfFromUrl() {
    if (!fileUrl.trim()) return
    setUploadingFromUrl(true)
    setMessage('')
    try {
      const res = await fetch('/api/uploads/from-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: fileUrl.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Could not upload PDF from URL')
        return
      }
      setFileUrl(data.fileUrl)
      if (!thumbnailUrl && data.thumbnailUrl) setThumbnailUrl(data.thumbnailUrl)
      setMessage('PDF uploaded to our storage successfully.')
    } catch {
      setMessage('Failed to upload PDF from link')
    } finally {
      setUploadingFromUrl(false)
    }
  }

  async function submitMaterial(formData: FormData) {
    setMessage('')

    const title = String(formData.get('title') || '').trim()
    if (!title) {
      setMessage('Please enter a title.')
      return
    }

    if (!fileUrl.trim()) {
      if (fileMode === 'upload') {
        setMessage('Please wait for your file to finish uploading, or choose a file first.')
      } else {
        setMessage('Please paste a file URL or upload the PDF to our storage first.')
      }
      return
    }

    setLoading(true)
    const payload = Object.fromEntries(formData.entries())
    const now = new Date()
    const autoMonthYear = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' })
    const selectedSemester = detectedSemester || manualSemester || autoMonthYear
    const response = await fetch('/api/materials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        fileUrl: fileUrl.trim(),
        materialType,
        programme: programmeInput.trim().toUpperCase(),
        semester: selectedSemester,
        previewUrl: thumbnailUrl.trim() || String(payload.previewUrl || ''),
      }),
    })
    const data = await response.json()
    setLoading(false)

    if (!response.ok) {
      setMessage(data.error || 'Upload failed')
      return
    }

    setMessage('Material submitted for admin review.')
    setFileUrl('')
    setThumbnailUrl('')
    setTitleInput('')
    setCourseCodeInput('')
    setDetectedSemester('')
    setManualSemester('')
    setLinkIsPdf(false)
    if (isLoggedIn) loadMyMaterials()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="flex flex-col gap-6">
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Upload className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Upload material</h2>
          </div>

          {isLoggedIn === null && (
            <div className="mb-4 flex items-center justify-center rounded-lg border border-blue-100 bg-blue-50 p-6 text-blue-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Checking your account...
            </div>
          )}

          {isLoggedIn === false && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 text-center mb-4">
              <Lock className="h-8 w-8 text-blue-500 mx-auto mb-3" />
              <p className="font-semibold text-gray-800 mb-1">Login required to upload</p>
              <p className="text-sm text-gray-600 mb-4">You must be signed in to upload study materials.</p>
              <div className="flex gap-3 justify-center">
                <Link href="/signin">
                  <Button size="sm">Sign In</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" variant="outline">Create Account</Button>
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); submitMaterial(new FormData(e.currentTarget)) }} className="space-y-4" style={{ display: isLoggedIn ? undefined : 'none' }}>
            <div className="space-y-2">
              <Label>Material type</Label>
              <Select value={materialType} onValueChange={setMaterialType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assignment">Assignment</SelectItem>
                  <SelectItem value="notes">Notes</SelectItem>
                  <SelectItem value="book">Book</SelectItem>
                  <SelectItem value="paper">Paper</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sellerName">Your name</Label>
                <Input id="sellerName" name="sellerName" placeholder="Seller name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellerEmail">Email</Label>
                <Input id="sellerEmail" name="sellerEmail" type="email" placeholder="you@example.com" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="MCS-011 solved assignment"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Short details, session, language, and contents" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Semester / Year</Label>
                <Select value={manualSemester} onValueChange={(v) => { setManualSemester(v); setDetectedSemester('') }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select semester" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Semester 1">Semester 1</SelectItem>
                    <SelectItem value="Semester 2">Semester 2</SelectItem>
                    <SelectItem value="Semester 3">Semester 3</SelectItem>
                    <SelectItem value="Semester 4">Semester 4</SelectItem>
                    <SelectItem value="Semester 5">Semester 5</SelectItem>
                    <SelectItem value="Semester 6">Semester 6</SelectItem>
                    <SelectItem value="Semester 7">Semester 7</SelectItem>
                    <SelectItem value="Semester 8">Semester 8</SelectItem>
                    <SelectItem value="Yearly 1">Year 1</SelectItem>
                    <SelectItem value="Yearly 2">Year 2</SelectItem>
                    <SelectItem value="Yearly 3">Year 3</SelectItem>
                    <SelectItem value="Yearly 4">Year 4</SelectItem>
                    <SelectItem value="Half Yearly 1">Half Yearly 1</SelectItem>
                    <SelectItem value="Half Yearly 2">Half Yearly 2</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {detectedSemester && (
                  <p className="text-xs text-green-600">Auto-detected: {detectedSemester}</p>
                )}
                {!detectedSemester && !manualSemester && (
                  <p className="text-xs text-gray-500">If not selected, current month and year will be added automatically.</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="programme">Programme</Label>
                <Input
                  id="programme"
                  name="programme"
                  placeholder="BCA"
                  value={programmeInput}
                  onChange={(e) => setProgrammeInput(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="courseCode">Course code</Label>
                <Input
                  id="courseCode"
                  name="courseCode"
                  placeholder="BCS-011"
                  value={courseCodeInput}
                  onChange={(e) => handleCourseCodeChange(e.target.value)}
                />
                {detectedSemester && (
                  <p className="text-xs text-green-600">Semester auto-detected from code</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>File source <span className="text-xs font-normal text-gray-500">(provide one — file OR link)</span></Label>
              <div className="flex rounded-md border border-gray-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => { setFileMode('upload'); setFileUrl(''); setThumbnailUrl(''); setLinkIsPdf(false) }}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${fileMode === 'upload' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  📁 Upload file
                </button>
                <button
                  type="button"
                  onClick={() => { setFileMode('link'); setFileUrl(''); setThumbnailUrl(''); }}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${fileMode === 'link' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  🔗 Paste link
                </button>
              </div>
            </div>

            {fileMode === 'upload' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="materialFile">Choose PDF file</Label>
                  <Input
                    id="materialFile"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) uploadFile(file)
                    }}
                  />
                  {uploading && (
                    <div className="flex items-center gap-2 text-sm text-blue-600">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading file — please wait…
                    </div>
                  )}
                  {fileUrl && !uploading && (
                    <div className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 rounded-md p-2">
                      <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                      File uploaded successfully
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thumbnailFile" className="inline-flex items-center gap-1">
                    <ImageIcon className="h-4 w-4" />
                    Thumbnail image (optional)
                  </Label>
                  <Input
                    id="thumbnailFile"
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) uploadThumbnail(file)
                    }}
                  />
                  {thumbnailUploading && <p className="text-sm text-blue-600">Uploading thumbnail…</p>}
                  {thumbnailUrl && !thumbnailUploading && (
                    <div className="flex gap-2 items-start">
                      <img src={thumbnailUrl} alt="Thumbnail preview" className="h-16 w-16 rounded-md object-cover border border-gray-200" />
                      <p className="text-xs text-green-600 mt-1">Thumbnail ready</p>
                    </div>
                  )}
                  {!thumbnailUrl && !thumbnailUploading && (
                    <p className="text-xs text-gray-500">If not provided, we auto-generate from the PDF first page.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="linkUrl">File URL</Label>
                  <Input
                    id="linkUrl"
                    value={fileUrl}
                    onChange={(e) => handleLinkInput(e.target.value)}
                    placeholder="https://drive.google.com/... or direct PDF link"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={resolveLink} disabled={resolvingLink || !fileUrl.trim()}>
                      {resolvingLink ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                      Fetch data from link
                    </Button>
                    {linkIsPdf && (
                      <Button type="button" variant="outline" size="sm" onClick={uploadPdfFromUrl} disabled={uploadingFromUrl || !fileUrl.trim()} className="border-green-500 text-green-700 hover:bg-green-50">
                        {uploadingFromUrl ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Upload PDF to our storage
                      </Button>
                    )}
                  </div>
                  {linkIsPdf && (
                    <p className="text-xs text-green-600">PDF detected — you can optionally upload it to our secure storage for better reliability.</p>
                  )}
                  {fileUrl && !linkIsPdf && (
                    <p className="text-xs text-gray-500">Not a direct PDF link? Use "Fetch data from link" to extract the PDF URL.</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="previewUrl">Thumbnail URL (optional)</Label>
                  <Input
                    id="previewUrl"
                    name="previewUrl"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://... (auto-generated if empty)"
                  />
                  {uploadingFromUrl && <p className="text-xs text-blue-600">Uploading PDF to storage…</p>}
                  {thumbnailUrl && <p className="text-xs text-green-600 break-all">Thumbnail: {thumbnailUrl}</p>}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="price">Price in INR</Label>
              <Input id="price" name="price" type="number" min="0" step="1" placeholder="0 for free" />
            </div>

            <Button disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Submit for review
            </Button>
            {message && <p className="text-sm text-gray-600">{message}</p>}
          </form>
        </section>

        {isLoggedIn && (
          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">Your approved uploads</h2>
            </div>

            {myMaterialsLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : myMaterials.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No approved materials yet. Submit something above!
              </p>
            ) : (
              <div className="space-y-3">
                {myMaterials.map((m) => (
                  <div key={m.id} className="rounded-lg border border-green-100 bg-green-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-1 mb-1">
                          <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">{m.material_type}</span>
                          {m.programme && <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{m.programme}</span>}
                          {m.course_code && <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">{m.course_code}</span>}
                          {statusBadge(m.status)}
                        </div>
                        <p className="font-medium text-sm text-gray-900 truncate">{m.title}</p>
                        {m.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{m.description}</p>}
                      </div>
                      <span className="text-xs font-bold text-blue-600 flex-shrink-0">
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
    </div>
  )
}
