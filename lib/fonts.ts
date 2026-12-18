import { Inter, Space_Grotesk, Poppins, JetBrains_Mono } from 'next/font/google'

// Nextra's docs chrome still uses these.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk'
})
// The portal's display + mono fonts (body uses font-display → Poppins).
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins'
})
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains-mono'
})

/** All font CSS variables, for the <html> className. Shared by the root layout
 * and the global 404 (which renders its own <html>). */
export const fontVariables = `${inter.variable} ${spaceGrotesk.variable} ${poppins.variable} ${jetbrainsMono.variable}`
