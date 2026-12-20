import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDownToLine, ArrowRight, Bell, BookOpen, Check, ChevronRight, ClipboardCheck,
  Clock3, CreditCard, Flower2, Heart, LayoutDashboard, Leaf, LogOut, Megaphone,
  Plus, RotateCcw, Search, ShieldCheck, Sparkles, Sprout, Sun, Users, X,
  type LucideIcon,
} from 'lucide-react';
import {
  type Child, type Diary, type FeePlan, type Payment, type Institution,
  displayDate, displayTime, dueFor, institutions, isCare, loadDemo, localDate,
  money, monthKey, paidFor, seedDemo, STORAGE_KEY, todayAttendance, uid,
} from './model';

type Page = 'Dashboard' | 'Children' | 'Attendance' | 'Fees' | 'Notice board' | 'Care diary';
type Modal =
  | { kind: 'child'; child?: Child }
  | { kind: 'payment'; child: Child }
  | { kind: 'pickup'; child: Child }
  | { kind: 'receipt'; payment: Payment }
  | { kind: 'notice' }
  | { kind: 'diary' }
  | { kind: 'plan'; plan?: FeePlan }
  | { kind: 'reset' }
  | { kind: 'about' };
const navigation: { page: Page; icon: LucideIcon }[] = [
  { page: 'Dashboard', icon: LayoutDashboard },
  { page: 'Children', icon: Users },
  { page: 'Attendance', icon: ClipboardCheck },
  { page: 'Fees', icon: CreditCard },
  { page: 'Notice board', icon: Megaphone },
  { page: 'Care diary', icon: BookOpen },
];
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map(n => n[0]).join('');
const field = (form: FormData, name: string) => String(form.get(name) ?? '').trim();
const monthLabel = () => new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

function Avatar({ child }: { child: Child }) {
  return <span className={`avatar color-${child.color}`} aria-hidden="true">{initials(child.name)}</span>;
}

function StoryGarden() {
  return <svg className="story-garden" viewBox="0 0 450 260" fill="none" role="img" aria-label="Original Doodlr characters growing a little garden">
    <path d="M35 219c53-68 108-69 166-50 88-70 165-44 223 51" fill="#E9DCC3" />
    <path d="M0 239c76-48 116-30 182-21 102-51 188-27 268 24v18H0" fill="#D4DDBA" />
    <circle cx="347" cy="57" r="32" fill="#F6BF5A" />
    <path d="M347 13V4m0 106v-9m44-44h10m-108 0h10m76-32 7-7m-78 78 7-7m64 0 7 7m-78-78 7 7" stroke="#DEA946" strokeWidth="3" strokeLinecap="round" />
    <path d="M53 65c-5-15 12-27 25-18 6-24 41-22 43-1 22-6 29 24 12 28H62c-7 0-12-4-9-9" fill="#FFFCF5" />
    <path d="M222 51c-4-11 8-20 18-13 4-17 29-16 31-1 16-4 21 17 8 20h-50c-5 0-9-3-7-6" fill="#FFFCF5" />
    <ellipse cx="150" cy="230" rx="53" ry="9" fill="#B6C69D" />
    <path d="M111 127c-2-28 14-58 39-58s42 30 39 58l-7 79c-2 25-63 25-65 0z" fill="#9F91D6" />
    <path d="M131 80c-20-17-31-5-22 6m65-6c20-17 31-5 22 6" stroke="#9F91D6" strokeWidth="12" strokeLinecap="round" />
    <path d="M119 158c-18 8-26 3-31-12m98 11c16-1 24-15 24-26" stroke="#9F91D6" strokeWidth="13" strokeLinecap="round" />
    <circle cx="136" cy="125" r="4" fill="#443A62" /><circle cx="166" cy="125" r="4" fill="#443A62" />
    <path d="M143 140q8 9 16 0" stroke="#443A62" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="125" cy="137" rx="8" ry="5" fill="#C7ACDF" /><ellipse cx="177" cy="137" rx="8" ry="5" fill="#C7ACDF" />
    <path d="M133 213v16m34-16v16" stroke="#7767B2" strokeWidth="10" strokeLinecap="round" />
    <path d="M125 162q26-16 52 0v34q-26 12-52 0z" fill="#F7EACE" />
    <path d="M149 189v-15m0 8c-14 0-14-13 0-9m0 4c14 0 14-13 0-8" stroke="#788E58" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="287" cy="230" rx="41" ry="8" fill="#B6C69D" />
    <path d="M260 139c-13-54 3-69 13-13 12-56 31-36 15 13" fill="#EAA572" />
    <path d="M251 169c0-43 62-43 62 0v38c0 28-62 28-62 0z" fill="#EAA572" />
    <path d="M255 187c-17-3-23-12-25-21m79 20c18 9 23 5 26-3" stroke="#EAA572" strokeWidth="10" strokeLinecap="round" />
    <circle cx="270" cy="164" r="3" fill="#63452F" /><circle cx="293" cy="164" r="3" fill="#63452F" />
    <path d="m279 176 3 3 3-3m-10 9q7 7 14 0" stroke="#63452F" strokeWidth="2" strokeLinecap="round" />
    <path d="M268 217v12m28-12v12" stroke="#C78151" strokeWidth="9" strokeLinecap="round" />
    <path d="M272 196h22l-4 16h-14z" fill="#FAE6BC" /><path d="M283 196v-14m0 8c-13-1-12-12 0-8m0 4c12-1 12-12 0-8" stroke="#718956" strokeWidth="3" strokeLinecap="round" />
    <path d="M64 231v-35m0 19c-25-2-24-24 0-15m0 7c23-1 23-24 0-15m318 39v-35m0 19c-25-2-24-24 0-15m0 7c23-1 23-24 0-15" stroke="#7C9762" strokeWidth="4" strokeLinecap="round" />
    <path d="m226 96 2 8 8 2-8 2-2 8-2-8-8-2 8-2zM59 121l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#C09965" />
  </svg>;
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!returnFocus.current && document.activeElement instanceof HTMLElement) {
      returnFocus.current = document.activeElement;
    }
    dialog?.showModal();
    return () => {
      dialog?.close();
      returnFocus.current?.focus();
    };
  }, []);
  return <dialog ref={ref} onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]',
    )].filter(element => element.getClientRects().length > 0);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }} className="dialog" aria-labelledby="dialog-title">
    <div className="dialog-header"><h2 id="dialog-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>
    {children}
  </dialog>;
}

export default function App() {
  const [loaded] = useState(loadDemo);
  const [demo, setDemo] = useState(loaded.demo);
  const [storageError, setStorageError] = useState(loaded.error);
  const [corrupt, setCorrupt] = useState(loaded.corrupt);
  const [page, setPage] = useState<Page>('Dashboard');
  const [modal, setModal] = useState<Modal | null>(null);
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('All groups');
  const [feedback, setFeedback] = useState('');
  const care = isCare(demo.institution);
  const childLabel = care ? 'Children' : 'Students';
  const groupLabel = care ? 'groups' : 'batches';
  useEffect(() => {
    if (corrupt) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
      setStorageError('');
    } catch (error) {
      setStorageError(`Changes could not be saved in this browser and may be lost on reload. ${error instanceof Error ? error.message : 'Storage is unavailable.'}`);
    }
  }, [demo, corrupt]);
  useEffect(() => {
    setFormError('');
  }, [modal]);
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 6000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const open = (next: Modal) => { setFormError(''); setModal(next); };
  const notify = (message: string) => setFeedback(message);
  const go = (next: Page) => { setPage(next); setGroup('All groups'); setSearch(''); };
  const filtered = demo.children.filter(c =>
    `${c.name} ${c.guardian} ${c.group}`.toLocaleLowerCase().includes(search.toLocaleLowerCase())
    && (group === 'All groups' || c.group === group));
  const present = demo.children.filter(c => todayAttendance(demo, c.id)?.status === 'present').length;
  const absent = demo.children.filter(c => todayAttendance(demo, c.id)?.status === 'absent').length;
  const inside = demo.attendance.filter(a => a.date === localDate() && a.checkIn && !a.checkOut).length;
  const totalDue = demo.children.reduce((sum, c) => sum + dueFor(demo, c), 0);
  const totalPaid = demo.payments.filter(p => p.month === monthKey()).reduce((sum, p) => sum + p.amount, 0);
  const totalFees = demo.children.reduce((sum, c) => sum + (demo.plans.find(p => p.id === c.planId)?.amount ?? 0), 0);
  const pending = demo.children.filter(c => dueFor(demo, c) > 0);

  function markAttendance(child: Child, status: 'present' | 'absent', checkIn = false) {
    const current = todayAttendance(demo, child.id);
    if (current?.checkIn && status === 'absent') { notify('Attendance is preserved for a child who checked in today. They cannot be marked absent.'); return; }
    if (current?.checkOut && checkIn) { notify('Pickup is already complete for today.'); return; }
    setDemo(prev => ({
      ...prev,
      attendance: [
        ...prev.attendance.filter(a => !(a.childId === child.id && a.date === localDate())),
        { ...current, childId: child.id, date: localDate(), status, ...(checkIn ? { checkIn: current?.checkIn ?? new Date().toISOString() } : {}) },
      ],
    }));
    notify(`${child.name} ${checkIn ? 'checked in' : `marked ${status}`}. Demo attendance updated.`);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!modal) return;
    const fail = (message: string) => { setFormError(message); };
    if (modal.kind === 'child') {
      const name = field(data, 'name'), guardian = field(data, 'guardian'), contact = field(data, 'contact');
      const childGroup = field(data, 'group'), age = Number(field(data, 'age')), planId = field(data, 'planId');
      if (!name || !guardian || !contact || !childGroup || !Number.isInteger(age) || age < 1 || age > 18 || !demo.plans.some(p => p.id === planId)) {
        fail('Please enter a name, age (1–18), group or batch, guardian, demo contact and fee plan.'); return;
      }
      const child: Child = {
        id: modal.child?.id ?? uid(), name, guardian, contact, group: childGroup, age, planId,
        pickups: [...new Set(field(data, 'pickups').split(',').map(p => p.trim()).filter(Boolean))],
        color: modal.child?.color ?? demo.children.length % 5,
      };
      setDemo(prev => ({ ...prev, children: modal.child ? prev.children.map(c => c.id === child.id ? child : c) : [...prev.children, child] }));
      notify(`${name}'s fictional record ${modal.child ? 'updated' : 'added'}.`);
    } else if (modal.kind === 'payment') {
      const amount = Number(field(data, 'amount')), method = field(data, 'method');
      if (!Number.isFinite(amount) || amount <= 0 || amount > dueFor(demo, modal.child)
        || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001 || !['Cash', 'UPI', 'Bank transfer'].includes(method)) {
        fail('Enter a positive amount with up to two decimal places, no more than the remaining due.'); return;
      }
      const payment: Payment = { id: `DEMO-${uid().slice(0, 8).toUpperCase()}`, childId: modal.child.id, amount, method, month: monthKey(), date: new Date().toISOString() };
      setDemo(prev => ({ ...prev, payments: [...prev.payments, payment] }));
      setModal({ kind: 'receipt', payment });
      notify('Demo payment recorded. No money was moved.');
      return;
    } else if (modal.kind === 'pickup') {
      const pickup = field(data, 'pickup');
      const attendance = todayAttendance(demo, modal.child.id);
      if (!care || !attendance?.checkIn || attendance.checkOut) { fail('This child is not currently checked in.'); return; }
      if (!modal.child.pickups.includes(pickup)) { fail('Pickup blocked: this person is not on the authorised list. No checkout has been recorded.'); return; }
      if (data.get('reviewed') !== 'on') { fail('Confirm that you reviewed the fictional pickup details.'); return; }
      setDemo(prev => ({ ...prev, attendance: prev.attendance.map(a => a.childId === modal.child.id && a.date === localDate()
        ? { ...a, checkOut: new Date().toISOString(), pickedUpBy: pickup } : a) }));
      notify(`${modal.child.name} checked out with ${pickup}. This is a simulation, not identity verification.`);
    } else if (modal.kind === 'notice') {
      const title = field(data, 'title'), body = field(data, 'body'), audience = field(data, 'audience');
      if (!title || !body || !audience) { fail('Add a title, announcement and audience.'); return; }
      setDemo(prev => ({ ...prev, notices: [{ id: uid(), title, body, audience, date: new Date().toISOString() }, ...prev.notices] }));
      notify('Notice added to the demo board. No messages were sent.');
    } else if (modal.kind === 'diary') {
      const childId = field(data, 'childId'), kind = field(data, 'kind'), body = field(data, 'body');
      if (!care || !demo.children.some(c => c.id === childId) || !['Meal', 'Nap', 'Activity'].includes(kind) || !body) { fail('Choose a child, entry type and add a note.'); return; }
      const entry: Diary = { id: uid(), childId, kind: kind as Diary['kind'], body, date: new Date().toISOString() };
      setDemo(prev => ({ ...prev, diary: [entry, ...prev.diary] }));
      notify('A little moment saved to the local demo diary.');
    } else if (modal.kind === 'plan') {
      const name = field(data, 'name'), amount = Number(field(data, 'amount'));
      if (!name || !Number.isFinite(amount) || amount < 0 || amount > 1000000 || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) {
        fail('Add a plan name and a monthly fee from ₹0 to ₹10,00,000, with up to two decimal places.'); return;
      }
      const plan = { id: modal.plan?.id ?? uid(), name, amount };
      setDemo(prev => ({ ...prev, plans: modal.plan ? prev.plans.map(p => p.id === plan.id ? plan : p) : [...prev.plans, plan] }));
      notify('Demo fee plan saved. Dues now reflect this plan.');
    }
    setModal(null);
  }

  function reset() {
    const fresh = seedDemo();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      setCorrupt(false); setStorageError('');
    } catch (error) {
      setCorrupt(false);
      setStorageError(`The demo was reset in memory, but browser storage could not be updated. ${error instanceof Error ? error.message : 'Storage is unavailable.'}`);
    }
    setDemo(fresh); go('Dashboard'); setModal(null); notify('Fictional demo reset. All local demo changes have been replaced.');
  }

  function downloadReceipt(payment: Payment) {
    const child = demo.children.find(c => c.id === payment.childId);
    const body = `DOODLR — FICTIONAL DEMO RECEIPT\nNot proof of a real payment. No money was moved.\n\nReceipt: ${payment.id}\nStudent: ${child?.name}\nPeriod: ${payment.month}\nDate: ${displayDate(payment.date)}\nMethod (record only): ${payment.method}\nAmount: ${money(payment.amount)}\n\nLocal frontend demo. Not a tax invoice.`;
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = `${payment.id}.txt`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const sectionHeading = (title: string, description: string, action?: ReactNode) =>
    <div className="section-heading"><div><h2>{title}</h2><p>{description}</p></div>{action}</div>;
  const addButton = (label: string, next: Modal) =>
    <button className="button primary" onClick={() => open(next)}><Plus size={18} />{label}</button>;
  const filters = <div className="filters">
    <label className="search-box"><Search size={18} /><span className="sr-only">Search {childLabel.toLowerCase()}</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search by name, guardian or ${care ? 'group' : 'batch'}…`} /></label>
    <label><span className="sr-only">Filter by {care ? 'group' : 'batch'}</span><select value={group} onChange={e => setGroup(e.target.value)}>
      <option value="All groups">All {groupLabel}</option>{[...new Set(demo.children.map(c => c.group))].map(g => <option key={g}>{g}</option>)}
    </select></label>
    <span className="result-count">{filtered.length} {childLabel.toLowerCase()}</span>
  </div>;

  if (corrupt) return <main className="recovery"><Sprout size={40} /><h1>Let’s give your demo a fresh start.</h1><p role="alert">{storageError}</p><button className="button primary" onClick={() => open({ kind: 'reset' })}>Reset fictional demo</button>
    {modal?.kind === 'reset' && <Dialog title="Reset your fictional demo?" onClose={() => setModal(null)}><p>This replaces Doodlr’s saved demo data in this browser. Other browser data is not touched.</p><div className="form-actions"><button className="button secondary" onClick={() => setModal(null)}>Cancel</button><button className="button primary" onClick={reset}>Reset demo</button></div></Dialog>}
  </main>;

  return <div className="app-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className="sidebar">
      <a className="brand" href="#dashboard" onClick={() => go('Dashboard')} aria-label="Doodlr dashboard"><span className="brand-mark">d<span /></span>doodlr<span className="brand-dot">.</span></a>
      <div className="centre-card"><span className="centre-icon"><Flower2 size={23} /></span><div><strong>Sunny Meadow</strong><small>Our little learning space</small></div><span className="centre-dot" /></div>
      <p className="nav-caption">YOUR EVERYDAY MAGIC</p>
      <nav aria-label="Main navigation">
        {navigation.filter(n => care || n.page !== 'Care diary').map(({ page: navPage, icon: Icon }) =>
          <button key={navPage} aria-current={page === navPage ? 'page' : undefined} onClick={() => go(navPage)} className={`nav-item ${page === navPage ? 'active' : ''}`}>
            <Icon size={20} /><span>{navPage === 'Children' ? childLabel : navPage}</span>{navPage === 'Notice board' && <span className="nav-count" aria-hidden="true">{demo.notices.length}</span>}
          </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="price-card"><Sprout size={25} /><strong>Small price. Big possibilities.</strong><p>₹1 per active {care ? 'child' : 'student'}/month.<br />Paid by your institution.</p><button onClick={() => open({ kind: 'about' })}>Made for little beginnings <ArrowRight size={14} /></button></div>
        <button className="sidebar-help" onClick={() => open({ kind: 'about' })}><ShieldCheck size={17} />About this demo<ChevronRight size={16} /></button>
        <button className="sidebar-help" onClick={() => open({ kind: 'reset' })}><RotateCcw size={16} />Reset demo</button>
        <small className="sidebar-footer">A little care, a lot of possibility.</small>
      </div>
    </aside>
    <div className="main-wrap">
      <header className="topbar">
        <div className="breadcrumb"><span>My centre</span><ChevronRight size={14} /><strong>{page === 'Children' ? childLabel : page}</strong></div>
        <div className="header-right"><span className="today"><Sun size={17} />{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', weekday: 'short' })}</span><button className="icon-button notification-button" aria-label="View notice board" onClick={() => go('Notice board')}><Bell size={20} /><i /></button><span className="staff-avatar" aria-label="Fictional demo operator">SM</span></div>
      </header>
      <div className="demo-bar"><span><Sparkles size={15} /><strong>Fictional demo</strong><span className="demo-detail"> · No real child data, payments or messages.</span></span><button onClick={() => open({ kind: 'about' })}>How this works <ArrowRight size={14} /></button></div>
      {storageError && <div className="storage-error" role="alert">{storageError}</div>}
      <main id="main" tabIndex={-1}>
        <div className="page-intro"><div><span className="eyebrow">{page === 'Dashboard' ? 'A HAPPY LITTLE HEAD START' : 'LESS ADMIN. MORE LITTLE MOMENTS.'}</span><h1>{page === 'Dashboard' ? 'Hello, Sunny Meadow' : page === 'Children' ? `Our little ${care ? 'explorers' : 'learners'}` : page === 'Attendance' ? 'Every little arrival counts' : page === 'Fees' ? 'Fees, without the fuss' : page === 'Notice board' ? 'The notice board' : 'Little moments, lovingly noted'}{page === 'Dashboard' && <span className="hello-sun"><Sun size={27} /></span>}</h1><p>{page === 'Dashboard' ? 'A new day to learn, grow and make a little magic.' : page === 'Children' ? 'Every name has a story. Keep the important details close.' : page === 'Attendance' ? `Today, ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}. ${care ? 'Check in, care for, and safely hand over — in demo mode.' : 'Simple attendance for your learning batches.'}` : page === 'Fees' ? `Monthly fee records for ${monthLabel()}. These are simulated payments.` : page === 'Notice board' ? 'A warm little corner to keep families in the loop. No notifications are sent.' : 'Meals, restful naps and small discoveries. Local demo entries only.'}</p></div>
          <label className="institution-select"><span>Centre type</span><select aria-label="Centre type" value={demo.institution} onChange={e => {
            const institution = e.target.value as Institution;
            setDemo(prev => ({ ...prev, institution }));
            if (!isCare(institution) && page === 'Care diary') go('Dashboard');
          }}>{institutions.map(i => <option key={i}>{i}</option>)}</select></label>
        </div>

        {page === 'Dashboard' && <>
          <section className="hero"><div className="hero-copy"><span className="hero-kicker"><Leaf size={15} />ROOM FOR EVERY LITTLE DREAM</span><h2>Small moments.<br />Big beginnings<span>.</span></h2><p>You take care of their world.<br />We’ll help you take care of the everyday.</p><button className="button hero-button" onClick={() => go('Attendance')}>Let’s start the day <ArrowRight size={17} /></button></div><StoryGarden /><span className="hero-note">Growing together, one day at a time.</span></section>
          <section className="stats" aria-label="Centre overview">
            <Stat label={care ? 'Little explorers' : 'Learning together'} value={String(demo.children.length)} detail={`Across ${new Set(demo.children.map(c => c.group)).size} happy ${groupLabel}`} icon={Users} tone="purple" onClick={() => go('Children')} />
            <Stat label="Here today" value={`${present}`} detail={`${demo.children.length - present - absent} still to mark · ${absent} absent`} icon={ClipboardCheck} tone="green" onClick={() => go('Attendance')} />
            <Stat label="Fees to collect" value={money(totalDue)} detail={`${pending.length} ${pending.length === 1 ? 'family' : 'families'} with dues · this month`} icon={CreditCard} tone="peach" onClick={() => go('Fees')} />
            <Stat label="On the notice board" value={String(demo.notices.length).padStart(2, '0')} detail="Little updates for our families" icon={Megaphone} tone="blue" onClick={() => go('Notice board')} />
          </section>
          <section className="quick-actions" aria-label="Quick actions"><span>A little shortcut</span><button onClick={() => open({ kind: 'child' })}><Plus size={17} />Add {care ? 'child' : 'student'}</button><button onClick={() => go('Fees')}><CreditCard size={17} />Record payment</button><button onClick={() => open({ kind: 'notice' })}><Megaphone size={17} />Write a notice</button>{care && <button onClick={() => open({ kind: 'diary' })}><BookOpen size={17} />Add diary note</button>}</section>
          <div className="dashboard-grid">
            <section className="panel attendance-preview">
              {sectionHeading('Today’s little explorers', 'A warm welcome, one arrival at a time.', <button className="text-button" onClick={() => go('Attendance')}>View all <ArrowRight size={15} /></button>)}
              <div className="attendance-summary"><div><span className="live-dot" /><strong>{care ? `${inside} checked in` : `${present} present`}</strong><span>of {demo.children.length} {childLabel.toLowerCase()}</span></div><span className="pill green">Today</span></div>
              <div className="attendance-progress"><span style={{ width: `${demo.children.length ? present / demo.children.length * 100 : 0}%` }} /></div>
              <div className="mini-list">{demo.children.slice(0, 4).map(child => {
                const attendance = todayAttendance(demo, child.id);
                return <div className="mini-row" key={child.id}><Avatar child={child} /><div className="child-name"><strong>{child.name}</strong><small>{child.group}</small></div><span className={`pill ${attendance?.status === 'present' ? 'green' : attendance?.status === 'absent' ? 'red' : 'neutral'}`}>{attendance?.checkOut ? 'Picked up' : attendance?.status === 'present' ? 'Here & happy' : attendance?.status === 'absent' ? 'Absent' : 'Not marked'}</span></div>;
              })}</div>
              <button className="panel-footer-button" onClick={() => go('Attendance')}><ClipboardCheck size={17} />Open attendance register<ArrowRight size={16} /></button>
            </section>
            <section className="panel notices-preview">
              {sectionHeading('A note for our families', 'Good things are better when shared.', <span className="heading-icon"><Megaphone size={20} /></span>)}
              {demo.notices.slice(0, 2).map((notice, index) => <article className={`notice-card notice-${index % 2}`} key={notice.id}><div className="notice-meta"><span><span className="notice-pin" />{notice.audience}</span><small>{displayDate(notice.date)}</small></div><h3>{notice.title}</h3><p>{notice.body}</p></article>)}
              <button className="text-button notice-link" onClick={() => go('Notice board')}>Visit the notice board <ArrowRight size={15} /></button>
            </section>
          </div>
          <section className="diary-banner"><span className="diary-art"><BookOpen size={34} /><Heart size={16} /></span><div><span className="eyebrow">{care ? 'THE LITTLE THINGS ARE THE BIG THINGS' : 'A LITTLE ENCOURAGEMENT GOES A LONG WAY'}</span><h3>{care ? 'A good lunch. A cosy nap. A proud little moment.' : 'Keep your learning community in the loop.'}</h3><p>{care ? 'Capture the day’s small joys in your care diary.' : 'Share class updates and celebrate small discoveries on your notice board.'}</p></div><button className="button secondary" onClick={() => go(care ? 'Care diary' : 'Notice board')}>{care ? 'Open care diary' : 'Open notice board'}<ArrowRight size={16} /></button></section>
        </>}

        {page === 'Children' && <section className="panel">
          {sectionHeading(`${childLabel} & their grown-ups`, 'Fictional records only. Please never enter real children’s information.', addButton(`Add ${care ? 'child' : 'student'}`, { kind: 'child' }))}
          {filters}
          <div className="records-grid">{filtered.map(child => <article className="record-card" key={child.id}>
            <div className="record-heading"><Avatar child={child} /><div><h3>{child.name}</h3><span>{child.age} years · {child.group}</span></div></div>
            <dl><div><dt>Guardian</dt><dd>{child.guardian}</dd></div><div><dt>Demo contact</dt><dd>{child.contact}</dd></div><div><dt>Monthly fee plan</dt><dd>{demo.plans.find(p => p.id === child.planId)?.name}</dd></div>{care && <div><dt>Authorised pickups</dt><dd>{child.pickups.join(', ') || 'None listed — pickup will be blocked'}</dd></div>}</dl>
            <button className="button secondary full-width" onClick={() => open({ kind: 'child', child })}>Edit record<ArrowRight size={15} /></button>
          </article>)}</div>
          {!filtered.length && <Empty text="No matching records. Try another search or add a fictional learner." />}
        </section>}

        {page === 'Attendance' && <>
          <div className="attendance-totals"><span><i className="dot green-dot" />{present} present</span><span><i className="dot red-dot" />{absent} absent</span><span><i className="dot neutral-dot" />{demo.children.length - present - absent} unmarked</span>{care && <span><Clock3 size={16} />{inside} currently checked in</span>}</div>
          <section className="panel">{sectionHeading(care ? 'Arrivals & happy handovers' : 'Your batch register', care ? 'Authorised names are checked locally. This does not verify anyone’s identity.' : 'Mark present or absent. Dashboard counts update immediately.')}{filters}
            <div className="attendance-list">{filtered.map(child => {
              const attendance = todayAttendance(demo, child.id);
              return <article className="attendance-row" key={child.id}><div className="attendance-child"><Avatar child={child} /><div><h3>{child.name}</h3><small>{child.group}</small></div></div>
                <div className="arrival-info"><span className={`pill ${attendance?.status === 'present' ? 'green' : attendance?.status === 'absent' ? 'red' : 'neutral'}`}>{attendance?.checkOut ? 'Picked up' : attendance?.status ?? 'Unmarked'}</span>{care && attendance?.checkIn && <small>In {displayTime(attendance.checkIn)}{attendance.checkOut && ` · Out ${displayTime(attendance.checkOut)}`}</small>}{care && attendance?.pickedUpBy && <small>With {attendance.pickedUpBy}</small>}</div>
                <div className="attendance-actions"><button className={`button small ${attendance?.status === 'present' ? 'selected' : 'secondary'}`} disabled={!!attendance?.checkOut || attendance?.status === 'present'} onClick={() => markAttendance(child, 'present')}><Check size={16} />Present</button><button className={`button small ${attendance?.status === 'absent' ? 'absent-selected' : 'secondary'}`} disabled={!!attendance?.checkIn || attendance?.status === 'absent'} onClick={() => markAttendance(child, 'absent')}>Absent</button>
                {care && (!attendance?.checkIn ? <button className="button small primary" onClick={() => markAttendance(child, 'present', true)}>Check in<ArrowRight size={15} /></button> : !attendance.checkOut ? <button className="button small primary" onClick={() => open({ kind: 'pickup', child })}>Pick up<LogOut size={15} /></button> : <span className="completed"><ShieldCheck size={16} />Handover recorded</span>)}</div>
              </article>;
            })}</div>{!filtered.length && <Empty text="No learners match this search." />}
          </section>
        </>}

        {page === 'Fees' && <>
          <section className="fee-overview"><div><span className="eyebrow">THIS MONTH’S LITTLE BALANCE</span><h2>{money(totalDue)} <small>to collect</small></h2><p>{money(totalPaid)} recorded · {money(totalFees)} in monthly plans</p></div><div className="fee-progress"><div><span>Collection progress</span><strong>{totalFees ? Math.min(100, Math.round(totalPaid / totalFees * 100)) : 0}%</strong></div><progress value={Math.min(totalPaid, totalFees)} max={totalFees || 1} /><small>Demo records only. No payment gateway connected.</small></div></section>
          <section className="panel">{sectionHeading('Simple plans for little learners', 'These institution fees are separate from Doodlr’s ₹1/student subscription.', addButton('Add fee plan', { kind: 'plan' }))}
            <div className="plan-list">{demo.plans.map(plan => <button className="plan-card" key={plan.id} onClick={() => open({ kind: 'plan', plan })}><span className="plan-icon"><Sprout size={21} /></span><span><strong>{plan.name}</strong><small>{money(plan.amount)} / month · Edit plan</small></span><ChevronRight size={18} /></button>)}</div>
          </section>
          <section className="panel">{sectionHeading('Family fee records', `Dues for ${monthLabel()}. Partial payments are welcome.`)}{filters}
            <div className="fee-list">{filtered.map(child => <article className="fee-row" key={child.id}><div className="attendance-child"><Avatar child={child} /><div><h3>{child.name}</h3><small>{child.guardian}</small></div></div><div className="fee-amount"><small>Recorded</small><strong>{money(paidFor(demo, child.id))}</strong></div><div className="fee-amount"><small>Remaining due</small><strong className={dueFor(demo, child) ? 'due-text' : 'paid-text'}>{money(dueFor(demo, child))}</strong></div>{dueFor(demo, child) ? <button className="button small primary" onClick={() => open({ kind: 'payment', child })}>Record payment</button> : <span className="pill green"><Check size={14} />All settled</span>}</article>)}</div>{!filtered.length && <Empty text="No learners match this search." />}
          </section>
          <section className="panel">{sectionHeading('Your receipt trail', 'Downloadable demo receipts, not proof of real payments.')}<div className="receipt-list">{[...demo.payments].reverse().map(payment => <button className="receipt-row" key={payment.id} onClick={() => open({ kind: 'receipt', payment })}><CreditCard size={18} /><span><strong>{demo.children.find(c => c.id === payment.childId)?.name}</strong><small>{payment.id} · {payment.month} · {payment.method}</small></span><strong>{money(payment.amount)}</strong><ArrowDownToLine size={17} /></button>)}</div>{!demo.payments.length && <Empty text="Record a fictional payment to create a demo receipt." />}</section>
        </>}

        {page === 'Notice board' && <section className="panel">{sectionHeading('Good things, shared here', `${demo.notices.length} local announcements. Nothing is sent to parents.`, addButton('Write a notice', { kind: 'notice' }))}<div className="notice-grid">{demo.notices.map((notice, index) => <article className={`notice-card notice-${index % 2}`} key={notice.id}><div className="notice-meta"><span><span className="notice-pin" />{notice.audience}</span><small>{displayDate(notice.date)}</small></div><h3>{notice.title}</h3><p>{notice.body}</p><span className="notice-stamp"><Check size={14} />On the demo board</span></article>)}</div>{!demo.notices.length && <Empty text="Your board is ready for its first friendly announcement." />}</section>}

        {page === 'Care diary' && care && <section className="panel">{sectionHeading('Today, through their little eyes', 'Fictional meals, naps and activity notes. Stored only in this browser.', addButton('Add diary note', { kind: 'diary' }))}<div className="diary-list">{demo.diary.map(entry => {
          const child = demo.children.find(c => c.id === entry.childId);
          return <article className="diary-entry" key={entry.id}><span className={`diary-kind kind-${entry.kind.toLowerCase()}`}>{entry.kind === 'Meal' ? <Sun size={21} /> : entry.kind === 'Nap' ? <Clock3 size={21} /> : <Flower2 size={21} />}</span><div><div className="diary-meta"><h3>{child?.name}</h3><span className="pill neutral">{entry.kind}</span><small>{displayDate(entry.date)} · {displayTime(entry.date)}</small></div><p>{entry.body}</p></div></article>;
        })}</div>{!demo.diary.length && <Empty text="No moments recorded yet. Add a fictional meal, nap or activity." />}</section>}
        <footer className="main-footer"><span><Heart size={13} />Made for the people who nurture little people.</span><button onClick={() => open({ kind: 'about' })}>Local-only demo · {storageError ? 'Not saved' : 'Changes persist in this browser'}</button></footer>
      </main>
    </div>
    <div className={`toast ${feedback ? 'visible' : ''}`} role="status" aria-live="polite">{feedback && <><Check size={19} /><span>{feedback}</span><button className="icon-button" aria-label="Dismiss update" onClick={() => setFeedback('')}><X size={16} /></button></>}</div>
    {modal && <Dialog title={modal.kind === 'child' ? `${modal.child ? 'Edit' : 'Add'} a fictional ${care ? 'child' : 'student'}` : modal.kind === 'payment' ? 'Record a demo payment' : modal.kind === 'pickup' ? 'A happy handover' : modal.kind === 'receipt' ? 'Your demo receipt' : modal.kind === 'notice' ? 'A little note for families' : modal.kind === 'diary' ? 'Capture a little moment' : modal.kind === 'plan' ? `${modal.plan ? 'Edit' : 'Add'} a fee plan` : modal.kind === 'reset' ? 'A fresh little beginning?' : 'A thoughtful little prototype'} onClose={() => setModal(null)}>
      {modal.kind === 'reset' ? <><p>Reset all Doodlr demo records, attendance, payments, notices and diary entries saved in this browser? This cannot be undone. Other browser data is not touched.</p><div className="form-actions"><button className="button secondary" onClick={() => setModal(null)}>Keep my demo</button><button className="button primary" onClick={reset}><RotateCcw size={17} />Reset demo</button></div></>
        : modal.kind === 'about' ? <div className="about-demo"><div className="about-icon"><Sprout size={30} /></div><h3>Real possibilities. Fictional little people.</h3><p>Doodlr is an operations platform for daycare, preschool, coaching, art and chess centres. The intended subscription is <strong>₹1 per active student per month</strong>, paid by the institution. No subscription billing is connected.</p><h4>What happens to my changes?</h4><p>They are saved in this browser’s localStorage, across reloads, on this address only. They are not synced, encrypted at rest, backed up or shared. Use Reset demo to remove your local demo changes. Do not enter real children’s information.</p><h4>A demo, not a production service</h4><p>Payments are records only. Notices are not delivered. Pickup checks compare fictional names; they do not verify identities. This demo has no authentication or tenant isolation.</p><h4>Before a real centre uses Doodlr</h4><p>A backend, authentication, roles, tenant isolation, verified guardians, audit trails, encryption in transit and at rest, secure key management, retention and deletion, backups and applicable child-data safeguards all need implementation and review. No GDPR, legal-compliance or security certification is claimed.</p><p>Infrastructure costs and free capacity still need validation. Native Android and iOS apps are future work; this is responsive web only.</p><button className="button secondary full-width" onClick={() => open({ kind: 'reset' })}><RotateCcw size={17} />Reset demo</button></div>
        : modal.kind === 'receipt' ? <div className="receipt"><span className="pill peach">FICTIONAL DEMO · NO MONEY MOVED</span><div className="receipt-check"><Check size={30} /></div><h3>{money(modal.payment.amount)}</h3><p>Recorded for {demo.children.find(c => c.id === modal.payment.childId)?.name}</p><dl><div><dt>Receipt number</dt><dd>{modal.payment.id}</dd></div><div><dt>Fee period</dt><dd>{modal.payment.month}</dd></div><div><dt>Recorded on</dt><dd>{displayDate(modal.payment.date)}</dd></div><div><dt>Recorded method</dt><dd>{modal.payment.method}</dd></div></dl><p className="form-note">Not a tax invoice or proof of a real payment. No external payment service is connected.</p><button className="button primary full-width" onClick={() => modal.kind === 'receipt' && downloadReceipt(modal.payment)}><ArrowDownToLine size={18} />Download demo receipt</button></div>
        : <form onSubmit={submit}>
          <p className="form-note">{modal.kind === 'pickup' ? 'Simulation only. No real identity or guardian verification occurs.' : modal.kind === 'payment' ? 'This adds a local record. No money is charged or transferred.' : 'Use fictional information only. Changes are local to this browser.'}</p>
          {modal.kind === 'child' && <><div className="form-grid"><label>Full name<input name="name" required maxLength={80} defaultValue={modal.child?.name} placeholder="e.g. Alex Blossom (fictional)" /></label><label>Age in years<input name="age" type="number" min="1" max="18" required defaultValue={modal.child?.age ?? 4} /></label><label>{care ? 'Group' : 'Batch'}<input name="group" required maxLength={60} defaultValue={modal.child?.group} placeholder={care ? 'e.g. Sunflowers' : 'e.g. Saturday beginners'} list="group-options" /><datalist id="group-options">{[...new Set(demo.children.map(c => c.group))].map(g => <option value={g} key={g} />)}</datalist></label><label>Monthly fee plan<select name="planId" defaultValue={modal.child?.planId ?? demo.plans[0]?.id} required>{demo.plans.map(p => <option key={p.id} value={p.id}>{p.name} · {money(p.amount)}</option>)}</select></label></div><label>Guardian name<input name="guardian" required maxLength={80} defaultValue={modal.child?.guardian} placeholder="e.g. Sam Blossom (fictional)" /></label><label>Fictional contact label<input name="contact" required maxLength={80} defaultValue={modal.child?.contact} placeholder="e.g. DEMO-009 — not a real phone number" /></label>{care ? <label>Authorised pickup names<input name="pickups" maxLength={300} defaultValue={modal.child?.pickups.join(', ')} placeholder="Sam Blossom, Robin Blossom" /><small>Separate fictional names with commas. No names means pickup is blocked.</small></label> : <input type="hidden" name="pickups" value={modal.child?.pickups.join(', ') ?? ''} />}</>}
          {modal.kind === 'payment' && <><div className="form-highlight"><strong>{modal.child.name}</strong><span>{money(dueFor(demo, modal.child))} remaining · {monthLabel()}</span></div><label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" max={dueFor(demo, modal.child)} defaultValue={dueFor(demo, modal.child)} required /></label><label>Recorded payment method<select name="method"><option>Cash</option><option>UPI</option><option>Bank transfer</option></select><small>Record only — no gateway or bank connection.</small></label></>}
          {modal.kind === 'pickup' && <><div className="form-highlight"><strong>{modal.child.name}</strong><span>Authorised: {modal.child.pickups.join(', ') || 'No one listed'}</span></div><label>Person collecting<select name="pickup" required defaultValue=""><option value="" disabled>Select a fictional person</option>{modal.child.pickups.map(name => <option key={name}>{name}</option>)}<option value="__not-authorised__">Someone not on the list</option></select></label><label className="checkbox-label"><input type="checkbox" name="reviewed" />I have reviewed the fictional pickup details.</label><p className="form-note">The demo blocks names outside the authorised list. Production needs authenticated staff, verified guardians and an audit trail.</p></>}
          {modal.kind === 'notice' && <><label>Title<input name="title" required maxLength={100} placeholder="A lovely little update…" /></label><label>Audience<select name="audience"><option>Everyone</option>{[...new Set(demo.children.map(c => c.group))].map(g => <option key={g}>{g}</option>)}</select></label><label>Announcement<textarea name="body" required maxLength={2000} rows={5} placeholder="What would you like families to know?" /></label><p className="form-note">This is posted on the local demo board only. No emails, SMS or push notifications are sent.</p></>}
          {modal.kind === 'diary' && <><label>Child<select name="childId" required>{demo.children.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>Little moment<select name="kind"><option>Meal</option><option>Nap</option><option>Activity</option></select></label><label>Diary note<textarea name="body" rows={4} maxLength={2000} required placeholder="A happy lunch, a restful nap, a new discovery…" /></label></>}
          {modal.kind === 'plan' && <><label>Plan name<input name="name" maxLength={80} required defaultValue={modal.plan?.name} placeholder="e.g. Weekend creators" /></label><label>Monthly institution fee (₹)<input name="amount" type="number" min="0" max="1000000" step="0.01" required defaultValue={modal.plan?.amount ?? 1800} /></label><p className="form-note">Editing a plan updates dues for learners assigned to it. Previously recorded payments and receipts remain unchanged.</p></>}
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="form-actions"><button type="button" className="button secondary" onClick={() => setModal(null)}>Cancel</button><button className="button primary" type="submit">{modal.kind === 'child' ? 'Save record' : modal.kind === 'payment' ? 'Record demo payment' : modal.kind === 'pickup' ? 'Confirm demo pickup' : modal.kind === 'notice' ? 'Post to demo board' : modal.kind === 'diary' ? 'Save diary note' : 'Save fee plan'}<Check size={17} /></button></div>
        </form>}
    </Dialog>}
  </div>;
}

function Stat({ label, value, detail, icon: Icon, tone, onClick }: { label: string; value: string; detail: string; icon: LucideIcon; tone: string; onClick: () => void }) {
  return <button className={`stat-card stat-${tone}`} onClick={onClick}><span className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={21} /></span></span><strong className="stat-value">{value}</strong><span className="stat-detail">{detail}</span></button>;
}
function Empty({ text }: { text: string }) {
  return <div className="empty"><Sprout size={30} /><p>{text}</p></div>;
}
