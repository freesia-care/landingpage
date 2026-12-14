import { NextRequest, NextResponse } from 'next/server';
import { allowedOrigin, authorized, changeContact, contacts, cookieName, exportPending, lifetime, login, logout, previewAuthorized, readForm } from '../../opening';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  if (!allowedOrigin(request)) return new Response(null, {status:403});
  const origin = request.headers.get('origin')!;
  const back = (result:string) => NextResponse.redirect(new URL('/admin?result=' + result,origin),303);
  const cookie = { httpOnly:true, secure:origin.startsWith('https:'), sameSite:'strict' as const, path:'/admin' };
  try {
    const form = await readForm(request);
    if (!form) return new Response(null,{status:400});
    const action = form.get('action') || '';
    if (action === 'login') {
      const token = await login(form.get('password') || '');
      if (!token) return back('login');
      const response = back('welcome');
      response.cookies.set(cookieName,token,{...cookie,maxAge:lifetime});
      return response;
    }
    const token = request.cookies.get(cookieName)?.value;
    if (!token || !(await authorized(token) || (action === 'logout' && await previewAuthorized(token)))) {
      return new Response('다시 로그인해 주세요.',{status:401});
    }
    if (action === 'logout') {
      await logout(token);
      const response = back('logout');
      response.cookies.set(cookieName,'',{...cookie,maxAge:0});
      return response;
    }
    if (action === 'export') {
      return new Response(exportPending(await contacts()), { headers:{
        'Content-Type':'text/csv; charset=utf-8', 'Cache-Control':'private, no-store',
        'Content-Disposition':'attachment; filename="opening-pending.csv"',
        'X-Content-Type-Options':'nosniff',
      }});
    }
    return back(await changeContact(action,form.get('id') || '',form.get('confirmed') === 'yes') ? 'saved' : 'invalid');
  } catch {
    return back('unavailable');
  }
}
