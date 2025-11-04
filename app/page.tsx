'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

export default function Home() {
  const [qrCode, setQrCode] = useState<string>('')
  const [isConnected, setIsConnected] = useState(false)
  const [status, setStatus] = useState('Déconnecté')
  const [conversations, setConversations] = useState<any[]>([])
  const [prospects, setProspects] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalConversations: 0,
    qualified: 0,
    closed: 0,
    inProgress: 0
  })

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(() => {
      if (isConnected) {
        fetchConversations()
        fetchProspects()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [isConnected])

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/whatsapp/status')
      const data = await res.json()
      setIsConnected(data.connected)
      setStatus(data.status)
      if (data.qr) {
        setQrCode(data.qr)
      }
    } catch (error) {
      console.error('Error fetching status:', error)
    }
  }

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations')
      const data = await res.json()
      setConversations(data.conversations || [])
      setStats(data.stats || stats)
    } catch (error) {
      console.error('Error fetching conversations:', error)
    }
  }

  const fetchProspects = async () => {
    try {
      const res = await fetch('/api/prospects')
      const data = await res.json()
      setProspects(data.prospects || [])
    } catch (error) {
      console.error('Error fetching prospects:', error)
    }
  }

  const initializeWhatsApp = async () => {
    try {
      const res = await fetch('/api/whatsapp/init', { method: 'POST' })
      const data = await res.json()
      setStatus('Initialisation...')
      setTimeout(fetchStatus, 2000)
    } catch (error) {
      console.error('Error initializing WhatsApp:', error)
    }
  }

  const disconnectWhatsApp = async () => {
    try {
      await fetch('/api/whatsapp/disconnect', { method: 'POST' })
      setIsConnected(false)
      setStatus('Déconnecté')
      setQrCode('')
    } catch (error) {
      console.error('Error disconnecting WhatsApp:', error)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🤖 Agent IA WhatsApp
          </h1>
          <p className="text-gray-600">
            Qualification de prospects et closing automatisé
          </p>
        </header>

        {/* Status Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">État de connexion</h2>
              <p className="text-sm text-gray-500 mt-1">
                {status}
              </p>
            </div>
            <div className={`w-4 h-4 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          </div>

          {!isConnected && !qrCode && (
            <button
              onClick={initializeWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              Connecter WhatsApp
            </button>
          )}

          {qrCode && !isConnected && (
            <div className="text-center">
              <p className="mb-4 text-gray-700">Scannez ce QR code avec WhatsApp :</p>
              <div className="flex justify-center">
                <img src={qrCode} alt="QR Code" className="border-4 border-gray-200 rounded-lg" />
              </div>
              <p className="mt-4 text-sm text-gray-600">
                Ouvrez WhatsApp → Paramètres → Appareils connectés → Connecter un appareil
              </p>
            </div>
          )}

          {isConnected && (
            <button
              onClick={disconnectWhatsApp}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              Déconnecter
            </button>
          )}
        </div>

        {/* Stats Dashboard */}
        {isConnected && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-blue-600">{stats.totalConversations}</div>
              <div className="text-sm text-gray-600 mt-1">Conversations totales</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-green-600">{stats.qualified}</div>
              <div className="text-sm text-gray-600 mt-1">Prospects qualifiés</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-purple-600">{stats.closed}</div>
              <div className="text-sm text-gray-600 mt-1">Ventes conclues</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-orange-600">{stats.inProgress}</div>
              <div className="text-sm text-gray-600 mt-1">En cours</div>
            </div>
          </div>
        )}

        {/* Prospects List */}
        {isConnected && prospects.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Prospects récents</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Contact</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Statut</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Score</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Dernier message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {prospects.slice(0, 10).map((prospect, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-800">{prospect.phone}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          prospect.stage === 'closed' ? 'bg-green-100 text-green-800' :
                          prospect.stage === 'qualified' ? 'bg-blue-100 text-blue-800' :
                          prospect.stage === 'qualifying' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {prospect.stage}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {prospect.qualificationScore ? `${prospect.qualificationScore}/10` : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(prospect.lastMessageAt).toLocaleString('fr-FR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Conversations */}
        {isConnected && conversations.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Conversations actives</h2>
            <div className="space-y-3">
              {conversations.slice(0, 5).map((conv, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-semibold text-gray-800">{conv.phone}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(conv.timestamp).toLocaleTimeString('fr-FR')}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">{conv.lastMessage}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features Info */}
        {!isConnected && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl mb-3">🎯</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Qualification automatique</h3>
              <p className="text-sm text-gray-600">
                L'IA pose les bonnes questions pour qualifier vos prospects selon vos critères
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl mb-3">💬</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Conversations naturelles</h3>
              <p className="text-sm text-gray-600">
                Réponses contextuelles et personnalisées grâce à Claude AI
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl mb-3">✅</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Closing intelligent</h3>
              <p className="text-sm text-gray-600">
                L'agent guide le prospect vers la conversion au moment optimal
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
