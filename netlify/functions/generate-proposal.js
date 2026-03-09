import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SERVICES_MAP = {
  social: 'Gestão de Redes Sociais',
  traffic: 'Tráfego Pago (Meta Ads / Google Ads)',
  av: 'Captação Audiovisual',
  branding: 'Identidade Visual / Branding',
  sites: 'Sites / Landing Pages',
}

export default async function handler(req, context) {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const {
    client: clientName,
    segment,
    services = [],
    scope,
    value,
    tipoProjeto,
    formaPagamento,
    prazo,
    contract,
    payDay,
    obs,
    direcionamentos = {},
  } = body

  const serviceLabels = services.map((s) => SERVICES_MAP[s] || s).join(', ')
  const tipoLabel = tipoProjeto === 'mensal' ? 'Fee Mensal' : 'Projeto Único'

  let paymentInfo = `Forma de pagamento: ${formaPagamento || 'A combinar'}`
  if (tipoProjeto === 'mensal') {
    paymentInfo += `\nContrato mínimo: ${contract || 'A combinar'}`
    paymentInfo += `\nDia de vencimento: ${payDay || 'A combinar'}`
  }

  const prompt = `Você é um redator especialista em propostas comerciais para agências de marketing e branding. Crie o conteúdo de uma proposta comercial profissional e persuasiva para o seguinte briefing:

CLIENTE: ${clientName}
SEGMENTO/NEGÓCIO: ${segment}
SERVIÇOS CONTRATADOS: ${serviceLabels}
TIPO DE PROJETO: ${tipoLabel}
VALOR DO INVESTIMENTO: R$ ${value}
PRAZO: ${prazo || 'A combinar'}
${paymentInfo}
ESCOPO/DETALHES: ${scope || 'Não informado'}
OBSERVAÇÕES ADICIONAIS: ${obs || 'Nenhuma'}

Retorne APENAS um JSON válido (sem markdown, sem texto antes ou depois) com exatamente esta estrutura:

{
  "heroDesc": "frase de impacto sobre a proposta (máx 180 chars, focada no resultado para o cliente)",
  "visaoGeral": "parágrafo de 3-4 linhas apresentando a proposta de valor, use tags <strong> nas palavras-chave mais importantes",
  "includedItems": [
    { "title": "título do item incluso", "desc": "descrição breve do que está incluso" }
  ],
  "serviceBlocks": [
    {
      "title": "nome do serviço",
      "content": "descrição do serviço e sua importância para o cliente",
      "bullets": ["entregável 1", "entregável 2", "entregável 3"]
    }
  ],
  "condicoes": ["condição comercial 1", "condição comercial 2"],
  "observacoes": "observações finais e próximos passos"
}

Regras:
- heroDesc: frase curta, impactante, focada no RESULTADO que o cliente terá
- visaoGeral: texto contextualizado para o segmento "${segment}", mencione os serviços
- includedItems: liste de 4 a 6 itens que estão inclusos na proposta
- serviceBlocks: crie um bloco para CADA serviço em "${serviceLabels}" — cada bloco com 3 a 5 bullets de entregáveis concretos
- condicoes: de 3 a 5 condições comerciais (validade da proposta, forma de pagamento, etc.)
- observacoes: parágrafo de encerramento amigável e profissional

Retorne APENAS o JSON, sem nenhum texto adicional.`

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 3000,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].text.trim()
    // Remove potential markdown code fences
    const jsonText = raw.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()
    const parsed = JSON.parse(jsonText)

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Error generating proposal:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Erro ao gerar proposta' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
}
