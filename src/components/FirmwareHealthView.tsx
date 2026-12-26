import React, { useMemo, useRef, useState } from 'react';
import { Activity, AlertTriangle, BarChart3, CheckCircle2, Cpu, Download, FileCode2, GitCompareArrows, Info, Sparkles, Upload, Wrench, Zap } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { useLang } from '../context/LangContext';

interface VendorFwProfile {
  id: string;
  label: string;
  extractTool: string;
  officialUpdater: string;
  healthAction: string;
  honestyNote: string;
  linuxExtractCmd: string;
  flashOrRemapCmd: string;
}

const FW_PROFILES: VendorFwProfile[] = [
  {
    id: 'phison',
    label: 'Phison (Kingston / Patriot / Gigabyte)',
    extractTool: 'phison_flash_id.exe',
    officialUpdater: 'S11 Flasher / repairS11 / Phison MPTool',
    healthAction: 'إعادة شحن الفيرموير + Bad Block Scan + Clear SMART عبر MPTool',
    honestyNote:
      'يمكن استخراج بيانات الفيرموير وFlash ID ثم إعادة التهيئة المصنعية لعزل البلوكات الميتة؛ يجب دائماً اختبار كتابة كامل بعد التصفير قبل البيع.',
    linuxExtractCmd: `DEV="/dev/sdX"
OUT="fw_phison_$(date +%Y%m%d_%H%M%S).txt"
{
  echo "=== Genius Lab Firmware Snapshot (Phison) ==="
  lsblk -o NAME,MODEL,SERIAL,SIZE,TRAN "$DEV"
  smartctl -x "$DEV"
  hdparm -I "$DEV"
} > "$OUT" 2>&1
echo "Saved: $OUT — Next: run phison_flash_id.exe on Windows SATA Native to get NAND Flash ID!"`,
    flashOrRemapCmd: `# خطوات إعادة التهيئة ورفع الاستقرار بعد تلف الفيرموير (Phison):
# 1. شغّل phison_flash_id.exe على منفذ SATA مباشر (بدون USB).
# 2. احفظ رقم FW (مثل SBFM61.3) و Flash ID (مثل 98 3C 98 B3).
# 3. اختر حزمة S11 Flasher أو MPTool المطابقة لنفس العائلة.
# 4. فعّل Bad Block Scan + Reset Smart (عند استخدام MPTool في وضع ROM).
# 5. افصل الكهرباء 15 ثانية ثم نفّذ اختبار fio CRC32C للتأكد أن الهارد سليم فعلياً!`,
  },
  {
    id: 'smi',
    label: 'Silicon Motion (ADATA / Crucial BX / Lexar)',
    extractTool: 'smi_flash_id.exe',
    officialUpdater: 'SM2258XT / SM2259XT / SM2246 MPTool',
    healthAction: 'Pretest Scan + ISP Rebuild + تصفير عدادات النظام بعد عزل التالف',
    honestyNote:
      'متحكمات SMI ممتازة في إعادة الفرز المصنعي (Pretest Level 2/3) وعند وجود Bad Blocks في داي واحد يمكن تقليل السعة رسمياً لإنقاذ الهارد بثبات حقيقي.',
    linuxExtractCmd: `DEV="/dev/sdX"
OUT="fw_smi_$(date +%Y%m%d_%H%M%S).txt"
{
  echo "=== Genius Lab Firmware Snapshot (SMI) ==="
  smartctl -x "$DEV"
  hdparm -I "$DEV"
} > "$OUT" 2>&1
echo "Saved: $OUT — Run smi_flash_id.exe on Windows to match MPTool package!"`,
    flashOrRemapCmd: `# خطوات العمل داخل SMI MPTool:
# 1. Config Password عادة: 320 أو فراغ.
# 2. Auto Detect Flash وتأكد أن الرمز يطابق smi_flash_id.exe.
# 3. Pretest: Erase All Block + Scan Level 2 (أو Level 3 للبلوكات الضعيفة).
# 4. لتفعيل سعة موثوقة لو الشرائح منهكة: اخفض Capacity خطوة (مثال 240GB -> 120GB).
# 5. بعد PASS: اعمل Power Cycle 15 ثانية ثم اختبار كتابة كاملة.`,
  },
  {
    id: 'realtek_maxio',
    label: 'Realtek / Maxio / Yeestor (صيني واقتصادي)',
    extractTool: 'rtl_flash_id.exe / maxio_nvme_fid.exe / yeestor_flash_id.exe',
    officialUpdater: 'Realtek SSDMP / Maxio MPTool / YS9082 MPTool',
    healthAction: 'إصلاح السعة الوهمية (4TB -> الحقيقية) + RDT + إعادة بناء FTL',
    honestyNote:
      'أهم ميزة هنا: تصحيح السعة الوهمية (128GB التي تقرأ 4TB) عبر Flash ID و MPTool لتضبط على السعة الحقيقية للشريحة وتعمل بثبات تام.',
    linuxExtractCmd: `DEV="/dev/sdX"
OUT="fw_econ_$(date +%Y%m%d_%H%M%S).txt"
{
  echo "=== Genius Lab Firmware Snapshot (Realtek/Maxio/Yeestor) ==="
  lsblk -b -o NAME,MODEL,SERIAL,SIZE "$DEV"
  smartctl -x "$DEV" 2>&1 || true
  nvme id-ctrl "$DEV" 2>&1 || true
} > "$OUT" 2>&1
echo "Saved: $OUT"`,
    flashOrRemapCmd: `# لإنقاذ الهاردات الصينية وضبط السعة الحقيقية:
# 1. نفّذ f3probe --destructive "$DEV" لمعرفة السعة الحقيقية للشرائح.
# 2. استخرج Flash ID بالأداة المطابقة (rtl / maxio / yeestor).
# 3. اضبط السعة الحقيقية يدوياً في MPTool وشغّل RDT/Sort Scan.
# 4. بعد PASS: أعد التوصيل وافحص بـ fio للتأكد من عدم رجوع خطأ السعة.`,
  },
  {
    id: 'hdd_all',
    label: 'هاردات HDD الميكانيكية (Seagate / WD / HGST / Toshiba)',
    extractTool: 'smartctl / SeaChest / Victoria',
    officialUpdater: 'Victoria 5.37 / SeaChest_Firmware',
    healthAction: 'إعادة تخصيص قطاعات Pending الضعيفة (Remap / Overwrite) لاستعادة الصحة فعلياً',
    honestyNote:
      'على هاردات HDD: كتابة الصفر على قطاعات Pending الوهمية (Logical Bad Sectors) تُجبر الهارد على إصلاحها أو استبدالها بقطاعات احتياطية سليمة فترتفع الصحة فعلياً وبأمان!',
    linuxExtractCmd: `DEV="/dev/sdX"
OUT="hdd_health_$(date +%Y%m%d_%H%M%S).txt"
smartctl -x "$DEV" > "$OUT" 2>&1
echo "=== Pending / Reallocated / Uncorrectable ==="
grep -iE "Reallocated|Pending|Uncorrectable|CRC|Spin_Retry" "$OUT" || true
echo "Saved: $OUT"`,
    flashOrRemapCmd: `# إعادة إحياء صحة HDD عبر Remap وتصفير القطاعات الضعيفة:
DEV="/dev/sdX"
# 1. كتابة صفرية تتخطى القطاعات الميتة لإجبار المتحكم على إعادة التخصيص:
sudo dd if=/dev/zero of="$DEV" bs=512 conv=noerror,sync oflag=direct status=progress
# 2. تشغيل اختبار SMART طويل للتحقق من نزول Current_Pending_Sector إلى 0:
sudo smartctl -t long "$DEV"
# 3. مراجعة النتيجة بعد انتهاء الاختبار:
sudo smartctl -A "$DEV" | grep -iE "Reallocated|Pending|Uncorrectable"`,
  },
  {
    id: 'tier1_oem',
    label: 'هاردات أصلية (Samsung / Intel / WD / Crucial)',
    extractTool: 'nvme fw-log / fwupdmgr / Vendor Toolbox',
    officialUpdater: 'Samsung Magician / Intel MAS / WD Dashboard / Crucial SE',
    healthAction: 'تحديث الفيرموير الرسمي عبر fwupdmgr أو برنامج الشركة + Sanitize',
    honestyNote:
      'الشركات الكبرى تقفل الفيرموير بتوقيع تشفير رقمي. لا يمكن تزوير عمر الفلاش الفيزيائي — التحديث الرسمي + Sanitize هو الطريقة الحقيقية والآمنة لرفع الأداء ومعالجة أخطاء الفيرموير.',
    linuxExtractCmd: `DEV="/dev/nvme0" # أو /dev/sdX
OUT="fw_oem_$(date +%Y%m%d_%H%M%S).txt"
{
  nvme id-ctrl "$DEV" 2>&1 || smartctl -i "$DEV" 2>&1
  nvme fw-log "$DEV" 2>&1 || true
  nvme smart-log "$DEV" 2>&1 || smartctl -A "$DEV" 2>&1
  command -v fwupdmgr >/dev/null && fwupdmgr get-devices 2>&1 || true
} > "$OUT" 2>&1
echo "Saved: $OUT"`,
    flashOrRemapCmd: `# فحص وتحديث الفيرموير الرسمي على Linux عبر LVFS (fwupdmgr):
sudo fwupdmgr refresh --force
sudo fwupdmgr get-updates
sudo fwupdmgr update
# ثم تنفيذ Sanitize Block Erase لإعادة تنشيط كامل الخلايا:
sudo nvme sanitize /dev/nvme0 --sanact=2`,
  },
];

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  try {
    const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const digest = await crypto.subtle.digest('SHA-256', ab);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return 'unavailable';
  }
}

interface ParsedSmartMap {
  name: string;
  model: string;
  serial: string;
  fw: string;
  passed: string;
  metrics: Record<string, number>;
}

function parseSmartMetrics(name: string, text: string): ParsedSmartMap {
  const res: ParsedSmartMap = {
    name,
    model: 'غير معروف',
    serial: 'غير معروف',
    fw: 'غير معروف',
    passed: 'UNKNOWN',
    metrics: {
      temp: 0,
      poh: 0,
      reallocated: 0,
      pending: 0,
      uncorrectable: 0,
      crc: 0,
      nvmeWear: 0,
      nvmeSpare: 0,
    },
  };
  try {
    const j = JSON.parse(text);
    if (j.model_name) res.model = String(j.model_name);
    if (j.serial_number) res.serial = String(j.serial_number);
    if (j.firmware_version) res.fw = String(j.firmware_version);
    if (j.smart_status?.passed !== undefined) res.passed = j.smart_status.passed ? 'PASSED' : 'FAILED';
    if (j.temperature?.current !== undefined) res.metrics.temp = Number(j.temperature.current) || 0;
    if (j.power_on_time?.hours !== undefined) res.metrics.poh = Number(j.power_on_time.hours) || 0;
    const tbl = j.ata_smart_attributes?.table;
    if (Array.isArray(tbl)) {
      for (const a of tbl) {
        const id = Number(a.id);
        const val = Number(a.raw?.value ?? 0) || 0;
        if (id === 5) res.metrics.reallocated = val;
        if (id === 197) res.metrics.pending = val;
        if (id === 198) res.metrics.uncorrectable = val;
        if (id === 199) res.metrics.crc = val;
        if (id === 9 && !res.metrics.poh) res.metrics.poh = val;
        if ((id === 194 || id === 190) && !res.metrics.temp) res.metrics.temp = val & 0xff;
      }
    }
    const nv = j.nvme_smart_health_information_log;
    if (nv) {
      if (nv.percentage_used !== undefined) res.metrics.nvmeWear = Number(nv.percentage_used) || 0;
      if (nv.available_spare !== undefined) res.metrics.nvmeSpare = Number(nv.available_spare) || 0;
      if (nv.media_errors !== undefined) res.metrics.uncorrectable = Number(nv.media_errors) || 0;
      if (nv.power_on_hours !== undefined && !res.metrics.poh) res.metrics.poh = Number(nv.power_on_hours) || 0;
    }
    return res;
  } catch {
    const mModel = text.match(/Device Model:\s*(.+)|Model Number:\s*(.+)/i);
    const mSer = text.match(/Serial Number:\s*(.+)/i);
    const mFw = text.match(/Firmware Version:\s*(.+)/i);
    const mStat = text.match(/overall-health self-assessment test result:\s*(\w+)/i);
    if (mModel) res.model = (mModel[1] || mModel[2] || '').trim();
    if (mSer) res.serial = mSer[1].trim();
    if (mFw) res.fw = mFw[1].trim();
    if (mStat) res.passed = mStat[1].toUpperCase();
    const grabAttr = (re: RegExp) => {
      const m = text.match(re);
      return m ? parseInt(m[1].replace(/[^0-9]/g, ''), 10) || 0 : 0;
    };
    res.metrics.reallocated = grabAttr(/Reallocated_Sector_Ct(?:\s+\S+){7}\s+(\d+)/i);
    res.metrics.pending = grabAttr(/Current_Pending_Sector(?:\s+\S+){7}\s+(\d+)/i);
    res.metrics.uncorrectable = grabAttr(/Offline_Uncorrectable(?:\s+\S+){7}\s+(\d+)/i);
    res.metrics.crc = grabAttr(/UDMA_CRC_Error_Count(?:\s+\S+){7}\s+(\d+)/i);
    res.metrics.poh = grabAttr(/Power_On_Hours(?:\s+\S+){7}\s+(\d+)/i);
    res.metrics.temp = grabAttr(/Temperature_Celsius(?:\s+\S+){7}\s+(\d+)/i);
    return res;
  }
}

interface BinaryDiffResult {
  matchPct: number;
  diffBytes: number;
  maxLen: number;
  shaA: string;
  shaB: string;
  bins: number[];
  sampleDiffs: Array<{ offset: string; a: string; b: string }>;
}

const SMART_COMPARE_LABELS: Array<{ key: string; label: string; unit?: string; higherIsBad?: boolean }> = [
  { key: 'temp', label: 'الحرارة', unit: '°C', higherIsBad: true },
  { key: 'poh', label: 'ساعات التشغيل', unit: 'h' },
  { key: 'reallocated', label: 'Reallocated (ID 5)', higherIsBad: true },
  { key: 'pending', label: 'Pending (ID 197)', higherIsBad: true },
  { key: 'uncorrectable', label: 'Uncorrectable (ID 198)', higherIsBad: true },
  { key: 'crc', label: 'UDMA CRC (ID 199)', higherIsBad: true },
  { key: 'nvmeWear', label: 'NVMe الاستهلاك', unit: '%', higherIsBad: true },
  { key: 'nvmeSpare', label: 'NVMe الاحتياطي', unit: '%', higherIsBad: false },
];

type FwRepairMode = 'auto_smart' | 'header_only' | 'sector_rebuild';

interface FwRepairResult {
  mode: FwRepairMode;
  healthySize: number;
  corruptSize: number;
  outSize: number;
  repairedSectors: number;
  totalSectors: number;
  zeroDeadSectors: number;
  ffDeadSectors: number;
  headerPatched: boolean;
  sizeAdjusted: boolean;
  shaHealthy: string;
  shaCorrupt: string;
  shaRepaired: string;
  slices: Array<'ok' | 'repaired' | 'dead_fixed' | 'size_pad'>;
  logLines: string[];
  repairedBytes: Uint8Array;
  healthyMagic: string;
  corruptMagic: string;
}

function isAllByte(arr: Uint8Array, start: number, len: number, val: number): boolean {
  const end = Math.min(arr.length, start + len);
  if (end <= start) return false;
  for (let i = start; i < end; i++) {
    if (arr[i] !== val) return false;
  }
  return true;
}

function blockEntropy(arr: Uint8Array, start: number, len: number): number {
  const end = Math.min(arr.length, start + len);
  const n = end - start;
  if (n <= 0) return 0;
  const counts = new Uint32Array(256);
  for (let i = start; i < end; i++) counts[arr[i]]++;
  let ent = 0;
  for (let i = 0; i < 256; i++) {
    if (counts[i] === 0) continue;
    const p = counts[i] / n;
    ent -= p * Math.log2(p);
  }
  return ent;
}

function hexMagic(arr: Uint8Array, len = 8): string {
  return Array.from(arr.slice(0, Math.min(len, arr.length)))
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
}

export const FirmwareHealthView: React.FC = () => {
  const { t } = useLang();
  const [selectedId, setSelectedId] = useState<string>(FW_PROFILES[0].id);
  const [mode, setMode] = useState<'extract' | 'apply'>('extract');
  const [fwDev, setFwDev] = useState('/dev/sdb');
  const [fwFilePath, setFwFilePath] = useState('~/Genius_Firmware/fw_modified.bin');
  const [fwSlot, setFwSlot] = useState('1');

  // NEW v3.6: Smart Firmware File Repair (Healthy Donor -> Corrupted)
  const healthyInputRef = useRef<HTMLInputElement | null>(null);
  const corruptInputRef = useRef<HTMLInputElement | null>(null);
  const [repairOpen, setRepairOpen] = useState(true);
  const [repairMode, setRepairMode] = useState<FwRepairMode>('auto_smart');
  const [donorName, setDonorName] = useState('');
  const [donorBytes, setDonorBytes] = useState<Uint8Array | null>(null);
  const [badName, setBadName] = useState('');
  const [badBytes, setBadBytes] = useState<Uint8Array | null>(null);
  const [repairStepMsg, setRepairStepMsg] = useState('');
  const [repairResult, setRepairResult] = useState<FwRepairResult | null>(null);

  // Interactive .bin Hex/ASCII Patcher state
  const [binName, setBinName] = useState('');
  const [binBytes, setBinBytes] = useState<Uint8Array | null>(null);
  const [binSha, setBinSha] = useState('');
  const [patchOffset, setPatchOffset] = useState('0');
  const [patchHex, setPatchHex] = useState('');
  const [patchStatus, setPatchStatus] = useState('');

  // SMART File Pull & Inspector state
  const [smartFileName, setSmartFileName] = useState('');
  const [smartParsed, setSmartParsed] = useState<Array<{ label: string; value: string; warn?: boolean }>>([]);
  const [smartRawPreview, setSmartRawPreview] = useState('');

  // NEW v3.5: SMART / Firmware Compare state (File A vs File B)
  const [cmpMode, setCmpMode] = useState<'smart' | 'binary'>('smart');
  const [smartA, setSmartA] = useState<ParsedSmartMap | null>(null);
  const [smartB, setSmartB] = useState<ParsedSmartMap | null>(null);
  const [binAName, setBinAName] = useState('');
  const [binBName, setBinBName] = useState('');
  const [binABytes, setBinABytes] = useState<Uint8Array | null>(null);
  const [binBBytes, setBinBBytes] = useState<Uint8Array | null>(null);
  const [binDiff, setBinDiff] = useState<BinaryDiffResult | null>(null);

  const active = FW_PROFILES.find((p) => p.id === selectedId) || FW_PROFILES[0];

  const runSmartFwRepair = async (
    healthy: Uint8Array,
    corrupt: Uint8Array,
    chosenMode: FwRepairMode,
    hName: string,
    bName: string,
  ) => {
    const sectorSize = 512;
    const outLen = chosenMode === 'header_only' ? corrupt.length : Math.max(healthy.length, corrupt.length);
    const out = new Uint8Array(outLen);
    out.set(corrupt.slice(0, Math.min(corrupt.length, outLen)), 0);

    const totalSectors = Math.max(1, Math.ceil(outLen / sectorSize));
    let repairedSectors = 0;
    let zeroDeadSectors = 0;
    let ffDeadSectors = 0;
    let headerPatched = false;
    const sizeAdjusted = corrupt.length !== healthy.length && chosenMode !== 'header_only';
    const logs: string[] = [
      `=== Genius Smart Firmware Repair v3.6 ===`,
      `Mode: ${chosenMode}`,
      `Healthy Donor : ${hName} (${healthy.length.toLocaleString('en-US')} B)`,
      `Corrupted File: ${bName} (${corrupt.length.toLocaleString('en-US')} B)`,
      `Header Magic (Healthy)  : ${hexMagic(healthy)}`,
      `Header Magic (Corrupted): ${hexMagic(corrupt)}`,
    ];

    const sectorStatus = new Uint8Array(totalSectors); // 0=ok, 1=repaired, 2=dead_fixed, 3=size_pad

    // 1) Header & magic check (first 4 KiB = 8 sectors)
    const headerSectors = Math.min(8, Math.ceil(healthy.length / sectorSize), totalSectors);
    for (let s = 0; s < headerSectors; s++) {
      const off = s * sectorSize;
      const hEnd = Math.min(off + sectorSize, healthy.length);
      const len = hEnd - off;
      if (len <= 0) continue;
      let diff = false;
      for (let i = 0; i < len; i++) {
        if (off + i >= corrupt.length || corrupt[off + i] !== healthy[off + i]) {
          diff = true;
          break;
        }
      }
      if (diff && (chosenMode === 'header_only' || s === 0 || isAllByte(corrupt, off, len, 0x00) || isAllByte(corrupt, off, len, 0xff))) {
        out.set(healthy.slice(off, hEnd), off);
        repairedSectors++;
        sectorStatus[s] = 1;
        if (s === 0) headerPatched = true;
      }
    }
    if (headerPatched) logs.push('[REPAIRED] Primary 512B header/magic signature restored from healthy donor.');

    // 2) Full sector scan & dead-region / entropy reconstruction
    if (chosenMode !== 'header_only') {
      for (let s = 0; s < totalSectors; s++) {
        const off = s * sectorSize;
        if (off >= healthy.length) continue;
        const hEnd = Math.min(off + sectorSize, healthy.length);
        const len = hEnd - off;
        if (off >= corrupt.length) {
          out.set(healthy.slice(off, hEnd), off);
          repairedSectors++;
          sectorStatus[s] = 3;
          continue;
        }
        const hZero = isAllByte(healthy, off, len, 0x00);
        const hFF = isAllByte(healthy, off, len, 0xff);
        const bZero = isAllByte(corrupt, off, len, 0x00);
        const bFF = isAllByte(corrupt, off, len, 0xff);

        if (bZero && !hZero) {
          zeroDeadSectors++;
          out.set(healthy.slice(off, hEnd), off);
          repairedSectors++;
          sectorStatus[s] = 2;
        } else if (bFF && !hFF) {
          ffDeadSectors++;
          out.set(healthy.slice(off, hEnd), off);
          repairedSectors++;
          sectorStatus[s] = 2;
        } else if (chosenMode === 'sector_rebuild' && sectorStatus[s] === 0) {
          const hEnt = blockEntropy(healthy, off, len);
          const bEnt = blockEntropy(corrupt, off, len);
          // Replace abnormally flat or corrupted sectors while preserving near-identical unique calibration
          if (Math.abs(hEnt - bEnt) > 1.8 && bEnt < 1.0 && hEnt > 2.2) {
            out.set(healthy.slice(off, hEnd), off);
            repairedSectors++;
            sectorStatus[s] = 1;
          }
        }
      }
      if (zeroDeadSectors > 0) logs.push(`[FIXED] Replaced ${zeroDeadSectors} dead 0x00 zero-filled sector(s) from healthy donor.`);
      if (ffDeadSectors > 0) logs.push(`[FIXED] Replaced ${ffDeadSectors} dead 0xFF erased sector(s) from healthy donor.`);
      if (sizeAdjusted) logs.push(`[SIZE] Aligned output length from ${corrupt.length} B to ${out.length} B using healthy donor tail.`);
    }

    const bucketCount = 64;
    const slices: FwRepairResult['slices'] = [];
    for (let i = 0; i < bucketCount; i++) {
      const start = Math.floor((i * totalSectors) / bucketCount);
      const end = Math.max(start + 1, Math.floor(((i + 1) * totalSectors) / bucketCount));
      let code: 'ok' | 'repaired' | 'dead_fixed' | 'size_pad' = 'ok';
      for (let s = start; s < Math.min(end, totalSectors); s++) {
        if (sectorStatus[s] === 2) { code = 'dead_fixed'; break; }
        if (sectorStatus[s] === 3 && code === 'ok') code = 'size_pad';
        if (sectorStatus[s] === 1 && code === 'ok') code = 'repaired';
      }
      slices.push(code);
    }

    const [shaHealthy, shaCorrupt, shaRepaired] = await Promise.all([
      sha256Hex(healthy),
      sha256Hex(corrupt),
      sha256Hex(out),
    ]);
    logs.push(`SHA-256 Healthy : ${shaHealthy}`);
    logs.push(`SHA-256 Corrupt : ${shaCorrupt}`);
    logs.push(`SHA-256 Repaired: ${shaRepaired}`);
    logs.push(
      repairedSectors === 0
        ? '[INFO] No dead/header anomalies found in corrupted file — check byte diff studio below.'
        : `[DONE] Repaired ${repairedSectors} / ${totalSectors} sectors successfully!`,
    );

    setRepairResult({
      mode: chosenMode,
      healthySize: healthy.length,
      corruptSize: corrupt.length,
      outSize: out.length,
      repairedSectors,
      totalSectors,
      zeroDeadSectors,
      ffDeadSectors,
      headerPatched,
      sizeAdjusted,
      shaHealthy,
      shaCorrupt,
      shaRepaired,
      slices,
      logLines: logs,
      repairedBytes: out,
      healthyMagic: hexMagic(healthy),
      corruptMagic: hexMagic(corrupt),
    });
  };

  const handleStartRepairWizard = () => {
    setRepairOpen(true);
    setRepairStepMsg(t('الخطوة 1: اختار ملف الفيرموير السليم (Donor)...', 'Step 1: Choose the healthy donor firmware file...'));
    healthyInputRef.current?.click();
  };

  const handlePickDonor = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    setDonorName(f.name);
    setDonorBytes(buf);
    if (badBytes) {
      setRepairStepMsg(t('تم تحميل الملف السليم — جاري التصليح الذكي...', 'Healthy donor loaded — repairing now...'));
      await runSmartFwRepair(buf, badBytes, repairMode, f.name, badName);
    } else {
      setRepairStepMsg(t('ممتاز! الخطوة 2: اختار ملف الفيرموير التالف الآن...', 'Great! Step 2: Now choose the corrupted firmware file...'));
      window.setTimeout(() => corruptInputRef.current?.click(), 180);
    }
  };

  const handlePickCorrupt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    setBadName(f.name);
    setBadBytes(buf);
    if (donorBytes) {
      setRepairStepMsg(t('جاري فحص وتصليح الملف التالف من الملف السليم...', 'Analyzing and repairing corrupted file from healthy donor...'));
      await runSmartFwRepair(donorBytes, buf, repairMode, donorName, f.name);
      setRepairStepMsg(t('اكتمل التصليح الذكي! راجع النتيجة بالأسفل وحمّل الملف.', 'Smart repair complete! Review results below and download.'));
    } else {
      setRepairStepMsg(t('اختار ملف الفيرموير السليم أولاً لإكمال التصليح.', 'Select the healthy donor file first to finish repair.'));
    }
  };

  const handleDownloadRepaired = () => {
    if (!repairResult) return;
    const ab = repairResult.repairedBytes.buffer.slice(
      repairResult.repairedBytes.byteOffset,
      repairResult.repairedBytes.byteOffset + repairResult.repairedBytes.byteLength,
    ) as ArrayBuffer;
    const blob = new Blob([ab], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = badName.replace(/\.[^.]+$/, '') || 'firmware';
    a.href = url;
    a.download = `${base}_repaired_v36.bin`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLoadCompareSmart = (slot: 'A' | 'B') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    const parsed = parseSmartMetrics(f.name, text);
    if (slot === 'A') setSmartA(parsed);
    else setSmartB(parsed);
  };

  const computeBinDiff = async (a: Uint8Array, b: Uint8Array) => {
    const maxLen = Math.max(a.length, b.length);
    const minLen = Math.min(a.length, b.length);
    let diffBytes = maxLen - minLen;
    const bucketCount = 64;
    const bins = new Array<number>(bucketCount).fill(0);
    const bucketSize = Math.max(1, Math.ceil(maxLen / bucketCount));
    const sampleDiffs: Array<{ offset: string; a: string; b: string }> = [];
    for (let i = 0; i < minLen; i++) {
      if (a[i] !== b[i]) {
        diffBytes++;
        const bi = Math.min(bucketCount - 1, Math.floor(i / bucketSize));
        bins[bi]++;
        if (sampleDiffs.length < 32) {
          sampleDiffs.push({
            offset: `0x${i.toString(16).padStart(6, '0').toUpperCase()}`,
            a: a[i].toString(16).padStart(2, '0').toUpperCase(),
            b: b[i].toString(16).padStart(2, '0').toUpperCase(),
          });
        }
      }
    }
    if (maxLen > minLen) {
      for (let i = minLen; i < maxLen; i++) {
        const bi = Math.min(bucketCount - 1, Math.floor(i / bucketSize));
        bins[bi]++;
      }
    }
    const maxBin = Math.max(1, ...bins);
    const normBins = bins.map((v) => Math.round((v / maxBin) * 100));
    const matchPct = maxLen === 0 ? 100 : Math.max(0, Math.round(((maxLen - diffBytes) * 10000) / maxLen) / 100);
    const [shaA, shaB] = await Promise.all([sha256Hex(a), sha256Hex(b)]);
    setBinDiff({ matchPct, diffBytes, maxLen, shaA, shaB, bins: normBins, sampleDiffs });
  };

  const handleLoadCompareBin = (slot: 'A' | 'B') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    if (slot === 'A') {
      setBinAName(f.name);
      setBinABytes(buf);
      if (binBBytes) await computeBinDiff(buf, binBBytes);
    } else {
      setBinBName(f.name);
      setBinBBytes(buf);
      if (binABytes) await computeBinDiff(binABytes, buf);
    }
  };

  const exportCompareHtmlReport = () => {
    const stamp = new Date().toLocaleString('ar-EG');
    let body = '';
    if (cmpMode === 'smart' && smartA && smartB) {
      const rows = SMART_COMPARE_LABELS.map((m) => {
        const va = smartA.metrics[m.key] ?? 0;
        const vb = smartB.metrics[m.key] ?? 0;
        const same = va === vb;
        const maxV = Math.max(1, va, vb);
        const badMove = !same && m.higherIsBad !== undefined && (m.higherIsBad ? vb > va : vb < va);
        const status = same ? 'مطابق' : badMove ? 'تدهور / خطر' : 'تحسن / تغير';
        const color = same ? '#34d399' : badMove ? '#f87171' : '#fbbf24';
        return `<tr>
          <td>${m.label}</td>
          <td style="font-family:monospace">${va}${m.unit || ''}</td>
          <td style="font-family:monospace">${vb}${m.unit || ''}</td>
          <td style="width:220px"><div style="background:#1e1e26;height:10px;border-radius:4px;overflow:hidden;margin-bottom:4px"><div style="background:#60a5fa;height:100%;width:${Math.round((va / maxV) * 100)}%"></div></div><div style="background:#1e1e26;height:10px;border-radius:4px;overflow:hidden"><div style="background:${color};height:100%;width:${Math.round((vb / maxV) * 100)}%"></div></div></td>
          <td style="color:${color};font-weight:bold">${status}</td>
        </tr>`;
      }).join('');
      body = `<h2>مقارنة SMART: ${smartA.name} vs ${smartB.name}</h2>
        <p>الموديل: ${smartA.model} / ${smartB.model} | السيريال: ${smartA.serial} / ${smartB.serial} | الفيرموير: ${smartA.fw} / ${smartB.fw}</p>
        <table><thead><tr><th>المؤشر</th><th>ملف A (قبل)</th><th>ملف B (بعد)</th><th>مخطط بياني بصري</th><th>الحالة</th></tr></thead><tbody>${rows}</tbody></table>`;
    } else if (cmpMode === 'binary' && binDiff) {
      const bars = binDiff.bins.map((h, i) => `<div title="Sector Bucket ${i + 1}: ${h}%" style="flex:1;height:${Math.max(4, h)}%;background:${h > 0 ? '#ef4444' : '#10b981'};border-radius:2px 2px 0 0"></div>`).join('');
      const diffRows = binDiff.sampleDiffs.map((d) => `<tr><td style="font-family:monospace">${d.offset}</td><td style="font-family:monospace;color:#60a5fa">${d.a}</td><td style="font-family:monospace;color:#f87171">${d.b}</td></tr>`).join('');
      body = `<h2>مقارنة Firmware / Binary: ${binAName} vs ${binBName}</h2>
        <p style="font-size:20px;font-weight:bold;color:${binDiff.matchPct === 100 ? '#34d399' : '#f87171'}">نسبة التطابق: ${binDiff.matchPct}% | عدد البايتات المختلفة: ${binDiff.diffBytes.toLocaleString('en-US')} من ${binDiff.maxLen.toLocaleString('en-US')}</p>
        <p style="font-family:monospace;font-size:11px">SHA-256 A: ${binDiff.shaA}<br>SHA-256 B: ${binDiff.shaB}</p>
        <h3>خريطة توزيع الاختلافات داخل الملف (الأخضر مطابق / الأحمر مختلف)</h3>
        <div style="display:flex;align-items:flex-end;gap:2px;height:120px;background:#0b0b0f;padding:10px;border:1px solid #27272a;border-radius:8px">${bars}</div>
        ${diffRows ? `<h3>أول ${binDiff.sampleDiffs.length} عنوان بايت مختلف (Hex Offsets)</h3><table><thead><tr><th>Offset</th><th>Byte A</th><th>Byte B</th></tr></thead><tbody>${diffRows}</tbody></table>` : ''}`;
    } else return;

    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير مقارنة جينس v3.5</title>
      <style>body{background:#09090b;color:#f4f4f5;font-family:system-ui,sans-serif;padding:28px;max-width:1050px;margin:auto}h1{color:#ef4444;border-bottom:2px solid #dc2626;padding-bottom:10px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #27272a;padding:10px;text-align:right;font-size:13px}th{background:#18181b}</style></head>
      <body><h1>مختبر جينس — تقرير المقارنة البصري v3.5</h1><p style="color:#a1a1aa">التاريخ: ${stamp} · م/احمد شريف</p>${body}</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genius_compare_report_${cmpMode}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLoadSmartFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    setSmartFileName(f.name);
    setSmartRawPreview(text.slice(0, 6000));
    const items: Array<{ label: string; value: string; warn?: boolean }> = [];
    try {
      const j = JSON.parse(text);
      if (j.model_name) items.push({ label: 'الموديل', value: String(j.model_name) });
      if (j.serial_number) items.push({ label: 'السيريال', value: String(j.serial_number) });
      if (j.firmware_version) items.push({ label: 'إصدار الفيرموير', value: String(j.firmware_version) });
      if (j.smart_status?.passed !== undefined) {
        items.push({
          label: 'حالة SMART',
          value: j.smart_status.passed ? 'PASSED (سليم)' : 'FAILED (خطر!)',
          warn: !j.smart_status.passed,
        });
      }
      if (j.temperature?.current !== undefined) {
        const t = Number(j.temperature.current);
        items.push({ label: 'درجة الحرارة', value: `${t} °C`, warn: t >= 55 });
      }
      if (j.power_on_time?.hours !== undefined) {
        items.push({ label: 'ساعات التشغيل', value: `${j.power_on_time.hours} h` });
      }
      const tbl = j.ata_smart_attributes?.table;
      if (Array.isArray(tbl)) {
        for (const attr of tbl) {
          const id = Number(attr.id);
          const raw = Number(attr.raw?.value ?? 0);
          if ([5, 196, 197, 198, 199].includes(id)) {
            items.push({ label: `ID ${id} · ${attr.name}`, value: String(raw), warn: raw > 0 });
          }
        }
      }
      const nv = j.nvme_smart_health_information_log;
      if (nv) {
        if (nv.percentage_used !== undefined) items.push({ label: 'NVMe نسبة الاستهلاك', value: `${nv.percentage_used}%`, warn: nv.percentage_used >= 80 });
        if (nv.available_spare !== undefined) items.push({ label: 'NVMe المساحة الاحتياطية', value: `${nv.available_spare}%`, warn: nv.available_spare <= 15 });
        if (nv.media_errors !== undefined) items.push({ label: 'NVMe Media Errors', value: String(nv.media_errors), warn: nv.media_errors > 0 });
      }
    } catch {
      const mModel = text.match(/Device Model:\s*(.+)|Model Number:\s*(.+)/i);
      const mFw = text.match(/Firmware Version:\s*(.+)/i);
      const mStat = text.match(/overall-health self-assessment test result:\s*(\w+)/i);
      if (mModel) items.push({ label: 'الموديل', value: (mModel[1] || mModel[2] || '').trim() });
      if (mFw) items.push({ label: 'الفيرموير', value: mFw[1].trim() });
      if (mStat) items.push({ label: 'حالة SMART', value: mStat[1], warn: mStat[1].toUpperCase() !== 'PASSED' });
      const lines = text.split('\n').filter((ln) => /Reallocated|Pending|Uncorrectable|UDMA_CRC|Power_On_Hours|Temperature/i.test(ln)).slice(0, 8);
      for (const ln of lines) {
        items.push({ label: 'مؤشر SMART', value: ln.trim().slice(0, 64) });
      }
    }
    setSmartParsed(items.length > 0 ? items : [{ label: 'تنبيه', value: 'تم فتح الملف — راجع المعاينة النصية بالأسفل.' }]);
  };

  const handleLoadBin = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    setBinName(f.name);
    setBinBytes(buf);
    setBinSha(await sha256Hex(buf));
    setPatchStatus(`تم تحميل ${f.name} (${buf.length.toLocaleString('en-US')} بايت).`);
  };

  const handleApplyPatch = async () => {
    if (!binBytes) return;
    const off = parseInt(patchOffset.replace(/^0x/i, ''), 16);
    if (Number.isNaN(off) || off < 0 || off >= binBytes.length) {
      setPatchStatus('خطأ: العنوان (Offset Hex) خارج حجم الملف.');
      return;
    }
    const clean = patchHex.replace(/[^0-9a-fA-F]/g, '');
    if (clean.length < 2 || clean.length % 2 !== 0) {
      setPatchStatus('خطأ: اكتب بايتات Hex صحيحة (مثال: 41 42 00 FF).');
      return;
    }
    const copy = new Uint8Array(binBytes);
    const count = clean.length / 2;
    if (off + count > copy.length) {
      setPatchStatus('خطأ: البايتات تتجاوز نهاية الملف.');
      return;
    }
    for (let i = 0; i < count; i++) {
      copy[off + i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    setBinBytes(copy);
    setBinSha(await sha256Hex(copy));
    setPatchStatus(`تم تعديل ${count} بايت عند 0x${off.toString(16).toUpperCase()} بنجاح (SHA-256 محدّث).`);
  };

  const handleDownloadBin = () => {
    if (!binBytes) return;
    const ab = binBytes.buffer.slice(binBytes.byteOffset, binBytes.byteOffset + binBytes.byteLength) as ArrayBuffer;
    const blob = new Blob([ab], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = binName.replace(/\.bin$/i, '') || 'genius_fw';
    a.href = url;
    a.download = `${base}_mod.bin`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hexPreview = useMemo(() => {
    if (!binBytes) return '';
    const lines: string[] = [];
    const maxLen = Math.min(binBytes.length, 512);
    for (let i = 0; i < maxLen; i += 16) {
      const slice = binBytes.slice(i, i + 16);
      const hex = Array.from(slice).map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
      const asc = Array.from(slice).map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
      lines.push(`${i.toString(16).padStart(6, '0').toUpperCase()}  ${hex.padEnd(47, ' ')}  |${asc}|`);
    }
    return lines.join('\n');
  }, [binBytes]);

  const dumpBinCmd = useMemo(() => {
    const dev = fwDev.trim() || '/dev/sdb';
    return `#!/usr/bin/env bash
# Genius Lab v3.6 — STRONG Non-Empty Firmware & Controller Binary Puller (.bin + SHA-256)
# Probes ATA IDENTIFY 512B + sg_read_buffer modes 0..28 + NVMe log IDs 1..6 + SMART JSON/CSV!
set -u
DEV="${dev}"
BASE="$(basename "$DEV")"
DIR="$HOME/Genius_Firmware/\${BASE}_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$DIR"
REPORT="$DIR/fw_pull_report.txt"
echo "=== GENIUS v3.6 STRONG FIRMWARE PULL REPORT ($DEV) ===" > "$REPORT"

save_if_nonempty() {
  local out="$1"; shift
  local tmp="\${out}.tmp"
  rm -f "$tmp"
  if "$@" > "$tmp" 2>/dev/null && [ -s "$tmp" ]; then
    mv "$tmp" "$out"
    echo "[OK] $(basename "$out") ($(wc -c < "$out") bytes)" | tee -a "$REPORT"
  else
    rm -f "$tmp"
    echo "[SKIP] $(basename "$out") — empty or blocked by controller/bridge" | tee -a "$REPORT"
  fi
}

echo "[1/5] Pulling SMART (.txt + .json) with full USB bridge fallback..."
for MODE in "" "-d sat" "-d sat,12" "-d sat,16" "-d scsi" "-d usbcypress" "-d usbjmicron" "-d usbsunplus"; do
  if sudo smartctl $MODE -x "$DEV" > "$DIR/smart_full.txt" 2>&1 && grep -qiE "Model|SMART|Serial|Capacity" "$DIR/smart_full.txt"; then
    sudo smartctl $MODE -x -j "$DEV" > "$DIR/smart_full.json" 2>&1 || true
    echo "[OK] SMART mode: \${MODE:-auto}" | tee -a "$REPORT"
    break
  fi
done
sudo hdparm -I "$DEV" > "$DIR/hdparm_identify.txt" 2>&1 || true

echo "[2/5] Pulling GUARANTEED real binary descriptors (zero 0-byte files!)..."
if [[ "$DEV" == *nvme* ]]; then
  save_if_nonempty "$DIR/\${BASE}_nvme_id_ctrl.bin"   sudo nvme id-ctrl "$DEV" -b
  for LID in 1 2 3 4 5 6; do
    save_if_nonempty "$DIR/\${BASE}_nvme_log_id\${LID}.bin" sudo nvme get-log "$DEV" --log-id=$LID --log-len=512 -b
  done
  sudo nvme fw-log "$DEV" > "$DIR/nvme_fw_log.txt" 2>&1 || true
else
  if command -v python3 >/dev/null 2>&1 && sudo hdparm --Istdout "$DEV" > "$DIR/.istdout.hex" 2>/dev/null && [ -s "$DIR/.istdout.hex" ]; then
    python3 - "$DIR/.istdout.hex" "$DIR/\${BASE}_identify_512.bin" <<'PY'
import sys, re
raw = open(sys.argv[1], 'r', errors='ignore').read()
words = re.findall(r'\\b[0-9a-fA-F]{4}\\b', raw)[:256]
if words:
    data = b''.join(int(w, 16).to_bytes(2, 'little') for w in words)
    open(sys.argv[2], 'wb').write(data)
PY
    rm -f "$DIR/.istdout.hex"
    [ -s "$DIR/\${BASE}_identify_512.bin" ] && echo "[OK] \${BASE}_identify_512.bin ($(wc -c < "$DIR/\${BASE}_identify_512.bin") bytes)" | tee -a "$REPORT"
  fi
  if command -v sg_read_buffer >/dev/null 2>&1; then
    for M in 0 1 2 3 4 10 11 28; do
      save_if_nonempty "$DIR/\${BASE}_sg_buf_m\${M}.bin" sudo sg_read_buffer --mode=$M --length=512 --raw "$DEV"
    done
  fi
fi

echo "[3/5] Detecting firmware header magic & zero-density..."
for BF in "$DIR"/*.bin; do
  [ -s "$BF" ] || continue
  xxd -l 16 "$BF" 2>/dev/null >> "$REPORT" || od -N 16 -tx1 "$BF" >> "$REPORT" 2>/dev/null || true
done

echo "[4/5] Generating SHA-256 checksums for all real files..."
(cd "$DIR" && sha256sum *.bin smart_full.* 2>/dev/null > SHA256SUMS.txt || true)
echo "[5/5] Saved to: $DIR"
ls -lh "$DIR"
echo "NOTE: Full internal OEM ROM code is digitally signed & locked on commercial drives; use Safe/ROM Mode + MPTool for full ROM flashing."`;
  }, [fwDev]);

  const smartPullLinux = useMemo(() => {
    const dev = fwDev.trim() || '/dev/sdb';
    return `#!/usr/bin/env bash
# Genius Lab v3.6 — STRONG SMART Exporter (.txt + .json + .csv + Health Score + SHA-256)
set -u
DEV="${dev}"
BASE="$(basename "$DEV")"
DIR="$HOME/Genius_SMART/\${BASE}_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$DIR"
USED_MODE="none"
for MODE in "" "-d sat" "-d sat,12" "-d sat,16" "-d scsi" "-d usbcypress" "-d usbjmicron" "-d usbsunplus"; do
  if sudo smartctl $MODE -x "$DEV" > "$DIR/\${BASE}_smart.txt" 2>&1 && grep -qiE "Model|SMART|Serial|Capacity" "$DIR/\${BASE}_smart.txt"; then
    sudo smartctl $MODE -x -j "$DEV" > "$DIR/\${BASE}_smart.json" 2>&1 || true
    USED_MODE="\${MODE:-auto}"
    echo "[OK] Pulled SMART using mode: $USED_MODE"
    break
  fi
done
if [[ "$DEV" == *nvme* ]]; then
  sudo nvme smart-log "$DEV" -o json > "$DIR/\${BASE}_nvme_smart.json" 2>&1 || true
  sudo nvme error-log "$DEV" > "$DIR/\${BASE}_nvme_errors.txt" 2>&1 || true
fi
# Build CSV attributes table + automatic workshop Health Score
if [ -s "$DIR/\${BASE}_smart.json" ] && command -v python3 >/dev/null 2>&1; then
  python3 - "$DIR/\${BASE}_smart.json" "$DIR/\${BASE}_smart_attrs.csv" <<'PY'
import json, sys, csv
try:
    j = json.load(open(sys.argv[1], 'r', encoding='utf-8', errors='ignore'))
except Exception as e:
    print(f"[WARN] JSON parse failed: {e}")
    sys.exit(0)
rows = [['ID','Attribute','Value','Worst','Thresh','Raw']]
score = 100
for a in j.get('ata_smart_attributes', {}).get('table', []):
    aid, val, raw = a.get('id'), a.get('value'), a.get('raw', {}).get('value', 0)
    rows.append([aid, a.get('name'), val, a.get('worst'), a.get('thresh'), raw])
    if aid in (5, 197, 198) and isinstance(raw, int) and raw > 0:
        score -= min(45, raw * 3)
    if aid == 199 and isinstance(raw, int) and raw > 0:
        score -= min(15, raw)
nv = j.get('nvme_smart_health_information_log', {})
if nv:
    score = max(0, 100 - int(nv.get('percentage_used', 0)))
with open(sys.argv[2], 'w', newline='', encoding='utf-8') as f:
    csv.writer(f).writerows(rows)
print(f"MODEL={j.get('model_name','?')} | SN={j.get('serial_number','?')} | FW={j.get('firmware_version','?')}")
print(f"HEALTH_SCORE={max(0, score)}/100 | PASSED={j.get('smart_status',{}).get('passed','?')}")
PY
fi
(cd "$DIR" && sha256sum * > SHA256SUMS.txt 2>/dev/null || true)
echo "SAVED: $DIR (mode=$USED_MODE)"
ls -lh "$DIR"`;
  }, [fwDev]);

  const smartPullWin = useMemo(() => {
    return `# Genius Lab v3.6 — Windows STRONG SMART Export (.txt + .json + .csv + Health Score)
$Out = "$HOME\\Desktop\\Genius_SMART_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Force -Path $Out | Out-Null
Get-PhysicalDisk | Select-Object DeviceId,FriendlyName,SerialNumber,MediaType,HealthStatus,OperationalStatus,Size | Tee-Object "$Out\\disks_health.txt" | ConvertTo-Json -Depth 3 | Set-Content "$Out\\disks_health.json"
Get-PhysicalDisk | Get-StorageReliabilityCounter | Export-Csv -NoTypeInformation "$Out\\reliability_counters.csv"
Get-PhysicalDisk | Get-StorageReliabilityCounter | Format-List * | Set-Content "$Out\\reliability_counters.txt"
if (Get-Command smartctl -ErrorAction SilentlyContinue) {
  smartctl --scan | ForEach-Object {
    $p = ($_ -split ' ')[0]
    $n = ($p -replace '[^a-zA-Z0-9]', '_')
    smartctl -x $p > "$Out\\smart_$n.txt"
    smartctl -x -j $p > "$Out\\smart_$n.json"
  }
}
Write-Host "SMART exported (.txt + .json + .csv) to: $Out" -ForegroundColor Green`;
  }, []);

  const flashBinCmd = useMemo(() => {
    const dev = fwDev.trim() || '/dev/sdb';
    const file = fwFilePath.trim() || '~/Genius_Firmware/fw_modified.bin';
    const slot = fwSlot.trim() || '1';
    return `#!/usr/bin/env bash
# Genius Lab v3.6 — STRONG Firmware Flasher (Segmented + Direct + SCSI Write Buffer!)
# WARNING: DIRECT SATA/NVMe ONLY (never over USB)! Verify model + SHA-256 first!
set -euo pipefail
DEV="${dev}"
FW="${file}"
[ -f "$FW" ] || { echo "Firmware file not found: $FW"; exit 1; }
SIZE=$(wc -c < "$FW")
echo "Target: $DEV | File: $FW | Size: $SIZE B | SHA256: $(sha256sum "$FW" | awk '{print $1}')"
if [[ "$DEV" == *nvme* ]]; then
  echo "[NVMe] Downloading & committing firmware to slot ${slot}..."
  sudo nvme fw-download "$DEV" --fw="$FW"
  sudo nvme fw-commit "$DEV" --slot=${slot} --action=1 || sudo nvme fw-commit "$DEV" --slot=${slot} --action=3
else
  echo "[SATA] Trying segmented fwdownload -> full fwdownload -> sg_write_buffer mode=5..."
  sudo hdparm --yes-i-know-what-i-am-doing --fwdownload-segmented "$FW" "$DEV" || \\
    sudo hdparm --yes-i-know-what-i-am-doing --fwdownload "$FW" "$DEV" || \\
    sudo sg_write_buffer --mode=5 --in="$FW" "$DEV"
fi
echo "[DONE] Power-cycle drive 15 seconds, then verify: smartctl -i $DEV"`;
  }, [fwDev, fwFilePath, fwSlot]);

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
      <div className="pb-5 border-b border-slate-200 dark:border-zinc-800 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {t('إدارة وتصليح الفيرموير (.bin) وسحب ومقارنة SMART (v3.6)', 'Firmware Repair (.bin), Strong Pull & SMART Studio (v3.6)')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          {t(
            'صلّح ملف الفيرموير التالف من ملف سليم بذكاء، أو اسحب ملف الفيرموير/SMART الأقوى (.txt/.json/.csv)، أو عدّل بالهيكس وازرع الفيرموير بأمان.',
            'Repair corrupted firmware files using a healthy donor, pull stronger Firmware/SMART (.txt/.json/.csv) dumps, patch hex bytes, and flash safely.',
          )}
        </p>
      </div>

      {/* NEW v3.6: SMART FIRMWARE FILE REPAIR (HEALTHY DONOR -> CORRUPTED) */}
      <div className="rounded-xl border-2 border-amber-500/70 bg-gradient-to-l from-amber-950/20 via-white to-white dark:from-amber-950/25 dark:via-[#121216] dark:to-[#0C0C10] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-red-500" />
                <span>{t('تصليح ملفات الفيرموير (ذكي: سليم + تالف → ملف مُصلَح)', 'Smart Firmware File Repair (Healthy + Corrupted → Repaired)')}</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                {t(
                  'أول ما تدوس الزر: يطلب الملف السليم أولاً ثم الملف التالف — يحلّل الهيدر، مناطق 0x00/0xFF الميتة، الحجم، والـ Entropy ويعيد بناء الملف التالف تلقائياً.',
                  'Click once: prompts for the healthy donor file then the corrupted file — inspects header magic, dead 0x00/0xFF zones, size, and entropy to reconstruct a repaired .bin.',
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartRepairWizard}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-950/40 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Wrench className="w-4 h-4" />
            <span>{t('تصليح ملفات الفيرموير', 'Repair Firmware Files')}</span>
          </button>
        </div>

        {/* Hidden sequential file pickers */}
        <input ref={healthyInputRef} type="file" accept=".bin,.rom,.fw,*" onChange={handlePickDonor} className="hidden" />
        <input ref={corruptInputRef} type="file" accept=".bin,.rom,.fw,*" onChange={handlePickCorrupt} className="hidden" />

        {repairOpen && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(
                [
                  { id: 'auto_smart', label: t('تصليح ذكي شامل (Auto-Smart)', 'Auto-Smart (Recommended)') },
                  { id: 'header_only', label: t('الهيدر والتوقيع فقط (4KB)', 'Header & Magic Only (4KB)') },
                  { id: 'sector_rebuild', label: t('إعادة بناء عميقة بالـ Entropy', 'Deep Sector/Entropy Rebuild') },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={async () => {
                    setRepairMode(m.id);
                    if (donorBytes && badBytes) {
                      await runSmartFwRepair(donorBytes, badBytes, m.id, donorName, badName);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer transition-colors ${
                    repairMode === m.id
                      ? 'border-amber-500 bg-amber-600 text-white'
                      : 'border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#09090B] text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => healthyInputRef.current?.click()}
                className="text-right rounded-xl border border-emerald-500/50 bg-emerald-500/5 hover:bg-emerald-500/10 p-3.5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-emerald-500">{t('1. هات الملف السليم (HEALTHY DONOR)', '1. HEALTHY DONOR FILE')}</div>
                  <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate mt-0.5">
                    {donorName || t('اضغط لاختيار ملف الفيرموير السليم', 'Click to select healthy firmware file')}
                  </div>
                </div>
                <Upload className="w-4 h-4 text-emerald-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => corruptInputRef.current?.click()}
                className="text-right rounded-xl border border-red-500/50 bg-red-500/5 hover:bg-red-500/10 p-3.5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-red-500">{t('2. هات الملف التالف (CORRUPTED TARGET)', '2. CORRUPTED TARGET FILE')}</div>
                  <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate mt-0.5">
                    {badName || t('اضغط لاختيار ملف الفيرموير التالف', 'Click to select corrupted firmware file')}
                  </div>
                </div>
                <Upload className="w-4 h-4 text-red-500 shrink-0" />
              </button>
            </div>

            {repairStepMsg && (
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">{repairStepMsg}</div>
            )}

            {repairResult && (
              <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 space-y-4 text-zinc-200 animate-genius-pop">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
                  <div className="rounded-lg border border-emerald-600/50 bg-emerald-950/30 p-3">
                    <div className="text-[10px] text-zinc-400">{t('قطاعات تم إصلاحها', 'Repaired Sectors')}</div>
                    <div className="text-xl font-mono font-extrabold text-emerald-400">
                      {repairResult.repairedSectors} / {repairResult.totalSectors}
                    </div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-[#121216] p-3">
                    <div className="text-[10px] text-zinc-400">{t('مناطق 0x00 ميتة', 'Dead 0x00 Zones')}</div>
                    <div className="text-xl font-mono font-bold text-amber-400">{repairResult.zeroDeadSectors}</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-[#121216] p-3">
                    <div className="text-[10px] text-zinc-400">{t('مناطق 0xFF ميتة', 'Dead 0xFF Zones')}</div>
                    <div className="text-xl font-mono font-bold text-red-400">{repairResult.ffDeadSectors}</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-[#121216] p-3">
                    <div className="text-[10px] text-zinc-400">{t('الحجم النهائي', 'Output Size')}</div>
                    <div className="text-lg font-mono font-bold text-zinc-100">
                      {repairResult.outSize.toLocaleString('en-US')} B
                    </div>
                  </div>
                </div>

                {/* Before/After 64-slice visual repair bar */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
                    <span>{t('خريطة التصليح البصرية (أخضر = سليم · برتقالي = تم إصلاحه · أحمر = منطقة ميتة تم استبدالها)', 'Visual Repair Map (Green = OK · Amber = Repaired · Red = Dead Replaced)')}</span>
                    <span className="code-ltr text-[10px] text-zinc-400">
                      Header: {repairResult.corruptMagic} → {repairResult.healthyMagic}
                    </span>
                  </div>
                  <div className="h-10 rounded-lg border border-zinc-800 bg-[#050507] p-1.5 flex gap-[2px]">
                    {repairResult.slices.map((s, i) => (
                      <div
                        key={i}
                        title={`Slice ${i + 1}: ${s}`}
                        className={`flex-1 h-full rounded-[2px] ${
                          s === 'dead_fixed'
                            ? 'bg-red-500'
                            : s === 'repaired' || s === 'size_pad'
                              ? 'bg-amber-400'
                              : 'bg-emerald-600/80'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <pre className="code-ltr text-[11px] bg-[#050507] border border-zinc-800 rounded-md p-3 overflow-x-auto max-h-44 text-zinc-300">
                  {repairResult.logLines.join('\n')}
                </pre>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-amber-300">
                    {t('تحذير: طابق الموديل و Flash ID قبل زرع أي ملف مُصلَح — الزرع يكون على SATA/NVMe مباشر فقط!', 'Warning: Verify model & Flash ID before flashing — direct SATA/NVMe only!')}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => downloadFile('genius_fw_repair_log.txt', repairResult.logLines.join('\n'))}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t('تقرير التصليح', 'Repair Log')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadRepaired}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t('تحميل الملف المُصلَح (.bin)', 'Download Repaired (.bin)')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Firmware .bin Pull / Edit / Flash Workbench */}
      <div className="rounded-xl border border-red-900/50 bg-white dark:bg-[#121216] p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                {t('سحب وتعديل وزرع ملف الفيرموير (.bin) — v3.6 أقوى ضد الملفات الفاضية', 'Firmware (.bin) Strong Pull, Hex Patch & Flash — v3.6')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                يسحب <span className="code-ltr">IDENTIFY 512B</span> ويجرّب أوضاع <span className="code-ltr">sg_read_buffer 0..28</span> + <span className="code-ltr">NVMe log IDs 1..6</span> + زرع مجزّأ <span className="code-ltr">--fwdownload-segmented</span>.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>فتح ملف .bin للتعديل</span>
            <input type="file" accept=".bin,.rom,.fw,*" onChange={handleLoadBin} className="hidden" />
          </label>
        </div>

        <div className="rounded-lg border border-amber-300/60 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>تنبيه فني مهم:</strong> معظم الهاردات التجارية (Samsung / WD / HGST / Kingston) تقفل سحب الفيرموير الكامل بتوقيع رقمي عبر SATA/USB،
            لذلك يسحب البرنامج ما يسمح به المتحكم (<span className="code-ltr">sg_read_buffer</span> / <span className="code-ltr">nvme id-ctrl</span> / <span className="code-ltr">fw-log</span>) —
            ولا تزرع ملفاً معدّلاً إلا على <strong>SATA/NVMe مباشر</strong> (ممنوع عبر USB) وبعد التأكد من تطابق الموديل!
          </span>
        </div>

        {/* Hex/ASCII Patcher UI */}
        {binBytes && (
          <div className="space-y-3 rounded-lg border border-zinc-800 bg-[#09090B] p-4 text-zinc-200">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-red-400 code-ltr">{binName} ({binBytes.length.toLocaleString('en-US')} bytes)</span>
              <span className="code-ltr text-[11px] text-zinc-400 truncate max-w-md">SHA-256: {binSha}</span>
            </div>
            <pre className="code-ltr text-[11px] leading-relaxed bg-[#050507] border border-zinc-800 rounded-md p-3 overflow-x-auto max-h-56 text-zinc-300">
              {hexPreview}
            </pre>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
              <div className="md:col-span-3">
                <label className="block text-[11px] text-zinc-400 mb-1">Offset (Hex)</label>
                <input
                  type="text"
                  value={patchOffset}
                  onChange={(e) => setPatchOffset(e.target.value)}
                  placeholder="0x00"
                  className="code-ltr w-full rounded-md border border-zinc-700 bg-[#121216] px-2.5 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div className="md:col-span-5">
                <label className="block text-[11px] text-zinc-400 mb-1">البايتات الجديدة (Hex)</label>
                <input
                  type="text"
                  value={patchHex}
                  onChange={(e) => setPatchHex(e.target.value)}
                  placeholder="47 45 4E 49 55 53"
                  className="code-ltr w-full rounded-md border border-zinc-700 bg-[#121216] px-2.5 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={handleApplyPatch}
                  className="w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-700 hover:bg-zinc-600 rounded-md cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={handleDownloadBin}
                  className="w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>حفظ .bin</span>
                </button>
              </div>
            </div>
            {patchStatus && <div className="text-xs text-emerald-400">{patchStatus}</div>}
          </div>
        )}

        {/* Pull & Flash CLI Generators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">القرص المستهدف</label>
            <input
              type="text"
              value={fwDev}
              onChange={(e) => setFwDev(e.target.value)}
              className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">مسار ملف الفيرموير للزرع</label>
            <input
              type="text"
              value={fwFilePath}
              onChange={(e) => setFwFilePath(e.target.value)}
              className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">NVMe Slot (1–7)</label>
            <input
              type="number"
              min={1}
              max={7}
              value={fwSlot}
              onChange={(e) => setFwSlot(e.target.value)}
              className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CodeBlock
            code={dumpBinCmd}
            title="genius_fw_pull.sh (سحب)"
            language="bash"
            maxHeightClass="max-h-64"
            onDownload={() => downloadFile('genius_fw_pull.sh', dumpBinCmd)}
            downloadLabel="تحميل"
          />
          <CodeBlock
            code={flashBinCmd}
            title="genius_fw_flash.sh (زرع)"
            language="bash"
            maxHeightClass="max-h-64"
            onDownload={() => downloadFile('genius_fw_flash.sh', flashBinCmd)}
            downloadLabel="تحميل"
          />
        </div>
      </div>

      {/* NEW v3.4: Dedicated SMART File Pull / Export & Local Inspector */}
      <div className="rounded-xl border border-emerald-900/40 dark:border-emerald-900/60 bg-white dark:bg-[#121216] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                سحب وتصدير وقراءة ملف SMART (.txt + .json + SHA-256)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                يجرّب تلقائياً <span className="code-ltr">-d sat / -d sat,12 / -d scsi</span> لدعم محولات USB ويسحب ملف SMART كامل جاهز للمراجعة أو الأرشفة.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>فتح ملف SMART مسحوب</span>
            <input type="file" accept=".json,.txt,.log,*" onChange={handleLoadSmartFile} className="hidden" />
          </label>
        </div>

        {smartParsed.length > 0 && (
          <div className="space-y-3 rounded-lg border border-zinc-800 bg-[#09090B] p-4">
            <div className="text-xs font-semibold text-emerald-400 code-ltr">{smartFileName}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {smartParsed.map((it, idx) => (
                <div key={idx} className={`rounded-md border p-2.5 text-xs ${it.warn ? 'border-red-700/70 bg-red-950/30 text-red-200' : 'border-zinc-800 bg-[#121216] text-zinc-200'}`}>
                  <div className="text-[10px] text-zinc-400 mb-0.5">{it.label}</div>
                  <div className="font-mono font-semibold break-words">{it.value}</div>
                </div>
              ))}
            </div>
            <pre className="code-ltr text-[11px] leading-relaxed bg-[#050507] border border-zinc-800 rounded-md p-3 overflow-x-auto max-h-48 text-zinc-300">
              {smartRawPreview}
            </pre>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CodeBlock
            code={smartPullLinux}
            title="genius_smart_pull.sh (Linux)"
            language="bash"
            maxHeightClass="max-h-56"
            onDownload={() => downloadFile('genius_smart_pull.sh', smartPullLinux)}
            downloadLabel="تحميل"
          />
          <CodeBlock
            code={smartPullWin}
            title="genius_smart_pull.ps1 (Windows)"
            language="powershell"
            maxHeightClass="max-h-56"
            onDownload={() => downloadFile('genius_smart_pull.ps1', smartPullWin)}
            downloadLabel="تحميل"
          />
        </div>
      </div>

      {/* NEW v3.5: SMART & FIRMWARE VISUAL COMPARE STUDIO */}
      <div className="rounded-xl border-2 border-red-600/60 bg-white dark:bg-[#0E0E13] p-5 space-y-5 animate-genius-glow">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <GitCompareArrows className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>مقارنة ملفات SMART / Firmware (ملف A ضد ملف B)</span>
                <BarChart3 className="w-4 h-4 text-emerald-400" />
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                يكشف فوراً هل الملفين <strong>متطابقان أم يوجد اختلاف</strong> — ويحدد مكان الاختلاف بالضبط مع <strong>رسم بياني توضيحي</strong> وتقرير HTML للتحميل.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex p-1 rounded-lg bg-slate-100 dark:bg-[#09090B] border border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setCmpMode('smart')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${cmpMode === 'smart' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'}`}
              >
                مقارنة SMART (.json/.txt)
              </button>
              <button
                type="button"
                onClick={() => setCmpMode('binary')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${cmpMode === 'binary' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'}`}
              >
                مقارنة Firmware (.bin/.rom)
              </button>
            </div>
            {((cmpMode === 'smart' && smartA && smartB) || (cmpMode === 'binary' && binDiff)) && (
              <button
                type="button"
                onClick={exportCompareHtmlReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تقرير بياني HTML</span>
              </button>
            )}
          </div>
        </div>

        {/* File Pickers A vs B */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="rounded-xl border border-blue-500/40 bg-blue-500/5 hover:bg-blue-500/10 p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors">
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-blue-400">FILE A (الأصلي / قبل الإصلاح)</div>
              <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate mt-0.5">
                {cmpMode === 'smart' ? smartA?.name || 'اضغط لاختيار ملف SMART A' : binAName || 'اضغط لاختيار ملف Firmware A (.bin)'}
              </div>
            </div>
            <Upload className="w-4 h-4 text-blue-400 shrink-0" />
            <input
              type="file"
              accept={cmpMode === 'smart' ? '.json,.txt,.log,*' : '.bin,.rom,.fw,*'}
              onChange={cmpMode === 'smart' ? handleLoadCompareSmart('A') : handleLoadCompareBin('A')}
              className="hidden"
            />
          </label>
          <label className="rounded-xl border border-red-500/40 bg-red-500/5 hover:bg-red-500/10 p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors">
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-red-400">FILE B (المقارَن / بعد الإصلاح)</div>
              <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate mt-0.5">
                {cmpMode === 'smart' ? smartB?.name || 'اضغط لاختيار ملف SMART B' : binBName || 'اضغط لاختيار ملف Firmware B (.bin)'}
              </div>
            </div>
            <Upload className="w-4 h-4 text-red-400 shrink-0" />
            <input
              type="file"
              accept={cmpMode === 'smart' ? '.json,.txt,.log,*' : '.bin,.rom,.fw,*'}
              onChange={cmpMode === 'smart' ? handleLoadCompareSmart('B') : handleLoadCompareBin('B')}
              className="hidden"
            />
          </label>
        </div>

        {/* SMART Visual Comparison Chart & Diff Table */}
        {cmpMode === 'smart' && smartA && smartB && (
          <div className="space-y-4 rounded-xl border border-zinc-800 bg-[#09090B] p-4 animate-genius-pop">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-zinc-300 space-y-0.5">
                <div>الموديل: <strong className="text-white">{smartA.model}</strong> ↔ <strong className="text-white">{smartB.model}</strong></div>
                <div className="code-ltr text-[11px] text-zinc-400">
                  SN: {smartA.serial} vs {smartB.serial} · FW: {smartA.fw} vs {smartB.fw}
                </div>
              </div>
              {(() => {
                const diffs = SMART_COMPARE_LABELS.filter((m) => (smartA.metrics[m.key] ?? 0) !== (smartB.metrics[m.key] ?? 0)).length;
                return diffs === 0 ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>الملفان متطابقان 100%</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-500/60 text-red-300 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>يوجد {diffs} اختلاف في القراءات</span>
                  </div>
                );
              })()}
            </div>

            {/* Visual Bar Chart Comparison */}
            <div className="space-y-3">
              {SMART_COMPARE_LABELS.map((m) => {
                const va = smartA.metrics[m.key] ?? 0;
                const vb = smartB.metrics[m.key] ?? 0;
                const maxV = Math.max(1, va, vb);
                const same = va === vb;
                const badMove = !same && m.higherIsBad !== undefined && (m.higherIsBad ? vb > va : vb < va);
                return (
                  <div key={m.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-200">{m.label}</span>
                      <span className="font-mono text-[11px] flex items-center gap-2">
                        <span className="text-blue-400">A: {va}{m.unit || ''}</span>
                        <span className="text-zinc-500">→</span>
                        <span className={same ? 'text-emerald-400' : badMove ? 'text-red-400 font-bold' : 'text-amber-300 font-bold'}>
                          B: {vb}{m.unit || ''}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${same ? 'bg-emerald-950/50 text-emerald-400' : badMove ? 'bg-red-950/70 text-red-300' : 'bg-amber-950/60 text-amber-300'}`}>
                          {same ? 'مطابق' : badMove ? 'أسوأ' : 'مختلف'}
                        </span>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                        <div className="h-full bg-blue-500 animate-genius-bar-grow" style={{ width: `${Math.max(va > 0 ? 4 : 0, Math.round((va / maxV) * 100))}%` }} />
                      </div>
                      <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                        <div
                          className={`h-full animate-genius-bar-grow ${same ? 'bg-emerald-500' : badMove ? 'bg-red-500' : 'bg-amber-400'}`}
                          style={{ width: `${Math.max(vb > 0 ? 4 : 0, Math.round((vb / maxV) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Binary Firmware Visual Diff Heatmap & Hex Offsets */}
        {cmpMode === 'binary' && binDiff && (
          <div className="space-y-4 rounded-xl border border-zinc-800 bg-[#09090B] p-4 animate-genius-pop">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`rounded-lg border p-3 text-center ${binDiff.matchPct === 100 ? 'border-emerald-500/60 bg-emerald-950/30' : 'border-red-500/60 bg-red-950/30'}`}>
                <div className="text-[10px] text-zinc-400">نسبة التطابق البايت بايت</div>
                <div className={`text-2xl font-mono font-extrabold ${binDiff.matchPct === 100 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {binDiff.matchPct}%
                </div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-[#121216] p-3 text-center">
                <div className="text-[10px] text-zinc-400">البايتات المختلفة</div>
                <div className="text-xl font-mono font-bold text-amber-400">{binDiff.diffBytes.toLocaleString('en-US')}</div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-[#121216] p-3 text-center">
                <div className="text-[10px] text-zinc-400">الحجم المقارَن</div>
                <div className="text-xl font-mono font-bold text-zinc-100">{binDiff.maxLen.toLocaleString('en-US')} B</div>
              </div>
            </div>

            <div className="code-ltr text-[11px] text-zinc-400 space-y-0.5 break-all">
              <div><span className="text-blue-400">SHA-256 A:</span> {binDiff.shaA}</div>
              <div><span className="text-red-400">SHA-256 B:</span> {binDiff.shaB}</div>
            </div>

            {/* Visual Byte-Diff Spectrum Heatmap */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-zinc-200 flex items-center justify-between">
                <span>خريطة أماكن الاختلاف داخل الملف (الأخضر = مطابق · الأحمر = مختلف)</span>
                <span className="code-ltr text-[10px] text-zinc-500">0x0 → 0x{binDiff.maxLen.toString(16).toUpperCase()}</span>
              </div>
              <div className="h-24 rounded-lg border border-zinc-800 bg-[#050507] p-2 flex items-end gap-[2px]">
                {binDiff.bins.map((val, idx) => (
                  <div
                    key={idx}
                    title={`الشريحة #${idx + 1}: كثافة الاختلاف ${val}%`}
                    className={`flex-1 rounded-t-xs transition-all duration-300 ${val > 0 ? 'bg-red-500' : 'bg-emerald-600/70'}`}
                    style={{ height: `${Math.max(8, val)}%` }}
                  />
                ))}
              </div>
            </div>

            {binDiff.sampleDiffs.length > 0 && (
              <div className="max-h-44 overflow-y-auto rounded-lg border border-zinc-800">
                <table className="w-full text-xs code-ltr text-left">
                  <thead className="bg-zinc-900 text-zinc-400 sticky top-0">
                    <tr>
                      <th className="px-3 py-2">Hex Offset</th>
                      <th className="px-3 py-2 text-blue-400">File A</th>
                      <th className="px-3 py-2 text-red-400">File B</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70 bg-[#050507]">
                    {binDiff.sampleDiffs.map((d) => (
                      <tr key={d.offset}>
                        <td className="px-3 py-1.5 text-zinc-300">{d.offset}</td>
                        <td className="px-3 py-1.5 text-blue-400 font-bold">{d.a}</td>
                        <td className="px-3 py-1.5 text-red-400 font-bold">{d.b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Engineering Integrity Banner */}
      <div className="rounded-lg border border-blue-300/60 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/25 p-4 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
        <span>
          <strong>مبدأ الأمانة الهندسية في ورشة جينس:</strong> رفع الصحة بالـ <strong>HDD Remap</strong> أو إعادة تهيئة <strong>SSD عبر MPTool</strong> بعد عزل البلوكات التالفة حقيقي وعملي؛ أما تزوير رقم Health على شرائح NAND ميتة فيسبب مرتجعات وفقدان بيانات للعميل — لذلك يُختتم كل إجراء باختبار كتابة وتحقق فعلي.
        </span>
      </div>

      {/* Brand Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {FW_PROFILES.map((p) => {
          const isAct = p.id === active.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`text-right p-4 rounded-lg border transition-colors cursor-pointer ${
                isAct
                  ? 'border-red-600 bg-red-50/70 dark:bg-[#2A0D10]'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] hover:bg-slate-50 dark:hover:bg-[#191920]'
              }`}
            >
              <div className={`text-sm font-semibold ${isAct ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-zinc-100'}`}>
                {p.label}
              </div>
              <div className="code-ltr text-[11px] text-slate-500 dark:text-zinc-400 mt-1 truncate">
                {p.extractTool}
              </div>
            </button>
          );
        })}
      </div>

      {/* Two-Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#121216] rounded-lg border border-slate-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setMode('extract')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'extract'
                ? 'bg-white dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            الخيار 1: استخراج بيانات الفيرموير
          </button>
          <button
            type="button"
            onClick={() => setMode('apply')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'apply'
                ? 'bg-white dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            الخيار 2: التحديث / Remap واستعادة الصحة
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            downloadFile(
              `genius_fw_${active.id}_${mode}.sh`,
              mode === 'extract' ? active.linuxExtractCmd : active.flashOrRemapCmd,
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تحميل السكربت</span>
        </button>
      </div>

      {/* Active Detail */}
      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Cpu className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              {active.label}
            </h2>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              الأداة المعتمدة: <span className="code-ltr text-slate-800 dark:text-zinc-200">{active.officialUpdater}</span> ·{' '}
              الإجراء: {active.healthAction}
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed pt-1">
              {active.honestyNote}
            </p>
          </div>
        </div>

        <CodeBlock
          code={mode === 'extract' ? active.linuxExtractCmd : active.flashOrRemapCmd}
          title={`genius_fw_${active.id}_${mode}.sh`}
          language="bash"
          maxHeightClass="max-h-80"
        />
      </div>

      {/* v3.7: ON Mode -> Safe/ROM Mode .bin Pull, Full ROM Dump & Full ROM Flash */}
      <div className="rounded-xl border border-amber-500/40 bg-[#110E0A] p-5 space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-amber-400">
            ON Mode → Safe / ROM Mode Workflow (v3.7)
          </div>
          <h3 className="text-base font-bold text-white">
            سحب ملف .bin و ROM كامل (وضع عادي ON أو قفلة Safe Mode) + زرع ROM كامل
          </h3>
          <p className="text-xs text-zinc-300">
            البرنامج يجرب الوضع العادي (ON Mode) أولاً؛ ولو الهارد قافل أو الملف طلع فاضي بيطلعلك رسالة واضحة تدخل الهارد وضع Safe/ROM (قفلة البوردة) وتكمل السحب أو زرع ملف ROM كامل.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <CodeBlock
            code={`# 1) Pull .bin (ON Mode -> Safe fallback)\nDEV="/dev/sdX"; OUT="fw_dump_ON.bin"\nnvme get-log "$DEV" --log-id=3 --log-len=65536 -b > "$OUT" 2>/dev/null || dd if="$DEV" of="$OUT" bs=4096 count=512 iflag=direct conv=noerror,sync\n[ -s "$OUT" ] && echo "ON_MODE_OK: $OUT" || echo "FAILED -> ENTER SAFE/ROM MODE (short JP1/ROM pins 3s)!"`}
            title="1. Pull .bin (ON/Safe)"
            language="bash"
            maxHeightClass="max-h-56"
          />
          <CodeBlock
            code={`# 2) Pull Full ROM (ON Mode -> Safe fallback)\nDEV="/dev/sdX"; ROM="full_rom_dump.rom"\ndd if="$DEV" of="$ROM" bs=4096 count=4096 iflag=direct conv=noerror,sync\nsha256sum "$ROM"\n# If empty/locked: enter Safe/ROM mode (PCB short) & use vendor ROM/Flash ID tool.`}
            title="2. Pull Full ROM"
            language="bash"
            maxHeightClass="max-h-56"
          />
          <CodeBlock
            code={`# 3) Flash Full ROM (Verify SHA-256 first!)\nDEV="/dev/sdX"; ROM="donor_verified.rom"\nsha256sum "$ROM"\nnvme fw-download "$DEV" --fw="$ROM" --xfer=4096 2>&1 || hdparm --yes-i-know-what-i-am-doing --fwdownload-mode7 "$ROM" "$DEV"`}
            title="3. Flash Full ROM"
            language="bash"
            maxHeightClass="max-h-56"
          />
        </div>
      </div>
    </div>
  );
};
