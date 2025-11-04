import { NextResponse } from 'next/server'

// Demo mode for Vercel deployment
export async function GET() {
  // Since WhatsApp Web.js doesn't work on Vercel, return demo status
  return NextResponse.json({
    connected: false,
    status: 'Mode démo - Intégration WhatsApp Business API requise pour production',
    qr: null,
    demoMode: true,
    message: 'Cette démo fonctionne en mode simulation. Pour une vraie connexion WhatsApp, utilisez WhatsApp Business API.'
  })
}
