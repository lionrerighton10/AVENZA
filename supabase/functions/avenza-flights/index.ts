// AVENZA flight search: returns real flights from Google Flights through SerpApi.
// Needs the secret SERPAPI_KEY. Never put that key in the website code.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': 'https://lionrerighton10.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { ...cors, 'Content-Type': 'application/json' } });
const CABINS: Record<string, string> = { economy: '1', 'premium economy': '2', business: '3', first: '4' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return reply({ error: 'Please sign in to search flights.' });

    const key = Deno.env.get('SERPAPI_KEY');
    if (!key) return reply({ error: 'Live flight times are not set up yet.' });

    const { from, to, depart, returnDate, travellers, cabin } = await req.json();
    const code = /^[A-Z]{3}$/, date = /^\d{4}-\d{2}-\d{2}$/;
    if (!code.test(from) || !code.test(to) || !date.test(depart) || (returnDate && !date.test(returnDate))) {
      return reply({ error: 'Check the airport codes and dates.' });
    }
    const params = new URLSearchParams({
      engine: 'google_flights', departure_id: from, arrival_id: to, outbound_date: depart,
      type: returnDate ? '1' : '2', adults: String(Math.min(9, Math.max(1, Number(travellers) || 1))),
      travel_class: CABINS[cabin] ?? '1', currency: 'USD', hl: 'en', api_key: key,
    });
    if (returnDate) params.set('return_date', returnDate);

    const res = await fetch('https://serpapi.com/search.json?' + params);
    const data = await res.json();
    if (!res.ok) {
      console.error('SerpApi error', res.status, data?.error);
      return reply({ error: 'Flight search is unavailable right now.' });
    }
    const flights = [...(data.best_flights ?? []), ...(data.other_flights ?? [])].slice(0, 8).map((f: any) => ({
      price: f.price ?? null,
      duration: f.total_duration,
      legs: f.flights.map((l: any) => ({
        airline: l.airline, number: l.flight_number,
        from: l.departure_airport.id, departs: l.departure_airport.time,
        to: l.arrival_airport.id, arrives: l.arrival_airport.time,
      })),
    }));
    return reply({ flights, link: data.search_metadata?.google_flights_url });
  } catch (error) {
    console.error(error);
    return reply({ error: 'Something went wrong. Please try again.' });
  }
});
