# 🤖 Agent IA WhatsApp - Qualification & Closing

Agent intelligent sur WhatsApp pour automatiser la qualification de prospects et le closing commercial.

## 🚀 Fonctionnalités

- **Qualification automatique** : L'IA pose les bonnes questions pour évaluer vos prospects
- **Scoring intelligent** : Attribution d'un score de qualification basé sur les réponses
- **Closing automatisé** : Guide les prospects qualifiés vers la conversion
- **Dashboard en temps réel** : Suivi des conversations et statistiques
- **Conversations naturelles** : Powered by Claude AI (Anthropic)

## 📋 Étapes de qualification

1. **Accueil** : Présentation et identification du besoin
2. **Budget** : Évaluation du budget disponible
3. **Timeline** : Urgence et délai de décision
4. **Autorité** : Confirmation du décideur
5. **Besoins** : Compréhension détaillée des attentes
6. **Closing** : Proposition et conclusion

## 🛠️ Technologies

- **Next.js 14** : Framework React
- **TypeScript** : Type safety
- **Tailwind CSS** : Styling
- **Anthropic Claude** : AI conversationnel
- **WhatsApp Business API** : Intégration messaging (requis pour production)

## ⚙️ Installation

```bash
# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Ajouter votre ANTHROPIC_API_KEY dans .env

# Lancer en développement
npm run dev

# Build pour production
npm run build
npm start
```

## 🔑 Configuration

Créez un fichier `.env` avec :

```
ANTHROPIC_API_KEY=your_api_key_here
```

## 📱 Intégration WhatsApp

### Mode Démo (Actuel)
L'application fonctionne actuellement en mode démo avec des données simulées.

### Production (Recommandé)
Pour une vraie intégration WhatsApp, utilisez **WhatsApp Business API** :

1. Créer un compte Meta Business
2. Configurer WhatsApp Business API
3. Obtenir les credentials
4. Configurer les webhooks
5. Mettre à jour les endpoints API

## 📊 Fonctionnement

### Flux de conversation

1. **Message entrant** → Réception du message prospect
2. **Analyse IA** → Claude analyse le contexte et l'historique
3. **Réponse adaptée** → Génération d'une réponse contextuelle
4. **Mise à jour** → Update du score et du statut
5. **Action** → Qualification, closing, ou suivi

### Stages du prospect

- `initial` : Premier contact
- `qualifying` : En cours de qualification
- `qualified` : Qualifié (score ≥ 6/10)
- `closing` : Phase de conclusion
- `closed` : Vente conclue
- `rejected` : Non intéressé

## 🚀 Déploiement Vercel

```bash
vercel deploy --prod
```
