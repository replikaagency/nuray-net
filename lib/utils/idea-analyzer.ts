import type { IdeaAnalysis, Difficulty, RevenuePotential, Urgency, MarketRelevance, IdeaRecommendation } from '@/lib/types'

// ─── Keyword dictionaries ────────────────────────────────────────────

const HIGH_REVENUE_KEYWORDS = ['saas', 'b2b', 'enterprise', 'subscription', 'platform', 'marketplace', 'api', 'automatizar', 'automation', 'recurring', 'white-label', 'licencia', 'software']
const MEDIUM_REVENUE_KEYWORDS = ['app', 'tool', 'service', 'consulting', 'freelance', 'productize', 'digital', 'online', 'web', 'herramienta']
const HIGH_COMPLEXITY_KEYWORDS = ['ai', 'ml', 'machine learning', 'blockchain', 'realtime', 'video', 'streaming', 'hardware', 'iot', 'infraestructura', 'integration', 'integración']
const MEDIUM_COMPLEXITY_KEYWORDS = ['dashboard', 'connect', 'sync', 'backend', 'database', 'auth', 'payment', 'pago', 'api']
const URGENCY_KEYWORDS = ['trending', 'viral', 'now', 'urgent', 'boom', 'creciendo', 'hot', 'ahora', 'momento', 'oportunidad', 'tendencia', 'crecimiento']
const SPAIN_MARKET_KEYWORDS = ['españa', 'spanish', 'madrid', 'barcelona', 'pyme', 'autónomo', 'gestoría', 'notaría', 'hipoteca', 'sanidad', 'mercado español', 'sector español']
const GLOBAL_MARKET_KEYWORDS = ['global', 'english', 'worldwide', 'us market', 'international', 'inglés', 'latam', 'worldwide']
const CHATBOT_KEYWORDS = ['chatbot', 'whatsapp', 'bot', 'chat', 'conversacional', 'assistant', 'asistente']
const ECOMMERCE_KEYWORDS = ['ecommerce', 'e-commerce', 'shopify', 'tienda', 'venta', 'shop', 'woocommerce']
const HEALTH_KEYWORDS = ['salud', 'médico', 'clínica', 'hospital', 'dentist', 'health', 'farmacia', 'paciente']
const LEGAL_KEYWORDS = ['legal', 'abogado', 'contrato', 'notaría', 'gestoría', 'compliance', 'ley']
const EDUCATION_KEYWORDS = ['educación', 'curso', 'formación', 'academia', 'aprender', 'enseñar', 'training']

function count(text: string, keywords: string[]): number {
  return keywords.filter(kw => text.includes(kw)).length
}

function level<T>(score: number, low: T, medium: T, high: T): T {
  if (score >= 2) return high
  if (score === 1) return medium
  return low
}

// ─── Practical application templates ────────────────────────────────

function buildPracticalApplication(text: string, difficulty: Difficulty, revenuePotential: RevenuePotential): string {
  if (count(text, CHATBOT_KEYWORDS) > 0) {
    return 'Construye un flujo básico de conversación (3–5 pasos) con una herramienta como Typebot o Botpress. Consigue 3 clientes piloto que lo prueben gratis durante 30 días antes de cobrar.'
  }
  if (count(text, ECOMMERCE_KEYWORDS) > 0) {
    return 'Conecta con una tienda real (Shopify/WooCommerce vía API). Automatiza primero el proceso que más tiempo consume al dueño. Cobra por integración + suscripción mensual de soporte.'
  }
  if (count(text, HEALTH_KEYWORDS) > 0) {
    return 'Contacta directamente con 5 clínicas de tu ciudad. Ofrece 60 días gratis a cambio de feedback. El sector salud paga bien si reduces carga administrativa — enfoca el pitch en eso.'
  }
  if (count(text, LEGAL_KEYWORDS) > 0) {
    return 'El sector legal es conservador: necesita referencia de confianza. Busca un primer cliente conocido, crea un caso de éxito documentado y úsalo para vender al resto. Precio premium justificado.'
  }
  if (count(text, EDUCATION_KEYWORDS) > 0) {
    return 'Lanza un MVP como curso cohort (grupo reducido, interacción directa). Valida el contenido antes de automatizar. Una vez validado, convierte en producto asíncrono escalable.'
  }
  if (text.includes('saas') || text.includes('plataforma')) {
    return `Lanza un MVP en ${difficulty === 'low' ? '2–3 semanas' : difficulty === 'medium' ? '4–6 semanas' : '2–3 meses'}. Empieza cobrando desde el día 1 aunque sea con factura manual. No construyas más hasta tener los primeros 5 pagos.`
  }
  if (revenuePotential === 'high') {
    return 'Valida la propuesta de valor con 5 conversaciones reales antes de construir nada. Si 3 de 5 personas dicen "¿cuándo puedo usarlo?", construye. Si no, ajusta el ángulo.'
  }
  return 'Define un problema muy específico para un perfil de cliente muy concreto. Cuanto más nicho, más fácil posicionar y menos competencia inicial. Empieza por el segmento más urgente.'
}

function buildFirstStep(text: string, recommendation: IdeaRecommendation): string {
  if (recommendation === 'execute_now') {
    if (count(text, CHATBOT_KEYWORDS) > 0) return 'Esta semana: crea un flujo demo funcional y compártelo con 3 negocios del sector para conseguir feedback real.'
    if (count(text, ECOMMERCE_KEYWORDS) > 0) return 'Esta semana: conecta una tienda de prueba con las primeras automatizaciones y documenta el proceso para replicarlo.'
    return 'Esta semana: escribe en una página el problema que resuelves, para quién, y cuánto cobrarías. Compártelo con 5 potenciales clientes y escucha.'
  }
  if (recommendation === 'validate_first') {
    return 'Antes de construir: realiza 5 entrevistas de 20 minutos con el perfil de cliente objetivo. Pregunta por el problema, no por la solución. Decide después.'
  }
  return 'Aparca esta idea por ahora. Añádela al banco de ideas y revísala en 30 días si el contexto ha cambiado o si aparece una señal de mercado que la reactive.'
}

function buildKeyRisks(text: string, difficulty: Difficulty, marketRelevance: MarketRelevance): string[] {
  const risks: string[] = []

  if (difficulty === 'high') risks.push('Riesgo técnico: la complejidad puede alargar el tiempo al mercado de forma impredecible')
  if (count(text, CHATBOT_KEYWORDS) > 0) risks.push('Riesgo de adopción: los clientes pueden abandonar el bot si el flujo no está muy bien diseñado')
  if (text.includes('ai') || text.includes('ia')) risks.push('Riesgo de costes: los modelos de IA (GPT, Claude) tienen coste variable que puede comerse el margen')
  if (count(text, HEALTH_KEYWORDS) > 0 || count(text, LEGAL_KEYWORDS) > 0) risks.push('Riesgo regulatorio: el sector requiere cumplimiento normativo que añade fricción y coste')
  if (marketRelevance === 'spain') risks.push('Riesgo de mercado: mercado español más pequeño — asegura que el ticket medio justifica el CAC')
  if (difficulty === 'low' && text.length < 50) risks.push('Riesgo de diferenciación: si es fácil de construir, hay más competencia — la ejecución y la distribución son la ventaja')

  // Always include at least 2 risks
  if (risks.length === 0) risks.push('Riesgo de distribución: el mayor problema no es construirlo sino conseguir los primeros clientes')
  if (risks.length === 1) risks.push('Riesgo de retención: asegura que el problema es recurrente — si el cliente lo resuelve una vez no vuelve')

  return risks.slice(0, 3)
}

function buildLocalRelevanceNote(text: string, marketRelevance: MarketRelevance): string {
  const isSpain = marketRelevance === 'spain' || marketRelevance === 'both'
  const isGlobal = marketRelevance === 'global' || marketRelevance === 'both'

  if (count(text, HEALTH_KEYWORDS) > 0 && isSpain) {
    return 'Alta relevancia en España: ~15.000 clínicas privadas, digitalización aún baja. Ticket medio B2B viable.'
  }
  if (count(text, CHATBOT_KEYWORDS) > 0 && isSpain) {
    return 'Mercado español en crecimiento: PYMEs adoptando WhatsApp Business masivamente. Ventana de oportunidad en los próximos 12–18 meses.'
  }
  if (count(text, LEGAL_KEYWORDS) > 0 && isSpain) {
    return 'Sector legal en España muy fragmentado (~60.000 despachos de abogados). Alto dolor con burocracia, bajo nivel de digitalización = oportunidad real.'
  }
  if (count(text, ECOMMERCE_KEYWORDS) > 0) {
    return 'E-commerce global: mercado de $6T. En España, más de 300.000 tiendas online activas con baja automatización.'
  }
  if (isGlobal && (text.includes('saas') || text.includes('api'))) {
    return 'Mercado global de SaaS: puedes llegar a cliente anglosajón desde España con coste de adquisición asimétrico. Ventaja competitiva real.'
  }
  if (isSpain) {
    return 'España: 47M de habitantes, 3M de PYMEs. La digitalización acelerada post-pandemia sigue generando demanda de soluciones asequibles.'
  }
  return 'Mercado global: mayor potencial pero más competencia. Clave encontrar un nicho específico donde puedas liderar antes de expandir.'
}

// ─── Main analyzer ────────────────────────────────────────────────────

export function analyzeIdea(title: string, description?: string): IdeaAnalysis {
  const text = `${title} ${description ?? ''}`.toLowerCase()

  // Revenue potential
  const revenueHigh = count(text, HIGH_REVENUE_KEYWORDS)
  const revenueMed = count(text, MEDIUM_REVENUE_KEYWORDS)
  const revenueScore = revenueHigh * 2 + revenueMed
  const revenuePotential: RevenuePotential = level(revenueScore, 'low', 'medium', 'high')

  // Difficulty
  const complexHigh = count(text, HIGH_COMPLEXITY_KEYWORDS)
  const complexMed = count(text, MEDIUM_COMPLEXITY_KEYWORDS)
  const complexScore = complexHigh * 2 + complexMed
  const difficulty: Difficulty = level(complexScore, 'low', 'medium', 'high')

  // Urgency
  const urgencyScore = count(text, URGENCY_KEYWORDS)
  const urgency: Urgency = level(urgencyScore, 'low', 'medium', 'high')

  // Market relevance
  const spainScore = count(text, SPAIN_MARKET_KEYWORDS)
  const globalScore = count(text, GLOBAL_MARKET_KEYWORDS)
  let marketRelevance: MarketRelevance = 'global'
  if (spainScore > 0 && globalScore > 0) marketRelevance = 'both'
  else if (spainScore > 0) marketRelevance = 'spain'

  // Build time (days) — difficulty + description detail bonus
  const difficultyDays: Record<Difficulty, number> = { low: 7, medium: 21, high: 60 }
  const baseTime = difficultyDays[difficulty]
  const descBonus = description && description.length > 100 ? 0.85 : 1.15
  const buildTime = Math.round(baseTime * descBonus)

  // Effort hours (buildTime × avg hours/day, accounting for complexity)
  const hoursPerDay = difficulty === 'high' ? 6 : difficulty === 'medium' ? 5 : 4
  const effortHours = buildTime * hoursPerDay

  // Viability score (0–100)
  const revenuePoints = { low: 10, medium: 25, high: 40 }[revenuePotential]
  const difficultyPoints = { low: 30, medium: 18, high: 5 }[difficulty]
  const urgencyPoints = { low: 0, medium: 10, high: 20 }[urgency]
  const descriptionPoints = description && description.length > 50 ? 10 : 0
  const viabilityScore = Math.min(100, revenuePoints + difficultyPoints + urgencyPoints + descriptionPoints)

  // Recommendation
  let recommendation: IdeaRecommendation = 'low_priority'
  if (viabilityScore >= 60 && urgency !== 'low') {
    recommendation = 'execute_now'
  } else if (viabilityScore >= 35) {
    recommendation = 'validate_first'
  }

  // Auto-tags
  const tags: string[] = []
  if (revenuePotential === 'high') tags.push('alto ingreso')
  if (difficulty === 'low') tags.push('rápido')
  if (difficulty === 'high') tags.push('complejo')
  if (urgency === 'high') tags.push('urgente')
  if (marketRelevance === 'spain') tags.push('mercado ES')
  if (marketRelevance === 'global') tags.push('mercado global')
  if (text.includes('saas')) tags.push('SaaS')
  if (text.includes('ai') || text.includes('ia')) tags.push('IA')
  if (count(text, CHATBOT_KEYWORDS) > 0) tags.push('chatbot')
  if (text.includes('automatiz') || text.includes('automation')) tags.push('automatización')
  if (count(text, ECOMMERCE_KEYWORDS) > 0) tags.push('e-commerce')

  // V2: actionable fields
  const practicalApplication = buildPracticalApplication(text, difficulty, revenuePotential)
  const firstStep = buildFirstStep(text, recommendation)
  const keyRisks = buildKeyRisks(text, difficulty, marketRelevance)
  const localRelevanceNote = buildLocalRelevanceNote(text, marketRelevance)

  return {
    viabilityScore,
    difficulty,
    buildTime,
    revenuePotential,
    urgency,
    marketRelevance,
    recommendation,
    tags: Array.from(new Set(tags)).slice(0, 5),
    practicalApplication,
    firstStep,
    keyRisks,
    effortHours,
    localRelevanceNote,
  }
}
