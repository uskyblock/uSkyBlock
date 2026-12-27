import { searchIndex } from '../data/search.js';

export function GET() {
  return new Response(JSON.stringify(searchIndex), { headers: { 'Content-Type': 'application/json' } });
}
