import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export const boards = {
  notice: '공지사항', plans: '월간계획표', newsletter: '프리지아 소식지',
  resources: '자료실', album: '프리지아 앨범', jobs: '채용공고',
} as const;
export type Board = keyof typeof boards;
export const isBoard = (value: string): value is Board => Object.hasOwn(boards, value);
export type Post = {
  id: string; board: Board; title: string; body: string; date: string;
  imageUrl: string; attachmentUrl: string; attachmentName: string;
};
export type Meal = {
  date: string; breakfast: string; morningSnack: string; lunch: string;
  afternoonSnack: string; dinner: string; nutrition: string;
};
export type Gender = 'male' | 'female';
type Waiting = {updatedAt: string; entries: {rank: number; name: string}[]};
export const mealLabels = {
  breakfast: '아침', morningSnack: '오전 간식', lunch: '점심', afternoonSnack: '오후 간식',
  dinner: '저녁', nutrition: '영양 정보',
} as const;
export const mealKeys = Object.keys(mealLabels) as (keyof typeof mealLabels)[];
export class InputError extends Error {}
export function validDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const time = Date.parse(v);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === v;
}

let database: DatabaseSync | undefined;
export function db() {
  if (database) return database;
  const dir = path.resolve(/* turbopackIgnore: true */ process.env.FREESIA_DATA_DIR || '.freesia-data');
  mkdirSync(dir, {recursive: true, mode: 0o700});
  const connection = new DatabaseSync(path.join(dir, 'content.sqlite'));
  connection.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS posts(
      id TEXT PRIMARY KEY, board TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, date TEXT NOT NULL,
      published INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1, image BLOB, imageType TEXT, attachment BLOB, attachmentName TEXT
    );
    CREATE INDEX IF NOT EXISTS posts_by_board ON posts(board,published,date DESC);
    CREATE TABLE IF NOT EXISTS meals(date TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS waiting(gender TEXT PRIMARY KEY, data TEXT NOT NULL, updatedAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS login_limits(bucket INTEGER PRIMARY KEY, attempts INTEGER NOT NULL);
  `);
  database = connection;
  return connection;
}
type EditablePost = Post & {published: number; version: number};
const postColumns = `id,board,title,body,date,published,version,COALESCE(attachmentName,'') AS attachmentName,
  CASE WHEN image IS NULL THEN '' ELSE '/staff/media/'||id||'/image?v='||version END AS imageUrl,
  CASE WHEN attachment IS NULL THEN '' ELSE '/staff/media/'||id||'/file?v='||version END AS attachmentUrl`;
export function listPosts(board: Board): Post[] {
  return db().prepare('SELECT '+postColumns+' FROM posts WHERE board=? AND published=1 ORDER BY date DESC,rowid DESC').all(board) as EditablePost[];
}
export function getPost(board: Board, id: string): Post | null {
  return db().prepare('SELECT '+postColumns+' FROM posts WHERE board=? AND id=? AND published=1').get(board,id) as EditablePost ?? null;
}
export function staffPosts(board: Board) {
  return db().prepare('SELECT '+postColumns+' FROM posts WHERE board=? ORDER BY date DESC,rowid DESC').all(board) as EditablePost[];
}
export function listMeals(start: string, end: string): Meal[] {
  return db().prepare('SELECT data FROM meals WHERE date BETWEEN ? AND ? ORDER BY date').all(start,end)
    .map(row => JSON.parse(String(row.data)) as Meal);
}
export function getMealVersion(date: string) {
  return Number(db().prepare('SELECT version FROM meals WHERE date=?').get(date)?.version ?? 0);
}
export function getWaiting(gender: Gender): Waiting {
  const row = db().prepare('SELECT data,updatedAt FROM waiting WHERE gender=?').get(gender);
  return row ? {updatedAt:String(row.updatedAt),entries:JSON.parse(String(row.data))} : {updatedAt:'',entries:[]};
}
export function field(form: FormData, key: string, max: number, required = false) {
  const raw = form.get(key);
  if (raw !== null && typeof raw !== 'string') throw new InputError('입력 형식을 확인해 주세요.');
  const value = (raw || '').trim();
  if (value.length > max || (required && !value)) throw new InputError('필수 항목과 입력 길이를 확인해 주세요.');
  return value;
}
async function fileValue(form: FormData, key: string, imageOnly: boolean) {
  const file = form.get(key);
  if (!file || (file instanceof File && file.size===0)) return null;
  if (!(file instanceof File) || file.size > 4*1024*1024) throw new InputError('파일은 각각 4MB 이하로 등록해 주세요.');
  const bytes = Buffer.from(await file.arrayBuffer());
  const signatures: [string,string][] = [['89504e470d0a1a0a','image/png'],['ffd8ff','image/jpeg'],['255044462d','application/pdf']];
  const mime = signatures.find(([hex]) => bytes.subarray(0,hex.length/2).equals(Buffer.from(hex,'hex')))?.[1];
  if (!mime || (imageOnly && !mime.startsWith('image/'))) throw new InputError('이미지는 JPG·PNG, 첨부는 PDF·JPG·PNG 파일을 사용해 주세요.');
  return {bytes,mime,name:path.basename(file.name).replace(/[\x00-\x1f\x7f]/g,'').slice(0,180) || '첨부파일'};
}
export async function savePost(form: FormData) {
  const board = field(form,'board',20,true);
  if (!isBoard(board)) throw new InputError('게시판을 선택해 주세요.');
  const title = field(form,'title',160,true);
  const body = field(form,'body',20000,true);
  const date = field(form,'date',10,true);
  if (!validDate(date)) throw new InputError('게시 일자를 확인해 주세요.');
  const image = await fileValue(form,'image',true);
  const file = await fileValue(form,'attachment',false);
  const id = field(form,'id',64);
  const published = form.get('published')==='yes' ? 1 : 0;
  if (!id) {
    const newId = randomUUID();
    db().prepare('INSERT INTO posts(id,board,title,body,date,published,image,imageType,attachment,attachmentName) VALUES(?,?,?,?,?,?,?,?,?,?)')
      .run(newId,board,title,body,date,published,image?.bytes??null,image?.mime??null,file?.bytes??null,file?.name??'');
    return {board,id:newId};
  }
  const result = db().prepare(`UPDATE posts SET title=?,body=?,date=?,published=?,version=version+1,
    image=COALESCE(?,image),imageType=COALESCE(?,imageType),attachment=COALESCE(?,attachment),
    attachmentName=COALESCE(?,attachmentName) WHERE id=? AND board=? AND version=?`)
    .run(title,body,date,published,image?.bytes??null,image?.mime??null,file?.bytes??null,file?.name??null,id,board,Number(form.get('version')));
  if (!result.changes) throw new InputError('다른 변경이 있습니다. 최신 내용을 다시 열어 주세요.');
  return {board,id};
}
export function getMedia(id: string, kind: string) {
  const cols = kind==='image' ? 'image AS bytes,imageType AS type' : 'attachment AS bytes,attachmentName AS name';
  return db().prepare('SELECT '+cols+' FROM posts WHERE id=? AND published=1').get(id);
}
export function saveMeal(form: FormData) {
  const date = field(form,'date',10,true);
  if (!validDate(date)) throw new InputError('식단 일자를 확인해 주세요.');
  const meal = {date} as Meal;
  for (const key of mealKeys) meal[key] = field(form,key,600);
  if (!mealKeys.some(key => meal[key])) throw new InputError('식단을 한 항목 이상 입력해 주세요.');
  const version = Number(form.get('version'));
  const values = JSON.stringify(meal);
  const result = version===0
    ? db().prepare('INSERT INTO meals(date,data,version) VALUES(?,?,1) ON CONFLICT DO NOTHING').run(date,values)
    : db().prepare('UPDATE meals SET data=?,version=version+1 WHERE date=? AND version=?').run(values,date,version);
  if (!result.changes) throw new InputError('선택한 날짜의 식단을 먼저 불러온 뒤 수정해 주세요.');
  return date;
}
export function saveWaiting(form: FormData) {
  const gender = field(form,'gender',6,true);
  if (gender!=='male' && gender!=='female') throw new InputError('명단 구분을 확인해 주세요.');
  const lines = field(form,'names',10000).split(/\r?\n/).map(n=>n.trim()).filter(Boolean);
  if (lines.length>500) throw new InputError('한 명단은 500명까지 입력할 수 있습니다.');
  const entries = lines.map((name,i)=>{
    if (!/^[가-힣A-Za-z*· ]{2,30}$/.test(name)) throw new InputError('한 줄에 이름 하나씩 입력해 주세요.');
    const masked = name.length===2 ? name[0]+'*' : name[0]+'*'.repeat(name.length-2)+name.at(-1);
    return {rank:i+1,name:masked};
  });
  const previous = field(form,'updatedAt',64);
  const updatedAt = new Date().toISOString();
  const result = previous
    ? db().prepare('UPDATE waiting SET data=?,updatedAt=? WHERE gender=? AND updatedAt=?').run(JSON.stringify(entries),updatedAt,gender,previous)
    : db().prepare('INSERT INTO waiting(gender,data,updatedAt) VALUES(?,?,?) ON CONFLICT DO NOTHING').run(gender,JSON.stringify(entries),updatedAt);
  if (!result.changes) throw new InputError('명단이 갱신됐습니다. 최신 명단을 다시 열어 주세요.');
  return gender;
}
