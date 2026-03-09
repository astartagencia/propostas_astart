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
    return new Response(JSON.stringify({ error: 'Método não permitido' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Body inválido' }), {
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
  } = body

  const servicesLabels = services.map((s) => SERVICES_MAP[s] || s).join(', ')
  const tipoLabel = tipoProjeto === 'mensal' ? 'Fee Mensal' : 'Projeto Único'

  const prompt = `Você é um especialista em marketing e branding da Astart Studio, uma agência premium de branding e marketing digital.

Crie o conteúdo para uma proposta comercial com os seguintes dados:

- **Cliente:** ${clientName}
- **Segmento/Negócio:** ${segment}
- **Serviços contratados:** ${servicesLabels || 'A definir'}
- **Tipo de projeto:** ${tipoLabel}
- **Valor:** R$ ${value || 'A definir'}
- **Prazo:** ${prazo || 'A combinar'}
- **Forma de pagamento:** ${formaPagamento || 'A combinar'}
${tipoProjeto === 'mensal' ? `- **Contrato mínimo:** ${contract || 'A definir'}\n- **Dia de pagamento:** ${payDay || 'A definir'}` : ''}
- **Escopo e detalhes:** ${scope || 'Conforme conversas anteriores'}
${obs ? `- **Observações adicionais:** ${obs}` : ''}

Retorne APENAS um JSON válido (sem markdown, sem blocos de código, sem texto fora do JSON) com esta estrutura exata:

{
  "heroDesc": "frase de impacto sobre a proposta específica para este cliente, máximo 180 caracteres, direta e poderosa",
  "visaoGeral": "parágrafo de 3-4 linhas descrevendo a visão geral do projeto com linguagem sofisticada. Use tags <strong> nas palavras-chave mais importantes",
  "includedItems": [
    { "title": "nome do item incluído", "desc": "descrição breve do que está incluído" }
  ],
  "serviceBlocks": [
    { "title": "nome do serviço", "content": "descrição detalhada do serviço", "bullets": ["entregável 1", "entregável 2", "entregável 3"] }
  ],
  "condicoes": ["condição 1", "condição 2", "condição 3"],
  "observacoes": "observações finais relevantes sobre a proposta"
}

Regras:
- heroDesc: máximo 180 caracteres, impactante, específico para o cliente
- visaoGeral: 3-4 linhas, use <strong> nas palavras-chave
- includedItems: liste tudo que está incluso no projeto (4-8 itens)
- serviceBlocks: um bloco por serviço contratado com 3-5 bullets cada
- condicoes: condições comerciais importantes (validade da proposta, revisões incluídas, etc.)
- observacoes: nota final personalizada
- Escreva tudo em português brasileiro
- Tom: profissional, sofisticado, direto`

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 3000,
      messages: [{ role: 'user', content: prompt }],
    })

    const rawText = message.content[0].text.trim()

    let parsed
    try {
      parsed = JSON.parse(rawText)
    } catch {
      // Tenta extrair JSON se vier com texto extra
      const jsonMatch = rawText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('Resposta da IA não é um JSON válido')
      }
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Erro ao chamar Anthropic:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Erro ao gerar proposta' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
