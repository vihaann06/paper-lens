'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './page.module.css'

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setIsUploading(true)
    
    // Convert file to base64 for passing to reader page
    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target?.result as string
      // Store in sessionStorage for the reader page
      sessionStorage.setItem('pdfData', base64)
      sessionStorage.setItem('pdfFileName', file.name)
      router.push('/reader')
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className={styles.container}>
      <div className={styles.uploadCard}>
        <h1 className={styles.title}>PaperLens</h1>
        <p className={styles.subtitle}>Upload a research paper to get started</p>
        
        <div className={styles.uploadArea}>
          <input
            type="file"
            id="pdf-upload"
            accept=".pdf"
            onChange={handleFileChange}
            className={styles.fileInput}
          />
          <label htmlFor="pdf-upload" className={styles.fileLabel}>
            {file ? file.name : 'Choose PDF file'}
          </label>
        </div>

        {file && (
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className={styles.uploadButton}
          >
            {isUploading ? 'Loading...' : 'Read Paper'}
          </button>
        )}
      </div>
    </div>
  )
}

