import { NextResponse } from 'next/server'

// Demo prospects data
const demoProspects = [
  {
    phone: '+33 6 12 34 56 78',
    stage: 'qualifying',
    qualificationScore: 4,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  },
  {
    phone: '+33 7 98 76 54 32',
    stage: 'qualified',
    qualificationScore: 7,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  },
  {
    phone: '+33 6 55 44 33 22',
    stage: 'closing',
    qualificationScore: 8,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  },
  {
    phone: '+33 6 11 22 33 44',
    stage: 'closed',
    qualificationScore: 10,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    phone: '+33 7 77 88 99 00',
    stage: 'qualified',
    qualificationScore: 6,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
  }
]

export async function GET() {
  return NextResponse.json({
    prospects: demoProspects
  })
}
