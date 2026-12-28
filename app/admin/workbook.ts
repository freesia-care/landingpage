import writeExcelFile, { type Row } from 'write-excel-file/node';
import { type Consultation, formatPhone, headers } from './consultations.ts';

export function consultationWorkbook(rows: Consultation[]) {
  const title: Row = headers.map(value => ({
    value, fontWeight: 'bold', backgroundColor: '#263522', color: '#FFFFFF', height: 26,
  }));
  const data = rows.map(({ name, phone, received, completed, details }): Row => [
    name, details.gender, details.birthDate, formatPhone(phone), details.callTime,
    details.grade, details.mobility, details.meal, details.diseases, received, completed ? '완료' : '대기',
  ].map(value => ({ type: String, value, wrap: true, alignVertical: 'center' })));

  return writeExcelFile([title, ...data], {
    sheet: '입소상담 신청', stickyRowsCount: 1,
    columns: [20, 9, 16, 20, 14, 18, 16, 16, 48, 23, 14].map(width => ({ width })),
  }).toArrayBuffer();
}
