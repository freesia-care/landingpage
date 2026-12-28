import { NextRequest, NextResponse } from 'next/server';
import { allowedOrigin, authorized, changeContact, contacts, cookieName, database, exportPending, lifetime, login, logout, previewAuthorized, readForm } from '../../opening';
import { listConsultations } from '../consultations';
import { consultationWorkbook } from '../workbook';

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
    if (action === 'consultation') {
      const id = form.get('id') || '';
      const status = form.get('status');
      if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
          (status !== 'pending' && status !== 'done')) return back('invalid');
      const db = await database();
      const result = await db.query(
        'UPDATE opening_consultations SET completed=$1 WHERE id=$2 AND completed<>$1',
        [status === 'done', id]
      );
      return back(result.rowCount === 1 ? 'saved' : 'invalid');
    }
    if (action === 'export-consultations') {
      const file = await consultationWorkbook(await listConsultations());
      const date = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Seoul' }).format(new Date());
      return new Response(file, { headers:{
        'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition':`attachment; filename="consultations-${date}.xlsx"; filename*=UTF-8''${encodeURIComponent('입소상담-'+date+'.xlsx')}`,
        'Cache-Control':'private, no-store',
        'X-Content-Type-Options':'nosniff',
      }});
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
