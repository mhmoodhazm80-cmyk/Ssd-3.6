import React, { useMemo, useState } from 'react';
import { BatteryCharging, AlertTriangle, CheckCircle2, Cpu, Download, FileText, Gauge, ShieldCheck, Zap } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { useLang } from '../context/LangContext';

interface BatteryState {
  brand: string;
  chip: string;
  cellsCount: 3 | 4;
  designCapacityMah: number;
  fullChargeCapacityMah: number;
  designVoltageMv: number;
  cycleCount: number;
  tempC: number;
  cellMv: [number, number, number, number];
  pfFlag: boolean;
  sealed: boolean;
}

const BATTERY_PRESETS: Array<{ label: string; state: BatteryState }> = [
  {
    label: 'Dell (خلية غير متوازنة)',
    state: {
      brand: 'Dell Latitude',
      chip: 'BQ20Z95',
      cellsCount: 3,
      designCapacityMah: 4400,
      fullChargeCapacityMah: 3180,
      designVoltageMv: 11100,
      cycleCount: 312,
      tempC: 27,
      cellMv: [3890, 3885, 3420, 0],
      pfFlag: false,
      sealed: true,
    },
  },
  {
    label: 'Lenovo (مقفولة PF)',
    state: {
      brand: 'Lenovo ThinkPad',
      chip: 'BQ40Z55',
      cellsCount: 3,
      designCapacityMah: 4800,
      fullChargeCapacityMah: 2950,
      designVoltageMv: 11400,
      cycleCount: 410,
      tempC: 29,
      cellMv: [3710, 3695, 2150, 0],
      pfFlag: true,
      sealed: true,
    },
  },
  {
    label: 'HP (ممتازة تحتاج معايرة)',
    state: {
      brand: 'HP Pavilion',
      chip: 'BQ20Z45',
      cellsCount: 4,
      designCapacityMah: 3600,
      fullChargeCapacityMah: 3150,
      designVoltageMv: 14800,
      cycleCount: 148,
      tempC: 26,
      cellMv: [3910, 3905, 3915, 3900],
      pfFlag: false,
      sealed: false,
    },
  },
];

const BMS_CHIPS = [
  { chip: 'TI BQ20Z45 / Z70 / Z95', protocol: 'SMBus (0x0B)', notes: 'أكثر شرائح Dell/HP/Lenovo انتشاراً — تفك عبر EV2300/EV2400/CP2112 ثم Unseal & Clear PF.' },
  { chip: 'TI BQ40Z50 / Z55 / Z60', protocol: 'SMBus (0x0B)', notes: 'شرائح حديثة (Lenovo/HP) — تحتاج مطابقة رمز Unseal وموازنة الخلايا أقل من 30mV قبل الشحن.' },
  { chip: 'TI BQ30Z55 / BQ3060', protocol: 'SMBus (0x0B)', notes: 'مشهورة في Dell و Acer و Asus — قفل PF يُفعل لو هبطت خلية تحت 2.5V.' },
  { chip: 'TI BQ8030 / Sanyo', protocol: 'SMBus (0x0B)', notes: 'بعض موديلات Sanyo/Sony/Lenovo — تفحص بالـ EV2400 أو CP2112.' },
  { chip: 'Renesas R2J240 / M37512', protocol: 'SMBus (0x0B)', notes: 'مشهورة في HP/Toshiba/Fujitsu — حساس جداً لتوصيل الأرضي (GND) قبل Clock/Data.' },
  { chip: 'O2Micro OZ890 / MAX17817', protocol: 'SMBus (0x0B)', notes: 'موجودة في Acer/Asus الاقتصادية — افحص الفيوز الحراري (Thermal Fuse) قبل البرمجة.' },
];

const LINUX_BAT_SCRIPT = `#!/usr/bin/env bash
# Genius Battery Lab — Live Laptop Battery Diagnostics + SMBus Probe
echo "=== 1) Active OS Battery Info (/sys/class/power_supply) ==="
for b in /sys/class/power_supply/BAT*; do
  [ -d "$b" ] || continue
  echo "--- $b ---"
  for f in manufacturer model_name technology status cycle_count voltage_now current_now energy_full_design energy_full charge_full_design charge_full capacity; do
    [ -f "$b/$f" ] && echo "  $f = $(cat "$b/$f")"
  done
done

echo ""
echo "=== 2) UPower Report ==="
command -v upower >/dev/null && upower -e | grep BAT | xargs -r -n1 upower -i || true

echo ""
echo "=== 3) SMBus / I2C Devices (Address 0x0b = Smart Battery) ==="
if command -v i2cdetect >/dev/null; then
  i2cdetect -l
  echo "To read raw registers from bus N (replace N):"
  echo "  sudo i2cget -y N 0x0b 0x09 w   # Voltage (mV)"
  echo "  sudo i2cget -y N 0x0b 0x10 w   # Full Charge Capacity (mAh)"
  echo "  sudo i2cget -y N 0x0b 0x18 w   # Design Capacity (mAh)"
  echo "  sudo i2cget -y N 0x0b 0x17 w   # Cycle Count"
  echo "  sudo i2cget -y N 0x0b 0x3c w   # Cell 4 Voltage (mV)"
  echo "  sudo i2cget -y N 0x0b 0x3f w   # Cell 1 Voltage (mV)"
fi`;

const CHARGE_THRESHOLD_SCRIPT = `#!/usr/bin/env bash
# Genius Battery Lab v3.6 — Set 80% Battery Charge Limit (Longevity Mode!)
# Supports ThinkPad / ASUS / Dell / Huawei / Lenovo IdeaPad / TLP
set -u
LIMIT="\${1:-80}"
echo "=== Applying Charge Threshold Limit: \${LIMIT}% ==="
APPLIED=0
for BAT in /sys/class/power_supply/BAT*; do
  [ -d "$BAT" ] || continue
  if [ -w "$BAT/charge_control_end_threshold" ]; then
    echo "$LIMIT" | sudo tee "$BAT/charge_control_end_threshold" && APPLIED=1
  fi
  if [ -w "$BAT/charge_stop_threshold" ]; then
    echo "$LIMIT" | sudo tee "$BAT/charge_stop_threshold" && APPLIED=1
  fi
done
if [ -w /sys/bus/platform/drivers/ideapad_acpi/VPC2004:00/conservation_mode ]; then
  echo 1 | sudo tee /sys/bus/platform/drivers/ideapad_acpi/VPC2004:00/conservation_mode && APPLIED=1
fi
if [ "$APPLIED" -eq 0 ]; then
  echo "[INFO] Direct sysfs threshold not exposed. Try: sudo tlp setcharge 60 $LIMIT BAT0"
else
  echo "[OK] Charge threshold applied! Keeps Li-Ion cells healthier for 2x-3x longer lifespan."
fi`;

const CALIBRATION_CYCLE_SCRIPT = `#!/usr/bin/env bash
# Genius Battery Lab v3.6 — Safe Battery Calibration Cycle Monitor (Logs every 30s)
set -u
LOG="$HOME/Genius_Battery_Calibration_$(date +%Y%m%d_%H%M%S).csv"
echo "timestamp,status,capacity_pct,voltage_uv,current_ua" > "$LOG"
echo "Logging to: $LOG (Press Ctrl+C to stop)"
echo "STEPS: 1) Charge to 100% + rest 30m  2) Unplug & drain to ~10%  3) Recharge to 100%."
while true; do
  B="$(ls -d /sys/class/power_supply/BAT* 2>/dev/null | head -n1)"
  [ -z "$B" ] && { echo "No battery detected."; exit 1; }
  ST="$(cat "$B/status" 2>/dev/null || echo ?)"
  CAP="$(cat "$B/capacity" 2>/dev/null || echo 0)"
  V="$(cat "$B/voltage_now" 2>/dev/null || echo 0)"
  C="$(cat "$B/current_now" 2>/dev/null || cat "$B/power_now" 2>/dev/null || echo 0)"
  LINE="$(date +%H:%M:%S),$ST,$CAP,$V,$C"
  echo "$LINE" | tee -a "$LOG"
  sleep 30
done`;

const PYTHON_SMBUS_SCRIPT = `#!/usr/bin/env python3
# Genius Battery Lab v3.6 — FULL Smart Battery (0x0B) SMBus Register Dump
# Reads Manufacturer, Chemistry, Serial, Voltage, Current, Temp, Design/FCC, Cycles, Status & Cells!
# Works on Linux I2C or CP2112 bridge. Install: pip install smbus2
import sys
try:
    from smbus2 import SMBus
except ImportError:
    print("Run: pip install smbus2")
    sys.exit(1)

BUS = int(sys.argv[1]) if len(sys.argv) > 1 else 0
ADDR = 0x0B

def rw(bus, reg):
    return bus.read_word_data(ADDR, reg)

def rws(bus, reg):
    v = bus.read_word_data(ADDR, reg)
    return v - 0x10000 if v >= 0x8000 else v

def rstr(bus, reg):
    try:
        data = bus.read_i2c_block_data(ADDR, reg, 16)
        ln = min(data[0], len(data) - 1)
        return bytes(data[1:1+ln]).decode('ascii', errors='ignore').strip()
    except Exception:
        return "N/A"

with SMBus(BUS) as bus:
    mfg    = rstr(bus, 0x20)
    dev_n  = rstr(bus, 0x21)
    chem   = rstr(bus, 0x22)
    design = rw(bus, 0x18)
    dvolt  = rw(bus, 0x19)
    fcc    = rw(bus, 0x10)
    remcap = rw(bus, 0x0F)
    volt   = rw(bus, 0x09)
    curr   = rws(bus, 0x0A)
    cyc    = rw(bus, 0x17)
    ser    = rw(bus, 0x1C)
    stat   = rw(bus, 0x16)
    temp_c = round((rw(bus, 0x08) / 10.0) - 273.15, 1)
    health = round((fcc / design) * 100, 1) if design else 0
    print(f"Manufacturer   : {mfg} | Device: {dev_n} | Chem: {chem} | Serial: {ser}")
    print(f"Voltage        : {volt} mV (Design: {dvolt} mV) | Current: {curr} mA")
    print(f"Temperature    : {temp_c} C | Cycles: {cyc} | Status Flags: 0x{stat:04X}")
    print(f"Capacity       : Design={design} mAh | FCC={fcc} mAh | Rem={remcap} mAh | Health={health}%")
    for idx, reg in enumerate([0x3F, 0x3E, 0x3D, 0x3C], start=1):
        try:
            print(f"Cell {idx} Voltage : {rw(bus, reg)} mV")
        except Exception:
            pass`;

export const BatteryLabView: React.FC = () => {
  const { t } = useLang();
  const [bat, setBat] = useState<BatteryState>(BATTERY_PRESETS[0].state);
  const [tab, setTab] = useState<'analyzer' | 'chips' | 'scripts'>('analyzer');
  const [loadCurrentMa, setLoadCurrentMa] = useState(1500);
  const [voltageDropMv, setVoltageDropMv] = useState(260);
  const [chargeLimitPct, setChargeLimitPct] = useState(80);

  const activeCells = bat.cellMv.slice(0, bat.cellsCount);
  const packVoltageMv = activeCells.reduce((a, b) => a + b, 0);
  const maxCell = Math.max(...activeCells);
  const minCell = Math.min(...activeCells);
  const deltaMv = maxCell - minCell;
  const healthPct =
    bat.designCapacityMah > 0
      ? Math.min(120, Math.round((bat.fullChargeCapacityMah / bat.designCapacityMah) * 1000) / 10)
      : 0;
  const wearPct = Math.max(0, Math.round((100 - healthPct) * 10) / 10);

  // Safe calibration currents
  const recChargeMa = Math.round(bat.designCapacityMah * 0.5);
  const recDischargeMa = Math.round(bat.designCapacityMah * 0.2);
  const estDischargeMin = recDischargeMa > 0 ? Math.round((bat.fullChargeCapacityMah / recDischargeMa) * 60) : 0;

  const verdict = useMemo(() => {
    if (minCell < 2500) {
      return {
        tone: 'danger' as const,
        title: 'خلية منهارة تحت 2.5V — خطر شحن مباشر!',
        text: 'توقّف! استبدل الخلية الميتة (أو اشحنها منفردة بحذر على باور سبلاي بتيار 200mA للمتابعة إن لم تسخن)، ثم فك قفل PF وأعد المعايرة.',
      };
    }
    if (bat.pfFlag) {
      return {
        tone: 'danger' as const,
        title: 'الشريحة مقفولة بـ Permanent Failure (PF)',
        text: 'الفيوز الحراري قد يكون مفصولاً أو الشريحة سجّلت PF. افحص الفيوز بالملتميتر أولاً، عالج سبب الخلل، ثم نفّذ Unseal + Clear PF.',
      };
    }
    if (deltaMv > 150) {
      return {
        tone: 'warn' as const,
        title: `عدم اتزان حاد بين الخلايا (${deltaMv} mV)`,
        text: 'يجب موازنة الخلايا (Balancing) لتصبح الفجوة أقل من 30mV قبل إعادة شحن البك أو تصفير العدادات.',
      };
    }
    if (healthPct < 55) {
      return {
        tone: 'warn' as const,
        title: `نسبة التآكل مرتفعة (${wearPct}% Wear)`,
        text: 'الخلايا ضعيفة فعلياً. الأفضل استبدال طقم الخلايا (Re-cell) ثم إعادة ضبط Design Capacity و Cycle Count.',
      };
    }
    return {
      tone: 'ok' as const,
      title: 'البطارية سليمة — جاهزة للمعايرة السريعة',
      text: 'فارق الجهد ممتاز وحالة الشريحة سليمة. نفّذ دورة شحن 0.5C ثم تفريغ 0.2C لإعادة ضبط قراءة FCC بدقة.',
    };
  }, [minCell, bat.pfFlag, deltaMv, healthPct, wearPct]);

  const setCellValue = (index: number, val: number) => {
    const next: [number, number, number, number] = [...bat.cellMv] as [number, number, number, number];
    next[index] = Math.max(0, Math.min(4500, val));
    setBat({ ...bat, cellMv: next });
  };

  const estIrMohm = loadCurrentMa > 0 ? Math.round((voltageDropMv / loadCurrentMa) * 1000) : 0;
  const irPerCellMohm = bat.cellsCount > 0 ? Math.round(estIrMohm / bat.cellsCount) : 0;
  const irStatus =
    irPerCellMohm <= 65
      ? { label: t('ممتازة (جديدة / قوية)', 'Excellent'), color: 'text-emerald-500' }
      : irPerCellMohm <= 120
        ? { label: t('متوسطة (مقبولة)', 'Fair'), color: 'text-amber-500' }
        : { label: t('مرتفعة (الخلايا مجهدة)', 'High — Replace Cells'), color: 'text-rose-500' };

  const exportBatteryHtmlReport = () => {
    const stamp = new Date().toLocaleString('ar-EG');
    const rows = activeCells
      .map(
        (mv, idx) =>
          `<tr><td>Cell ${idx + 1}</td><td style="font-family:monospace">${mv} mV (${(mv / 1000).toFixed(3)} V)</td><td style="color:${mv < 2500 ? '#f87171' : maxCell - mv > 100 ? '#fbbf24' : '#34d399'}">${mv < 2500 ? 'منهارة' : maxCell - mv > 100 ? 'غير متوازنة' : 'سليمة'}</td></tr>`,
      )
      .join('');
    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير بطارية جينس v3.6</title>
    <style>body{background:#09090b;color:#f4f4f5;font-family:system-ui,sans-serif;padding:28px;max-width:900px;margin:auto}h1{color:#ef4444;border-bottom:2px solid #dc2626;padding-bottom:10px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}.card{background:#121216;border:1px solid #27272a;padding:12px;border-radius:8px;text-align:center}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #27272a;padding:10px;text-align:right}</style></head>
    <body><h1>مختبر جينس — تقرير فحص البطارية v3.6</h1>
    <p>النوع: ${bat.brand} | الشريحة: ${bat.chip} | التاريخ: ${stamp} · م/احمد شريف</p>
    <div class="grid">
      <div class="card"><div>الصحة (Health)</div><h2>${healthPct}%</h2></div>
      <div class="card"><div>التآكل (Wear)</div><h2>${wearPct}%</h2></div>
      <div class="card"><div>فرق الخلايا</div><h2>${deltaMv} mV</h2></div>
      <div class="card"><div>المقاومة الداخلية</div><h2>${irPerCellMohm} mΩ/cell</h2></div>
    </div>
    <p><strong>القرار الفني:</strong> ${verdict.title} — ${verdict.text}</p>
    <table><thead><tr><th>الخلية</th><th>الجهد</th><th>الحالة</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genius_battery_report_${bat.chip || 'bms'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadFile = (name: string, content: string) => {
    const blob = new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-genius-fade-up">
      <div className="pb-5 border-b border-slate-200 dark:border-[#1E293B] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            مختبر بطاريات اللابتوب (بديل NLBA الحديث)
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            تحليل ذكي لقراءات <strong>SMBus / SBS</strong>، كشف تباين الخلايا (Cell Imbalance mV)، حساب الصحة والتآكل،
            معايرة الشحن والتفريغ، ودليل شرائح <span className="code-ltr">BQ20Z / BQ40Z / R2J240</span> وفك أقفال PF.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          {BATTERY_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setBat(p.state)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#101620] hover:bg-slate-200 dark:hover:bg-[#1C2533] border border-slate-200 dark:border-[#1E293B] rounded-md cursor-pointer whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={exportBatteryHtmlReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t('تصدير تقرير HTML', 'Export HTML Report')}</span>
          </button>
        </div>
      </div>

      {/* NEW v3.6: Quick Workshop Action Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => downloadFile('genius_battery_limit80.sh', CHARGE_THRESHOLD_SCRIPT.replace(':-80', `:-${chargeLimitPct}`))}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-emerald-500/50 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-950/40 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{t(`سكربت حد شحن ${chargeLimitPct}%`, `${chargeLimitPct}% Charge Limiter`)}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadFile('genius_battery_calibration.sh', CALIBRATION_CYCLE_SCRIPT)}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-amber-500/50 bg-amber-50/70 dark:bg-amber-950/25 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-950/40 cursor-pointer"
        >
          <Zap className="w-4 h-4 shrink-0" />
          <span>{t('سكربت دورة المعايرة', 'Calibration Cycle Logger')}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadFile('genius_battery_reader.py', PYTHON_SMBUS_SCRIPT)}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-blue-500/50 bg-blue-50/70 dark:bg-blue-950/25 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-950/40 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t('قارئ SMBus كامل (.py)', 'Full SMBus Reader (.py)')}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadFile('genius_battery_smbus.sh', LINUX_BAT_SCRIPT)}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-red-500/50 bg-red-50/70 dark:bg-red-950/25 text-red-700 dark:text-red-300 text-xs font-bold hover:bg-red-100 dark:hover:bg-red-950/40 cursor-pointer"
        >
          <Gauge className="w-4 h-4 shrink-0" />
          <span>{t('فحص البطارية الحي (.sh)', 'Live Battery Dump (.sh)')}</span>
        </button>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#101620] rounded-lg border border-slate-200 dark:border-[#1E293B] w-fit">
        {(
          [
            { id: 'analyzer', label: 'محلل البطارية والخلايا + المعايرة' },
            { id: 'chips', label: 'دليل شرائح BMS والتوصيل (Pinout)' },
            { id: 'scripts', label: 'سكربتات قراءة SMBus الحقيقية' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'bg-white dark:bg-[#0A0E14] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'analyzer' && (
        <div className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-[#1E293B] border border-slate-200 dark:border-[#1E293B] rounded-lg bg-white dark:bg-[#101620]">
            <div className="p-4">
              <div className="text-xs text-slate-500">الصحة (Health)</div>
              <div className={`mt-1 text-2xl font-bold tabular ${healthPct >= 75 ? 'text-emerald-500' : healthPct >= 55 ? 'text-amber-500' : 'text-rose-500'}`}>
                {healthPct}%
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">التآكل (Wear)</div>
              <div className="mt-1 text-2xl font-bold tabular text-slate-900 dark:text-slate-100">{wearPct}%</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">فرق الخلايا (Delta)</div>
              <div className={`mt-1 text-2xl font-bold tabular ${deltaMv <= 30 ? 'text-emerald-500' : deltaMv <= 150 ? 'text-amber-500' : 'text-rose-500'}`}>
                {deltaMv} <span className="text-xs font-normal">mV</span>
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">جهد البطارية الكلي</div>
              <div className="mt-1 text-2xl font-bold tabular text-blue-500">
                {(packVoltageMv / 1000).toFixed(2)} <span className="text-xs font-normal">V</span>
              </div>
            </div>
            <div className="p-4 col-span-2 lg:col-span-1">
              <div className="text-xs text-slate-500">الدورات / الحرارة</div>
              <div className="mt-1 text-lg font-bold tabular text-slate-900 dark:text-slate-100">
                {bat.cycleCount} · {bat.tempC}°C
              </div>
            </div>
          </div>

          {/* Verdict Banner */}
          <div
            className={`rounded-lg border p-4 flex items-start gap-3 text-sm ${
              verdict.tone === 'ok'
                ? 'border-emerald-300/60 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                : verdict.tone === 'warn'
                  ? 'border-amber-300/60 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200'
                  : 'border-rose-300/60 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/25 text-rose-900 dark:text-rose-200'
            }`}
          >
            {verdict.tone === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <div className="font-semibold">{verdict.title}</div>
              <div className="text-xs opacity-90 leading-relaxed">{verdict.text}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Inputs */}
            <aside className="xl:col-span-5 rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold pb-3 border-b border-slate-200 dark:border-[#1E293B]">
                <BatteryCharging className="w-4 h-4 text-blue-500" />
                <span>إدخال قراءات البطارية (SMBus)</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">الشريحة (BMS)</label>
                  <input
                    value={bat.chip}
                    onChange={(e) => setBat({ ...bat, chip: e.target.value })}
                    className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">عدد الخلايا (Series)</label>
                  <select
                    value={bat.cellsCount}
                    onChange={(e) => setBat({ ...bat, cellsCount: Number(e.target.value) as 3 | 4 })}
                    className="w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-2"
                  >
                    <option value={3}>3S (10.8V / 11.1V)</option>
                    <option value={4}>4S (14.4V / 14.8V)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Design Cap (mAh)</label>
                  <input
                    type="number"
                    value={bat.designCapacityMah}
                    onChange={(e) => setBat({ ...bat, designCapacityMah: Number(e.target.value) || 0 })}
                    className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Full Charge Cap (mAh)</label>
                  <input
                    type="number"
                    value={bat.fullChargeCapacityMah}
                    onChange={(e) => setBat({ ...bat, fullChargeCapacityMah: Number(e.target.value) || 0 })}
                    className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">عدد الدورات</label>
                  <input
                    type="number"
                    value={bat.cycleCount}
                    onChange={(e) => setBat({ ...bat, cycleCount: Number(e.target.value) || 0 })}
                    className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">الحرارة (°C)</label>
                  <input
                    type="number"
                    value={bat.tempC}
                    onChange={(e) => setBat({ ...bat, tempC: Number(e.target.value) || 0 })}
                    className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-2"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-[#1E293B] space-y-2.5 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-300">جهد كل خلية (mV)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {Array.from({ length: bat.cellsCount }).map((_, idx) => (
                    <div key={idx}>
                      <label className="block text-slate-500 mb-1">Cell {idx + 1} (mV)</label>
                      <input
                        type="number"
                        step={10}
                        value={bat.cellMv[idx]}
                        onChange={(e) => setCellValue(idx, Number(e.target.value) || 0)}
                        className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-1.5"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-[#1E293B] flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bat.pfFlag}
                    onChange={(e) => setBat({ ...bat, pfFlag: e.target.checked })}
                    className="h-4 w-4 rounded text-rose-600"
                  />
                  <span>علم PF مفعّل (Permanent Failure)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bat.sealed}
                    onChange={(e) => setBat({ ...bat, sealed: e.target.checked })}
                    className="h-4 w-4 rounded text-blue-600"
                  />
                  <span>الشريحة Sealed</span>
                </label>
              </div>
            </aside>

            {/* Cell Bars & Calibration Calculator */}
            <section className="xl:col-span-7 space-y-5">
              <div className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-4">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  خريطة توازن الخلايا (Cell Voltage Balance)
                </h2>
                <div className="space-y-3.5">
                  {activeCells.map((mv, idx) => {
                    const pct = Math.max(0, Math.min(100, ((mv - 2000) / 2300) * 100));
                    const isLow = mv < 2500;
                    const isOff = maxCell - mv > 100;
                    const barColor = isLow
                      ? 'bg-rose-500'
                      : isOff
                        ? 'bg-amber-500'
                        : 'bg-emerald-500';
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            الخلية {idx + 1} (Cell {idx + 1})
                          </span>
                          <span className="code-ltr font-semibold tabular text-slate-900 dark:text-slate-100">
                            {mv} mV ({(mv / 1000).toFixed(3)} V)
                          </span>
                        </div>
                        <div className="h-3.5 w-full bg-slate-100 dark:bg-[#0A0E14] rounded-md overflow-hidden border border-slate-200 dark:border-[#1E293B]">
                          <div
                            className={`h-full rounded-md transition-[width] duration-300 ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  حاسبة دورة المعايرة الآمنة (Charge / Discharge)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0A0E14] border border-slate-200 dark:border-[#1E293B]">
                    <div className="text-slate-500">تيار الشحن الموصى (0.5C)</div>
                    <div className="mt-1 text-lg font-bold tabular text-blue-500">{recChargeMa} mA</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      الجهد الأقصى: {(bat.cellsCount * 4.2).toFixed(1)} V
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0A0E14] border border-slate-200 dark:border-[#1E293B]">
                    <div className="text-slate-500">تيار التفريغ الموصى (0.2C)</div>
                    <div className="mt-1 text-lg font-bold tabular text-amber-500">{recDischargeMa} mA</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      القطع الآمن: {(bat.cellsCount * 3.0).toFixed(1)} V
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0A0E14] border border-slate-200 dark:border-[#1E293B]">
                    <div className="text-slate-500">الزمن المتوقع للتفريغ</div>
                    <div className="mt-1 text-lg font-bold tabular text-emerald-500">
                      {Math.floor(estDischargeMin / 60)}س {estDischargeMin % 60}د
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      راحة 30 دقيقة بين الشحن والتفريغ
                    </div>
                  </div>
                </div>
              </div>

              {/* NEW v3.6: Internal Resistance Estimator + Charge Threshold Selector */}
              <div className="rounded-lg border border-red-900/40 bg-white dark:bg-[#101620] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-red-500" />
                    <span>{t('حاسبة المقاومة الداخلية (IR) وحد الشحن لإطالة العمر', 'Internal Resistance (IR) & Charge Threshold')}</span>
                  </h2>
                  <span className={`text-xs font-bold ${irStatus.color}`}>
                    {irPerCellMohm} mΩ/cell · {irStatus.label}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1">{t('تيار الحمل (mA)', 'Load Current (mA)')}</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={loadCurrentMa}
                      onChange={(e) => setLoadCurrentMa(Math.max(100, Number(e.target.value) || 100))}
                      className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('هبوط الجهد (ΔmV)', 'Voltage Drop (ΔmV)')}</label>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={voltageDropMv}
                      onChange={(e) => setVoltageDropMv(Math.max(0, Number(e.target.value) || 0))}
                      className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('حد الشحن الأقصى (%)', 'Max Charge Limit (%)')}</label>
                    <select
                      value={chargeLimitPct}
                      onChange={(e) => setChargeLimitPct(Number(e.target.value))}
                      className="code-ltr w-full rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-2.5 py-1.5"
                    >
                      <option value={60}>60% (Storage)</option>
                      <option value={80}>80% (Recommended)</option>
                      <option value={85}>85%</option>
                      <option value={100}>100% (Full)</option>
                    </select>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t(`المقاومة الكلية للباك: ${estIrMohm} mΩ (متوسط ${irPerCellMohm} mΩ لكل خلية من أصل ${bat.cellsCount}S).`, `Estimated pack IR: ${estIrMohm} mΩ (${irPerCellMohm} mΩ avg per cell across ${bat.cellsCount}S).`)}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === 'chips' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BMS_CHIPS.map((c) => (
            <article
              key={c.chip}
              className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-blue-500" />
                  <h3 className="code-ltr text-sm font-bold text-slate-900 dark:text-slate-100">
                    {c.chip}
                  </h3>
                </div>
                <span className="code-ltr text-[11px] text-slate-500">{c.protocol}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{c.notes}</p>
            </article>
          ))}
        </div>
      )}

      {tab === 'scripts' && (
        <div className="space-y-5">
          <CodeBlock
            code={LINUX_BAT_SCRIPT}
            title="genius_battery_smbus.sh"
            language="bash"
            maxHeightClass="max-h-72"
            onDownload={() => downloadFile('genius_battery_smbus.sh', LINUX_BAT_SCRIPT)}
            downloadLabel="تحميل سكربت Linux"
          />
          <CodeBlock
            code={PYTHON_SMBUS_SCRIPT}
            title="genius_battery_reader.py (v3.6 Full Dump)"
            language="python"
            maxHeightClass="max-h-72"
            onDownload={() => downloadFile('genius_battery_reader.py', PYTHON_SMBUS_SCRIPT)}
            downloadLabel="تحميل قارئ SMBus"
          />
          <CodeBlock
            code={CHARGE_THRESHOLD_SCRIPT}
            title="genius_battery_limit80.sh (حد الشحن)"
            language="bash"
            maxHeightClass="max-h-64"
            onDownload={() => downloadFile('genius_battery_limit80.sh', CHARGE_THRESHOLD_SCRIPT)}
            downloadLabel="تحميل"
          />
          <CodeBlock
            code={CALIBRATION_CYCLE_SCRIPT}
            title="genius_battery_calibration.sh (مراقبة المعايرة)"
            language="bash"
            maxHeightClass="max-h-64"
            onDownload={() => downloadFile('genius_battery_calibration.sh', CALIBRATION_CYCLE_SCRIPT)}
            downloadLabel="تحميل"
          />
        </div>
      )}
    </div>
  );
};
