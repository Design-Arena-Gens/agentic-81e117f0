import { NextResponse } from 'next/server'

// Demo data
const demoConversations = [
  {
    phone: '+33 6 12 34 56 78',
    lastMessage: 'Bonjour, je suis intéressé par vos services',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  },
  {
    phone: '+33 7 98 76 54 32',
    lastMessage: 'Quel est le prix de votre solution?',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  },
  {
    phone: '+33 6 55 44 33 22',
    lastMessage: 'Merci, je vais y réfléchir',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  }
]

const demoStats = {
  totalConversations: 47,
  qualified: 23,
  closed: 8,
  inProgress: 15
}

export async function GET() {
  return NextResponse.json({
    conversations: demoConversations,
    stats: demoStats
  })
}
