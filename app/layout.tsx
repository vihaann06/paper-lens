import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PaperLens - AI-powered Research Paper Reader',
  description: 'Read and understand research papers with AI assistance',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

