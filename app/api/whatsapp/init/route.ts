import { NextResponse } from 'next/server'

export async function POST() {
  // Demo mode response
  return NextResponse.json({
    success: true,
    message: 'Mode démo activé. Pour utiliser avec un vrai compte WhatsApp, configurez WhatsApp Business API.',
    demoMode: true
  })
}
