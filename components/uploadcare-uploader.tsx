"use client"

import React from "react"
import { FileUploaderRegular } from '@uploadcare/react-uploader'
import '@uploadcare/react-uploader/core.css'

type Props = {
  pubkey?: string
  cdnCname?: string
  onUpload?: (url: string) => void
}

export default function UploadcareUploader({ pubkey, cdnCname, onUpload }: Props) {
  const handleChange = (info: any) => {
    // The uploader returns a file/group info object. Different versions may
    // expose the uploaded file URL under different keys. Try common ones.
    const possible = [
      info?.cdnUrl,
      info?.originalUrl,
      info?.file,
      info?.files?.[0]?.cdnUrl,
      info?.files?.[0]?.originalUrl,
      info?.files?.[0]?.file,
    ]
    const url = possible.find((v) => typeof v === "string") as string | undefined
    if (url) {
      onUpload?.(url)
    } else {
      // Fallback: pass full JSON so caller can inspect
      onUpload?.(JSON.stringify(info))
    }
  }

  return (
    <div>
      <FileUploaderRegular
        dynamicButtonViewMode="plain"
        sourceList="local, camera, dropbox, gdrive"
        cdnCname={cdnCname}
        classNameUploader="uc-light"
        pubkey={pubkey}
        onChange={handleChange}
      />
    </div>
  )
}
