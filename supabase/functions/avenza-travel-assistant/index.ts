// AVENZA travel assistant: signed-in users chat with Claude.
// Needs the secret ANTHROPIC_API_KEY. Never put that key in the website code.
import { createClient } from 'npm:@supabase/supabase-js@2';

const MODEL = 'claude-sonnet-5-6'; // cheaper option: 'claude-haiku-5-5'

const SYSTEM = `You are AVENZA AI, the travel assistant inside the AVENZA app. You are an AI (Claude, made by Anthropic); say so if asked.
Help with destinations, itineraries, budgets, packing and travel safety. Many users travel from Kenya, but do not assume it.
Keep replies short and friendly. Write plain text without Markdown, because the chat shows it as is.
You cannot book, pay, or look up live prices, flights, weather or visa rules. Say so when it matters and point to official sources.
For emergencies, tell the person to contact local emergency services straight away.`;

const cors = {
  'Access-Control-Allow-Origin': 'https://lionrerighton10.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Errors are returned with status 200 so the app can show the message.
const reply = (body: Record<string, string>) =>
  new Response(JSON.stringify(body), { headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return reply({ error: 'Please sign in to use the assistant.' });

    const key = Deno.env.get('ANTHROPIC_API_KEY');
    if (!key) return reply({ error: 'The assistant is not set up yet.' });

    const body = await req.json();
    const messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter((m: any) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-16)
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? 2000 : 6000) }));
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length) return reply({ error: 'Type a message first.' });

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 4000, system: SYSTEM, messages }),
    });
    const data = await res.json();
    if (!res.ok) {
      console.error('Claude API error', res.status, data?.error);
      return reply({ error: 'The assistant is unavailable right now. Please try again shortly.' });
    }
    const answer = (data.content ?? []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('').trim();
    return reply(answer ? { answer } : { error: 'No answer came back. Please try rephrasing.' });
  } catch (error) {
    console.error(error);
    return reply({ error: 'Something went wrong. Please try again.' });
  }
});
