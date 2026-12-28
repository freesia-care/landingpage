export const genders = ['남성', '여성'];
export const grades = ['무', '1등급', '2등급', '3등급', '4등급', '5등급', '인지지원등급'];
export const mobilityOptions = ['스스로 거동', '일부도움', '완전도움'];
export const mealOptions = ['스스로 가능', '일부도움', '완전도움'];
export const callTimes = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
export const personalFields = '입소 대상자의 성명·성별·생년월일, 보호자 연락처, 통화 가능 날짜와 시간';
export const healthFields = '장기요양등급 유무와 등급, 질환, 거동 및 식사 보조 여부';

export function todayInKorea() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
}

export function availableCallTimes(date: string, now = Date.now()) {
  return callTimes.filter(time => Date.parse(`${date}T${time}:00+09:00`) > now);
}
