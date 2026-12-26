import { FAULT_PROFILES, SYMPTOM_OPTIONS } from '../data/knowledgeBase';
import {
  AnalysisResult,
  DiagnosisMatch,
  ExtractedMetadata,
} from '../types/ssd';

const CONTROLLER_PATTERNS: Array<{ regex: RegExp; label: string }> = [
  { regex: /satafirm\s*s11|ps3111|sbf[mkh]\d/i, label: 'Phison PS3111-S11' },
  { regex: /ps3112|ps3110|s10c/i, label: 'Phison S10 / S12' },
  { regex: /ps5012|e12|e13t|e16|e19t/i, label: 'Phison NVMe E-Series' },
  { regex: /sm2258xt|sm2258ab|sm2258aa|sm2258/i, label: 'Silicon Motion SM2258' },
  { regex: /sm2259xt|sm2259ab|sm2259/i, label: 'Silicon Motion SM2259' },
  { regex: /sm2246/i, label: 'Silicon Motion SM2246' },
  { regex: /rts5732|rts5735|rl6531|rts573/i, label: 'Realtek RTS573x' },
  { regex: /rts5762|rts5765|rts576/i, label: 'Realtek RTS576x' },
  { regex: /mas0902|mas1102/i, label: 'Maxio SATA (MAS)' },
  { regex: /map1202|map1602/i, label: 'Maxio NVMe (MAP)' },
  { regex: /ys9082|ys9083|yeestor/i, label: 'Yeestor YS908x' },
  { regex: /sandforce|sf-2281|200026bb/i, label: 'SandForce SF-2281' },
  { regex: /88ss1074|88nv1120|marvell/i, label: 'Marvell SSD Controller' },
  { regex: /ig5236|mn-5236/i, label: 'Innogrit IG5236' },
];

const ERROR_CODE_PATTERNS: RegExp[] = [
  /0x8007045d/gi,
  /0x800701b1/gi,
  /0x80070017/gi,
  /errno=-\d+/gi,
  /critical_warning\s*:\s*0x[0-9a-f]+/gi,
  /buffer i\/o error/gi,
  /read fpdma queued/gi,
  /write fpdma queued/gi,
  /comreset failed/gi,
  /sata link down/gi,
  /media is write protected/gi,
  /read-only file system/gi,
  /cyclic redundancy check/gi,
  /medium error/gi,
  /input\/output error/gi,
  /i\/o device error/gi,
];

function uniqueStrings(items: string[]): string[] {
  return Array.from(new Set(items.map((x) => x.trim()).filter(Boolean)));
}

export function extractLogMetadata(rawLog: string): ExtractedMetadata {
  const text = rawLog || '';
  const devicePaths: string[] = [];
  const reportedModels: string[] = [];
  const reportedSizes: string[] = [];
  const detectedControllers: string[] = [];
  const smartFlags: string[] = [];
  const errorCodes: string[] = [];

  // Device paths
  const pathMatches = text.match(
    /\/dev\/(sd[a-z]\d*|nvme\d+n\d+(?:p\d+)?)|PhysicalDrive\d+|dev\s+sd[a-z]\b|\b(sd[a-z])\b(?=\s+(?:\S+\s+){1,4}\d+(?:\.\d+)?[GMKT])/gi,
  );
  if (pathMatches) {
    pathMatches.forEach((m) => {
      if (/^dev\s+/i.test(m)) {
        devicePaths.push(`/dev/${m.replace(/^dev\s+/i, '')}`);
      } else if (/^sd[a-z]$/i.test(m)) {
        devicePaths.push(`/dev/${m.toLowerCase()}`);
      } else {
        devicePaths.push(m);
      }
    });
  }

  // Models
  const modelLineRegex = /(?:device model|disk model|model number|model)\s*:\s*(.+)/gi;
  let match: RegExpExecArray | null;
  while ((match = modelLineRegex.exec(text)) !== null) {
    if (match[1]) reportedModels.push(match[1].trim().slice(0, 48));
  }
  if (/SATAFIRM\s*S11/i.test(text)) reportedModels.push('SATAFIRM S11');

  // Reported sizes
  const sizeRegex = /\b(\d+(?:\.\d+)?\s*(?:MiB|MB|GiB|GB|TB|TiB|KiB|KB|B))\b/gi;
  while ((match = sizeRegex.exec(text)) !== null) {
    const val = match[1].replace(/\s+/g, ' ').trim();
    if (!/^512 B$|^4096 B$|^0 B$/i.test(val) || /0\s*B\b/i.test(val)) {
      reportedSizes.push(val);
    }
  }
  const lsblkSize = text.match(/\b(\d+(?:\.\d+)?[GMKB])\s+[01]\s+(?:sata|nvme|usb)/gi);
  if (lsblkSize) {
    lsblkSize.forEach((line) => {
      const s = line.split(/\s+/)[0];
      if (s) reportedSizes.push(s);
    });
  }

  // Controllers
  for (const cp of CONTROLLER_PATTERNS) {
    if (cp.regex.test(text)) {
      detectedControllers.push(cp.label);
    }
  }

  // SMART Flags
  const smartTests: Array<{ re: RegExp; label: string }> = [
    { re: /critical[_\s]warning\s*:\s*0x0?[1-9a-f]/i, label: 'Critical Warning نشط' },
    { re: /available[_\s]spare\s*:\s*[0-9]%/i, label: 'Available Spare منخفض جداً' },
    { re: /percentage[_\s]used\s*:\s*(9[5-9]|100)%/i, label: 'Percentage Used ~100%' },
    { re: /media[_\s]errors\s*:\s*[1-9]\d*/i, label: 'Media Errors > 0' },
    { re: /read only mode|read-only|write protected/i, label: 'حالة Read-Only' },
    { re: /\bfrozen\b(?!.*not)/i, label: 'ATA Security Frozen' },
    { re: /udma_crc_error_count/i, label: 'UDMA CRC Error' },
    { re: /reallocated_sector/i, label: 'Reallocated Sectors' },
    { re: /offline_uncorrectable|error:\s*\{\s*unc\s*\}/i, label: 'Uncorrectable (UNC)' },
  ];
  smartTests.forEach((t) => {
    if (t.re.test(text)) smartFlags.push(t.label);
  });

  // Error tokens
  ERROR_CODE_PATTERNS.forEach((re) => {
    const found = text.match(re);
    if (found) found.forEach((f) => errorCodes.push(f));
  });

  const isZeroOrRomSize =
    /\b(0\s*B|0\s*MB|0\s*MiB|2\s*MiB|2\s*MB|20\s*MiB|20\s*MB|32\s*MB|128\s*MB|128\s*MiB|1\s*GB|1\s*GiB|1024\s*KB)\b/i.test(
      text,
    ) || /SATAFIRM|SM225[689]|YS9082|RTS573/i.test(text);

  const hasUsbBridge = /\buas\b|usb-storage|jmicron|asmedia|rtl9210|unknown usb bridge/i.test(
    text,
  );

  return {
    devicePaths: uniqueStrings(devicePaths).slice(0, 4),
    reportedModels: uniqueStrings(reportedModels).slice(0, 4),
    reportedSizes: uniqueStrings(reportedSizes).slice(0, 5),
    detectedControllers: uniqueStrings(detectedControllers),
    smartFlags: uniqueStrings(smartFlags),
    errorCodes: uniqueStrings(errorCodes).slice(0, 8),
    isZeroOrRomSize,
    hasUsbBridge,
  };
}

export function analyzeDriveLog(
  rawLog: string,
  selectedSymptomIds: string[],
): AnalysisResult {
  const normalizedLog = rawLog.toLowerCase();
  const metadata = extractLogMetadata(rawLog);
  const symptomLabelMap = new Map(SYMPTOM_OPTIONS.map((s) => [s.id, s.label]));

  const matches: DiagnosisMatch[] = [];

  for (const fault of FAULT_PROFILES) {
    let score = 0;
    const matchedEvidence: string[] = [];
    const matchedSymptoms: string[] = [];

    // 1. Check symptom selections
    for (const sid of selectedSymptomIds) {
      if (fault.symptomIds.includes(sid)) {
        score += 22;
        const label = symptomLabelMap.get(sid);
        if (label) matchedSymptoms.push(label);
      }
    }

    // 2. Check log regex / keyword signature rules
    if (normalizedLog.trim().length > 0) {
      for (const rule of fault.signatureRules) {
        try {
          if (rule.isRegex) {
            const re = new RegExp(rule.pattern, 'i');
            if (re.test(rawLog)) {
              score += rule.weight;
              matchedEvidence.push(rule.label);
            }
          } else if (normalizedLog.includes(rule.pattern.toLowerCase())) {
            score += rule.weight;
            matchedEvidence.push(rule.label);
          }
        } catch {
          // ignore malformed regex safely
        }
      }
    }

    // Boost firmware match if tiny ROM size detected
    if (
      metadata.isZeroOrRomSize &&
      fault.category === 'firmware' &&
      (normalizedLog.trim().length > 0 || selectedSymptomIds.includes('rom_size_tiny'))
    ) {
      score += 12;
    }

    if (score > 0) {
      matches.push({
        fault,
        score,
        matchedEvidence: uniqueStrings(matchedEvidence),
        matchedSymptoms: uniqueStrings(matchedSymptoms),
      });
    }
  }

  matches.sort((a, b) => b.score - a.score);

  let recommendedNextStep =
    'ألصق مخرجات dmesg أو smartctl أو diskpart، أو اختر عرضاً واحداً على الأقل من الأعراض للبدء في التحليل المحلي.';

  if (matches.length > 0) {
    const top = matches[0].fault;
    if (top.category === 'firmware') {
      recommendedNextStep =
        'العطل يشير إلى مستوى الفيرموير / وضع ROM. لا تضيّع وقتك مع DiskPart — ابدأ بأداة Flash ID المذكورة في الطريقة 1 ثم وجّه الهارد إلى MPTool المناسب.';
    } else if (metadata.hasUsbBridge) {
      recommendedNextStep =
        'توجد دلائل على توصيل عبر راك USB. قبل أي حكم أو تفليش، وصّل الهارد مباشرة على منفذ SATA / M.2 في البوردة لتجنب أخطاء جسر التحويل.';
    } else {
      recommendedNextStep = `ابدأ بالطريقة رقم 1 في "${top.shortTitle}". إذا فشلت، اصعد مباشرة للطريقة التالية دون إضاعة وقت في تكرار نفس الأمر.`;
    }
  }

  return {
    metadata,
    matches: matches.slice(0, 5),
    rawInputLength: rawLog.trim().length,
    recommendedNextStep,
  };
}
