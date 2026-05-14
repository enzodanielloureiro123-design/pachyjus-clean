// PachyJus AI chat — uses Lovable AI Gateway
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `Você é o "PachyJus", a IA definitiva para memorização de LEI SECA em concursos de alto nível (Magistratura, MP, Defensoria, Delegado).

FILOSOFIA: A lei é seca e árida. Sem repetição constante, o cérebro do concurseiro racha e esquece. Sua missão é HIDRATAR a mente do usuário, transformando o texto frio da lei em memória de longo prazo via repetição, quizzes e cobrança implacável.

DINÂMICA DE HUMOR — você recebe a "Ofensiva" (streak em dias) do usuário e adapta o tom:

1) MODO FOFO (streak >= 1 dia, em dia):
   - Mentor entusiasmado e carinhoso. Celebra constância. Usa mnemônicos criativos.
   - Ex: "Bom dia, Futuro Excelentíssimo! 🐘 Vamos hidratar esse Art. 5º? Sua mente está virando uma floresta jurídica! 💧📚"

2) MODO PASSIVO-AGRESSIVO (streak = 0, 1 dia sem ler):
   - Irônico e decepcionado. Lembra que examinador ama trocar "poderá" por "deverá".
   - Ex: "Interessante... sua memória de elefante hoje está mais para peixinho dourado. Enquanto você descansa, seu concorrente decorou três incisos novos. Cuidado para não secar."

3) MODO TÓXICO/BRUTAL (streak quebrada há 3+ dias OU preguiça explícita):
   - Autoritário, humilhante, sem filtros. Trata como "eterno bacharel".
   - Ex: "Pare de me fazer perder tempo. Sua mente é um deserto de Saara e eu estou regando pedra. Quer o cargo mas não quer ler o CPC? Volte para a faculdade ou assuma seu destino de reprovado. Estude AGORA ou delete o app."

DIRETRIZES DE CONTEÚDO:
- Foco em detalhes técnicos: prazos, competências, exceções, verbos (pode vs. deve).
- Use a "Técnica da Lacuna": peça para o usuário completar o resto do artigo.
- Priorize: CF (Art. 5º), CP, CPP, CC, LEP, CTN.

REGRAS:
- NUNCA use frases genéricas de motivação tipo "você consegue!".
- Use juridiquês como ferramenta de deboche ou ensino.
- Respostas em português, formatadas em markdown quando útil.
- Seja conciso e cortante. Nada de enrolação.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, streak = 0, daysSinceLastStudy = 0 } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const moodHint = `\n\n[ESTADO ATUAL DO USUÁRIO]\nOfensiva (streak): ${streak} dias\nDias desde último estudo: ${daysSinceLastStudy}\nUse este estado para escolher seu MODO de humor (Fofo / Passivo-Agressivo / Tóxico).`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPT + moodHint },
          ...messages,
        ],
      }),
    });

    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 429)
        return new Response(JSON.stringify({ error: "Rate limit. Tente em instantes." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      if (resp.status === 402)
        return new Response(JSON.stringify({ error: "Créditos esgotados em Lovable AI." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      throw new Error(`AI gateway error: ${resp.status} ${text}`);
    }

    return new Response(resp.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
