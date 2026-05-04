import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Interview Copilot | AI-Powered Interview Preparation',
  description: 'Master technical interviews with AI-powered practice sessions. Get real-time feedback, company-specific questions, and personalized coaching — all for free.',
  keywords: ['interview preparation', 'technical interview', 'AI interview coach', 'coding interview', 'mock interview'],
  authors: [{ name: 'Interview Copilot' }],
  openGraph: {
    title: 'Interview Copilot | AI Interview Coach',
    description: 'Practice technical interviews with AI. Get instant feedback and improve your skills.',
    type: 'website',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
