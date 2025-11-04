import { NextResponse } from 'next/server'
import { AIAgent } from '@/lib/ai-agent'

let aiAgent: AIAgent | null = null

function getAIAgent(): AIAgent {
  if (!aiAgent) {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY not configured')
    }
    aiAgent = new AIAgent(apiKey)
  }
  return aiAgent
}

export async function POST(request: Request) {
  try {
    const { phone, message } = await request.json()

    if (!phone || !message) {
      return NextResponse.json(
        { error: 'Phone and message are required' },
        { status: 400 }
      )
    }

    const agent = getAIAgent()
    const response = await agent.processMessage(phone, message)

    return NextResponse.json({
      success: true,
      response,
      prospectData: agent.getProspectData(phone)
    })
  } catch (error: any) {
    console.error('Error processing message:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
