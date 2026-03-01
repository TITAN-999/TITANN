'use client'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  )
}