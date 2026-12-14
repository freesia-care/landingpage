import { allowedOrigin, readForm, subscribe } from '../../opening.ts';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  let status = 403;
  if (allowedOrigin(request)) {
    try {
      const form = await readForm(request);
      status = form ? await subscribe(form) : 400;
    } catch {
      status = 503;
    }
  }
  return Response.json({ accepted: status === 200 }, { status, headers: { 'Cache-Control':'no-store' } });
}
