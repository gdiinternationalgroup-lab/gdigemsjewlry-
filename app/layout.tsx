import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GDI — International Academy of Gem and Jewellery',
  description: 'Sri Lanka\'s premier gem and jewellery education academy',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
