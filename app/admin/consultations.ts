import { database } from '../opening.ts';

export const headers = ['성명', '성별', '생년월일', '보호자 연락처', '통화 희망', '장기요양등급', '거동', '식사', '질환', '접수 일시', '상담 완료'];

export type Consultation = {
  id: string;
  name: string;
  phone: string;
  received: string;
  completed: boolean;
  details: {
    callTime: string;
    birthDate: string;
    gender: string;
    grade: string;
    mobility: string;
    meal: string;
    diseases: string;
  };
};

export function formatPhone(phone: string) {
  return phone.replace(/^(02|0\d{2})(\d{3,4})(\d{4})$/, '$1-$2-$3');
}

export async function listConsultations() {
  const db = await database();
  return (await db.query<Consultation>(`
    SELECT id, name, phone, completed, details,
      to_char(created_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD HH24:MI') AS received
    FROM opening_consultations
    ORDER BY completed, details->>'callTime', created_at, id
  `)).rows;
}
