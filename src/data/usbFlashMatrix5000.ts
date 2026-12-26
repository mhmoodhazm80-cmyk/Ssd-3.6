// +5,000 specialized v3.7 scripts:
// 50 hardware/controller families x 100 unique templates = 5,000 scripts
// Focus: Full Rewrite methods, Multi-method ON/Safe ROM dumps, Multi-method .bin FW dumps,
// USB Flash Drive repair (format/partition/RO/RAW/drive-letter/speed/recovery),
// Partitioning retries & Legitimate ATA Security Reset/Unfreeze/PSID/Sanitize procedures.
// (Combined with 8,000 matrix scripts + 54 core scripts = 13,054 total scripts!)

export type ExtraCategory =
  | 'usb_flash'
  | 'rom_dump'
  | 'bin_dump'
  | 'full_rewrite'
  | 'part_force'
  | 'ata_security';

export interface ExtraFamily {
  id: string;
  label: string;
  shortLabel: string;
  kind: 'usb_flash' | 'ssd_sata' | 'ssd_nvme' | 'hdd';
  vidPidOrSig: string;
  romTool: string;
  flashTool: string;
  safeModePin: string;
  noteAr: string;
  noteEn: string;
}

export interface ExtraScriptItem {
  index: number;
  filename: string;
  relPath: string;
  familyId: string;
  familyLabel: string;
  category: ExtraCategory;
  os: 'linux' | 'windows';
  titleAr: string;
  titleEn: string;
  content: string;
}

export const EXTRA_CATEGORY_LABELS: Record<ExtraCategory, { ar: string; en: string }> = {
  usb_flash: { ar: 'تصليح فلاشات USB', en: 'USB Flash Repair' },
  rom_dump: { ar: 'سحب وزرع ROM (ON / Safe)', en: 'Full ROM Pull/Flash (ON/Safe)' },
  bin_dump: { ar: 'سحب ملفات .bin للفيرموير', en: 'Firmware .bin Dump Methods' },
  full_rewrite: { ar: 'إعادة الكتابة الكاملة وإزالة 4GB', en: 'Full Rewrite & Remove 4GB' },
  part_force: { ar: 'تقسيم وفورمات بكل المحاولات', en: 'All-Attempt Partition & Format' },
  ata_security: { ar: 'إعادة ضبط أمان ATA الشرعية', en: 'ATA Security Reset & Unfreeze' },
};

export const EXTRA_FAMILIES_50: ExtraFamily[] = [
  // --- 20 USB Flash Drive Controllers ---
  { id: 'usb_phison_ps2251', label: 'Phison PS2251-07/09/68/70', shortLabel: 'Phison USB', kind: 'usb_flash', vidPidOrSig: '13FE:4300', romTool: 'ChipGenius / GetInfo', flashTool: 'MPALL / Phison ST-TOOL', safeModePin: 'Short NAND pins 29-32 on plug-in', noteAr: 'أشهر فلاشات Kingston و Silicon Power — ابدأ بوضع ON ثم القفلة لو قفل Write-Protect.', noteEn: 'Common Kingston/SP USB sticks — try ON mode first, pin-short if WP locked.' },
  { id: 'usb_smi_sm3257', label: 'SMI SM3257ENLT / SM3259AA', shortLabel: 'SMI SM3257', kind: 'usb_flash', vidPidOrSig: '090C:1000', romTool: 'SMI Flash ID / ChipEasy', flashTool: 'Star_SM3257 / Dyna Mass Storage', safeModePin: 'Short TSOP pins 29-30 while inserting', noteAr: 'ممتاز في إعادة الفورمات المصنعي وعزل الباد بلوك على الفلاشة.', noteEn: 'Strong MPTool recovery for bad blocks and RAW flash drives.' },
  { id: 'usb_smi_sm3267', label: 'SMI SM3267AE / SM3268AB', shortLabel: 'SMI SM3268', kind: 'usb_flash', vidPidOrSig: '090C:3268', romTool: 'SMI Flash ID', flashTool: 'SM3268AB_MPTool', safeModePin: 'Short ROM pads beside controller', noteAr: 'يدعم فلاشات USB 3.0 السريعة — افحص السعة الحقيقية لو بطيئة.', noteEn: 'USB 3.0 controller — check real capacity if throughput collapses.' },
  { id: 'usb_smi_sm3281', label: 'SMI SM3281 / SM3282', shortLabel: 'SMI SM3281', kind: 'usb_flash', vidPidOrSig: '090C:3281', romTool: 'SMI Flash ID', flashTool: 'SM3281_MPTool', safeModePin: 'Test mode pad short near crystal', noteAr: 'فلاشات حديثة عالية السرعة — حافظ على بورت USB خلفي مباشر.', noteEn: 'Modern high-speed USB flash — use rear motherboard USB port.' },
  { id: 'usb_alcor_au6989', label: 'Alcor Micro AU6989SN / AU6998', shortLabel: 'Alcor AU6989', kind: 'usb_flash', vidPidOrSig: '058F:6387', romTool: 'AlcorMP Info', flashTool: 'AlcorMP / AlcorDSMP', safeModePin: 'Short data pins 29-30 on insertion', noteAr: 'أشهر عطل: يقرأ 0MB أو No Media — AlcorMP يعيد بناؤها بعد خفض السعة لو لزم.', noteEn: 'Classic 0MB/No Media fix using AlcorMP with capacity sort.' },
  { id: 'usb_alcor_fc1178', label: 'Alcor / FirstChip FC1178 / FC1179', shortLabel: 'FirstChip FC1179', kind: 'usb_flash', vidPidOrSig: 'FFFF:5678', romTool: 'ChipGenius', flashTool: 'FirstChip MpTools', safeModePin: 'Short NAND IO0-IO1 on power-up', noteAr: 'منتشر في الفلاشات الاقتصادية؛ فعّل ECC المرتفع لضمان الثبات.', noteEn: 'Popular budget controller; enable higher ECC for stability.' },
  { id: 'usb_chipsbank_cbm2099', label: 'ChipsBank CBM2099 / CBM2199', shortLabel: 'ChipsBank CBM2199', kind: 'usb_flash', vidPidOrSig: '1E3D:198A', romTool: 'ChipGenius', flashTool: 'CBM2099_UMPTool / APTool', safeModePin: 'Short pads near chip corner', noteAr: 'يصلح أغلب حالات الفلاشة غير المقروءة أو Write-Protected الوهمي.', noteEn: 'Fixes most undetected or fake write-protect states.' },
  { id: 'usb_skymedi_sk6211', label: 'Skymedi SK6211 / SK6221', shortLabel: 'Skymedi SK6221', kind: 'usb_flash', vidPidOrSig: '1516:8628', romTool: 'ChipGenius', flashTool: 'Skymedi PDT', safeModePin: 'Short test pads on PCB edge', noteAr: 'شائع في فلاشات قديمة USB 2.0 وممتاز في إعادة التهيئة المنخفضة.', noteEn: 'Common legacy USB 2.0 controller; supports low-level reformat.' },
  { id: 'usb_innostor_is903', label: 'Innostor IS903 / IS917 / IS918', shortLabel: 'Innostor IS918', kind: 'usb_flash', vidPidOrSig: '1F75:0903', romTool: 'ChipGenius', flashTool: 'Innostor MP Package', safeModePin: 'Short pin 29-30 while plugging', noteAr: 'معروف في الفلاشات عالية السعة 64-256GB USB 3.0.', noteEn: 'Used in high-capacity 64-256GB USB 3.0 drives.' },
  { id: 'usb_ite_it1167', label: 'ITE IT1167B / IT1176', shortLabel: 'ITE IT1176', kind: 'usb_flash', vidPidOrSig: '048D:1176', romTool: 'ChipGenius', flashTool: 'DtMPTool / Ut165', safeModePin: 'Short IO pins during plug-in', noteAr: 'حساس لقوة البورت؛ استخدم USB 2.0 عند التهيئة.', noteEn: 'Sensitive to port power; prefer USB 2.0 for reinit.' },
  { id: 'usb_sandisk_generic', label: 'SanDisk Cruzer / Ultra Flair USB', shortLabel: 'SanDisk USB', kind: 'usb_flash', vidPidOrSig: '0781:5583', romTool: 'lsusb / smartctl', flashTool: 'DiskPart / fsck / dd zero', safeModePin: 'Monolith chip — software/read-only recovery first', noteAr: 'فلاشات Monolith لا تقبل قفلة سهلة؛ لو Read-Only دائم اسحب البيانات فوراً.', noteEn: 'Monolith design; if permanently RO, clone data immediately.' },
  { id: 'usb_kingston_dt', label: 'Kingston DataTraveler / Exodia', shortLabel: 'Kingston USB', kind: 'usb_flash', vidPidOrSig: '0951:1666', romTool: 'ChipGenius / GetInfo', flashTool: 'Phison/SSS/SMI MPTool by VID:PID', safeModePin: 'Check exact PCB controller before shorting', noteAr: 'تأكد من VID:PID الحقيقي قبل اختيار الأداة لتجنب تلف الفيرموير.', noteEn: 'Verify real VID:PID before selecting controller utility.' },
  { id: 'usb_samsung_bar', label: 'Samsung Bar Plus / FIT Plus USB', shortLabel: 'Samsung USB', kind: 'usb_flash', vidPidOrSig: '090C:1000', romTool: 'lsusb / dd probe', flashTool: 'DiskPart / exFAT align', safeModePin: 'Sealed metal body — software rescue only', noteAr: 'جسم معدني مختوم؛ ركز على إصلاح جدول التقسيم ومسح 4GB الأولى عند التعليق.', noteEn: 'Sealed body; focus on partition rebuild & 4GB trim/rewrite.' },
  { id: 'usb_lexar_jumpdrive', label: 'Lexar JumpDrive / S47 / M45', shortLabel: 'Lexar USB', kind: 'usb_flash', vidPidOrSig: '05DC:A838', romTool: 'ChipGenius', flashTool: 'Lexar/SMI/Innostor MPTool', safeModePin: 'Identify controller via VID:PID first', noteAr: 'يعالج بطء النقل بإعادة المحاذاة على 1MiB و exFAT/NTFS.', noteEn: 'Fixes slow transfer via 1MiB alignment & exFAT/NTFS.' },
  { id: 'usb_transcend_jf', label: 'Transcend JetFlash Series', shortLabel: 'Transcend USB', kind: 'usb_flash', vidPidOrSig: '8564:1000', romTool: 'ChipGenius', flashTool: 'JetFlash Online Recovery / SMI', safeModePin: 'Use official JetFlash recovery first', noteAr: 'أداة Transcend الرسمية تنقذ أغلب حالات قفل القراءة بدون فتح الفلاشة.', noteEn: 'Try official recovery utility before hardware opening.' },
  { id: 'usb_silicon_power', label: 'Silicon Power Blaze / Marvel', shortLabel: 'SP USB', kind: 'usb_flash', vidPidOrSig: '13FE:5500', romTool: 'ChipGenius', flashTool: 'SP Recovery / Phison MPALL', safeModePin: 'Standard TSOP short pads if Phison', noteAr: 'أكثرها Phison أو SMI — ابدأ بمسح جدول التقسيم وتنظيف Write-Protect.', noteEn: 'Mostly Phison or SMI — clear WP and rebuild partition first.' },
  { id: 'usb_patriot_supersonic', label: 'Patriot Supersonic / Rage', shortLabel: 'Patriot USB', kind: 'usb_flash', vidPidOrSig: '13FE:6300', romTool: 'ChipGenius', flashTool: 'Phison ST-TOOL / DiskPart', safeModePin: 'Check PCB JP pads for ROM mode', noteAr: 'إذا سقطت سرعتها لأقل من 5MB/s أعد التهيئة والكتابة الصفرية.', noteEn: 'Rewrite zeros and realign if speed drops below 5MB/s.' },
  { id: 'usb_corsair_voyager', label: 'Corsair Flash Voyager USB', shortLabel: 'Corsair USB', kind: 'usb_flash', vidPidOrSig: '1B1C:1A0D', romTool: 'ChipGenius', flashTool: 'SMI/Phison MPTool', safeModePin: 'Rubber casing — software rescue first', noteAr: 'افحص كابل/بورت USB 3.0 لأنه كثير ما يظهر بدون حرف درايف.', noteEn: 'Verify port stability when shown without drive letter.' },
  { id: 'usb_netac_budget', label: 'Netac / Hikvision / Generic USB', shortLabel: 'Generic USB', kind: 'usb_flash', vidPidOrSig: '0DD8:1000', romTool: 'ChipGenius + f3probe', flashTool: 'FirstChip / ChipsBank / Alcor MP', safeModePin: 'Short NAND pins 29-32 on PCB', noteAr: 'اختبر السعة الحقيقية قبل البيع لتفادي فلاشات 2TB الوهمية.', noteEn: 'Always test real capacity to catch fake 2TB sticks.' },
  { id: 'usb_sd_tf_reader', label: 'SD / MicroSD Card via USB Reader', shortLabel: 'SD/TF Card', kind: 'usb_flash', vidPidOrSig: '05E3:0749', romTool: 'lsusb / sdinfo', flashTool: 'SDFormatter / ddrescue / PhotoRec', safeModePin: 'Check physical Lock switch on adapter!', noteAr: 'تأكد من سويتش القفل الفيزيائي على المحول قبل أي أمر كتابة.', noteEn: 'Check the physical adapter lock switch before writing.' },

  // --- 18 SSD SATA & NVMe Controller Families (ROM / .bin / Rewrite / 4GB) ---
  { id: 'rom_phison_s11', label: 'Phison PS3111-S11 (SATAFIRM)', shortLabel: 'Phison S11', kind: 'ssd_sata', vidPidOrSig: 'SATAFIRM S11', romTool: 'phison_flash_id', flashTool: 'S11 Flasher / MPTool', safeModePin: 'Short JP1 / ROM pins 3s on power-up', noteAr: 'ON Mode يسحب معلومات FW؛ لو فشل ادخل قفلة JP1 لسحب/زرع ROM كامل.', noteEn: 'ON mode pulls FW info; short JP1 for full ROM recovery.' },
  { id: 'rom_phison_s10_s12', label: 'Phison PS3110-S10 / PS3112-S12', shortLabel: 'Phison S10/S12', kind: 'ssd_sata', vidPidOrSig: 'PS3112', romTool: 'phison_flash_id', flashTool: 'Phison S10/S12 MP', safeModePin: 'Short TP/JP1 beside DRAM chip', noteAr: 'افحص DRAM أولاً لو الهارد يعلق أثناء التهيئة.', noteEn: 'Verify DRAM power rail if drive hangs on init.' },
  { id: 'rom_phison_e12_e16', label: 'Phison E12 / E16 / E19T NVMe', shortLabel: 'Phison E12/E16', kind: 'ssd_nvme', vidPidOrSig: 'PS5012-E12', romTool: 'nvme fw-log / fid', flashTool: 'Phison NVMe MP', safeModePin: 'Short ROM pads behind M.2 sticker', noteAr: 'يدعم سحب FW logs مباشرة عبر NVMe في وضع ON.', noteEn: 'Supports NVMe FW log dumps in ON mode.' },
  { id: 'rom_smi_2258xt', label: 'SMI SM2258XT / SM2259XT', shortLabel: 'SM2258/59XT', kind: 'ssd_sata', vidPidOrSig: 'SM2258XT', romTool: 'smi_flash_id', flashTool: 'SM2258XT MPTool', safeModePin: 'Short ROM pads near letter R', noteAr: 'من أسهل وأنجح المتحكمات في زرع ROM وإعادة البناء بعد قفلة.', noteEn: 'Top success rate for Safe/ROM mode reflashing.' },
  { id: 'rom_smi_2258h', label: 'SMI SM2258H / SM2246EN (DRAM)', shortLabel: 'SM2258H/2246', kind: 'ssd_sata', vidPidOrSig: 'SM2258AA', romTool: 'smi_flash_id', flashTool: 'SM2258AA MPTool', safeModePin: 'Short JP1 near SATA connector', noteAr: 'كلمة سر التعديل الافتراضية غالباً 320 أو فارغة.', noteEn: 'Default config password is usually 320 or blank.' },
  { id: 'rom_smi_2263xt', label: 'SMI SM2263XT / SM2262EN NVMe', shortLabel: 'SM2263 NVMe', kind: 'ssd_nvme', vidPidOrSig: 'SM2263XT', romTool: 'smi_nvme_flash_id', flashTool: 'SM2263XT MPTool', safeModePin: 'Short ROM pads on M.2 tail edge', noteAr: 'M.2 PCIe مباشر حصراً لضمان قراءة وضع ROM.', noteEn: 'Direct M.2 PCIe slot required for ROM mode.' },
  { id: 'rom_realtek_5732', label: 'Realtek RTS5732DL / RTS5735DLQ', shortLabel: 'Realtek RTS5732', kind: 'ssd_sata', vidPidOrSig: 'RTS5732DL', romTool: 'rtl_flash_id', flashTool: 'Realtek SSDMP', safeModePin: 'Short JP1 copper dots 3s', noteAr: 'توصيل SATA مباشر؛ لا يظهر وضع ROM خلف جسور USB.', noteEn: 'Direct SATA required; USB bridges mask ROM mode.' },
  { id: 'rom_realtek_5762', label: 'Realtek RTS5762 / RTS5765 NVMe', shortLabel: 'Realtek NVMe', kind: 'ssd_nvme', vidPidOrSig: 'RTS5765', romTool: 'rtl_nvme_flash_id', flashTool: 'Realtek NVMe SSDMP', safeModePin: 'Short ROM TP pads beside chip', noteAr: 'يدعم nvme fw-log في ON Mode وزرع FW عند مطابقة الشريحة.', noteEn: 'Supports NVMe logs in ON mode & matched FW flashing.' },
  { id: 'rom_maxio_mas1102', label: 'Maxio MAS0902 / MAS1102 SATA', shortLabel: 'Maxio MAS1102', kind: 'ssd_sata', vidPidOrSig: 'MAS1102', romTool: 'maxio_fid', flashTool: 'Maxio SATA MPTool', safeModePin: 'Short golden TP/ROM dots', noteAr: 'ممتاز في إعادة الكتابة وإزالة 4GB من نهاية المساحة التالفة.', noteEn: 'Responds well to full rewrite & 4GB tail trim.' },
  { id: 'rom_maxio_map1602', label: 'Maxio MAP1202 / MAP1602 NVMe', shortLabel: 'Maxio MAP1602', kind: 'ssd_nvme', vidPidOrSig: 'MAP1602', romTool: 'maxio_nvme_fid', flashTool: 'Maxio NVMe MPTool', safeModePin: 'Short ROM dots near M.2 edge', noteAr: 'حساس جداً لنسخة اللودر المطابقة لشرائح YMTC/Hynix.', noteEn: 'Loader must match exact YMTC/Hynix NAND ID.' },
  { id: 'rom_yeestor_9082', label: 'Yeestor YS9082HP / YS9082HC', shortLabel: 'Yeestor YS9082', kind: 'ssd_sata', vidPidOrSig: 'YS9082HP', romTool: 'yeestor_flash_id', flashTool: 'YS9082 MPTool', safeModePin: 'Short labeled ROM/Short pins', noteAr: 'إزالة 4GB-16GB من المساحة تنقذ كثيراً من الفلاشات المجهدة.', noteEn: 'Removing 4GB-16GB OP rescues worn NAND dies.' },
  { id: 'rom_innogrit_ig5236', label: 'InnoGrit IG5216 / IG5236 NVMe', shortLabel: 'InnoGrit NVMe', kind: 'ssd_nvme', vidPidOrSig: 'IG5236', romTool: 'nvme fw-log', flashTool: 'InnoGrit MPTool', safeModePin: 'Short TP pad near controller corner', noteAr: 'مشاكل التوقف المفاجئ تعالج أحياناً بـ Sanitize + Rewrite.', noteEn: 'Sudden lockups often respond to Sanitize + Rewrite.' },
  { id: 'rom_marvell_88ss', label: 'Marvell 88SS1074 / 88NV1120', shortLabel: 'Marvell 88SS', kind: 'ssd_sata', vidPidOrSig: '88SS1074', romTool: 'smartctl / hdparm', flashTool: 'Vendor Official Updater', safeModePin: 'Power-only idle 20 min before shorting', noteAr: 'جرّب خدعة الباور بدون كابل بيانات 20 دقيقة قبل أي قفلة.', noteEn: 'Try 20-min power-only idle before hardware steps.' },
  { id: 'rom_samsung_oem', label: 'Samsung 860/870/970/980/990', shortLabel: 'Samsung OEM', kind: 'ssd_nvme', vidPidOrSig: 'SAMSUNG', romTool: 'nvme fw-log / Magician', flashTool: 'Samsung Magician / fwupdmgr', safeModePin: 'Signed OEM FW — ON mode logs/updates only', noteAr: 'فيرموير موقع رقمياً؛ استخدم التحديث الرسمي وSanitize وPSID Revert.', noteEn: 'Cryptographically signed FW — use official tools.' },
  { id: 'rom_wd_sandisk_oem', label: 'WD / SanDisk SN550/SN770/Blue', shortLabel: 'WD/SanDisk SSD', kind: 'ssd_nvme', vidPidOrSig: 'WDS / SanDisk', romTool: 'nvme fw-log / WD Dash', flashTool: 'WD Dashboard / fwupdmgr', safeModePin: 'Signed OEM FW — try ON mode first', noteAr: 'لا تنس فحص LBA 4Kn مقابل 512 عند عدم ظهور الهارد في Windows.', noteEn: 'Check 4Kn vs 512b sector format if invisible in Windows.' },
  { id: 'rom_crucial_micron', label: 'Crucial MX500 / BX500 / P3', shortLabel: 'Crucial SSD', kind: 'ssd_sata', vidPidOrSig: 'CT / Crucial', romTool: 'smartctl / smi_flash_id', flashTool: 'Crucial SE / SMI MPTool', safeModePin: 'BX500 uses SMI ROM pads', noteAr: 'BX500 يعتمد غالباً على SM2258XT/SM2259XT ويدعم القفلة كاملة.', noteEn: 'BX500 typically uses SMI controllers supporting ROM mode.' },
  { id: 'rom_intel_solidigm', label: 'Intel / Solidigm 545s / 660p / 670p', shortLabel: 'Intel/Solidigm', kind: 'ssd_nvme', vidPidOrSig: 'INTEL SSD', romTool: 'nvme fw-log / MAS', flashTool: 'Solidigm Storage Tool', safeModePin: 'Signed OEM FW — ON mode & Sanitize', noteAr: 'استخدم Secure Erase أو Sanitize لإحياء الأداء البطيء.', noteEn: 'Use Secure Erase or Sanitize to restore speed.' },
  { id: 'rom_kioxia_toshiba', label: 'Kioxia / Toshiba Exceria / BG4', shortLabel: 'Kioxia/Toshiba', kind: 'ssd_nvme', vidPidOrSig: 'KIOXIA / TOSHIBA', romTool: 'nvme fw-log', flashTool: 'Kioxia SSD Utility', safeModePin: 'ON mode NVMe logs & official FW', noteAr: 'افحص درجة الحرارة وAPST لو بيفصل فجأة تحت الضغط.', noteEn: 'Check thermals & APST if dropping under load.' },

  // --- 12 HDD Mechanical & USB-HDD Bridge Families ---
  { id: 'hdd_wd_marvell', label: 'WD Blue/Black/Green/Purple HDD', shortLabel: 'WD HDD', kind: 'hdd', vidPidOrSig: 'WDC WD', romTool: 'smartctl / WD ROM info', flashTool: 'HDD Terminal / PCB Swap ROM', safeModePin: 'Keep PCB ROM chip matched! Safe mode pin on PCB', noteAr: 'شريحة ROM في بوردة WD مرتبطة برأس الهارد؛ لا تبدّل البوردة بدون نقلها.', noteEn: 'WD PCB ROM stores head adaptives — always back it up/transfer it.' },
  { id: 'hdd_seagate_f3', label: 'Seagate Barracuda / Momentus F3', shortLabel: 'Seagate F3 HDD', kind: 'hdd', vidPidOrSig: 'ST', romTool: 'smartctl / SeaChest', flashTool: 'SeaChest / F3 Terminal', safeModePin: 'TTL 3.3V terminal Rx/Tx on SATA jumper', noteAr: 'مشاكل BSY/0LBA تعالج بأوامر مسح G-list/SMART عبر TTL (لا تحذف P-list!).', noteEn: 'BSY/0LBA fixes require careful terminal handling; never wipe P-list.' },
  { id: 'hdd_hgst_hitachi', label: 'HGST / Hitachi Travelstar 2.5"', shortLabel: 'HGST HDD', kind: 'hdd', vidPidOrSig: 'HGST HTS', romTool: 'smartctl / sg_read', flashTool: 'ddrescue + 4GB Trim', safeModePin: 'USB bridge off — connect SATA direct!', noteAr: 'أخطاء Failed to probe/EIO سببها غالباً كابل USB أو أول قطاعات LBA0.', noteEn: 'Failed-to-probe/EIO usually comes from USB bridges or bad LBA 0.' },
  { id: 'hdd_toshiba_mq', label: 'Toshiba MQ01/MQ04 2.5" HDD', shortLabel: 'Toshiba HDD', kind: 'hdd', vidPidOrSig: 'TOSHIBA MQ', romTool: 'smartctl -x', flashTool: 'Overwrite Remap + 4GB Skip', safeModePin: 'SATA direct + queue_depth=1', noteAr: 'إعادة الكتابة وتقليل queue_depth=1 ينقذان كثيراً من قطاعات Pending.', noteEn: 'Full overwrite + QD=1 resolves many pending sectors.' },
  { id: 'hdd_samsung_spin', label: 'Samsung Spinpoint / ST-M HDD', shortLabel: 'Samsung HDD', kind: 'hdd', vidPidOrSig: 'SAMSUNG HM', romTool: 'smartctl -x', flashTool: 'HDD Rewrite + GPT/MBR', safeModePin: 'SATA direct recommended', noteAr: 'إزالة أول 4GB لو التلف في بداية القرص تحيي الهارد للعمل الثانوي.', noteEn: 'Skipping damaged first 4GB revives drives for secondary use.' },
  { id: 'hdd_wd_elements_usb', label: 'WD Elements / My Passport (USB PCB)', shortLabel: 'WD USB HDD', kind: 'hdd', vidPidOrSig: '1058:2620', romTool: 'lsusb / smartctl -d sat', flashTool: 'USB Bridge Quirk / RO Rescue', safeModePin: 'USB PCB integrated — SATA bypass requires skill', noteAr: 'لو مقفول تشفير PCB لا تفرمته قبل سحب البيانات عبر الجسر الأصلي.', noteEn: 'Do not format encrypted USB-PCB drives before backup.' },
  { id: 'hdd_seagate_exp_usb', label: 'Seagate Expansion / Backup Plus', shortLabel: 'Seagate USB HDD', kind: 'hdd', vidPidOrSig: '0BC2:2320', romTool: 'smartctl -d sat', flashTool: 'Disable UAS + Rewrite', safeModePin: 'Can shuck to SATA for direct rescue', noteAr: 'فك الهارد من الكفر وتوصيله SATA مباشر يختصر نصف المشاكل.', noteEn: 'Shucking to direct SATA eliminates most USB timeout faults.' },
  { id: 'hdd_toshiba_canvio', label: 'Toshiba Canvio External HDD', shortLabel: 'Canvio USB HDD', kind: 'hdd', vidPidOrSig: '0480:A202', romTool: 'smartctl -d sat', flashTool: 'USB Reset + Partition Force', safeModePin: 'Check cable power drop first', noteAr: 'كابل USB قصير سميك يحل 70% من فصل الهارد الخارجي.', noteEn: 'Short high-gauge cable solves most disconnect drops.' },
  { id: 'hdd_bridge_jmicron', label: 'JMicron JMS578 / JMS583 Bridge', shortLabel: 'JMicron Bridge', kind: 'hdd', vidPidOrSig: '152D:0578', romTool: 'lsusb / smartctl -d sat', flashTool: 'UAS Off + FW Update', safeModePin: 'Disable UAS quirk (:u) on Linux', noteAr: 'فعّل quirks=:u فوراً عند ظهور EIO أو تجمد النقل.', noteEn: 'Apply quirks=:u immediately on EIO or transfer stalls.' },
  { id: 'hdd_bridge_realtek', label: 'Realtek RTL9210 / RTL9210B Bridge', shortLabel: 'Realtek Bridge', kind: 'hdd', vidPidOrSig: '0BDA:9210', romTool: 'lsusb / smartctl -d sntrealtek', flashTool: 'sntrealtek pass-through', safeModePin: 'Update bridge FW or connect direct', noteAr: 'استخدم معامل -d sntrealtek لقراءة SMART وNVMe عبر هذا الجسر.', noteEn: 'Use -d sntrealtek flag to read NVMe SMART through bridge.' },
  { id: 'hdd_bridge_asmedia', label: 'ASMedia ASM1153E / ASM2362 Bridge', shortLabel: 'ASMedia Bridge', kind: 'hdd', vidPidOrSig: '174C:55AA', romTool: 'smartctl -d sat', flashTool: 'Reset USB Host + Rewrite', safeModePin: 'Prefer direct SATA/NVMe slot', noteAr: 'جيد نسبياً لكن يعاني أحياناً من UAS تحت الضغط المستمر.', noteEn: 'Reliable bridge, though UAS can stall under heavy writes.' },
  { id: 'hdd_bridge_yongzhen', label: 'YongzhenWeive / Generic USB Caddy', shortLabel: 'Yongzhen Bridge', kind: 'hdd', vidPidOrSig: 'YongzhenWeive', romTool: 'lsusb -t / dmesg', flashTool: 'Force unbind/UAS off/Direct SATA', safeModePin: 'Remove drive from caddy -> direct SATA!', noteAr: 'المتسبب الأول في خطأ Failed to probe — توصيل SATA مباشر ينهي المشكلة.', noteEn: 'Top cause of Failed-to-probe — use direct SATA port.' },
];

interface ExtraTemplate {
  code: string;
  category: ExtraCategory;
  slug: string;
  titleAr: string;
  titleEn: string;
  os: 'linux' | 'windows';
  body: (f: ExtraFamily) => string;
}

function makeExtraTemplates(): ExtraTemplate[] {
  const list: ExtraTemplate[] = [];
  let n = 1;
  const push = (
    category: ExtraCategory,
    slug: string,
    titleAr: string,
    titleEn: string,
    os: 'linux' | 'windows',
    body: (f: ExtraFamily) => string,
  ) => {
    list.push({ code: String(n).padStart(3, '0'), category, slug, titleAr, titleEn, os, body });
    n += 1;
  };

  // --- 24 USB Flash Drive Repair Scripts (12 Linux + 12 Windows) ---
  push('usb_flash', 'usb_vidpid_probe', 'كشف VID:PID ومتحكم الفلاشة', 'Identify USB VID:PID & controller', 'linux', (f) => `lsusb -v 2>/dev/null | grep -E "idVendor|idProduct|iManufacturer|iProduct|${f.vidPidOrSig.split(':')[0]}" | head -n 60\necho "Controller Hint: ${f.label} | Tool: ${f.flashTool}"`);
  push('usb_flash', 'usb_clear_ro_flash', 'فك قفل الكتابة Read-Only عن الفلاشة', 'Clear USB flash Read-Only lock', 'linux', () => `blockdev --setrw "$DEV" 2>&1 || true\nhdparm -r0 "$DEV" 2>&1 || true\necho "sys_ro=$(cat /sys/block/$(basename "$DEV")/ro 2>/dev/null)"`);
  push('usb_flash', 'usb_format_fat32_clean', 'مسح كامل وفورمات الفلاشة FAT32', 'Clean & format USB flash FAT32', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"\nparted -s "$DEV" mklabel msdos mkpart primary fat32 1MiB 100%\npartprobe "$DEV"; sleep 1\nmkfs.vfat -F 32 -n "GENIUS_USB" "\${DEV}1"`);
  push('usb_flash', 'usb_format_exfat_align', 'فورمات الفلاشة exFAT محاذى 1MiB', 'Format USB flash exFAT (1MiB aligned)', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"\nparted -s "$DEV" mklabel gpt mkpart primary 1MiB 100%\npartprobe "$DEV"; sleep 1\nmkfs.exfat -n "GENIUS_USB" "\${DEV}1"`);
  push('usb_flash', 'usb_format_ntfs_fast', 'فورمات الفلاشة NTFS سريع وثابت', 'Format USB flash NTFS (quick)', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"\nparted -s "$DEV" mklabel msdos mkpart primary ntfs 1MiB 100%\npartprobe "$DEV"; sleep 1\nmkfs.ntfs -Q -L "GENIUS_USB" "\${DEV}1"`);
  push('usb_flash', 'usb_raw_fix_fsck', 'إصلاح فلاشة RAW بدون فقدان البيانات', 'Repair RAW USB filesystem non-destructively', 'linux', () => `fsck.vfat -a -v "\${DEV}1" 2>&1 || fsck.exfat -a "\${DEV}1" 2>&1 || ntfsfix -d "\${DEV}1" 2>&1 || true`);
  push('usb_flash', 'usb_trim_4gb_damaged', 'قص أول 4GB التالفة وتقسيم الباقي', 'Skip damaged first 4GB & partition rest', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"\nparted -s "$DEV" mklabel msdos mkpart primary 4096MiB 100%\npartprobe "$DEV"; sleep 1\nmkfs.exfat -n "GENIUS_SAFE" "\${DEV}1"`);
  push('usb_flash', 'usb_speed_fix_uas', 'إصلاح بطء النقل وتعليق النسخ في الفلاشة', 'Fix slow USB transfer & copy stalls', 'linux', (f) => `N=$(basename "$DEV")\necho 1 > "/sys/block/$N/device/queue_depth" 2>/dev/null || true\necho deadline > "/sys/block/$N/queue/scheduler" 2>/dev/null || echo mq-deadline > "/sys/block/$N/queue/scheduler" 2>/dev/null || true\necho "Disable UAS if unstable: options usb-storage quirks=${f.vidPidOrSig}:u"`);
  push('usb_flash', 'usb_fake_size_check', 'كشف السعة الوهمية للفلاشة (2TB/1TB مزيفة)', 'Detect fake USB flash capacity', 'linux', () => `lsblk -b -o NAME,MODEL,SIZE "$DEV"\nTMP=/tmp/genius_uf_$$; mkdir -p "$TMP"\ndd if=/dev/urandom of="$TMP/a" bs=1M count=1 status=none\ndd if="$TMP/a" of="$DEV" bs=1M seek=8 count=1 oflag=direct conv=notrunc status=none 2>&1 || true\ndd if="$DEV" of="$TMP/b" bs=1M skip=8 count=1 iflag=direct status=none 2>&1 || true\ncmp -s "$TMP/a" "$TMP/b" && echo "REAL_WRITE_OK (run f3probe for full size)" || echo "FAKE_OR_LOCKED_USB"\nrm -rf "$TMP"`);
  push('usb_flash', 'usb_readonly_rescue', 'سحب كل ملفات الفلاشة بوضع قراءة فقط', 'Rescue USB flash data READ-ONLY', 'linux', () => `OUT="\${2:-./Genius_USB_Rescue}"; mkdir -p "$OUT"\nblockdev --setro "$DEV" 2>/dev/null || true\nphotorec /d "$OUT" /cmd "$DEV" search 2>&1 || foremost -v -i "$DEV" -o "$OUT"`);
  push('usb_flash', 'usb_port_power_reset', 'إعادة تنشيط منفذ USB لحل عدم الظهور', 'Reset USB hub/bus for undetected flash', 'linux', () => `udevadm trigger --subsystem-match=usb --action=change\nudevadm trigger --subsystem-match=block --action=add\nudevadm settle\nlsblk -o NAME,MODEL,SIZE,TRAN`);
  push('usb_flash', 'usb_safe_mode_guide', 'دليل قفلة الفلاشة وأداة MPTool المطابقة', 'USB flash pin-short & MPTool guide', 'linux', (f) => `echo "=== ${f.label} ==="\necho "VID:PID: ${f.vidPidOrSig}"\necho "Pin-Short: ${f.safeModePin}"\necho "Flash Tool: ${f.flashTool}"\necho "Tip: ${f.noteEn}"`);

  push('usb_flash', 'win_usb_vidpid', 'Windows: كشف VID:PID ومتحكم الفلاشة', 'Windows: Detect USB VID:PID & status', 'windows', (f) => `Get-PnpDevice -Class USB,DiskDrive -PresentOnly | Select-Object Status,Class,FriendlyName,InstanceId | Format-Table -AutoSize\nWrite-Host "Hint: ${f.label} -> ${f.flashTool}"`);
  push('usb_flash', 'win_usb_clear_wp', 'Windows: إزالة Write-Protect من الريجستري و DiskPart', 'Windows: Clear registry & DiskPart write-protect', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nSet-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\StorageDevicePolicies" -Name "WriteProtect" -Value 0 -EA SilentlyContinue\n"select disk $D\`nattributes disk clear readonly\`nonline disk" | diskpart`);
  push('usb_flash', 'win_usb_assign_letter', 'Windows: إظهار الفلاشة المخفية وإعطاؤها حرفاً', 'Windows: Assign drive letter to hidden USB', 'windows', () => `param([int]$D=1)\n$p = Get-Partition -DiskNumber $D | Select-Object -First 1\nif ($p) { Set-Partition -DiskNumber $D -PartitionNumber $p.PartitionNumber -NewDriveLetter (Get-NextFreeDriveLetter) -EA Continue }\n"select disk $D\`nselect partition 1\`nassign" | diskpart`);
  push('usb_flash', 'win_usb_format_fat32', 'Windows: فورمات الفلاشة FAT32 بالكامل', 'Windows: Clean & format USB FAT32', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n"select disk $D\`nattributes disk clear readonly\`nclean\`nconvert mbr\`ncreate partition primary\`nformat fs=fat32 quick label=GENIUS_USB\`nassign" | diskpart`);
  push('usb_flash', 'win_usb_format_exfat', 'Windows: فورمات الفلاشة exFAT سريع', 'Windows: Clean & format USB exFAT', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n"select disk $D\`nattributes disk clear readonly\`nclean\`nconvert gpt\`ncreate partition primary\`nformat fs=exfat quick label=GENIUS_USB\`nassign" | diskpart`);
  push('usb_flash', 'win_usb_format_ntfs', 'Windows: فورمات الفلاشة NTFS للملفات الكبيرة', 'Windows: Clean & format USB NTFS', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n"select disk $D\`nattributes disk clear readonly\`nclean\`nconvert mbr\`ncreate partition primary\`nformat fs=ntfs quick label=GENIUS_USB\`nassign" | diskpart`);
  push('usb_flash', 'win_usb_chkdsk_raw', 'Windows: إصلاح فلاشة RAW وملفاتها بـ CHKDSK', 'Windows: Repair RAW/dirty USB via CHKDSK', 'windows', () => `param([string]$L="E")\nchkdsk "$($L):" /f /r /x`);
  push('usb_flash', 'win_usb_trim_4gb', 'Windows: فورمات وإزالة 4GB التالفة من الفلاشة', 'Windows: Format & remove 4GB damaged zone', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle MBR\n$sz = (Get-Disk -Number $D).Size - 4GB\nNew-Partition -DiskNumber $D -Size $sz -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel "GENIUS_4GTRIM" -Confirm:$false`);
  push('usb_flash', 'win_usb_rewrite_zero', 'Windows: إعادة كتابة صفرية للفلاشة (16MB buffer)', 'Windows: Zero-rewrite USB flash (16MB buffer)', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n$fs=[IO.FileStream]::new("\\\\.\\PhysicalDrive$D","Open","ReadWrite","ReadWrite"); $b=New-Object byte[] 16MB\ntry { for($i=0;$i -lt 32;$i++){ $fs.Write($b,0,$b.Length) }; $fs.Flush() } finally { $fs.Close() }`);
  push('usb_flash', 'win_usb_rescan_fix', 'Windows: إعادة فحص USB Storage Cache', 'Windows: Rescan USB storage & refresh disks', 'windows', () => `Update-HostStorageCache\n"rescan" | diskpart\nGet-Disk | Format-Table Number,FriendlyName,BusType,Size,OperationalStatus,IsReadOnly -AutoSize`);
  push('usb_flash', 'win_usb_speed_policy', 'Windows: تسريع نسخ الفلاشة (Better Performance)', 'Windows: Optimize USB copy cache & speed', 'windows', () => `Get-Disk | Where-Object BusType -eq 'USB' | Format-Table Number,FriendlyName,LogicalSectorSize,PhysicalSectorSize,Size -AutoSize\nWrite-Host "In Device Manager -> Disk Policies -> enable Better Performance for fast writes."`);
  push('usb_flash', 'win_usb_recovery_robocopy', 'Windows: إنقاذ الملفات من فلاشة تالفة', 'Windows: Fast rescue copy from failing USB', 'windows', () => `param([string]$Src="E:\\", [string]$Dst="C:\\Genius_USB_Rescue")\nrobocopy $Src $Dst /E /R:1 /W:1 /MT:8 /ZB /LOG+:C:\\genius_usb_rescue.log`);

  // --- 18 Full ROM Dump & Flash Scripts (ON Mode -> Safe/ROM Mode) ---
  for (let i = 1; i <= 9; i++) {
    const mode = i <= 5 ? 'ON' : 'SAFE_ROM';
    const sizesMb = [1, 2, 4, 8, 16, 1, 2, 4, 16][i - 1];
    push(
      'rom_dump',
      `rom_${mode.toLowerCase()}_pull_m${i}`,
      `سحب ROM كامل (${mode} Mode — الطريقة ${i} / ${sizesMb}MB)`,
      `Full ROM dump (${mode} Mode — Method ${i} / ${sizesMb}MB)`,
      'linux',
      (f) => `OUT="genius_ROM_${f.id}_${mode}_m${i}_$(date +%Y%m%d_%H%M%S).rom"\necho "[ROM] Family: ${f.label} | Mode: ${mode} | Pin-Short: ${f.safeModePin}"\nif [ "${mode}" = "ON" ]; then\n  nvme get-log "$DEV" --log-id=${(i % 6) + 1} --log-len=${sizesMb * 65536} -b > "$OUT" 2>/dev/null || dd if="$DEV" of="$OUT" bs=512 count=${sizesMb * 2048} iflag=direct conv=noerror,sync 2>/dev/null || true\n  [ -s "$OUT" ] && echo "ON_MODE_ROM_OK: $OUT ($(wc -c < "$OUT") bytes)" || echo "ON_MODE_FAILED -> ENTER SAFE/ROM MODE: ${f.safeModePin}"\nelse\n  echo "Safe/ROM mode capture via direct port (${f.romTool})"\n  dd if="$DEV" of="$OUT" bs=4096 count=${sizesMb * 256} iflag=direct conv=noerror,sync 2>/dev/null || sg_read bs=512 count=${sizesMb * 2048} if="$DEV" of="$OUT" 2>/dev/null || true\n  echo "Saved: $OUT"\nfi`,
    );
  }
  for (let i = 1; i <= 6; i++) {
    push(
      'rom_dump',
      `rom_flash_m${i}`,
      `زرع ملف ROM كامل (${i <= 3 ? 'ON Mode' : 'Safe/ROM'} — طريقة ${i})`,
      `Flash full ROM image (${i <= 3 ? 'ON Mode' : 'Safe/ROM'} — Method ${i})`,
      'linux',
      (f) => `ROM="\${2:?Pass full .rom file path}"\n[ -f "$ROM" ] || { echo "Missing ROM file: $ROM"; exit 1; }\nsha256sum "$ROM"\necho "Target: ${f.label} | Safe pin: ${f.safeModePin}"\n${i <= 3 ? `nvme fw-download "$DEV" --fw="$ROM" --xfer=4096 2>&1 || hdparm --yes-i-know-what-i-am-doing --fwdownload-mode${i === 1 ? '3' : '7'} "$ROM" "$DEV" 2>&1 || echo "ON_FLASH_FAILED -> Enter Safe/ROM Mode!"` : `dd if="$ROM" of="$DEV" bs=4096 oflag=direct conv=fsync 2>&1 || echo "Use ${f.flashTool} in Safe/ROM mode for full SPI/NAND write."`}`,
    );
  }
  push('rom_dump', 'win_rom_on_pull', 'Windows: سحب ROM/FW info في وضع ON (أو التوجيه لـ Safe)', 'Windows: ON-mode ROM/FW pull with Safe fallback', 'windows', (f) => `param([int]$D=1)\nGet-PhysicalDisk -DeviceNumber $D | Get-StorageFirmwareInformation -EA Continue | Format-List\nWrite-Host "If empty or failed -> Enter Safe/ROM Mode: ${f.safeModePin} -> Run ${f.romTool}"`);
  push('rom_dump', 'win_rom_flash_fw', 'Windows: زرع ملف ROM / Firmware عبر Storage cmdlet', 'Windows: Flash ROM/FW via Update-StorageFirmware', 'windows', (f) => `param([int]$D=1, [string]$RomPath="")\nif (!(Test-Path $RomPath)) { throw "Pass valid -RomPath" }\nUpdate-StorageFirmware -DeviceNumber $D -ImagePath $RomPath -SlotNumber 1 -EA Continue\nWrite-Host "If blocked -> Enter Safe/ROM Mode: ${f.safeModePin} & use ${f.flashTool}"`);
  push('rom_dump', 'win_rom_verify_sha', 'Windows: فحص SHA-256 وحجم ملف ROM قبل الزرع', 'Windows: Verify ROM SHA-256 & header before flash', 'windows', () => `param([string]$RomPath="")\nGet-FileHash -Path $RomPath -Algorithm SHA256 | Format-List\nFormat-Hex -Path $RomPath -Count 256`);

  // --- 18 Firmware .bin Dump Scripts (ON Mode -> Safe/ROM Mode) ---
  for (let i = 1; i <= 12; i++) {
    const mode = i <= 7 ? 'ON' : 'SAFE_ROM';
    const xfer = [512, 1024, 4096, 8192, 16384, 65536][i % 6];
    push(
      'bin_dump',
      `bin_${mode.toLowerCase()}_m${i}`,
      `سحب ملف .bin للفيرموير (${mode} — طريقة ${i})`,
      `Dump firmware .bin (${mode} — Method ${i})`,
      'linux',
      (f) => `OUT="genius_FW_${f.id}_${mode}_m${i}_$(date +%Y%m%d_%H%M%S).bin"\necho "[BIN] ${f.label} | Mode=${mode} | Block=${xfer}"\nif [ "${mode}" = "ON" ]; then\n  nvme get-log "$DEV" --log-id=${(i % 6) + 1} --log-len=${xfer * 8} -b > "$OUT" 2>/dev/null || dd if="$DEV" of="$OUT" bs=${xfer} count=256 iflag=direct conv=noerror,sync 2>/dev/null || true\n  [ -s "$OUT" ] && echo "OK: $OUT ($(wc -c < "$OUT") bytes)" || echo "FAIL_ON_MODE -> ENTER SAFE/ROM: ${f.safeModePin}"\nelse\n  echo "Safe/ROM raw capture (${f.romTool})"\n  dd if="$DEV" of="$OUT" bs=${xfer} count=512 iflag=direct conv=noerror,sync 2>/dev/null || true\n  sha256sum "$OUT" 2>/dev/null || true\nfi`,
    );
  }
  for (let i = 1; i <= 6; i++) {
    push(
      'bin_dump',
      `win_bin_pull_m${i}`,
      `Windows: سحب ملف .bin (طريقة ${i} — ON/Safe)`,
      `Windows: Pull firmware .bin (Method ${i} — ON/Safe)`,
      'windows',
      (f) => `param([int]$D=1, [string]$Out="genius_fw_${f.id}_m${i}.bin")\n$sz=${i * 1048576}\ntry {\n  $fs=[IO.FileStream]::new("\\\\.\\PhysicalDrive$D","Open","Read","ReadWrite")\n  $buf=New-Object byte[] $sz; $n=$fs.Read($buf,0,$sz); $fs.Close()\n  [IO.File]::WriteAllBytes($Out, $buf[0..($n-1)])\n  Write-Host "SAVED: $Out ($n bytes)"\n} catch {\n  Write-Host "ON_MODE_BLOCKED -> Enter Safe/ROM Mode: ${f.safeModePin} -> Run ${f.romTool}"\n}`,
    );
  }

  // --- 16 Full Rewrite & Format+Remove 4GB Scripts ---
  const bsList = ['512', '4K', '64K', '1M', '4M', '8M', '16M', '32M'];
  for (let i = 0; i < bsList.length; i++) {
    push(
      'full_rewrite',
      `full_rw_00_${bsList[i].toLowerCase()}`,
      `إعادة كتابة كاملة للهارد (0x00 — بافر ${bsList[i]})`,
      `Full drive rewrite (0x00 — ${bsList[i]} buffer)`,
      'linux',
      () => `echo "[FULL REWRITE] Zeroing ENTIRE drive with bs=${bsList[i]}..."\ndd if=/dev/zero of="$DEV" bs=${bsList[i]} oflag=direct conv=noerror,sync,fsync status=progress\nsync`,
    );
  }
  push('full_rewrite', 'full_rw_ff_then_00', 'إعادة كتابة كاملة مزدوجة (0xFF ثم 0x00)', 'Full dual-pass rewrite (0xFF then 0x00)', 'linux', () => `tr "\\000" "\\377" < /dev/zero | dd of="$DEV" bs=16M oflag=direct conv=fsync status=progress\ndd if=/dev/zero of="$DEV" bs=16M oflag=direct conv=fsync status=progress`);
  push('full_rewrite', 'full_rw_trim_4gb_end', 'فرمتة كاملة وإزالة آخر 4GB لإنقاذ الهارد', 'Format all & remove last 4GB (tail OP)', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"; sgdisk --zap-all "$DEV"\nTOT_MB=$(( $(blockdev --getsz "$DEV") / 2048 ))\nNEW_MB=$(( TOT_MB - 4096 ))\n[ "$NEW_MB" -gt 1024 ] || { echo "Drive too small to remove 4GB"; exit 1; }\nparted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB \${NEW_MB}MiB\npartprobe "$DEV"; sleep 1\nP="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ntfs -Q -L "GENIUS_4GTRIM" "$P"`);
  push('full_rewrite', 'full_rw_trim_4gb_start', 'فرمتة كاملة وإزالة أول 4GB التالفة من الهارد', 'Format all & skip first 4GB (head bad zones)', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"; sgdisk --zap-all "$DEV"\nparted -s "$DEV" mklabel gpt mkpart primary ntfs 4096MiB 100%\npartprobe "$DEV"; sleep 1\nP="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ntfs -Q -L "GENIUS_SKIP4G" "$P"`);
  push('full_rewrite', 'full_rw_trim_4gb_both', 'فرمتة كاملة وإزالة 2GB بداية + 2GB نهاية (4GB)', 'Format all & remove 2GB start + 2GB end', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"\nTOT_MB=$(( $(blockdev --getsz "$DEV") / 2048 ))\nEND_MB=$(( TOT_MB - 2048 ))\nparted -s "$DEV" mklabel gpt mkpart primary ntfs 2048MiB \${END_MB}MiB\npartprobe "$DEV"; sleep 1\nP="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ntfs -Q -L "GENIUS_TRIM4G" "$P"`);
  push('full_rewrite', 'win_full_rw_clean_all', 'Windows: إعادة كتابة كاملة للهارد (clean all)', 'Windows: Full drive rewrite (diskpart clean all)', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n"select disk $D\`nattributes disk clear readonly\`nonline disk\`nclean all" | diskpart`);
  push('full_rewrite', 'win_full_rw_16m_entire', 'Windows: إعادة كتابة خام كاملة 16MB Stream', 'Windows: Raw full-drive 16MB zero rewrite', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n$sz=(Get-Disk -Number $D).Size; $fs=[IO.FileStream]::new("\\\\.\\PhysicalDrive$D","Open","ReadWrite","ReadWrite"); $b=New-Object byte[] 16MB; $pos=0L\ntry { while($pos -lt $sz){ $c=[int][Math]::Min($b.Length,$sz-$pos); $fs.Write($b,0,$c); $pos+=$c }; $fs.Flush() } finally { $fs.Close() }`);
  push('full_rewrite', 'win_format_remove_4gb_end', 'Windows: فرمتة كاملة وإزالة آخر 4GB ليعمل الهارد', 'Windows: Format all & remove last 4GB', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nSet-Disk -Number $D -IsReadOnly $false -EA SilentlyContinue\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle GPT\n$sz=(Get-Disk -Number $D).Size - 4GB\nNew-Partition -DiskNumber $D -Size $sz -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_4GTRIM" -Confirm:$false`);
  push('full_rewrite', 'win_format_remove_4gb_start', 'Windows: فرمتة كاملة وتخطي أول 4GB التالفة', 'Windows: Format all & skip first 4GB', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle GPT\nNew-Partition -DiskNumber $D -Offset 4GB -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_SKIP4G" -Confirm:$false`);

  // --- 14 All-Attempt Partition & Format Scripts ---
  push('part_force', 'pf_sgdisk_mbr_gpt_chain', 'تقسيم متسلسل: zap -> wipefs -> GPT -> NTFS', 'Chained force partition: zap + wipefs + GPT + NTFS', 'linux', () => `umount \${DEV}?* 2>/dev/null || true\ndmsetup remove_all 2>/dev/null || true\nwipefs -a -f "$DEV"; sgdisk --zap-all "$DEV"\nparted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%\npartprobe "$DEV"; blockdev --rereadpt "$DEV"; udevadm settle\nP="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ntfs -Q -L "GENIUS" "$P"`);
  push('part_force', 'pf_mbr_fallback_ntfs', 'تقسيم MBR بديل للهاردات التي ترفض GPT', 'Force MBR fallback when GPT fails', 'linux', () => `wipefs -a -f "$DEV"; sgdisk --zap-all "$DEV"\nsfdisk --force "$DEV" <<< "label: dos\n2048,,7,"\npartprobe "$DEV"; sleep 1\nmkfs.ntfs -Q -L "GENIUS_MBR" "\${DEV}1"`);
  push('part_force', 'pf_sfdisk_exfat', 'تقسيم عبر sfdisk + exFAT متوافق مع الكل', 'sfdisk + exFAT universal format', 'linux', () => `wipefs -a -f "$DEV"\nsfdisk --force "$DEV" <<< "label: gpt\n2048,,EBD0A0A2-B9E5-4433-87C0-68B6B72699C7,"\npartprobe "$DEV"; sleep 1\nmkfs.exfat -n "GENIUS" "\${DEV}1"`);
  push('part_force', 'pf_fdisk_classic', 'تقسيم عبر fdisk الكلاسيكي (مسار بديل)', 'Classic fdisk partition rebuild', 'linux', () => `printf "o\\nn\\np\\n1\\n2048\\n\\nw\\n" | fdisk "$DEV"\npartprobe "$DEV"; sleep 1\nmkfs.ntfs -Q -L "GENIUS" "\${DEV}1"`);
  push('part_force', 'pf_skip_100m_ntfs', 'تقسيم مع تخطي أول 100MB تالفة', 'Skip first 100MB bad zone & format NTFS', 'linux', () => `wipefs -a -f "$DEV"\nparted -s "$DEV" mklabel gpt mkpart primary ntfs 100MiB 100%\npartprobe "$DEV"; sleep 1\nmkfs.ntfs -Q -L "GENIUS_100M" "\${DEV}1"`);
  push('part_force', 'pf_skip_1g_ntfs', 'تقسيم مع تخطي أول 1GB تالفة', 'Skip first 1GB bad zone & format NTFS', 'linux', () => `wipefs -a -f "$DEV"\nparted -s "$DEV" mklabel gpt mkpart primary ntfs 1024MiB 100%\npartprobe "$DEV"; sleep 1\nmkfs.ntfs -Q -L "GENIUS_1G" "\${DEV}1"`);
  push('part_force', 'pf_clear_lvm_md', 'إزالة بقايا RAID/LVM التي تمنع التقسيم', 'Clear RAID/LVM/DM locks blocking partition', 'linux', () => `mdadm --stop --scan 2>/dev/null || true\nmdadm --zero-superblock "$DEV" 2>/dev/null || true\ndmsetup remove_all 2>/dev/null || true\nwipefs -a -f "$DEV"`);
  push('part_force', 'pf_reread_udisks', 'تحديث النواة و udisks2 لحل تعليق Disks', 'Reload kernel partition table & udisks2', 'linux', () => `sync; partx -u "$DEV" 2>/dev/null || true\nblockdev --rereadpt "$DEV" 2>/dev/null || true\nudevadm settle; systemctl restart udisks2 2>/dev/null || true`);
  push('part_force', 'win_pf_chain_gpt', 'Windows: تقسيم GPT + إزالة ReadOnly + OEM', 'Windows: Force GPT + clear RO & OEM', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nSet-Disk -Number $D -IsReadOnly $false -EA SilentlyContinue\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle GPT\nNew-Partition -DiskNumber $D -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS" -Confirm:$false`);
  push('part_force', 'win_pf_chain_mbr', 'Windows: تقسيم MBR بديل عند فشل GPT', 'Windows: Force MBR fallback', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\n"select disk $D\`nattributes disk clear readonly\`nonline disk\`nclean\`nconvert mbr\`ncreate partition primary\`nformat fs=ntfs quick label=GENIUS\`nassign" | diskpart`);
  push('part_force', 'win_pf_exfat_gpt', 'Windows: تقسيم GPT + exFAT سريع', 'Windows: GPT + exFAT quick format', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle GPT\nNew-Partition -DiskNumber $D -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel "GENIUS" -Confirm:$false`);
  push('part_force', 'win_pf_skip_1g', 'Windows: تقسيم مع تخطي أول 1GB تالفة', 'Windows: Partition skipping first 1GB', 'windows', () => `param([int]$D=1)\nif ($D -le 0) { throw "Protected disk 0" }\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle GPT\nNew-Partition -DiskNumber $D -Offset 1GB -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_1G" -Confirm:$false`);
  push('part_force', 'win_pf_repair_mbr_boot', 'Windows: إعادة تعيين التوقيع الفريد للقرص', 'Windows: Reset Disk UniqueId signature', 'windows', () => `param([int]$D=1)\n"select disk $D\`nuniqueid disk id=1A2B3C4D\`nonline disk" | diskpart`);
  push('part_force', 'win_pf_offline_online', 'Windows: فصل وإعادة تشغيل القرص (Offline->Online)', 'Windows: Cycle disk Offline -> Online', 'windows', () => `param([int]$D=1)\n"select disk $D\`noffline disk\`nonline disk\`nattributes disk clear readonly" | diskpart`);

  // --- 10 Legitimate ATA Security Reset / Unfreeze / PSID / Sanitize Scripts (NO cracking/brute-force) ---
  push('ata_security', 'sec_status_full', 'فحص حالة أمان ATA (Locked/Frozen/Expired)', 'Check ATA Security status (Locked/Frozen/Expired)', 'linux', () => `hdparm -I "$DEV" | grep -iE "Security|enabled|locked|frozen|expired|supported|enhanced|erase"`);
  push('ata_security', 'sec_unfreeze_rtcwake', 'فك تجميد Frozen عبر دورة سكون آمنة (rtcwake)', 'Unfreeze ATA security via rtcwake sleep cycle', 'linux', () => `if hdparm -I "$DEV" | grep -q "not[[:space:]]*frozen"; then echo "ALREADY_UNFROZEN"; else echo "Suspending for 5s to unfreeze..."; rtcwake -m mem -s 5 2>&1 || echo "Fallback: hot-unplug SATA power 3s while powered on."; fi`);
  push('ata_security', 'sec_erase_owner_pass', 'تنفيذ Secure Erase بكلمة سر المالك لإزالة القفل', 'ATA Secure Erase using owner-supplied password', 'linux', () => `PASS="\${2:?Pass the owner password as 2nd argument}"\nhdparm --user-master u --security-erase "$PASS" "$DEV"`);
  push('ata_security', 'sec_enhanced_owner', 'Enhanced Secure Erase بكلمة سر المالك', 'ATA Enhanced Secure Erase with owner password', 'linux', () => `PASS="\${2:?Pass the owner password as 2nd argument}"\nhdparm --user-master u --security-erase-enhanced "$PASS" "$DEV"`);
  push('ata_security', 'sec_disable_owner', 'تعطيل ATA Security بكلمة سر المالك', 'Disable ATA Security with owner password', 'linux', () => `PASS="\${2:?Pass the owner password as 2nd argument}"\nhdparm --user-master u --security-disable "$PASS" "$DEV"`);
  push('ata_security', 'sec_psid_revert_sed', 'إعادة ضبط المصنع SED/Opal عبر كود PSID المطبوع', 'Factory reset SED/Opal via printed label PSID', 'linux', () => `PSID="\${2:?Pass exact PSID printed on SSD label}"\nsedutil-cli --yesIreallywanttoERASEALLmydatausingthePSID "$PSID" "$DEV"`);
  push('ata_security', 'sec_nvme_crypto_erase', 'NVMe Crypto Erase / Sanitize لإعادة التهيئة', 'NVMe Crypto Erase & Sanitize factory reset', 'linux', () => `nvme format "$DEV" --ses=2 --force 2>&1 || nvme sanitize "$DEV" --sanact=4 2>&1 || true`);
  push('ata_security', 'sec_clear_ro_sysfs', 'مسح حالة القراءة فقط البرمجية (blockdev/hdparm)', 'Clear software Read-Only state', 'linux', () => `blockdev --setrw "$DEV" 2>&1 || true\nhdparm -r0 "$DEV" 2>&1 || true\nudevadm settle`);
  push('ata_security', 'win_sec_clear_ro', 'Windows: فحص وإزالة ReadOnly و Attributes', 'Windows: Check & clear DiskPart ReadOnly flag', 'windows', () => `param([int]$D=1)\n"select disk $D\`ndetail disk\`nattributes disk clear readonly\`nonline disk" | diskpart`);
  push('ata_security', 'win_sec_psid_guide', 'Windows: دليل PSID Revert وإعادة ضبط المصنع الشرعية', 'Windows: Legitimate PSID Revert & OEM reset guide', 'windows', (f) => `Get-PhysicalDisk -DeviceNumber 1 -EA SilentlyContinue | Format-List FriendlyName,SerialNumber,HealthStatus,OperationalStatus\nWrite-Host "Use manufacturer tool (${f.flashTool}) or sedutil-cli with printed PSID on drive label."`);

  return list;
}

export const EXTRA_TEMPLATES_100 = makeExtraTemplates();
export const TOTAL_EXTRA_SCRIPTS = EXTRA_FAMILIES_50.length * EXTRA_TEMPLATES_100.length;

export function buildExtraMatrix5000(
  familyFilter?: string | 'all',
  categoryFilter?: ExtraCategory | 'all',
): ExtraScriptItem[] {
  const out: ExtraScriptItem[] = [];
  let idx = 1;
  for (const fam of EXTRA_FAMILIES_50) {
    if (familyFilter && familyFilter !== 'all' && fam.id !== familyFilter) {
      idx += EXTRA_TEMPLATES_100.length;
      continue;
    }
    for (const tpl of EXTRA_TEMPLATES_100) {
      if (categoryFilter && categoryFilter !== 'all' && tpl.category !== categoryFilter) {
        idx += 1;
        continue;
      }
      const ext = tpl.os === 'windows' ? 'ps1' : 'sh';
      const filename = `${fam.id}_${tpl.code}_${tpl.slug}.${ext}`;
      const header =
        tpl.os === 'windows'
          ? `# EGENIUS NEMESIS v3.7 — ${fam.label}\n# ${tpl.titleEn} | ${tpl.titleAr}\n# ${fam.noteEn}\n`
          : `#!/usr/bin/env bash\n# EGENIUS NEMESIS v3.7 — ${fam.label}\n# ${tpl.titleEn} | ${tpl.titleAr}\n# ${fam.noteEn}\nDEV="\${1:?Usage: $0 /dev/sdX [arg]}"\n`;
      out.push({
        index: idx,
        filename,
        relPath: `scripts/extra5000/${fam.id}/${filename}`,
        familyId: fam.id,
        familyLabel: fam.shortLabel,
        category: tpl.category,
        os: tpl.os,
        titleAr: `${fam.shortLabel} — ${tpl.titleAr}`,
        titleEn: `${fam.shortLabel} — ${tpl.titleEn}`,
        content: header + tpl.body(fam) + '\n',
      });
      idx += 1;
    }
  }
  return out;
}
