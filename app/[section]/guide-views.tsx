import Image from 'next/image';
import { notFound } from 'next/navigation';
import { allGroups } from '../navigation';
import { phoneHref, kakaoHref, site } from '../site';
import { getConsultationConfig } from '../consultation-config';
import ConsultationForm from '../consultation-form';

type Row = [string, string];
function Facts({ rows }: { rows: Row[] }) {
  return <dl className="sub-data">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
function Action({ to, children }: { to: string; children: React.ReactNode }) {
  return <a className="sub-action" href={to}>{children} <span aria-hidden="true">→</span></a>;
}
function Statement({ title, children }: {title:string;children?:React.ReactNode}) {
  return <><p className="sub-lead">{title}</p>{children}</>;
}
export function GuideView({ path }: { path:string }) {
  switch (path) {
    case 'about/greeting': return <Statement title="한 분의 익숙한 하루를 소중히 여기겠습니다.">
      <p>아침을 시작하는 시간, 좋아하는 음식, 가족과 나누는 이야기에는 한 사람의 삶이 담겨 있습니다. 프리지아 요양원은 그 일상을 살피며 개원을 준비하고 있습니다.</p><p>어르신과 보호자께서 입소를 천천히 준비하실 수 있도록, 결정된 소식을 이곳에서 전하겠습니다.</p><p className="sub-signature">프리지아 요양원 드림</p>
    </Statement>;
    case 'about/institution': return <Statement title="프리지아 요양원을 소개합니다."><p>프리지아는 충북 음성에서 개원을 준비하는 프리미엄 요양원입니다. 운영 주체와 기관의 자세한 정보는 개원 일정에 맞춰 안내할 예정입니다.</p></Statement>;
    case 'about/institution/profile': return <Facts rows={[['기관명','프리지아 요양원'],['운영 상태','개원 준비 중'],['소재지',site.address || '충청북도 음성군'],['대표 연락처',site.phone || '공개 준비 중']]}/>;
    case 'about/institution/history': return <Statement title="운영 기관의 발자취"><p>운영 주체의 설립과 주요 활동 이력은 확인된 자료를 바탕으로 게시할 예정입니다.</p></Statement>;
    case 'about/vision': return <Statement title="나의 하루가 나답게 이어지도록"><p>한 사람의 삶을 소중히, 가족의 마음을 따뜻하게. 프리지아가 중요하게 생각하는 네 가지 돌봄의 가치입니다.</p>
      <Facts rows={[['존엄','각자의 선택과 생활 습관을 존중합니다.'],['안심','보호자의 궁금한 점에 귀를 기울입니다.'],['전문성','어르신의 상태와 필요한 도움을 세심히 살핍니다.'],['따뜻함','낯선 하루에도 편안함을 느끼실 수 있도록 마음을 나눕니다.']]}/></Statement>;
    case 'about/vision/brand': return <><div className="sub-brand"><img src="/brand/FREESIA-Symbol.svg" alt="집 안에서 프리지아 꽃이 피어나는 심벌"/><strong>프리지아 요양원</strong></div><p>집의 윤곽 안에 노란 프리지아 꽃을 담았습니다. 새로 머무는 곳에서도 한 분 한 분의 개성이 피어나기를 바라는 마음입니다.</p><div className="sub-swatches">{[['포레스트 그린','#263522'],['프리지아 옐로우','#FFDF00']].map(([label,color])=><div key={color}><i style={{backgroundColor:color}}/>{label}<small>{color}</small></div>)}</div></>;
    case 'about/history': return <Statement title="개원을 준비하고 있습니다."><p>프리지아 요양원의 개원일과 주요 소식은 확정되는 대로 안내드리겠습니다.</p><Action to="/news/notice">공지사항 보기</Action></Statement>;
    case 'about/facilities': return <><figure className="sub-facility"><Image src="/freesia-lounge-ai-v1.png" alt="정원을 마주한 라운지 공간의 AI 예시" width={1200} height={675} sizes="(max-width: 800px) 92vw, 800px"/><figcaption>공간 예시 · AI 생성 이미지</figcaption></figure><p>현재 개원 준비 중이며, 실제 시설 사진과 층별 안내는 촬영을 마친 뒤 공개합니다.</p></>;
    case 'about/team': return <Statement title="어르신을 맞이할 팀을 준비하고 있습니다."><p>부서별 역할과 담당 업무는 조직 구성이 확정되면 이곳에 안내합니다.</p><Action to="/news/jobs">채용공고 보기</Action></Statement>;
    case 'about/directions': return <><Facts rows={[['주소',site.address || '충청북도 음성군 · 상세 주소는 개원 안내와 함께 공개합니다.'],['상담 시간',site.hours || '운영 시간 확정 후 안내합니다.']]}/>{site.address && <Action to={'https://map.naver.com/p/search/'+encodeURIComponent(site.address)}>지도에서 확인</Action>}<Action to="/news/visit">기관 견학 안내</Action></>;
    case 'admission/guide': return <Statement title="입소를 준비하는 가족을 위한 안내입니다."><ol className="sub-steps">
      <li><strong>입소 상담 확인</strong><p>상담 접수 여부와 공식 문의 경로를 확인해 주세요.</p></li>
      <li><strong>생활과 돌봄에 대해 이야기하기</strong><p>평소 생활 습관과 필요한 도움, 입소 희망 시기 등 상담할 내용을 준비해 주세요.</p></li>
      <li><strong>비용과 준비 서류 확인</strong><p>개원 일정과 기준이 확정되면 입소 비용, 준비물, 계약 절차를 안내합니다.</p></li>
    </ol><Action to="/admission/consultation">입소 상담 안내</Action></Statement>;
    case 'admission/fees': return <Statement title="프리지아의 입소 비용은 개원 전 확정해 안내합니다."><Facts rows={[['급여 본인부담금','등급과 적용 기준에 따른 금액을 안내할 예정입니다.'],['비급여 항목','식사·간식 등 실제 운영 항목과 단가를 함께 게시합니다.'],['월 예상 비용','적용일과 산정 일수를 명시해 안내합니다.']]}/><Action to="/admission/consultation">비용 상담 안내</Action></Statement>;
    case 'admission/consultation': return <>{(phoneHref || kakaoHref) && <div className="sub-contact-links">{phoneHref && <Action to={phoneHref}>{site.phone}</Action>}{kakaoHref && <Action to={kakaoHref}>카카오 채널 문의</Action>}</div>}<ConsultationForm config={getConsultationConfig()}/></>;
    case 'services/care': return <Statement title="익숙한 생활 습관을 존중하는 돌봄"><p>식사와 몸단장, 휴식처럼 매일 되풀이되는 일에서 각자에게 필요한 도움을 살피는 것이 프리지아가 준비하는 생활 지원의 방향입니다.</p><Action to="/services/daily">하루 일과 보기</Action></Statement>;
    case 'services/care/nursing': return <Statement title="몸과 마음의 작은 변화를 살핍니다."><p>입소를 검토할 때에는 평소 필요한 건강 관리와 이동 지원을 상담해 주세요. 간호·재활 서비스의 세부 범위와 제공 인력은 개원 준비를 마친 뒤 안내합니다.</p><Action to="/admission/consultation">입소 상담 안내</Action></Statement>;
    case 'services/care/welfare': return <Statement title="이야기를 나누고 함께하는 시간"><p>평소 좋아하시던 활동과 가족의 이야기를 바탕으로 편안히 참여할 수 있는 일상을 준비합니다. 운영이 확정된 활동은 월간계획표에서 확인할 수 있습니다.</p><Action to="/services/plans">월간계획표 보기</Action></Statement>;
    case 'services/programs': return <Statement title="특화 프로그램을 준비하고 있습니다."><p>활동 내용과 참여 방법, 운영 일정이 정해지면 월간계획표에 함께 안내하겠습니다.</p><Action to="/services/plans">월간계획표 보기</Action></Statement>;
    case 'services/daily': return <Statement title="프리지아에서 보내는 하루"><p>식사와 휴식, 돌봄 활동의 시간표는 개원 후 실제 일과에 맞춰 안내합니다.</p><div className="sub-contact-links"><Action to="/services/meals">식단표 보기</Action><Action to="/services/plans">월간계획표 보기</Action></div></Statement>;
    case 'community/volunteer': return <Statement title="어르신의 하루에 함께해 주세요."><p>개인·단체 자원봉사 모집은 개원 후 운영 일정에 맞춰 안내합니다. 모집 공지에서 활동 내용과 신청 방법을 확인해 주세요.</p><Action to="/news/notice">모집 공지 확인</Action></Statement>;
    case 'community/donations': return <Statement title="후원 참여 안내를 준비하고 있습니다."><p>물품이나 정기 후원을 희망하는 분들이 참여할 수 있도록, 접수 가능한 항목과 기관의 공식 문의처를 안내하겠습니다.</p></Statement>;
    case 'news/visit': return <Statement title="방문 전 견학 가능 일정을 확인해 주세요."><p>시설은 개원 준비 중입니다. 견학 접수 시작 시 방문 시간과 인원, 예약 방법을 공지하겠습니다.</p><div className="sub-contact-links"><Action to="/about/facilities">시설 둘러보기</Action><Action to="/news/notice">공지사항 보기</Action></div></Statement>;
    case 'news/rights': return <Statement title="어르신의 의사와 사생활을 존중합니다."><Facts rows={[['자기결정','돌봄과 일상 활동에서 어르신의 의사를 먼저 확인합니다.'],['사생활','개인 공간과 신체, 개인에 관한 이야기를 소중히 다룹니다.'],['의견 전달','불편한 상황을 겪거나 목격했다면 마음 놓고 도움을 요청할 수 있어야 합니다.']]}/><p>기관 내 고충 접수 담당자와 처리 절차는 개원 안내와 함께 공개합니다.</p></Statement>;
    case 'info/privacy': {
      const config = getConsultationConfig();
      return <><h2>온라인 입소 상담</h2><p>{config.enabled ? '전화 상담 요청을 접수하면 아래의 내용으로 신청 정보를 처리합니다.' : '현재 온라인 상담 접수가 열리기 전이며 상담 폼에서는 정보를 입력하거나 제출할 수 없습니다.'}</p><Facts rows={[['상담 신청 항목','이름, 전화번호, 수집·이용 동의'],['이용 목적','보호자가 요청한 입소 상담에 대한 연락'],['처리 주체',config.controller || '접수 시작 시 안내'],['보유 기간',config.retention || '접수 시작 시 안내']]}/><p>대기 현황에는 공개용으로 가린 성명과 대기번호가 표시됩니다. 기관의 공식 개인정보 처리방침과 연락처는 확정 후 게시합니다.</p></>;
    }
    case 'info/terms': return <Statement title="홈페이지 이용 안내"><p>홈페이지에서 기관 안내와 공개 게시물을 열람할 수 있습니다. 게시된 식단과 입소대기 현황은 표시된 날짜 또는 갱신 시점을 기준으로 확인해 주세요.</p><p>온라인 상담은 접수 운영 기간에 이용할 수 있습니다. 기관의 정식 이용약관은 확정 후 게시합니다.</p></Statement>;
    case 'info/sitemap': return <div className="sub-map">{allGroups.map(group=><section key={group.slug}><h2>{group.label}</h2><ul>{group.items.map(item=><li key={item.slug}><a href={'/'+group.slug+'/'+item.slug}>{item.label}</a>{item.tabs && <ul>{item.tabs.filter(t=>t.slug).map(t=><li key={t.slug}><a href={'/'+group.slug+'/'+item.slug+'/'+t.slug}>{t.label}</a></li>)}</ul>}</li>)}</ul></section>)}</div>;
    default: notFound();
  }
}
