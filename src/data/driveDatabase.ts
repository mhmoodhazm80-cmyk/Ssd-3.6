// EGENIUS NEMESIS v3.7 — Comprehensive Drive & Controller Intelligence Database
// Matches model names, VID:PID, ROM signatures, error symptoms -> recommends exact mode, file type & winning scripts.

export interface DriveDbEntry {
  id: string;
  vendor: string;
  controller: string;
  kind: 'SSD SATA' | 'NVMe M.2' | 'HDD' | 'USB Flash' | 'USB Bridge';
  matchTokens: string[];
  vidPid?: string;
  fwFileType: string;
  onModePull: string;
  safeModeMethod: string;
  recommendedScriptId: string;
  recommendedTab: string;
  knownErrors: string[];
  tipAr: string;
  tipEn: string;
}

export const DRIVE_INTELLIGENCE_DB: DriveDbEntry[] = [
  {
    id: 'phison_s11',
    vendor: 'Phison',
    controller: 'PS3111-S11',
    kind: 'SSD SATA',
    matchTokens: ['satafirm', 's11', 'ps3111', 'kingston a400', 'patriot burst', 'pny cs900', 'hikvision c100', 'sa400'],
    fwFileType: 'SBFM / SBFK .bin + SPI ROM',
    onModePull: 'Try nvme/hdparm/smartctl snapshot & phison_flash_id',
    safeModeMethod: 'Short JP1 / ROM pins beside PS3111 for 3s at power-up',
    recommendedScriptId: 'rom_phison_s11_025_rom_on_pull_m1',
    recommendedTab: 'safe_rom',
    knownErrors: ['SATAFIRM S11', '20MB capacity', 'Read-Only', 'I/O Error'],
    tipAr: 'لو ظهر SATAFIRM S11 فالملف تلف؛ اسحب بيانات Flash ID ثم ادخل قفلة JP1 وازرع السوفت المطابق.',
    tipEn: 'SATAFIRM S11 indicates broken firmware; capture Flash ID then short JP1 to reflash matched FW.',
  },
  {
    id: 'phison_s12',
    vendor: 'Phison',
    controller: 'PS3110-S10 / PS3112-S12',
    kind: 'SSD SATA',
    matchTokens: ['ps3110', 'ps3112', 's10c', 's12', 'corsair force', 'gigabyte ud'],
    fwFileType: 'SBFM / S10 .bin',
    onModePull: 'ON mode SMART + Flash ID via direct SATA',
    safeModeMethod: 'Short TP/JP1 pads near DRAM chip',
    recommendedScriptId: 'rom_phison_s10_s12_025_rom_on_pull_m1',
    recommendedTab: 'firmware',
    knownErrors: ['Freeze on format', 'Read-Only', 'DRAM hang'],
    tipAr: 'افحص تغذية شريحة DRAM لو الهارد يعلق فور توصيله.',
    tipEn: 'Check DRAM power rail if drive hangs immediately upon connect.',
  },
  {
    id: 'phison_e12',
    vendor: 'Phison',
    controller: 'PS5012-E12 / E16 / E19T',
    kind: 'NVMe M.2',
    matchTokens: ['e12', 'e16', 'e19', 'ps5012', 'sabrent rocket', 'mp510', 'mp600', 'silicon power a80'],
    fwFileType: 'NVMe FW Log .bin (1..6)',
    onModePull: 'nvme get-log --log-id=1..6 & id-ctrl',
    safeModeMethod: 'Short ROM pads behind M.2 sticker (direct PCIe only)',
    recommendedScriptId: 'rom_phison_e12_e16_025_rom_on_pull_m1',
    recommendedTab: 'firmware',
    knownErrors: ['20MB NVMe', 'Read-Only', 'Sanitize needed'],
    tipAr: 'جرب nvme sanitize و nvme format قبل فك الاستيكر لعمل قفلة.',
    tipEn: 'Try nvme sanitize and format before opening the sticker for ROM mode.',
  },
  {
    id: 'smi_2258xt',
    vendor: 'Silicon Motion',
    controller: 'SM2258XT / SM2259XT / XT2',
    kind: 'SSD SATA',
    matchTokens: ['sm2258', 'sm2259', 'su650', 'su630', 'bx500', 'ns100', 'gx2', 'smi'],
    fwFileType: 'SM2258XT ISP .bin + ROM',
    onModePull: 'smi_flash_id.exe on SATA native',
    safeModeMethod: 'Short ROM pads near letter R while powering on',
    recommendedScriptId: 'rom_smi_2258xt_025_rom_on_pull_m1',
    recommendedTab: 'safe_rom',
    knownErrors: ['0MB', '1GB capacity', 'Cannot format', 'Pretest needed'],
    tipAr: 'من أنجح الهاردات في التصليح بالقفلة؛ كلمة سر الإعدادات في MPTool غالباً 320.',
    tipEn: 'Highest Safe-Mode recovery rate; MPTool config password is usually 320.',
  },
  {
    id: 'smi_2258h',
    vendor: 'Silicon Motion',
    controller: 'SM2258H / SM2246EN',
    kind: 'SSD SATA',
    matchTokens: ['sm2258aa', 'sm2258h', 'sm2246', 'su800', 'sp550', 'ssd370'],
    fwFileType: 'SM2258AA .bin + DDR3 cfg',
    onModePull: 'smi_flash_id.exe + smartctl -x',
    safeModeMethod: 'Short JP1 near SATA connector',
    recommendedScriptId: 'rom_smi_2258h_025_rom_on_pull_m1',
    recommendedTab: 'safe_rom',
    knownErrors: ['1GB ROM size', 'BSY hang', 'Slow boot'],
    tipAr: 'يحتوي على DRAM خارجية — لو فشل Pretest افحص مكثفات التغذية.',
    tipEn: 'Has external DRAM — verify power caps if Pretest fails.',
  },
  {
    id: 'smi_2263xt',
    vendor: 'Silicon Motion',
    controller: 'SM2263XT / SM2262EN',
    kind: 'NVMe M.2',
    matchTokens: ['sm2263', 'sm2262', 'sx6000', 'sx8200', 'p2'],
    fwFileType: 'NVMe ISP .bin',
    onModePull: 'nvme get-log + smi_nvme_flash_id',
    safeModeMethod: 'Short M.2 tail ROM pads on native PCIe slot',
    recommendedScriptId: 'rom_smi_2263xt_025_rom_on_pull_m1',
    recommendedTab: 'safe_rom',
    knownErrors: ['20MB NVMe', 'Not detected in BIOS', 'Slow write'],
    tipAr: 'لا يعمل MPTool عبر USB؛ استخدم منفذ M.2 مباشر دائماً.',
    tipEn: 'Always connect to a direct M.2 PCIe slot — USB masks ROM mode.',
  },
  {
    id: 'realtek_5732',
    vendor: 'Realtek',
    controller: 'RTS5732DL / RTS5735DLQ',
    kind: 'SSD SATA',
    matchTokens: ['rts5732', 'rts5735', 'rl6531', 'realtek', 'walram', 'colorful', 'netac'],
    fwFileType: 'SSDMP .bin + loader',
    onModePull: 'rtl_flash_id.exe on direct SATA',
    safeModeMethod: 'Short JP1 copper dots for 3 seconds',
    recommendedScriptId: 'rom_realtek_5732_025_rom_on_pull_m1',
    recommendedTab: 'safe_rom',
    knownErrors: ['Fake 4TB', '0MB', 'Format error', 'Slow hang'],
    tipAr: 'كثير من الهاردات الصينية تستخدم هذا المتحكم؛ استخدم قص 4GB أو إعادة برمجة السعة الحقيقية.',
    tipEn: 'Common in budget SSDs; fix fake 4TB or wear with 4GB trim / true-capacity SSDMP.',
  },
  {
    id: 'maxio_map',
    vendor: 'Maxio',
    controller: 'MAS1102 / MAP1202 / MAP1602',
    kind: 'NVMe M.2',
    matchTokens: ['mas0902', 'mas1102', 'map1202', 'map1602', 'nm790', 'nm620', 'kingspec'],
    fwFileType: 'Maxio Loader + FW .bin',
    onModePull: 'maxio_nvme_fid + nvme fw-log',
    safeModeMethod: 'Short golden TP/ROM dots near Maxio chip',
    recommendedScriptId: 'rom_maxio_map1602_025_rom_on_pull_m1',
    recommendedTab: 'firmware',
    knownErrors: ['Loader mismatch', 'Slow drop', 'Read-Only'],
    tipAr: 'طابق نوع شرائح YMTC أو Hynix بدقة قبل الزرع.',
    tipEn: 'Match exact YMTC/Hynix NAND loader version before flashing.',
  },
  {
    id: 'yeestor_9082',
    vendor: 'Yeestor',
    controller: 'YS9082HP / YS9082HC',
    kind: 'SSD SATA',
    matchTokens: ['ys9082', 'yeestor', 'silicongo', 'goldenfir', 'xraydisk', 'somnambulist'],
    fwFileType: 'YS9082 .bin + ROM',
    onModePull: 'yeestor_flash_id on SATA',
    safeModeMethod: 'Short labeled ROM/Short pins under label',
    recommendedScriptId: 'rom_yeestor_9082_025_rom_on_pull_m1',
    recommendedTab: 'part_slow',
    knownErrors: ['0MB-2MB', 'Fake 4TB', 'Bad blocks'],
    tipAr: 'خفض السعة 4GB-16GB يعيد استقرار الشرائح الضعيفة ممتاز.',
    tipEn: 'Removing 4GB-16GB stabilizes worn NAND dies reliably.',
  },
  {
    id: 'samsung_oem',
    vendor: 'Samsung',
    controller: 'MJX / Phoenix / Elpis / Pablo',
    kind: 'NVMe M.2',
    matchTokens: ['samsung', '860', '870', '970', '980', '990', 'pm9a1', 'pm981'],
    fwFileType: 'Signed OEM .enc/.bin (Magician)',
    onModePull: 'nvme fw-log & smartctl -x',
    safeModeMethod: 'Signed firmware — no public short-pin flash',
    recommendedScriptId: 'rom_samsung_oem_025_rom_on_pull_m1',
    recommendedTab: 'firmware',
    knownErrors: ['Critical Warning 0x08', 'Percentage Used 100%', 'PSID Lock'],
    tipAr: 'لو مقفول لأن العمر وصل 100% فهو انتهى مادياً؛ لو PSID فقط استخدم كود الملصق.',
    tipEn: 'If Critical Warning 0x08 & 100% used, NAND is spent; if locked, use PSID revert.',
  },
  {
    id: 'wd_sandisk',
    vendor: 'WD / SanDisk',
    controller: 'WD In-House / Marvell',
    kind: 'NVMe M.2',
    matchTokens: ['wdc', 'wd blue', 'wd black', 'sn550', 'sn770', 'sn570', 'sandisk'],
    fwFileType: 'Signed OEM FW (WD Dashboard)',
    onModePull: 'nvme fw-log + smartctl -x',
    safeModeMethod: 'Signed OEM — try ON mode Sanitize / Format first',
    recommendedScriptId: 'rom_wd_sandisk_oem_025_rom_on_pull_m1',
    recommendedTab: 'part_slow',
    knownErrors: ['4Kn sector invisible', 'PSID Lock', 'Read-Only'],
    tipAr: 'لو مش ظاهر في تقسيم ويندوز حول حجم القطاع من 4096 إلى 512.',
    tipEn: 'Convert sector size 4Kn -> 512 if invisible to Windows partitioning.',
  },
  {
    id: 'hgst_hdd',
    vendor: 'HGST / Hitachi',
    controller: 'Travelstar 2.5" HDD',
    kind: 'HDD',
    matchTokens: ['hgst', 'hts7250', 'hts5450', 'hitachi', 'travelstar'],
    fwFileType: 'PCB ROM dump + SMART .txt',
    onModePull: 'smartctl -x on direct SATA',
    safeModeMethod: 'Remove from USB caddy immediately — connect SATA native!',
    recommendedScriptId: 'hdd_hgst_hitachi_061_full_rw_trim_4gb_start',
    recommendedTab: 'usb_eio',
    knownErrors: ['Failed to probe', 'udisks-error-quark, 0', 'Input/output error', 'LBA 0 bad'],
    tipAr: 'نفس عطل الصورة عندك! شيل كابل USB وركبه SATA مباشر، ولو LBA 0 تالف قص أول 4GB.',
    tipEn: 'Classic Failed-to-probe error: bypass USB caddy to SATA native, then skip first 4GB if LBA 0 fails.',
  },
  {
    id: 'seagate_hdd',
    vendor: 'Seagate',
    controller: 'F3 Architecture HDD',
    kind: 'HDD',
    matchTokens: ['seagate', 'barracuda', 'momentus', 'st500', 'st1000', 'st2000'],
    fwFileType: 'ROM + SMART/Defect logs',
    onModePull: 'smartctl -x + SeaChest',
    safeModeMethod: 'TTL 3.3V Rx/Tx terminal (careful: NEVER erase P-list!)',
    recommendedScriptId: 'hdd_seagate_f3_060_full_rw_trim_4gb_end',
    recommendedTab: 'part_slow',
    knownErrors: ['BSY Lock', '0 LBA', 'Pending sectors', 'Slow load'],
    tipAr: 'إعادة الكتابة الكاملة ثم قص 4GB تعيد تشغيل أغلب هاردات Seagate البطيئة.',
    tipEn: 'Full overwrite + 4GB trim revives most slow Seagate HDDs.',
  },
  {
    id: 'yongzhen_bridge',
    vendor: 'Generic USB Bridge',
    controller: 'YongzhenWeive / JMicron / ASMedia',
    kind: 'USB Bridge',
    matchTokens: ['yongzhen', 'yongzhenweive', '152d:', '174c:', '0bda:9210', 'jms578', 'jms583', 'rtl9210', 'usb bridge', 'caddy'],
    vidPid: '152D:0578 / 0BDA:9210',
    fwFileType: 'Bridge FW (.bin)',
    onModePull: 'lsusb -t + smartctl -d sat / sntrealtek',
    safeModeMethod: 'Disable UAS quirk (:u) or bypass directly to SATA/M.2!',
    recommendedScriptId: 'hdd_bridge_yongzhen_070_pf_reread_udisks',
    recommendedTab: 'usb_eio',
    knownErrors: ['Failed to probe', 'EIO', 'UAS timeout', 'Fake capacity report'],
    tipAr: 'الجسر ده بيخفي حقيقة الهارد ويسبب خطأ التقسيم — افحص الهارد مباشرة على البوردة!',
    tipEn: 'This bridge masks real drive errors and causes probe failures — test directly on SATA/M.2.',
  },
  {
    id: 'usb_phison',
    vendor: 'Phison USB',
    controller: 'PS2251-07 / 09 / 68 / 70',
    kind: 'USB Flash',
    matchTokens: ['13fe:', 'ps2251', 'datatraveler', 'kingston usb', 'silicon power', 'patriot usb'],
    vidPid: '13FE:4300',
    fwFileType: 'Phison MPALL .bin',
    onModePull: 'ChipGenius / GetInfo / lsusb -v',
    safeModeMethod: 'Short NAND pins 29-32 while inserting into USB 2.0',
    recommendedScriptId: 'usb_phison_ps2251_002_usb_clear_ro_flash',
    recommendedTab: 'usb_flash',
    knownErrors: ['Write-Protected', 'RAW', '0MB No Media', 'Slow copy'],
    tipAr: 'ابدأ بفك Write-Protect وفورمات نظيف؛ لو رجع مقفول اعمل قفلة وأعد تفليشه بـ MPALL.',
    tipEn: 'Try clearing WP and clean format first; if locked again, pin-short with MPALL.',
  },
  {
    id: 'usb_smi',
    vendor: 'SMI USB',
    controller: 'SM3257 / SM3268 / SM3281',
    kind: 'USB Flash',
    matchTokens: ['090c:', 'sm3257', 'sm3267', 'sm3268', 'sm3281', 'flash disk'],
    vidPid: '090C:1000',
    fwFileType: 'SMI ISP .bin',
    onModePull: 'SMI Flash ID / ChipEasy',
    safeModeMethod: 'Short TSOP pins 29-30 during plug-in',
    recommendedScriptId: 'usb_smi_sm3257_004_usb_format_exfat_align',
    recommendedTab: 'usb_flash',
    knownErrors: ['Not formatted', 'Missing drive letter', 'Slow transfer', 'Bad blocks'],
    tipAr: 'أداة SMI MPTool قوية جداً لإحياء الفلاشة وتقسيمها من الصفر.',
    tipEn: 'SMI MPTool reliably rebuilds dead or RAW flash sticks.',
  },
  {
    id: 'usb_alcor',
    vendor: 'Alcor / FirstChip',
    controller: 'AU6989 / FC1178 / FC1179',
    kind: 'USB Flash',
    matchTokens: ['058f:', 'ffff:5678', 'au6989', 'au6998', 'fc1178', 'fc1179', 'alcor', 'firstchip'],
    vidPid: '058F:6387',
    fwFileType: 'AlcorMP / FirstChip .bin',
    onModePull: 'ChipGenius VID:PID scan',
    safeModeMethod: 'Short NAND IO pins 29-30 on insert',
    recommendedScriptId: 'usb_alcor_au6989_003_usb_format_fat32_clean',
    recommendedTab: 'usb_flash',
    knownErrors: ['0MB', 'Fake 2TB', 'No Media', 'Write error'],
    tipAr: 'افحص السعة الحقيقية قبل الفورمات لو الفلاشة مكتوب عليها 1TB أو 2TB رخيصة.',
    tipEn: 'Check real capacity before formatting suspiciously cheap high-TB sticks.',
  },
  {
    id: 'usb_chipsbank',
    vendor: 'ChipsBank',
    controller: 'CBM2099 / CBM2199',
    kind: 'USB Flash',
    matchTokens: ['1e3d:', 'cbm2099', 'cbm2199', 'chipsbank', 'generic flash'],
    vidPid: '1E3D:198A',
    fwFileType: 'CBM UMPTool .bin',
    onModePull: 'ChipGenius VID:PID scan',
    safeModeMethod: 'Short corner pads during insertion',
    recommendedScriptId: 'usb_chipsbank_cbm2099_006_usb_raw_fix_fsck',
    recommendedTab: 'usb_flash',
    knownErrors: ['RAW', 'Write-Protected', 'Disconnects on copy'],
    tipAr: 'UMPTool يحل مشكلة الفلاشة التي تفصل أثناء نسخ الملفات الكبيرة.',
    tipEn: 'UMPTool solves disconnects triggered by large file copies.',
  },
  {
    id: 'usb_sandisk',
    vendor: 'SanDisk USB',
    controller: 'Monolith / Cruzer / Ultra',
    kind: 'USB Flash',
    matchTokens: ['0781:', 'sandisk', 'cruzer', 'ultra flair'],
    vidPid: '0781:5583',
    fwFileType: 'Monolith (No public FW)',
    onModePull: 'lsusb / Read-Only clone check',
    safeModeMethod: 'Monolith body — prioritize immediate READ-ONLY data rescue',
    recommendedScriptId: 'usb_sandisk_generic_010_usb_readonly_rescue',
    recommendedTab: 'usb_flash',
    knownErrors: ['Permanent Write-Protect', 'Ask to format', 'Slow 2MB/s'],
    tipAr: 'فلاشات SanDisk لو قفلت Write-Protect غالباً ماتت الشريحة — اسحب الداتا فوراً!',
    tipEn: 'When SanDisk locks permanently read-only, recover data immediately.',
  },
  {
    id: 'toshiba_hdd',
    vendor: 'Toshiba',
    controller: 'MQ01 / MQ04 2.5" HDD',
    kind: 'HDD',
    matchTokens: ['toshiba mq', 'mq01', 'mq04', '0480:'],
    fwFileType: 'SMART & Defect log',
    onModePull: 'smartctl -x on SATA direct',
    safeModeMethod: 'Lower queue_depth=1 & disable APM sleep',
    recommendedScriptId: 'hdd_toshiba_mq_060_full_rw_trim_4gb_end',
    recommendedTab: 'part_slow',
    knownErrors: ['Slow load', 'Pending sector', 'USB disconnect'],
    tipAr: 'كابل USB قصير + قص 4GB نهاية القرص يطيل عمر الهارد بشكل ملحوظ.',
    tipEn: 'Short USB cable + 4GB tail trim significantly improves stability.',
  },
];

export interface MatchIntelligence {
  entry: DriveDbEntry;
  confidence: number;
  matchedTerms: string[];
}

export function analyzeDriveText(input: string): MatchIntelligence[] {
  const q = input.trim().toLowerCase();
  if (!q) return [];
  const hits: MatchIntelligence[] = [];
  for (const entry of DRIVE_INTELLIGENCE_DB) {
    const matchedTerms: string[] = [];
    for (const tok of entry.matchTokens) {
      if (q.includes(tok.toLowerCase())) matchedTerms.push(tok);
    }
    if (entry.vidPid && q.includes(entry.vidPid.toLowerCase())) {
      matchedTerms.push(entry.vidPid);
    }
    for (const err of entry.knownErrors) {
      if (q.includes(err.toLowerCase())) matchedTerms.push(err);
    }
    if (matchedTerms.length > 0) {
      const confidence = Math.min(98, 45 + matchedTerms.length * 18);
      hits.push({ entry, confidence, matchedTerms });
    }
  }
  return hits.sort((a, b) => b.confidence - a.confidence);
}
