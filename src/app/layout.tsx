import type { Metadata, Viewport } from 'next'
import { Titan_One, Montserrat } from 'next/font/google'
import './globals.css'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import { CartProvider } from '@/context/CartContext' // <-- 1. Importamos el contexto


// Fuentes
const titanOne = Titan_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-lilita',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
})

// Metadata 
export const metadata: Metadata = {
  title: 'Loot Burgers',
  description:
    'Loot Burgers: smash burgers artesanales con medallones de carne, doble cheddar y la mejor salsa Loot. Pedí tu combo ahora.',
  keywords: ['hamburguesas', 'smash burger', 'loot burgers', 'combos', 'delivery'],
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="es"
      className={`${titanOne.variable} ${montserrat.variable}`}
    >
      <body className="min-h-screen antialiased">
        <CartProvider>
          <div className="relative w-full max-w-full overflow-x-clip">
            {children}
            <WhatsAppFloat />
          </div>
          <WhatsAppFloat />
        </CartProvider>
      </body>
    </html>
  )
}