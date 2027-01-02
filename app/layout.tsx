import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ROBOTiX — Robotics Club, NIT Raipur | Innovate. Create. Automate.',
  description:
    'ROBOTiX is the Robotics Club of the National Institute of Technology Raipur — engineering intelligent machines, exploring autonomous systems and turning ideas into reality.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/assets/logo/robotix-logo-black.png', media: '(prefers-color-scheme: light)' },
      { url: '/assets/logo/robotix-logo.png', media: '(prefers-color-scheme: dark)' },
    ],
    apple: '/assets/logo/robotix-logo-black.png',
  },
  openGraph: {
    title: 'ROBOTiX — Robotics Club, NIT Raipur',
    description: 'Innovate. Create. Automate.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable} bg-background`}
    >
      <body>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
