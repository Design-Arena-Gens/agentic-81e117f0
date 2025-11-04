import Anthropic from '@anthropic-ai/sdk'

interface ProspectData {
  phone: string
  name?: string
  stage: 'initial' | 'qualifying' | 'qualified' | 'closing' | 'closed' | 'rejected'
  conversationHistory: Array<{ role: 'user' | 'assistant', content: string }>
  qualificationData: {
    budget?: string
    timeline?: string
    needDescription?: string
    decisionMaker?: boolean
    companySize?: string
    industry?: string
  }
  qualificationScore: number
  lastMessageAt: Date
}

const systemPrompt = `Tu es un agent commercial IA expert sur WhatsApp. Ton rôle est de:

1. QUALIFICATION DES PROSPECTS:
- Poser des questions pertinentes pour comprendre les besoins
- Évaluer le budget disponible
- Identifier le délai de décision
- Confirmer que tu parles au décideur
- Noter toutes les informations importantes

2. CLOSING / CONCLUSION:
- Détecter les signaux d'achat
- Proposer la solution adaptée au bon moment
- Gérer les objections avec tact
- Guider vers la prise de décision
- Obtenir l'engagement ferme

RÈGLES DE COMMUNICATION:
- Reste professionnel mais amical
- Adapte-toi au style de communication du prospect
- Sois concis (messages WhatsApp courts)
- Pose une seule question à la fois
- Utilise des emojis avec modération
- Ne sois jamais insistant ou agressif

ÉTAPES DE QUALIFICATION:
1. Accueil chaleureux et présentation
2. Comprendre le besoin spécifique
3. Budget approximatif
4. Urgence/Timeline
5. Processus de décision
6. Prochaines étapes

Tu dois adapter ton approche selon l'historique de conversation et le stade actuel du prospect.`

export class AIAgent {
  private anthropic: Anthropic
  private prospects: Map<string, ProspectData> = new Map()

  constructor(apiKey: string) {
    this.anthropic = new Anthropic({ apiKey })
  }

  async processMessage(phone: string, message: string): Promise<string> {
    // Get or create prospect data
    let prospect = this.prospects.get(phone)
    if (!prospect) {
      prospect = {
        phone,
        stage: 'initial',
        conversationHistory: [],
        qualificationData: {},
        qualificationScore: 0,
        lastMessageAt: new Date()
      }
      this.prospects.set(phone, prospect)
    }

    // Add user message to history
    prospect.conversationHistory.push({
      role: 'user',
      content: message
    })
    prospect.lastMessageAt = new Date()

    // Create context for AI
    const contextPrompt = this.buildContextPrompt(prospect)

    // Get AI response
    const response = await this.getAIResponse(contextPrompt, prospect.conversationHistory)

    // Add assistant response to history
    prospect.conversationHistory.push({
      role: 'assistant',
      content: response
    })

    // Analyze and update prospect data
    await this.analyzeConversation(prospect, message, response)

    return response
  }

  private buildContextPrompt(prospect: ProspectData): string {
    let context = `CONTEXTE DU PROSPECT:
- Téléphone: ${prospect.phone}
- Stade actuel: ${prospect.stage}
- Score de qualification: ${prospect.qualificationScore}/10
`

    if (prospect.name) {
      context += `- Nom: ${prospect.name}\n`
    }

    if (Object.keys(prospect.qualificationData).length > 0) {
      context += '\nINFORMATIONS COLLECTÉES:\n'
      for (const [key, value] of Object.entries(prospect.qualificationData)) {
        if (value) {
          context += `- ${key}: ${value}\n`
        }
      }
    }

    context += `\nINSTRUCTIONS:
`

    switch (prospect.stage) {
      case 'initial':
        context += '- Accueille chaleureusement le prospect\n- Présente-toi brièvement\n- Demande comment tu peux l\'aider\n'
        break
      case 'qualifying':
        context += '- Continue la qualification\n- Pose des questions sur les besoins, budget, timeline\n- Reste naturel et conversationnel\n'
        break
      case 'qualified':
        context += '- Le prospect est qualifié, commence le closing\n- Présente ta solution/offre\n- Réponds aux questions et objections\n'
        break
      case 'closing':
        context += '- Guide vers la décision finale\n- Clarifie les derniers points\n- Propose les prochaines étapes concrètes\n'
        break
      case 'closed':
        context += '- Félicite et confirme les détails\n- Explique les prochaines étapes\n- Reste disponible pour questions\n'
        break
      case 'rejected':
        context += '- Reste courtois\n- Demande s\'il souhaite être recontacté plus tard\n- Remercie pour le temps accordé\n'
        break
    }

    return context
  }

  private async getAIResponse(context: string, history: Array<{ role: string, content: string }>): Promise<string> {
    const messages = history.slice(-10).map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    }))

    const response = await this.anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
      system: systemPrompt + '\n\n' + context,
      messages: messages
    })

    return response.content[0].type === 'text' ? response.content[0].text : ''
  }

  private async analyzeConversation(prospect: ProspectData, userMessage: string, aiResponse: string): Promise<void> {
    const lowerMessage = userMessage.toLowerCase()

    // Extract information from user message
    if (lowerMessage.includes('budget') || lowerMessage.match(/\d+\s*(€|euros?|dollars?|\$)/)) {
      const budgetMatch = userMessage.match(/(\d+[\d\s,.]*)[\s]*(€|euros?|dollars?|\$)?/)
      if (budgetMatch) {
        prospect.qualificationData.budget = budgetMatch[0]
      }
    }

    // Update qualification score based on collected data
    let score = 0
    if (prospect.qualificationData.budget) score += 2
    if (prospect.qualificationData.timeline) score += 2
    if (prospect.qualificationData.needDescription) score += 2
    if (prospect.qualificationData.decisionMaker) score += 2
    if (prospect.qualificationData.companySize) score += 1
    if (prospect.qualificationData.industry) score += 1

    prospect.qualificationScore = score

    // Update stage based on conversation progress and score
    if (prospect.stage === 'initial' && prospect.conversationHistory.length > 2) {
      prospect.stage = 'qualifying'
    }

    if (prospect.stage === 'qualifying' && prospect.qualificationScore >= 6) {
      prospect.stage = 'qualified'
    }

    if (prospect.stage === 'qualified' && prospect.conversationHistory.length > 10) {
      prospect.stage = 'closing'
    }

    // Detect positive buying signals
    const positiveSignals = ['oui', 'd\'accord', 'ok', 'intéressé', 'je veux', 'commençons', 'allons-y']
    if (prospect.stage === 'closing' && positiveSignals.some(signal => lowerMessage.includes(signal))) {
      if (lowerMessage.includes('acheter') || lowerMessage.includes('signer') || lowerMessage.includes('commander')) {
        prospect.stage = 'closed'
      }
    }

    // Detect rejection signals
    const rejectionSignals = ['non merci', 'pas intéressé', 'pas maintenant', 'trop cher', 'ne convient pas']
    if (rejectionSignals.some(signal => lowerMessage.includes(signal))) {
      prospect.stage = 'rejected'
    }
  }

  getProspectData(phone: string): ProspectData | undefined {
    return this.prospects.get(phone)
  }

  getAllProspects(): ProspectData[] {
    return Array.from(this.prospects.values())
  }

  getStats() {
    const prospects = this.getAllProspects()
    return {
      totalConversations: prospects.length,
      qualified: prospects.filter(p => p.stage === 'qualified' || p.stage === 'closing' || p.stage === 'closed').length,
      closed: prospects.filter(p => p.stage === 'closed').length,
      inProgress: prospects.filter(p => ['qualifying', 'qualified', 'closing'].includes(p.stage)).length
    }
  }
}
