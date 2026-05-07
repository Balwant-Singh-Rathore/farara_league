import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/shared/providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Farara Cricket League | FCL',
    template: '%s | FCL',
  },
  description: 'Official portal of the Farara Cricket League – Village Cricket, Champions Made',
  keywords: ['cricket', 'Farara Cricket League', 'FCL', 'village cricket', 'tournament'],
  openGraph: {
    type: 'website',
    siteName: 'Farara Cricket League',
    title: 'Farara Cricket League | FCL',
    description: 'Official portal of the Farara Cricket League – Village Cricket, Champions Made',
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
