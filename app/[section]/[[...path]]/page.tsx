import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { allGroups } from '../../navigation';
import { isPublic } from '../../site';
import { getPost, type Board } from '../../cms';
import { BoardView, MealsView, WaitingView } from '../data-views';
import { GuideView } from '../guide-views';
import '../../subpages.css';

export const dynamic = 'force-dynamic';
const boards = new Map<string, Board>([
  ['news/notice','notice'], ['news/newsletter','newsletter'], ['news/album','album'],
  ['news/resources','resources'], ['news/jobs','jobs'], ['services/plans','plans'],
]);
type Params = { section:string; path?:string[] };
type Props = { params:Promise<Params>; searchParams:Promise<Record<string,string|string[]|undefined>> };
function getRoute({ section, path=[] }:Params) {
  const group = allGroups.find(group=>group.slug===section);
  if (!group) notFound();
  if (!path.length) redirect('/'+section+'/'+group.items[0].slug);
  const [slug,detail] = path;
  const item = group.items.find(item=>item.slug===slug);
  if (!item || path.length>2) notFound();
  const key=section+'/'+slug;
  const board=boards.get(key);
  const tab=item.tabs?.find(tab=>tab.slug===(detail || ''));
  if (detail && !board && !tab) notFound();
  return {group,item,key,detail,board,tab,base:'/'+key};
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {base,item,detail,board,tab}=getRoute(await params);
  const title=detail && board ? getPost(board,detail)?.title : tab?.label || item.label;
  return {title:(title || item.label)+' | 프리지아 요양원',alternates:isPublic ? {canonical:base+(detail?'/'+detail:'')} : undefined};
}
export default async function PublicPage({ params,searchParams }:Props) {
  const {group,item,key,base,detail,board,tab}=getRoute(await params);
  const query = await searchParams;
  return <main className="sub-page" id="main">
    <header className="sub-mast"><div className="sub-width"><nav className="sub-crumbs" aria-label="현재 위치"><a href="/">홈</a><span aria-hidden="true">/</span><a href={'/'+group.slug+'/'+group.items[0].slug}>{group.label}</a><span aria-hidden="true">/</span><span>{item.label}</span></nav><h1>{item.label}</h1></div></header>
    <div className="sub-layout sub-width"><aside className="sub-aside"><h2>{group.label}</h2><nav aria-label={group.label+' 메뉴'}>{group.items.map(entry=><a key={entry.slug} aria-current={entry.slug===item.slug?'page':undefined} href={'/'+group.slug+'/'+entry.slug}>{entry.label}<span aria-hidden="true">›</span></a>)}</nav></aside>
      <div className="sub-content">{item.tabs && <nav className="sub-tabs" aria-label={item.label+' 세부 메뉴'}>{item.tabs.map(entry=><a key={entry.slug} aria-current={tab===entry?'page':undefined} href={base+(entry.slug?'/'+entry.slug:'')}>{entry.label}</a>)}</nav>}
        {board ? <BoardView board={board} base={base} detail={detail} query={query}/> : key==='services/meals' ? <MealsView query={query}/> : key==='admission/waiting' ? <WaitingView gender={detail}/> : <GuideView path={key+(detail?'/'+detail:'')}/>}
      </div>
    </div>
  </main>;
}
