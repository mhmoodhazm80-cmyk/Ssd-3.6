import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Copy,
  Gift,
  Printer,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from 'lucide-react';

interface ShopTicket {
  id: string;
  code: string;
  date: string;
  customer: string;
  phone: string;
  model: string;
  serial: string;
  capacity: string;
  healthBefore: number;
  healthAfter: number;
  services: string[];
  cost: number;
  price: number;
  warrantyDays: number;
  notes: string;
}

const STORAGE_KEY = 'genius_shop_tickets_v1';

const SERVICE_OPTIONS = [
  'فحص SMART كامل وتشخيص',
  'إصلاح تقسيم / GPT / EIO',
  'استرجاع بيانات (READ-ONLY)',
  'تفليش / Safe-Mode ROM',
  'Remap / إزالة باد سيكتور',
  'تحديث Firmware رسمي',
  'معايرة وفحص بطارية',
  'ختم وبصمة جينس للضمان',
];

function genWarrantyCode(serial: string, date: string): string {
  const raw = `${serial}-${date}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `GNS-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

function loadTickets(): ShopTicket[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export const ShopGiftCertificateView: React.FC = () => {
  const [tickets, setTickets] = useState<ShopTicket[]>(loadTickets);
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [model, setModel] = useState('');
  const [serial, setSerial] = useState('');
  const [capacity, setCapacity] = useState('500 GB');
  const [healthBefore, setHealthBefore] = useState(42);
  const [healthAfter, setHealthAfter] = useState(98);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'فحص SMART كامل وتشخيص',
    'إصلاح تقسيم / GPT / EIO',
    'ختم وبصمة جينس للضمان',
  ]);
  const [cost, setCost] = useState(50);
  const [price, setPrice] = useState(250);
  const [warrantyDays, setWarrantyDays] = useState(30);
  const [notes, setNotes] = useState('');
  const [copiedMsg, setCopiedMsg] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
    } catch {
      // ignore storage quota
    }
  }, [tickets]);

  const toggleService = (srv: string) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((x) => x !== srv) : [...prev, srv],
    );
  };

  const totals = useMemo(() => {
    const revenue = tickets.reduce((s, t) => s + t.price, 0);
    const totalCost = tickets.reduce((s, t) => s + t.cost, 0);
    return { count: tickets.length, revenue, profit: revenue - totalCost };
  }, [tickets]);

  const currentProfit = price - cost;

  const downloadCertificateHtml = (t: ShopTicket) => {
    const servicesHtml = t.services
      .map((s) => `<li style="margin:6px 0">✔ ${s}</li>`)
      .join('');
    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>شهادة فحص وضمان — ${t.code}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: system-ui, 'Cairo', Tahoma, sans-serif; background:#fff; color:#111; margin:0; padding:24px; }
  .cert { max-width: 780px; margin:auto; border: 4px double #dc2626; padding: 28px; border-radius: 12px; }
  .hdr { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #dc2626; padding-bottom:14px; margin-bottom:18px; }
  .brand { font-size:24px; font-weight:900; color:#b91c1c; }
  .code { font-family:monospace; background:#111; color:#fff; padding:6px 12px; border-radius:6px; font-size:14px; letter-spacing:1px; }
  .grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:14px 0; }
  .box { background:#f8fafc; border:1px solid #cbd5e1; padding:10px 14px; border-radius:8px; font-size:13px; }
  .lbl { color:#64748b; font-size:11px; margin-bottom:2px; }
  .bar-bg { background:#e2e8f0; height:14px; border-radius:99px; overflow:hidden; margin-top:6px; }
  .bar-before { background:#ef4444; height:100%; width:${t.healthBefore}%; }
  .bar-after { background:#10b981; height:100%; width:${t.healthAfter}%; }
  .footer { margin-top:26px; display:flex; justify-content:space-between; align-items:flex-end; border-top:1px dashed #94a3b8; padding-top:14px; font-size:12px; color:#475569; }
  .stamp { border:2px solid #dc2626; color:#dc2626; padding:8px 16px; border-radius:8px; font-weight:800; transform:rotate(-3deg); }
  @media print { .no-print { display:none; } }
</style>
</head>
<body>
  <div class="no-print" style="text-align:center;margin-bottom:14px">
    <button onclick="window.print()" style="background:#dc2626;color:#fff;border:none;padding:10px 22px;border-radius:8px;font-weight:bold;cursor:pointer">طباعة الشهادة (A4)</button>
  </div>
  <div class="cert">
    <div class="hdr">
      <div>
        <div class="brand">مختبر جينس — GENIUS SSD & Battery Lab</div>
        <div style="font-size:13px;color:#475569">إشراف: م/احمد شريف · شهادة فحص وضمان صيانة معتمدة</div>
      </div>
      <div class="code">${t.code}</div>
    </div>
    <div class="grid">
      <div class="box"><div class="lbl">اسم العميل</div><strong>${t.customer}</strong></div>
      <div class="box"><div class="lbl">رقم الهاتف</div><strong dir="ltr">${t.phone || '—'}</strong></div>
      <div class="box"><div class="lbl">الموديل والسعة</div><strong>${t.model} (${t.capacity})</strong></div>
      <div class="box"><div class="lbl">السيريال</div><strong style="font-family:monospace">${t.serial || '—'}</strong></div>
      <div class="box"><div class="lbl">تاريخ التسليم</div><strong>${t.date}</strong></div>
      <div class="box"><div class="lbl">مدة الضمان</div><strong style="color:#059669">${t.warrantyDays} يوماً ضد عيوب الصيانة</strong></div>
    </div>
    <div class="grid">
      <div class="box">
        <div class="lbl">صحة الهارد قبل الصيانة: <strong>${t.healthBefore}%</strong></div>
        <div class="bar-bg"><div class="bar-before"></div></div>
      </div>
      <div class="box">
        <div class="lbl">صحة الهارد بعد الصيانة: <strong style="color:#059669">${t.healthAfter}%</strong></div>
        <div class="bar-bg"><div class="bar-after"></div></div>
      </div>
    </div>
    <div class="box" style="margin-top:12px">
      <div class="lbl">الأعمال والاختبارات المنفّذة:</div>
      <ul style="list-style:none;padding:0;margin:6px 0 0 0;font-size:13px">${servicesHtml}</ul>
    </div>
    ${t.notes ? `<div class="box" style="margin-top:12px"><div class="lbl">ملاحظات فنية</div>${t.notes}</div>` : ''}
    <div class="box" style="margin-top:12px;display:flex;justify-content:space-between;align-items:center">
      <span>إجمالي تكلفة الصيانة المستحقة</span>
      <strong style="font-size:18px;color:#b91c1c">${t.price} ج.م</strong>
    </div>
    <div class="footer">
      <div>تُعد هذه الشهادة لاغية في حالة الكسر أو التلف الكهربائي أو فتح الهارد خارج الورشة.<br/>كود التحقق المرجعي: <strong style="font-family:monospace">${t.code}</strong></div>
      <div class="stamp">مختبر جينس ✓ معتمد</div>
    </div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genius_warranty_${t.code}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const buildCurrentTicket = (): ShopTicket => {
    const date = new Date().toISOString().slice(0, 10);
    const ser = serial.trim() || 'N/A';
    return {
      id: `${Date.now()}`,
      code: genWarrantyCode(ser, date),
      date,
      customer: customer.trim() || 'عميل ورشة جينس',
      phone: phone.trim(),
      model: model.trim() || 'SSD / HDD Drive',
      serial: ser,
      capacity: capacity.trim() || '—',
      healthBefore,
      healthAfter,
      services: selectedServices.length > 0 ? selectedServices : ['فحص SMART كامل وتشخيص'],
      cost: Math.max(0, Number(cost) || 0),
      price: Math.max(0, Number(price) || 0),
      warrantyDays: Math.max(0, Number(warrantyDays) || 0),
      notes: notes.trim(),
    };
  };

  const handleSaveAndDownload = () => {
    const t = buildCurrentTicket();
    setTickets((prev) => [t, ...prev]);
    downloadCertificateHtml(t);
    setCopiedMsg(`تم حفظ التذكرة ${t.code} وتحميل شهادة الضمان A4!`);
    window.setTimeout(() => setCopiedMsg(''), 3500);
  };

  const handleCopyWhatsApp = async () => {
    const t = buildCurrentTicket();
    const msg = [
      `🔧 *مختبر جينس — م/احمد شريف*`,
      `✅ تم الانتهاء من فحص/صيانة جهازك بنجاح!`,
      `• العميل: ${t.customer}`,
      `• الهارد: ${t.model} (${t.capacity})`,
      `• السيريال: ${t.serial}`,
      `• الصحة: ${t.healthBefore}% ← ${t.healthAfter}%`,
      `• الأعمال: ${t.services.join(' + ')}`,
      `• الضمان: ${t.warrantyDays} يوم`,
      `• الحساب: ${t.price} ج.م`,
      `• كود الشهادة: ${t.code}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedMsg('تم نسخ رسالة واتساب جاهزة للإرسال للعميل!');
      window.setTimeout(() => setCopiedMsg(''), 3000);
    } catch {
      setCopiedMsg('تعذّر النسخ التلقائي — تأكد من صلاحية المتصفح.');
    }
  };

  return (
    <div className="space-y-6 animate-genius-fade-up">
      {/* Gift Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/60 bg-gradient-to-l from-amber-950/40 via-[#121216] to-[#210A0E] p-5 sm:p-6 animate-genius-glow">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
              <Gift className="w-4 h-4" />
              <span>هدية خاصة لمهندس احمد شريف — لتنظيم شغلك وزيادة ثقة عملائك</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              شهادة فحص وضمان العميل + حاسبة أرباح الورشة
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              تُنشئ لك في ثانية واحدة <strong>شهادة ضمان A4 احترافية للطباعة أو الإرسال للعميل</strong> برقم تحقق فريد
              (<span className="code-ltr text-amber-300">GNS-XXXX-XXXX</span>)، ومقارنة بصرية للصحة قبل/بعد،
              ورسايل واتساب جاهزة، مع <strong>سجل أرباح محفوظ تلقائياً</strong> على جهازك.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 shrink-0 text-center">
            <div className="rounded-xl border border-zinc-800 bg-[#09090B]/90 px-3 py-2.5">
              <div className="text-[10px] text-zinc-400">التذاكر</div>
              <div className="text-lg font-mono font-bold text-white">{totals.count}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#09090B]/90 px-3 py-2.5">
              <div className="text-[10px] text-zinc-400">الدخل</div>
              <div className="text-lg font-mono font-bold text-blue-400">{totals.revenue}</div>
            </div>
            <div className="rounded-xl border border-emerald-700/50 bg-emerald-950/30 px-3 py-2.5">
              <div className="text-[10px] text-emerald-300">صافي الربح</div>
              <div className="text-lg font-mono font-bold text-emerald-400">{totals.profit}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">اسم العميل</label>
            <input type="text" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="أحمد محمد" className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">رقم الهاتف / واتساب</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01000000000" className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">الموديل</label>
            <input type="text" value={model} onChange={(e) => setModel(e.target.value)} placeholder="HGST HTS725050A7E630" className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">السيريال</label>
            <input type="text" value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="RC250A1T012N9U" className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">السعة</label>
            <input type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="500 GB" className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">مدة الضمان (أيام)</label>
            <input type="number" min={0} value={warrantyDays} onChange={(e) => setWarrantyDays(Number(e.target.value))} className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
        </div>

        {/* Health Before / After Animated Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-zinc-800 bg-[#09090B] p-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-semibold">الصحة قبل الصيانة</span>
              <span className="font-mono font-bold text-red-400">{healthBefore}%</span>
            </div>
            <input type="range" min={0} max={100} value={healthBefore} onChange={(e) => setHealthBefore(Number(e.target.value))} className="w-full accent-red-500" />
            <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
              <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${healthBefore}%` }} />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-semibold">الصحة بعد الصيانة</span>
              <span className="font-mono font-bold text-emerald-400">{healthAfter}%</span>
            </div>
            <input type="range" min={0} max={100} value={healthAfter} onChange={(e) => setHealthAfter(Number(e.target.value))} className="w-full accent-emerald-500" />
            <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${healthAfter}%` }} />
            </div>
          </div>
        </div>

        {/* Services Checkboxes */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-zinc-300 flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-red-500" />
            <span>الخدمات المنفّذة على الهارد / البطارية</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {SERVICE_OPTIONS.map((srv) => {
              const on = selectedServices.includes(srv);
              return (
                <button
                  key={srv}
                  type="button"
                  onClick={() => toggleService(srv)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs text-right cursor-pointer transition-colors ${
                    on
                      ? 'border-emerald-500/70 bg-emerald-950/30 text-emerald-300 font-semibold'
                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#09090B] text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${on ? 'text-emerald-400' : 'text-zinc-600'}`} />
                  <span>{srv}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing + Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">التكلفة عليك (ج.م)</label>
            <input type="number" min={0} value={cost} onChange={(e) => setCost(Number(e.target.value))} className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-zinc-400 mb-1">السعر للعميل (ج.م)</label>
            <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2" />
          </div>
          <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/20 px-3 py-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
              <TrendingUp className="w-4 h-4" />
              <span>صافي ربح التذكرة</span>
            </span>
            <span className={`font-mono text-base font-extrabold ${currentProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {currentProfit} ج.م
            </span>
          </div>
        </div>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="ملاحظات فنية تظهر على الشهادة (مثال: تم فحص كامل سطح القرص ونجح اختبار القراءة والكتابة)..."
          className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-2 text-xs"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSaveAndDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-lg shadow-red-950/50"
          >
            <Printer className="w-4 h-4" />
            <span>حفظ وتحميل شهادة الضمان A4</span>
          </button>
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-600/60 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-300 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            <span>نسخ رسالة واتساب للعميل</span>
          </button>
          {copiedMsg && (
            <span className="text-xs text-emerald-400 font-semibold animate-genius-pop">
              {copiedMsg}
            </span>
          )}
        </div>
      </div>

      {/* Saved Tickets Archive */}
      {tickets.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-zinc-100">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>سجل الشهادات والتذاكر المحفوظة ({tickets.length})</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="border-b border-zinc-800 text-zinc-400">
                <tr>
                  <th className="py-2 px-2">الكود</th>
                  <th className="py-2 px-2">العميل</th>
                  <th className="py-2 px-2">الهارد</th>
                  <th className="py-2 px-2">الصحة</th>
                  <th className="py-2 px-2">الربح</th>
                  <th className="py-2 px-2">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 px-2 code-ltr font-bold text-amber-400">{t.code}</td>
                    <td className="py-2 px-2">{t.customer}</td>
                    <td className="py-2 px-2 code-ltr text-zinc-300">{t.model}</td>
                    <td className="py-2 px-2 font-mono">
                      <span className="text-red-400">{t.healthBefore}%</span> → <span className="text-emerald-400">{t.healthAfter}%</span>
                    </td>
                    <td className="py-2 px-2 font-mono text-emerald-400">{t.price - t.cost} ج.م</td>
                    <td className="py-2 px-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => downloadCertificateHtml(t)}
                        className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
                      >
                        طباعة
                      </button>
                      <button
                        type="button"
                        onClick={() => setTickets((prev) => prev.filter((x) => x.id !== t.id))}
                        className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
