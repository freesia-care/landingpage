import { getMedia } from '../../../../cms';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_: Request,{params}:{params:Promise<{id:string;kind:string}>}) {
  const {id,kind} = await params;
  if (kind!=='image' && kind!=='file') return new Response(null,{status:404});
  const media = getMedia(id,kind);
  if (!(media?.bytes instanceof Uint8Array)) return new Response(null,{status:404});
  const headers = new Headers({'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; sandbox"});
  if (kind==='image') headers.set('Content-Type',String(media.type));
  else {
    headers.set('Content-Type','application/octet-stream');
    headers.set('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(String(media.name)));
  }
  return new Response(new Uint8Array(media.bytes),{headers});
}
