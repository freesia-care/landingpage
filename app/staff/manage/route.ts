import { NextRequest, NextResponse } from 'next/server';
import { field, InputError, saveMeal, savePost, saveWaiting } from '../../cms';
import { isStaff, logIn, logOut, sessionCookie, sessionSeconds } from '../session';

export const runtime = 'nodejs';
const maxBody = 9 * 1024 * 1024;
async function readForm(request: Request, limit: number) {
  if (!request.body || Number(request.headers.get('content-length')) > limit) throw new InputError('요청 용량을 확인해 주세요.');
  const reader = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let bytes = 0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > limit) {
      await reader.cancel();
      throw new InputError('요청 용량을 확인해 주세요.');
    }
    chunks.push(new Uint8Array(value));
  }
  return new Response(new Blob(chunks),{headers:{'content-type':request.headers.get('content-type') || ''}}).formData();
}
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host || ![`https://${host}`,`http://${host}`].includes(origin)) {
    return new Response('요청 출처를 확인해 주세요.',{status:403});
  }
  const token = request.cookies.get(sessionCookie)?.value;
  const authenticated = isStaff(token);
  function back(params: Record<string,string> = {}) {
    const url = new URL('/staff',origin!);
    for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
    return NextResponse.redirect(url,303);
  }
  let context: Record<string,string> = {};
  try {
    const form = await readForm(request,authenticated ? maxBody : 4096);
    const action = field(form,'action',20,true);
    if (action==='login') {
      const session = logIn(field(form,'password',500,true));
      if (!session) return back({error:'비밀번호 또는 로그인 시도 횟수를 확인해 주세요.'});
      const res = back();
      res.cookies.set(sessionCookie,session,{httpOnly:true,sameSite:'strict',path:'/staff',maxAge:sessionSeconds,secure:origin.startsWith('https:')});
      return res;
    }
    if (!authenticated || !token) return new Response('직원 로그인이 필요합니다.',{status:401});
    if (action==='logout') {
      logOut(token);
      const res = back();
      res.cookies.set(sessionCookie,'',{path:'/staff',maxAge:0});
      return res;
    }
    if (action==='post') {
      context={tab:field(form,'board',20),edit:field(form,'id',64)};
      const {board,id}=await savePost(form);
      return back({tab:board,edit:id,saved:'1'});
    }
    if (action==='meal') {
      context={tab:'meals',date:field(form,'date',10)};
      return back({tab:'meals',date:saveMeal(form),saved:'1'});
    }
    if (action==='waiting') {
      context={tab:'waiting',gender:field(form,'gender',6)};
      return back({tab:'waiting',gender:saveWaiting(form),saved:'1'});
    }
    return new Response('지원하지 않는 작업입니다.',{status:400});
  } catch (error) {
    if (error instanceof InputError) return back({...context,error:error.message});
    if (error instanceof TypeError) return new Response('입력 형식을 확인해 주세요.',{status:400});
    throw error;
  }
}
