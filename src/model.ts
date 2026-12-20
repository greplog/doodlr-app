export type Institution = 'Daycare' | 'Preschool' | 'Coaching' | 'Art school' | 'Chess school';
export type AttendanceStatus = 'present' | 'absent';
export interface Child {
  id: string;
  name: string;
  age: number;
  group: string;
  guardian: string;
  contact: string;
  pickups: string[];
  planId: string;
  color: number;
}
export interface Attendance {
  childId: string;
  date: string;
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
  pickedUpBy?: string;
}
export interface FeePlan { id: string; name: string; amount: number }
export interface Payment { id: string; childId: string; month: string; amount: number; method: string; date: string }
export interface Notice { id: string; title: string; body: string; audience: string; date: string }
export interface Diary { id: string; childId: string; kind: 'Meal' | 'Nap' | 'Activity'; body: string; date: string }
export interface Demo {
  version: 1;
  institution: Institution;
  children: Child[];
  attendance: Attendance[];
  plans: FeePlan[];
  payments: Payment[];
  notices: Notice[];
  diary: Diary[];
}
export const STORAGE_KEY = 'doodlr-fictional-demo-v1';
export const institutions: Institution[] = ['Daycare', 'Preschool', 'Coaching', 'Art school', 'Chess school'];
export const localDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
export const monthKey = () => localDate().slice(0, 7);
export const money = (value: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2,
}).format(value);
export const uid = () => crypto.randomUUID();
export const isCare = (institution: Institution) => institution === 'Daycare' || institution === 'Preschool';
export const paidFor = (demo: Demo, childId: string, month = monthKey()) =>
  demo.payments.filter(p => p.childId === childId && p.month === month).reduce((sum, p) => sum + p.amount, 0);
export const dueFor = (demo: Demo, child: Child, month = monthKey()) =>
  Math.max(0, (demo.plans.find(p => p.id === child.planId)?.amount ?? 0) - paidFor(demo, child.id, month));
export const todayAttendance = (demo: Demo, childId: string) =>
  demo.attendance.find(a => a.childId === childId && a.date === localDate());
export const displayDate = (date: string) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const displayTime = (date: string) => new Date(date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export function seedDemo(): Demo {
  const date = localDate();
  const morning = `${date}T09:00:00`;
  const children: Child[] = [
    { id: 'c1', name: 'Aarav Mehta', age: 4, group: 'Sunflowers', guardian: 'Riya Mehta', contact: 'DEMO-001', pickups: ['Riya Mehta', 'Kabir Mehta'], planId: 'p1', color: 0 },
    { id: 'c2', name: 'Isha Rao', age: 3, group: 'Little acorns', guardian: 'Anita Rao', contact: 'DEMO-002', pickups: ['Anita Rao'], planId: 'p2', color: 1 },
    { id: 'c3', name: 'Noah Thomas', age: 4, group: 'Sunflowers', guardian: 'Maya Thomas', contact: 'DEMO-003', pickups: ['Maya Thomas', 'Eli Thomas'], planId: 'p1', color: 2 },
    { id: 'c4', name: 'Zoya Khan', age: 3, group: 'Little acorns', guardian: 'Sara Khan', contact: 'DEMO-004', pickups: ['Sara Khan'], planId: 'p2', color: 3 },
    { id: 'c5', name: 'Vihaan Patel', age: 5, group: 'Rainbow room', guardian: 'Dev Patel', contact: 'DEMO-005', pickups: ['Dev Patel', 'Nila Patel'], planId: 'p1', color: 4 },
    { id: 'c6', name: 'Mia D’Souza', age: 4, group: 'Sunflowers', guardian: 'Tara D’Souza', contact: 'DEMO-006', pickups: ['Tara D’Souza'], planId: 'p1', color: 1 },
    { id: 'c7', name: 'Arjun Sen', age: 5, group: 'Rainbow room', guardian: 'Leena Sen', contact: 'DEMO-007', pickups: ['Leena Sen'], planId: 'p1', color: 0 },
    { id: 'c8', name: 'Anaya Das', age: 3, group: 'Little acorns', guardian: 'Priya Das', contact: 'DEMO-008', pickups: ['Priya Das'], planId: 'p2', color: 3 },
  ];
  return {
    version: 1, institution: 'Daycare', children,
    plans: [{ id: 'p1', name: 'Full-day explorers', amount: 2400 }, { id: 'p2', name: 'Half-day dreamers', amount: 1800 }],
    attendance: children.slice(0, 5).map(c => ({ childId: c.id, date, status: 'present', checkIn: morning })),
    payments: [
      { id: 'DEMO-1001', childId: 'c1', month: monthKey(), amount: 2400, method: 'Cash', date: morning },
      { id: 'DEMO-1002', childId: 'c3', month: monthKey(), amount: 2400, method: 'UPI', date: morning },
      { id: 'DEMO-1003', childId: 'c5', month: monthKey(), amount: 1200, method: 'Cash', date: morning },
      { id: 'DEMO-1004', childId: 'c8', month: monthKey(), amount: 1800, method: 'Cash', date: morning },
    ],
    notices: [
      { id: 'n1', title: 'A little colour, a lot of joy', body: 'Our rainbow art morning is on Friday! Please send an old T-shirt for your little artist. All materials are provided.', audience: 'Everyone', date: morning },
      { id: 'n2', title: 'A gentle reminder for families', body: 'Please label water bottles and lunch boxes. It helps us return every little treasure to its home.', audience: 'Everyone', date: morning },
    ],
    diary: [
      { id: 'd1', childId: 'c1', kind: 'Meal', body: 'Enjoyed fruit and vegetable poha. A happy little lunch!', date: morning },
      { id: 'd2', childId: 'c2', kind: 'Activity', body: 'Built a wonderfully wobbly tower with friends.', date: morning },
    ],
  };
}

// Browser storage is untrusted: validate the shape and relationships before using it.
export function isDemo(value: unknown): value is Demo {
  if (!record(value) || value.version !== 1 || !institutions.includes(value.institution as Institution)) return false;
  const { children, attendance, plans, payments, notices, diary } = value;
  if (![children, attendance, plans, payments, notices, diary].every(Array.isArray)) return false;
  if (!Array.isArray(plans) || !plans.every(p => record(p) && text(p.id) && text(p.name) && amount(p.amount))) return false;
  if (!Array.isArray(children) || !children.every(c => record(c) && text(c.id) && text(c.name) && integer(c.age, 1, 18)
    && text(c.group) && text(c.guardian) && text(c.contact) && Array.isArray(c.pickups) && c.pickups.every(text)
    && plans.some(p => p.id === c.planId) && integer(c.color, 0, 4))) return false;
  const childExists = (id: unknown) => children.some(c => c.id === id);
  if (!Array.isArray(attendance) || !attendance.every(a => record(a) && childExists(a.childId) && dateOnly(a.date)
    && ['present', 'absent'].includes(String(a.status)) && optionalDate(a.checkIn) && optionalDate(a.checkOut)
    && (a.pickedUpBy === undefined || text(a.pickedUpBy))
    && (!a.checkOut || (a.checkIn && text(a.pickedUpBy) && a.status === 'present'))
    && (!a.checkIn || a.status === 'present'))) return false;
  if (!Array.isArray(payments) || !payments.every(p => record(p) && text(p.id) && childExists(p.childId)
    && typeof p.month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(p.month)
    && amount(p.amount) && p.amount > 0 && ['Cash', 'UPI', 'Bank transfer'].includes(String(p.method)) && timestamp(p.date))) return false;
  if (!Array.isArray(notices) || !notices.every(n => record(n) && text(n.id) && text(n.title) && text(n.body) && text(n.audience) && timestamp(n.date))) return false;
  if (!Array.isArray(diary) || !diary.every(d => record(d) && text(d.id) && childExists(d.childId)
    && ['Meal', 'Nap', 'Activity'].includes(String(d.kind)) && text(d.body) && timestamp(d.date))) return false;
  const idsUnique = (items: { id: string }[]) => new Set(items.map(item => item.id)).size === items.length;
  return idsUnique(children) && idsUnique(plans) && idsUnique(payments) && idsUnique(notices) && idsUnique(diary)
    && new Set(attendance.map(a => `${a.childId}:${a.date}`)).size === attendance.length;
}
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const amount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1000000
  && Math.abs(v * 100 - Math.round(v * 100)) < 0.000001;
const integer = (v: unknown, min: number, max: number) => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
const timestamp = (v: unknown): v is string => typeof v === 'string' && Number.isFinite(Date.parse(v));
const optionalDate = (v: unknown) => v === undefined || timestamp(v);
const dateOnly = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && timestamp(`${v}T00:00:00`);

export function loadDemo(): { demo: Demo; error: string; corrupt: boolean } {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { demo: seedDemo(), error: '', corrupt: false };
    const value: unknown = JSON.parse(saved);
    if (!isDemo(value)) throw new Error('The saved demo has an invalid format.');
    return { demo: value, error: '', corrupt: false };
  } catch (error) {
    return {
      demo: seedDemo(), corrupt: true,
      error: `Your local demo could not be loaded. ${error instanceof Error ? error.message : 'Browser storage is unavailable.'} Reset the demo to start again. Existing saved data has not been overwritten.`,
    };
  }
}
