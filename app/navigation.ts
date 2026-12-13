export interface MenuItem {
  slug: string;
  label: string;
  tabs?: { slug: string; label: string }[];
}
export interface MenuGroup {
  slug: string;
  label: string;
  items: MenuItem[];
}
export const navigation: MenuGroup[] = [
  { slug: 'about', label: '요양원 소개', items: [
    { slug: 'greeting', label: '인사말' },
    { slug: 'institution', label: '기관 소개', tabs: [
      { slug: '', label: '운영 주체' }, { slug: 'profile', label: '기관 개요' }, { slug: 'history', label: '기관 연혁' },
    ] },
    { slug: 'vision', label: '미션과 비전', tabs: [
      { slug: '', label: '돌봄 철학' }, { slug: 'brand', label: '브랜드 소개' },
    ] },
    { slug: 'history', label: '요양원 연혁' }, { slug: 'facilities', label: '시설 둘러보기' },
    { slug: 'team', label: '조직 안내' }, { slug: 'directions', label: '오시는 길' },
  ] },
  { slug: 'admission', label: '입소 안내', items: [
    { slug: 'guide', label: '입소 절차' }, { slug: 'fees', label: '입소 비용' },
    { slug: 'waiting', label: '입소대기 현황', tabs: [
      { slug: '', label: '대기 안내' }, { slug: 'male', label: '남성 대기 현황' }, { slug: 'female', label: '여성 대기 현황' },
    ] }, { slug: 'consultation', label: '입소 상담' },
  ] },
  { slug: 'services', label: '돌봄 서비스', items: [
    { slug: 'care', label: '서비스 안내', tabs: [
      { slug: '', label: '생활 지원' }, { slug: 'nursing', label: '건강·재활 지원' }, { slug: 'welfare', label: '정서·복지 지원' },
    ] },
    { slug: 'programs', label: '특화 프로그램' }, { slug: 'daily', label: '하루 일과' },
    { slug: 'plans', label: '월간계획표' }, { slug: 'meals', label: '식단표' },
  ] },
  { slug: 'community', label: '봉사와 후원', items: [
    { slug: 'volunteer', label: '자원봉사 안내' }, { slug: 'donations', label: '후원 안내' },
  ] },
  { slug: 'news', label: '소식과 자료', items: [
    { slug: 'notice', label: '공지사항' }, { slug: 'newsletter', label: '프리지아 소식지' },
    { slug: 'visit', label: '기관 견학' }, { slug: 'resources', label: '자료실' },
    { slug: 'album', label: '프리지아 앨범' }, { slug: 'jobs', label: '채용공고' },
    { slug: 'rights', label: '노인인권·학대 예방' },
  ] },
];
export const utilityNavigation: MenuGroup = { slug: 'info', label: '이용 안내', items: [
  { slug: 'privacy', label: '개인정보 처리방침' }, { slug: 'terms', label: '이용약관' }, { slug: 'sitemap', label: '사이트맵' },
] };
export const allGroups = [...navigation, utilityNavigation];
