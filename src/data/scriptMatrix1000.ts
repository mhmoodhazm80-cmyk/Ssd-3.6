export type MatrixFamilyId =
  | 'samsung'
  | 'intel'
  | 'seagate_hdd'
  | 'wd_sandisk'
  | 'chinese_econ'
  | 'm2_nvme'
  | 'laptop_25_hdd'
  | 'desktop_35_hdd'
  | 'kingston'
  | 'crucial'
  | 'adata_lexar'
  | 'toshiba_kioxia'
  | 'sk_hynix'
  | 'corsair_gigabyte'
  | 'teamgroup_pny'
  | 'sabrent_sp'
  | 'netac_goldenfir'
  | 'transcend_apacer'
  | 'enterprise_sas'
  | 'usb_enclosure'
  | 'hgst_hitachi'
  | 'eio_udisks_fix'
  | 'raw_byte_recovery'
  | 'usb_sata_caddy'
  | 'bad_sector_bypass'
  // +20 NEW Format / Partition / Slow-Loading & Extra Drive Brands (2,000 scripts)
  | 'fmt_gpt_mbr_stuck'
  | 'fmt_raw_ntfs_fail'
  | 'fmt_dirty_bit_ro'
  | 'fmt_4k_align_err'
  | 'fmt_io_superblock'
  | 'slow_hdd_head_delay'
  | 'slow_ssd_slc_cache'
  | 'slow_boot_100pct'
  | 'slow_sata_crc_cable'
  | 'slow_smr_shingled'
  | 'wd_blue_green_black'
  | 'wd_purple_red_nas'
  | 'seagate_barracuda_skyhawk'
  | 'hikvision_dahua_ssd'
  | 'kioxia_biostar_ssd'
  | 'patriot_pny_xlr8'
  | 'micron_mtfddak_oem'
  | 'fujitsu_ibm_maxtor'
  | 'emmc_sd_microsd'
  | 'nvme_gen4_gen5_dramless'
  // +20 NEW Safe Mode / ROM Mode / Board Short-Pin Families (2,000 scripts)
  | 'rom_sm2258xt_short'
  | 'rom_sm2259xt_short'
  | 'rom_sm2246_2256_short'
  | 'rom_ps3111_s11_short'
  | 'rom_ps3110_s10_short'
  | 'rom_mk8115_ys9082_short'
  | 'rom_rts5732_5735_short'
  | 'rom_mas0902_1102_short'
  | 'rom_as2258_inic_short'
  | 'rom_jmf_jmicron_short'
  | 'rom_sandforce_sf2281'
  | 'rom_marvell_88nv_88ss'
  | 'rom_samsung_phoenix_mgx'
  | 'rom_wd_pcb_safe_mode'
  | 'rom_hgst_hitachi_nvram'
  | 'rom_seagate_terminal_ttl'
  | 'rom_toshiba_tc58_safe'
  | 'rom_flash_id_detect'
  | 'rom_mptool_prep_guide'
  | 'rom_unbrick_post_flash'
  // +15 NEW v3.5 On/Safe-Mode Partition, One-Click Unformat, SMART/FW Compare & Shop Gift (1,500 scripts)
  | 'onmode_part_ntfs_rebuild'
  | 'onmode_part_gpt_backup'
  | 'onmode_part_write_prot'
  | 'onmode_part_mbr_boot'
  | 'onmode_part_dynamic_raw'
  | 'safemode_part_reinit'
  | 'safemode_part_fw_drop'
  | 'safemode_part_lba_shift'
  | 'safemode_part_translate'
  | 'safemode_part_usb_bypass'
  | 'oneclick_full_unformat'
  | 'smart_diff_forensic'
  | 'fw_bin_diff_verify'
  | 'shop_intake_fast_triage'
  | 'shop_warranty_certificate';

export type MatrixCategory =
  | 'diag'
  | 'pass_fake'
  | 'partition'
  | 'rewrite'
  | 'stabilize'
  | 'recovery'
  | 'brand_qc';

export interface MatrixFamily {
  id: MatrixFamilyId;
  label: string;
  shortLabel: string;
  bus: 'SATA' | 'NVMe' | 'BOTH' | 'USB';
  media: 'SSD' | 'HDD' | 'BOTH';
  masterPasswords: string[];
  flashIdTool: string;
  romSignature?: string;
  smartFocus: string;
  vendorNote: string;
}

export interface MatrixTemplate {
  code: string;
  category: MatrixCategory;
  slug: string;
  titleAr: string;
  os: 'linux' | 'windows';
  build: (f: MatrixFamily) => string;
}

export interface MatrixScriptItem {
  index: number;
  filename: string;
  relPath: string;
  familyId: MatrixFamilyId;
  familyLabel: string;
  category: MatrixCategory;
  os: 'linux' | 'windows';
  title: string;
  content: string;
}

export const MATRIX_CATEGORY_LABELS: Record<MatrixCategory, string> = {
  diag: 'التشخيص و SMART',
  pass_fake: 'فك PASS والـ 4TB الوهمية',
  partition: 'التقسيم والتهيئة القسرية',
  rewrite: 'إعادة الكتابة السريعة',
  stabilize: 'الفيرموير وتثبيت المتحكم',
  recovery: 'استرجاع البيانات الحديث',
  brand_qc: 'بصمة جينس واختبار البيع',
};

export const MATRIX_FAMILIES: MatrixFamily[] = [
  {
    id: 'samsung',
    label: 'Samsung أصلي (EVO / PRO / PM)',
    shortLabel: 'Samsung',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'Samsung', 'SAMSUNG', 'NULL'],
    flashIdTool: 'smartctl / nvme id-ctrl (Samsung OEM)',
    smartFocus: 'Wear_Leveling_Count|Total_LBAs_Written|POR_Recovery|Available_Spare|Percentage_Used',
    vendorNote: 'متحكمات Samsung أصلية ومشفّرة — استخدم PSID Revert أو Sanitize أو التحديث الرسمي.',
  },
  {
    id: 'intel',
    label: 'Intel / Solidigm (520 / 545s / 660p)',
    shortLabel: 'Intel',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'Intel', 'INTEL', 'NULL'],
    flashIdTool: 'smartctl / Intel MAS CLI',
    smartFocus: 'Media_Wearout_Indicator|Host_Writes_32MiB|Available_Reservd_Space|Reallocated',
    vendorNote: 'هاردات Intel المقفولة تقبل أحياناً Security Erase أو فك PSID على المنفذ المباشر.',
  },
  {
    id: 'seagate_hdd',
    label: 'Seagate HDD (Barracuda / IronWolf)',
    shortLabel: 'Seagate HDD',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'Seagate', 'STX', 'NULL'],
    flashIdTool: 'smartctl / SeaChest',
    smartFocus: 'Raw_Read_Error_Rate|Seek_Error_Rate|Reallocated_Sector_Ct|Current_Pending_Sector|UDMA_CRC',
    vendorNote: 'هاردات Seagate تحفظ أخطاء Raw_Read طبيعياً؛ العبرة بـ Reallocated و Pending و Uncorrectable.',
  },
  {
    id: 'wd_sandisk',
    label: 'WD / SanDisk (Blue / Green / Black)',
    shortLabel: 'WD/SanDisk',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'WDCWDCWDCWDCWDCWDCWDCWDCWDCWDCW', 'WD', 'NULL'],
    flashIdTool: 'smartctl / WD Dashboard / smi_flash_id',
    smartFocus: 'Reallocated|Pending|Uncorrectable|Available_Spare|Percentage_Used|Power_Cycle',
    vendorNote: 'بعض موديلات WD Blue/Green تعتمد Marvell أو SanDisk ويدعم كثير منها خدعة Idle Power.',
  },
  {
    id: 'chinese_econ',
    label: 'هاردات صيني اقتصادية (Fake-Cap / KingSpec / Walram)',
    shortLabel: 'صيني / اقتصادي',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL', '123456', '000000'],
    flashIdTool: 'yeestor_flash_id.exe / rtl_flash_id.exe / smi_flash_id.exe',
    smartFocus: 'Bad_Block|Flash_ID|Program_Fail|Erase_Fail|ECC|Total_Write',
    vendorNote: 'أكثر الهاردات التي تعطي مساحة وهمية (128GB -> 4TB) — افحص بـ f3probe/wrap test ثم أعد التفليش بـ MPTool.',
  },
  {
    id: 'm2_nvme',
    label: 'M.2 NVMe PCIe (Gen3 / Gen4 / Gen5)',
    shortLabel: 'M.2 NVMe',
    bus: 'NVMe',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'nvme id-ctrl / maxio_nvme_fid.exe / rtl_nvme_flash_id.exe',
    smartFocus: 'critical_warning|available_spare|percentage_used|media_errors|num_err_log_entries',
    vendorNote: 'أسرع هاردات السوق — استخدم O_DIRECT بـ 16MB أو nvme sanitize للوصول لسرعة كاملة.',
  },
  {
    id: 'laptop_25_hdd',
    label: 'HDD لابتوب صغير 2.5"',
    shortLabel: 'HDD 2.5" لابتوب',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'NULL', 'TOSHIBA', 'HGST', 'Seagate', 'WDC'],
    flashIdTool: 'smartctl / hdparm / Victoria',
    smartFocus: 'Spin_Retry|Shock|Load_Cycle|Reallocated|Pending|G-Sense|Temperature',
    vendorNote: 'هاردات اللابتوب حساسة للصدمات — اعزلها من الكابلات الطويلة واستعمل ddrescue للاسترجاع.',
  },
  {
    id: 'desktop_35_hdd',
    label: 'HDD كيسة كبير 3.5"',
    shortLabel: 'HDD 3.5" كيسة',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'NULL', 'Seagate', 'WDCWDCWDCWDCWDCWDCWDCWDCWDCWDCW'],
    flashIdTool: 'smartctl / hdparm / sg_format',
    smartFocus: 'Start_Stop_Count|Spin_Up_Time|Reallocated|Pending|Offline_Uncorrectable|CRC',
    vendorNote: 'تحتاج تغذية 12V مستقرة من مزود طاقة قوي — لا تعتمد على محولات USB الضعيفة أبداً.',
  },
  {
    id: 'kingston',
    label: 'Kingston (A400 / UV500 / NV1 / NV2)',
    shortLabel: 'Kingston',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'KINGSTON', 'NULL'],
    flashIdTool: 'phison_flash_id.exe / smi_flash_id.exe',
    smartFocus: 'SATAFIRM|SBFM|SBFK|Wear|Bad_Blk|ECC|Media_Errors',
    vendorNote: 'أشهر عطل: SATAFIRM S11 في A400؛ لا يضيع وقتك مع DiskPart وابدأ بـ phison_flash_id.',
  },
  {
    id: 'crucial',
    label: 'Crucial / Micron (BX500 / MX500 / P3)',
    shortLabel: 'Crucial',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'Crucial', 'MICRON', 'NULL'],
    flashIdTool: 'smi_flash_id.exe / Crucial Storage Executive',
    smartFocus: 'Reallocated|Block_Erase|Average_Erase|Percent_Lifetime|CRC|Media_Errors',
    vendorNote: 'BX500 يستخدم SM2258XT/SM2259XT، وMX500 يستجيب غالباً لخدعة Power-Only 20 دقيقة.',
  },
  {
    id: 'adata_lexar',
    label: 'ADATA / XPG / Lexar (SU650 / NM620)',
    shortLabel: 'ADATA/Lexar',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'ADATA', 'NULL'],
    flashIdTool: 'smi_flash_id.exe / rtl_flash_id.exe / maxio_nvme_fid.exe',
    smartFocus: 'Erase_Fail|Program_Fail|ECC|Available_Spare|Percentage_Used|Media_Errors',
    vendorNote: 'تأتي بمتحكمات متعددة (SMI / Realtek / Maxio) لنفس الموديل — لا بد من Flash ID.',
  },
  {
    id: 'toshiba_kioxia',
    label: 'Toshiba / Kioxia (TR200 / Exceria / HDD)',
    shortLabel: 'Toshiba/Kioxia',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'TOSHIBA', 'NULL'],
    flashIdTool: 'phison_flash_id.exe / smartctl',
    smartFocus: 'Reallocated|Pending|Media_Wearout|Percentage_Used|Available_Spare',
    vendorNote: 'بعض TR200 تستخدم Phison S11 (عطل SATAFIRM S11)، وHDD تتطلب فحص Pending/G-Sense.',
  },
  {
    id: 'sk_hynix',
    label: 'SK Hynix (Gold P31 / P41 / BC501 / BC711)',
    shortLabel: 'SK Hynix',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'SKHYNIX', 'HYNIX', 'NULL'],
    flashIdTool: 'nvme id-ctrl / smartctl',
    smartFocus: 'Available_Spare|Percentage_Used|Media_Errors|Temperature|Power_Cycles',
    vendorNote: 'هاردات OEM سريعة في اللابتوبات — استخدم nvme format / sanitize أو تحديث الفيرموير الرسمي.',
  },
  {
    id: 'corsair_gigabyte',
    label: 'Corsair / Gigabyte (MP510 / MP600 / AORUS)',
    shortLabel: 'Corsair/Gigabyte',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'CORSAIR', 'GIGABYTE', 'NULL'],
    flashIdTool: 'phison_flash_id.exe / phison_nvme_flash_id.exe',
    smartFocus: 'critical_warning|percentage_used|available_spare|media_errors|unsafe_shutdowns',
    vendorNote: 'تعتمد غالباً على متحكمات Phison E12/E16/E18 — افحص الحرارة والـ Spare دائماً.',
  },
  {
    id: 'teamgroup_pny',
    label: 'TeamGroup / PNY (GX2 / MP33 / CS900)',
    shortLabel: 'TeamGroup/PNY',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'TEAM', 'PNY', 'NULL'],
    flashIdTool: 'phison_flash_id.exe / smi_flash_id.exe / rtl_flash_id.exe',
    smartFocus: 'Reallocated|Erase_Fail|Program_Fail|ECC|Available_Spare|Media_Errors',
    vendorNote: 'كثير من CS900 وGX2 يدخل وضع SATAFIRM أو يفقد جدول التقسيم — ابدأ بـ Flash ID.',
  },
  {
    id: 'sabrent_sp',
    label: 'Sabrent / Silicon Power (Rocket / A55 / UD90)',
    shortLabel: 'Sabrent/SP',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'SABRENT', 'NULL'],
    flashIdTool: 'phison_nvme_flash_id.exe / smi_flash_id.exe',
    smartFocus: 'critical_warning|available_spare|percentage_used|media_errors|wear',
    vendorNote: 'يدعم كثير من موديلات NVMe أوامر sanitize و format --lbaf لتحويل حجم القطاع.',
  },
  {
    id: 'netac_goldenfir',
    label: 'Netac / Goldenfir / XrayDisk (صيني مشهور)',
    shortLabel: 'Netac/Goldenfir',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL', '123456', '000000'],
    flashIdTool: 'smi_flash_id.exe / yeestor_flash_id.exe / rtl_flash_id.exe',
    smartFocus: 'Bad_Block|ECC|Flash_ID|Program_Fail|Erase_Fail|CRC',
    vendorNote: 'أكثر أنواع السوق الصيني عرضة لـ Read-Only أو تزييف المساحة أو فقدان السوفت وير.',
  },
  {
    id: 'transcend_apacer',
    label: 'Transcend / Apacer (SSD220S / AS340 / AS350)',
    shortLabel: 'Transcend/Apacer',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'TRANSCEND', 'APACER', 'NULL'],
    flashIdTool: 'smi_flash_id.exe / phison_flash_id.exe',
    smartFocus: 'Wear_Leveling|Reallocated|Erase_Fail|ECC|Uncorrectable',
    vendorNote: 'موديلات Apacer AS340/AS350 تستخدم Phison S11 بكثرة، وTranscend غالباً Silicon Motion.',
  },
  {
    id: 'enterprise_sas',
    label: 'Enterprise / Server HDD & SSD (SAS / 520B)',
    shortLabel: 'Enterprise/SAS',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'sg_format / smartctl / sdparm',
    smartFocus: 'grown defect|read error|reallocated|uncorrectable|temperature|power_on',
    vendorNote: 'كثير من هاردات السيرفر تأتي بقطاع 520 بايت ولا تعمل على ويندوز إلا بعد sg_format --size=512.',
  },
  {
    id: 'usb_enclosure',
    label: 'USB Enclosure / فلاشات وهاردات خارجية',
    shortLabel: 'USB / خارجي',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'lsusb / f3probe / ChipGenius (Windows)',
    smartFocus: 'UAS|usb-storage|CRC|Reset|Read-Only|Bad_Block',
    vendorNote: 'انقطاع الكابل أو UAS يسبّب ظهور الهارد بدون قراءة — جرّب تعطيل UAS أو فك الهارد وتوصيله SATA مباشر.',
  },
  {
    id: 'hgst_hitachi',
    label: 'HGST / Hitachi Travelstar (HTS725050A7E630 وأشباهها)',
    shortLabel: 'HGST/Hitachi',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'HGST', 'HITACHI', 'NULL', 'HTS'],
    flashIdTool: 'smartctl / hdparm / Victoria / MHDD',
    smartFocus: 'Reallocated_Sector_Ct|Current_Pending_Sector|Offline_Uncorrectable|Load_Cycle|UDMA_CRC|G-Sense|Seek_Error',
    vendorNote: 'موديلات HGST 7mm مشهورة بـ EIO عند fsync وBLKRRPART — أوقف write-cache (hdparm -W 0) وافحص LBA 0 والكابل أولاً.',
  },
  {
    id: 'eio_udisks_fix',
    label: 'إصلاح Input/output error و udisks Failed to probe و BLKRRPART',
    shortLabel: 'EIO / udisks',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'dmesg / sg_reset / hdparm / smartctl',
    smartFocus: 'I/O error|COMRESET|BLKRRPART|fsync|medium error|ABRT|UNC|CRC',
    vendorNote: 'يعالج خطأ Failed to probe (udisks-error-quark, 0) وتعليق الكاش والنواة وقفل queue_depth وmax_sectors_kb.',
  },
  {
    id: 'raw_byte_recovery',
    label: 'استرجاع بايت بايت بعد الفورمات وإعادة التقسيم',
    shortLabel: 'Byte-by-Byte',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'ddrescue / testdisk / photorec / Genius C Carver',
    smartFocus: 'NTFS|exFAT|FAT32|ext4|EFI PART|MFT|Bad_Sector|TRIM',
    vendorNote: 'مسح خام قطاع بقطاع (للقراءة فقط) لاقتناص البارتشنات القديمة وبصمات الملفات 22+ حتى بعد إعادة التقسيم.',
  },
  {
    id: 'usb_sata_caddy',
    label: 'أدابتور USB-to-SATA وDVD Caddy وحل ضعف الكهرباء',
    shortLabel: 'Caddy / Bridge',
    bus: 'SATA',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'lsusb -t / udevadm / sg_start / hdparm',
    smartFocus: 'UAS|ASMedia|JMicron|Realtek|autosuspend|reset|CRC|link',
    vendorNote: 'توصيل عدة هاردات بنفس خطأ EIO يشير غالباً إلى علبة DVD Caddy أو محوّل USB أو هبوط جهد 5V/12V.',
  },
  {
    id: 'bad_sector_bypass',
    label: 'تخطي الباد سيكتور في أول الهارد وعزل المناطق التالفة',
    shortLabel: 'Bad-Sector Fix',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'badblocks / hdparm --write-sector / dmsetup / ddrescue',
    smartFocus: 'Reallocated|Pending|Uncorrectable|LBA|sector|defect|G-list',
    vendorNote: 'عندما يتلف أول الهارد (LBA 0..2047) بينما الوسط سليم، يمكن إعادة تخصيص LBA 0 أو ترحيل بداية البارتشن.',
  },
  // ==== +20 NEW FORMAT / PARTITION / SLOW-LOADING & EXTRA DRIVE BRANDS (2,000 SCRIPTS) ====
  {
    id: 'fmt_gpt_mbr_stuck',
    label: 'أخطاء فورمات و GPT/MBR عالق لا يقبل التقسيم',
    shortLabel: 'GPT/MBR عالق',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'sgdisk / sfdisk / parted / wipefs',
    smartFocus: 'GPT|MBR|BLKRRPART|primary|backup|signature|protective',
    vendorNote: 'امسح GPT الأساسي والاحتياطي (آخر 16MB) ثم أوقف udisks2 مؤقتاً واكتب جدول تقسيم جديد بـ sfdisk.',
  },
  {
    id: 'fmt_raw_ntfs_fail',
    label: 'إصلاح بارتشن RAW وفشل فورمات NTFS / exFAT / FAT32',
    shortLabel: 'RAW / NTFS Fail',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'ntfsfix / mkfs.ntfs / fsck.exfat / testdisk',
    smartFocus: 'RAW|NTFS|MFT|boot sector|dirty|exFAT|cluster',
    vendorNote: 'لفشل الفورمات السريع استخدم mkfs.ntfs -Q مع 4K cluster أو افحص Dirty Bit بـ ntfsfix -d.',
  },
  {
    id: 'fmt_dirty_bit_ro',
    label: 'فك Dirty Bit وقفل Read-Only أثناء الفورمات والتقسيم',
    shortLabel: 'Dirty / RO Lock',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'blockdev --setrw / hdparm -r0 / diskpart attributes',
    smartFocus: 'Read-Only|write-protect|dirty|hiberfil|fast-startup|WP',
    vendorNote: 'أحياناً يظل الهارد RO بسبب Fast Startup أو Windows Hibernation — فك القفل بـ ntfsfix -d ثم blockdev --setrw.',
  },
  {
    id: 'fmt_4k_align_err',
    label: 'أخطاء المحاذاة 4K / Advanced Format / 512e / 520B',
    shortLabel: '4K Align / 520B',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'parted align-check / sg_format --size=512 / nvme format',
    smartFocus: 'alignment|LOG-SEC|PHY-SEC|4Kn|520|512e|optimal',
    vendorNote: 'المحاذاة الخاطئة (أقل من 1MiB) تسبب بطئاً شديداً وخطأ عند التقسيم — ابدأ دائماً من 2048 sector (1MiB).',
  },
  {
    id: 'fmt_io_superblock',
    label: 'تلف Superblock و Backup GPT وخطأ I/O عند التهيئة',
    shortLabel: 'Superblock / I/O',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'gdisk / fsck / dd oflag=direct / sfdisk',
    smartFocus: 'superblock|I/O error|fsync|crc|backup gpt|corrupt',
    vendorNote: 'استخدم O_DIRECT + conv=fsync لتصفير الرأس والذيل قبل إعادة إنشاء الجدول وتجاوز كاش النواة التالف.',
  },
  {
    id: 'slow_hdd_head_delay',
    label: 'بطء HDD وتأخر الرؤوس وارتفاع وقت الاستجابة (ms)',
    shortLabel: 'بطء HDD / رؤوس',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smartctl / hdparm -tT / badblocks / Victoria',
    smartFocus: 'Reallocated|Pending|Seek_Error|Spin_Retry|Read_Error|latency',
    vendorNote: 'اختبر سرعة القراءة عند أول ووسط وآخر القرص — الهبوط المفاجئ يعني قطاعات بطيئة (>150ms) تحتاج عزل أو Remap.',
  },
  {
    id: 'slow_ssd_slc_cache',
    label: 'بطء SSD وامتلاء SLC Cache وغياب TRIM / Garbage Collection',
    shortLabel: 'بطء SSD / TRIM',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'fstrim / blkdiscard / nvme sanitize / hdparm',
    smartFocus: 'Percentage_Used|Wear_Leveling|Available_Spare|Write_Amp|TRIM',
    vendorNote: 'فراغ أقل من 15% يخنق SLC Cache — نفّذ fstrim أو blkdiscard -f ثم اترك SSD في وضع Idle 15 دقيقة.',
  },
  {
    id: 'slow_boot_100pct',
    label: 'مشكلة 100% Disk Usage وبطء تحميل النظام والبرامج',
    shortLabel: '100% Disk / بطء',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'iostat / iotop / smartctl / hdparm -W',
    smartFocus: 'Pending|Reallocated|UDMA_CRC|NCQ|COMRESET|Queue|Power_On',
    vendorNote: 'افحص Pending Sectors + كابل SATA + NCQ (queue_depth=1) وألغِ توفير طاقة SATA/ALPM لإزالة التجميد.',
  },
  {
    id: 'slow_sata_crc_cable',
    label: 'بطء كابل SATA وأخطاء UDMA_CRC وارتداد السرعة لـ 1.5Gbps',
    shortLabel: 'SATA CRC / 1.5G',
    bus: 'SATA',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smartctl -A / dmesg / hdparm -I',
    smartFocus: 'UDMA_CRC_Error_Count|Interface_CRC|COMRESET|SATA link|1.5 Gbps|3.0 Gbps',
    vendorNote: 'ارتفاع UDMA_CRC يعني كابل SATA أو Caddy تالف وليس الهارد نفسه — بدّل الكابل واختبر السرعة فوراً.',
  },
  {
    id: 'slow_smr_shingled',
    label: 'بطء هاردات SMR وتأخر الكتابة العشوائية وتفريغ الـ Media Cache',
    shortLabel: 'هاردات SMR بطيئة',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smartctl / blkzone / hdparm / fstrim',
    smartFocus: 'Pending|Load_Cycle|Write_Cache|Media_Cache|Idle|APM',
    vendorNote: 'هاردات SMR الحديثة (WD Red/Blue & Seagate 2TB+) تهبط سرعتها بشدة عند الكتابة المتصلة — أعطها وقت تهدئة IDLE أو تصفير مرتّب.',
  },
  {
    id: 'wd_blue_green_black',
    label: 'WD Blue / Green / Black (HDD + SSD / IntelliPark Fix)',
    shortLabel: 'WD B/G/Black',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'WDCWDCWDCWDCWDCWDCWDCWDCWDCWDCW', 'WD', 'NULL'],
    flashIdTool: 'smartctl / idle3ctl / WD Dashboard',
    smartFocus: 'Load_Cycle_Count|Reallocated|Pending|UDMA_CRC|Wear|Spin_Up',
    vendorNote: 'هاردات WD Green تعاني من ارتفاع Load_Cycle وبطء الاستجابة — ارفع APM (hdparm -B 254 -S 0).',
  },
  {
    id: 'wd_purple_red_nas',
    label: 'WD Purple / Red NAS (كاميرات المراقبة و RAID / TLER)',
    shortLabel: 'WD Purple/Red',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'WDCWDCWDCWDCWDCWDCWDCWDCWDCWDCW', 'NULL'],
    flashIdTool: 'smartctl -l scterc / hdparm / mdadm',
    smartFocus: 'SCT|TLER|Reallocated|Pending|Temperature|Power_On|Load_Cycle',
    vendorNote: 'تحقق من أقفال RAID/mdadm ومؤشرات الكاميرات قبل التقسيم على ويندوز.',
  },
  {
    id: 'seagate_barracuda_skyhawk',
    label: 'Seagate Barracuda / SkyHawk / FireCuda (SMR/CMR)',
    shortLabel: 'Seagate ST/SH',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'Seagate', 'STX', 'NULL'],
    flashIdTool: 'smartctl / SeaChest / sg_inq',
    smartFocus: 'Raw_Read_Error_Rate|Reallocated|Pending|End-to-End|Command_Timeout',
    vendorNote: 'أرقام Raw_Read الخام مرتفعة طبيعياً في Seagate — احكم بـ Reallocated و Command_Timeout و Pending.',
  },
  {
    id: 'hikvision_dahua_ssd',
    label: 'Hikvision / Dahua / Hi-Semi SSD (E100 / C100 / C800)',
    shortLabel: 'Hikvision/Dahua',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL', 'HIKVISION', 'DAHUA'],
    flashIdTool: 'maxio_nvme_fid / smi_flash_id / rtl_flash_id',
    smartFocus: 'Erase_Fail|Program_Fail|ECC|Bad_Block|Available_Spare|Wear',
    vendorNote: 'أشهر متحكماتها Maxio MAS0902/MAS1102 وYeestor وSMI — حدّد Flash ID قبل أي تفليش.',
  },
  {
    id: 'kioxia_biostar_ssd',
    label: 'Kioxia / Biostar / Colorful SSD (Exceria / S100 / SL500)',
    shortLabel: 'Kioxia/Biostar',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'KIOXIA', 'TOSHIBA', 'NULL'],
    flashIdTool: 'phison_flash_id / smi_flash_id / rtl_flash_id',
    smartFocus: 'Available_Spare|Percentage_Used|Media_Errors|Bad_Block|ECC',
    vendorNote: 'استخدم Flash ID للتفريق بين شرائح BiCS3/BiCS4/BiCS5 وتجنب ملفات MPTool الخاطئة.',
  },
  {
    id: 'patriot_pny_xlr8',
    label: 'Patriot / PNY XLR8 / Silicon Power (Burst / P210 / P300)',
    shortLabel: 'Patriot/XLR8',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'PATRIOT', 'PNY', 'NULL'],
    flashIdTool: 'phison_flash_id / smi_flash_id / maxio_nvme_fid',
    smartFocus: 'SATAFIRM|SBFM|Bad_Block|Available_Spare|Media_Errors',
    vendorNote: 'Patriot Burst و PNY CS900 كثيراً ما يقعان في فخ S11 — استخدم فحص Phison أولاً.',
  },
  {
    id: 'micron_mtfddak_oem',
    label: 'Micron / LiteOn / Kioxia OEM (MTFDDAK / CV3 / BG4)',
    shortLabel: 'Micron/LiteOn',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'MICRON', 'LITEON', 'NULL'],
    flashIdTool: 'nvme id-ctrl / smi_flash_id / smartctl',
    smartFocus: 'Media_Wearout|Available_Spare|Percent_Lifetime|Unsafe_Shutdown',
    vendorNote: 'هاردات OEM تأتي أحياناً بـ OPAL/SED مقفول — جرّب PSID Revert أو nvme format --ses=2.',
  },
  {
    id: 'fujitsu_ibm_maxtor',
    label: 'Fujitsu / IBM / Maxtor / Quantum HDD القديمة',
    shortLabel: 'Fujitsu/Maxtor',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'FUJITSU', 'MAXTOR', 'IBM', 'NULL'],
    flashIdTool: 'smartctl / hdparm / Victoria',
    smartFocus: 'Reallocated|Pending|Spin_Retry|Seek_Error|Power_On|CRC',
    vendorNote: 'الأقراص القديمة حساسة لسرعة SATA الحديثة — اخفض الرابط لـ 1.5Gbps أو queue_depth=1 عند عدم الاستقرار.',
  },
  {
    id: 'emmc_sd_microsd',
    label: 'كروت eMMC / SD / MicroSD / USB Flash Drives',
    shortLabel: 'eMMC / SD / USB',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'mmc-utils / f3probe / ChipGenius',
    smartFocus: 'Read-Only|life_time|wear|I/O error|bad_block|FAT32|exFAT',
    vendorNote: 'إذا دخل الكارت Read-Only دائم بسبب نهاية عمر الـ NAND فاسحب الداتا فوراً ولا تحاول الفورمات.',
  },
  {
    id: 'nvme_gen4_gen5_dramless',
    label: 'NVMe Gen4 / Gen5 بدون DRAM (HMB / APST / Thermal)',
    shortLabel: 'NVMe Gen4/5',
    bus: 'NVMe',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'nvme id-ctrl / nvme smart-log / maxio_nvme_fid',
    smartFocus: 'temperature|thermal|critical_warning|available_spare|media_errors|unsafe_shutdowns',
    vendorNote: 'الحرارة المرتفعة (>70C) والنوم العميق APST يسببان فصل القرص وبطء مفاجئ — عطّل APST وراقب الحرارة.',
  },
  // ==== +20 NEW SAFE MODE / ROM MODE / BOARD SHORT-PIN FAMILIES (2,000 SCRIPTS) ====
  {
    id: 'rom_sm2258xt_short',
    label: 'SM2258XT — وضع ROM / Safe Mode (قفلة البوردة JP1/ROM)',
    shortLabel: 'ROM SM2258XT',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smi_flash_id.exe / SM2258XT MPTool',
    romSignature: 'SM2258AB',
    smartFocus: 'SM2258|ROM|1GB|1024MB|ISP|Loader|Flash_ID|MPTool',
    vendorNote: 'افصل الطاقة، اقفل نقطتي ROM/JP1 بجفت معدني، وصّل SATA+طاقة، ارفع الجفت بعد 2-3 ثوانٍ وتأكد من ظهور SM2258AB أو سعة 1GB.',
  },
  {
    id: 'rom_sm2259xt_short',
    label: 'SM2259XT / XT2 — وضع ROM / Safe Mode (قفلة البوردة)',
    shortLabel: 'ROM SM2259XT',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smi_flash_id.exe / SM2259XT2 MPTool',
    smartFocus: 'SM2259|ROM|1GB|ISP|Loader|Flash_ID|Pretest',
    vendorNote: 'اقفل نقطتي ROM على البوردة قبل توصيل الطاقة ثم أزل القفلة بعد الإقلاع وشغّل smi_flash_id على ويندوز.',
  },
  {
    id: 'rom_sm2246_2256_short',
    label: 'SM2246EN / SM2256K — وضع ROM (قفلة البوردة)',
    shortLabel: 'ROM SM2246/56',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smi_flash_id.exe / SM2246EN MPTool',
    smartFocus: 'SM2246|SM2256|ROM|DRAM|ISP|Loader|Flash_ID',
    vendorNote: 'متحكمات DRAM القديمة تدخل ROM Mode بنفس فكرة نقاط JP1/ROM على اللوحة — تأكد من نوع DRAM وFlash ID قبل التفليش.',
  },
  {
    id: 'rom_ps3111_s11_short',
    label: 'Phison PS3111-S11 — Safe Mode / SATAFIRM S11 (قفلة ROM)',
    shortLabel: 'ROM PS3111-S11',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'phison_flash_id.exe / S11 Flasher / repairS11',
    smartFocus: 'SATAFIRM|S11|SBFM|SBFK|20MB|ROM|Loader',
    vendorNote: 'عند تعليق الهارد أو ظهوره SATAFIRM S11 (20MB/0B)، استخدم قفلة ROM أو أداة repairS11 بعد مطابقة Flash ID.',
  },
  {
    id: 'rom_ps3110_s10_short',
    label: 'Phison PS3110-S10 / E12 / E13 — Safe Mode / ROM',
    shortLabel: 'ROM Phison S10+',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'phison_flash_id.exe / phison_nvme_flash_id.exe',
    smartFocus: 'PS3110|S10|E12|E13|PS5012|ROM|Safe|Loader',
    vendorNote: 'اختر وضع ROM/ISP من نقطتي Short-Pin على البوردة بدون توصيل USB — يجب SATA أو M.2 PCIe مباشر!',
  },
  {
    id: 'rom_mk8115_ys9082_short',
    label: 'Yeestor YS9082HC / MK8115 — وضع ROM (قفلة البوردة)',
    shortLabel: 'ROM YS9082/MK',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'yeestor_flash_id.exe / YS9082 MPTool',
    smartFocus: 'YS9082|MK8115|YEESTOR|ROM|ISP|2MB|Flash_ID',
    vendorNote: 'شائع جداً في الهاردات الصينية (4TB الوهمية) — ادخل ROM Mode بقفلة البوردة وأعد تفليشه بالسعة الحقيقية فقط.',
  },
  {
    id: 'rom_rts5732_5735_short',
    label: 'Realtek RTS5732DL / RTS5735DLQ — وضع ROM (قفلة البوردة)',
    shortLabel: 'ROM RTS5735',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'rtl_flash_id.exe / Realtek SSDMP',
    smartFocus: 'RTS5732|RTS5735|REALTEK|ROM|2MB|Loader|SSDMP',
    vendorNote: 'اقفل نقطتي ROM أثناء التشغيل ثم ارفع الجفت عند ظهور سعة 1GB/2MB أو اسم REALTEK_RL6447/6577.',
  },
  {
    id: 'rom_mas0902_1102_short',
    label: 'Maxio MAS0902 / MAS1102 — وضع ROM (قفلة البوردة)',
    shortLabel: 'ROM Maxio 09/11',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'maxio_nvme_fid.exe / Maxio MPTool',
    smartFocus: 'MAS0902|MAS1102|MAXIO|MAP1202|ROM|Loader|Flash_ID',
    vendorNote: 'شائع في Hikvision وDahua وNetac — ادخل ROM Mode بقفلة JP1 وتأكد من قراءة Flash ID قبل اختيار السوفت.',
  },
  {
    id: 'rom_as2258_inic_short',
    label: 'ASolid AS2258 / InnoGrit IG5216 / INIC6081 — وضع ROM',
    shortLabel: 'ROM AS2258/IG',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'as2258_flash_id / inno_flash_id / sg_inq',
    smartFocus: 'AS2258|IG5216|INIC6081|ROM|Safe|Loader|Flash_ID',
    vendorNote: 'افصل الطاقة تماماً قبل وضع الجفت؛ لا تلمس خطوط التغذية 3.3V/5V مطلقاً عند قفل نقاط ROM.',
  },
  {
    id: 'rom_jmf_jmicron_short',
    label: 'JMicron JMF608 / JMF667H / JMF670 — وضع ROM',
    shortLabel: 'ROM JMicron',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'jm_flash_id / JMicron MPTool',
    smartFocus: 'JMF608|JMF667|JMF670|ROM|Loader|ISP|Flash_ID',
    vendorNote: 'متحكمات JMicron القديمة تدخل ROM عند قفل دبابيس Flash CE/WP أو ROM pad أثناء التوصيل.',
  },
  {
    id: 'rom_sandforce_sf2281',
    label: 'SandForce SF-2281 / SF-2282 — Safe/Panic Mode',
    shortLabel: 'ROM SandForce',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'SF Genesis / smartctl',
    smartFocus: 'SandForce|SF-2281|SF-2282|Panic|20MB|SATAFIRM',
    vendorNote: 'ظهور 20MB يعني دخول الهارد في Panic/Loader Mode — يحتاج ملف Firmware مطابق لمقاس البوردة وFlash ID.',
  },
  {
    id: 'rom_marvell_88nv_88ss',
    label: 'Marvell 88NV1120 / 88SS1074 — Safe / ROM Mode',
    shortLabel: 'ROM Marvell',
    bus: 'SATA',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'mv_flash_id / Vendor Toolbox',
    smartFocus: '88NV1120|88SS1074|Marvell|ROM|Loader|Safe',
    vendorNote: 'شائع في WD Blue وCrucial القديمة — تحقق من رقم Firmware قبل التحديث أو استخدام وضع المصنع.',
  },
  {
    id: 'rom_samsung_phoenix_mgx',
    label: 'Samsung MGX / Phoenix / Elpis — فحص Safe Mode (مقفل رقمياً)',
    shortLabel: 'Safe Samsung',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'Samsung', 'NULL'],
    flashIdTool: 'nvme id-ctrl / Samsung Magician',
    smartFocus: 'SAMSUNG|MGX|Phoenix|Elpis|PSID|Sanitize|FW',
    vendorNote: 'هاردات Samsung مقفلة بتوقيع تشفير رقمي — لا تحاول قفلة بوردة إلا على أيدي متخصصين واستخدم PSID/Magician أولاً.',
  },
  {
    id: 'rom_wd_pcb_safe_mode',
    label: 'WD PCB Safe Mode / TVS & ROM Short-Pin (HDD)',
    shortLabel: 'Safe WD PCB',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'WDCWDCWDCWDCWDCWDCWDCWDCWDCWDCW', 'NULL'],
    flashIdTool: 'smartctl / hdparm / WD Terminal',
    smartFocus: 'WDC|ROM|PCB|TVS|Safe|Spin|Busy|BSY',
    vendorNote: 'في HDD WD: افحص دايود الحماية TVS وعزل تلامس الرؤوس بالكحول قبل أي تعامل مع Safe Mode (عزل SA).',
  },
  {
    id: 'rom_hgst_hitachi_nvram',
    label: 'HGST / Hitachi PCB Safe Mode & NVRAM Diagnostics',
    shortLabel: 'Safe HGST PCB',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'HGST', 'HITACHI', 'NULL'],
    flashIdTool: 'smartctl / hdparm / sg_inq / sg_turs',
    smartFocus: 'HGST|HTS|NVRAM|ROM|PCB|EIO|Spin|Sense',
    vendorNote: 'لا تغيّر بوردة HGST بدون نقل شريحة NVRAM/ROM الأصلية — قبلها افحص توصيل SATA المباشر بعيداً عن USB Bridge.',
  },
  {
    id: 'rom_seagate_terminal_ttl',
    label: 'Seagate F3 Terminal / TX-RX / BSY Safe Mode Guide',
    shortLabel: 'Seagate F3 TTL',
    bus: 'SATA',
    media: 'HDD',
    masterPasswords: [' ', 'Seagate', 'STX', 'NULL'],
    flashIdTool: 'minicom / screen / putty (TTL 38400 8N1)',
    smartFocus: 'BSY|F3|T>|TX|RX|LED:000000CC|SIM|G-list',
    vendorNote: 'وضع TTY يعمل بمحول USB-TTL 3.3V على أطراف TX/RX/GND فقط — ممنوع استخدام 5V حتى لا تحرق البوردة.',
  },
  {
    id: 'rom_toshiba_tc58_safe',
    label: 'Toshiba / Kioxia TC58NC — Safe Mode & Firmware Probe',
    shortLabel: 'Safe Toshiba',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'TOSHIBA', 'KIOXIA', 'NULL'],
    flashIdTool: 'smartctl / phison_flash_id / hdparm',
    smartFocus: 'TC58|TOSHIBA|KIOXIA|ROM|Safe|Loader|Spin',
    vendorNote: 'في SSD Toshiba TR200 تحقق من Phison S11، وفي HDD راجع تلامس البوردة ومؤشر G-Sense.',
  },
  {
    id: 'rom_flash_id_detect',
    label: 'كشف Flash ID ونوع الـ NAND ووضع Loader/ROM',
    shortLabel: 'Flash ID Probe',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smi_flash_id / phison_flash_id / rtl_flash_id / maxio_nvme_fid',
    smartFocus: 'Flash_ID|NAND|TLC|QLC|MLC|Loader|ROM|2MB|1GB',
    vendorNote: 'عند دخول الهارد Safe/ROM Mode يتغير اسمه أو سعته إلى 0/2MB/20MB/1GB — هذا طبيعي وجاهز للـ Flash ID.',
  },
  {
    id: 'rom_mptool_prep_guide',
    label: 'تجهيز MPTool بعد دخول السفتي مود (Loader / ISP / RDT)',
    shortLabel: 'MPTool Prep',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'SMI/Phison/Realtek/Maxio/Yeestor MPTool',
    smartFocus: 'ISP|Pretest|RDT|Sort|Bad_Block|Config|Loader',
    vendorNote: 'ارفع الجفت بعد دخول ROM Mode، وتأكد من مطابقة الـ Flash ID والجهد 3.3V قبل تشغيل Pretest/RDT.',
  },
  {
    id: 'rom_unbrick_post_flash',
    label: 'ما بعد تفليش ROM Mode: Power-Cycle + التقسيم + QC',
    shortLabel: 'Post-ROM QC',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smartctl / fio / lsblk / parted',
    smartFocus: 'Power_Cycle|GPT|NTFS|CRC32C|Media_Errors|Speed',
    vendorNote: 'افصل كهرباء الهارد 20 ثانية بعد نجاح التفليش، ثم قسّم GPT + NTFS وشغّل اختبار كتابة حقيقي fio.',
  },
  // ==== +15 NEW v3.5 FAMILIES: ON-MODE / SAFE-MODE PARTITION, ONE-CLICK RECOVERY, DIFF & SHOP (1,500 SCRIPTS) ====
  {
    id: 'onmode_part_ntfs_rebuild',
    label: 'On-Mode: إعادة بناء بارتشن NTFS / exFAT التالف (بدون قفلة)',
    shortLabel: 'On-Mode NTFS',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'ntfsfix / testdisk / chkdsk / fsck.exfat',
    smartFocus: 'NTFS|MFT|boot_sector|dirty|exFAT|RAW',
    vendorNote: 'في وضع التشغيل الطبيعي (On-Mode) ابدأ بـ ntfsfix -b -d أو TestDisk Backup Boot Sector قبل إعادة التقسيم الكامل.',
  },
  {
    id: 'onmode_part_gpt_backup',
    label: 'On-Mode: استعادة Primary & Backup GPT Header التالف',
    shortLabel: 'On-Mode GPT',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'gdisk / sgdisk / parted',
    smartFocus: 'GPT|backup|CRC|protective|MBR|header',
    vendorNote: 'إذا ظهر خطأ Corrupt GPT في On-Mode استخدم gdisk خيار r ثم d/c/v أو sgdisk -e لإصلاح الرأس الاحتياطي.',
  },
  {
    id: 'onmode_part_write_prot',
    label: 'On-Mode: فك حماية الكتابة Write-Protected و DiskPart Lock',
    shortLabel: 'On-Mode WP Unlock',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'hdparm -r0 / blockdev --setrw / diskpart',
    smartFocus: 'Read-Only|Write_Protect|WP|readonly|attributes|Media_Wearout',
    vendorNote: 'افحص هل الحماية برمجية (hdparm -r0 / diskpart clear readonly) أم حماية نهاية عمر شريحة NAND داخل الفيرموير.',
  },
  {
    id: 'onmode_part_mbr_boot',
    label: 'On-Mode: إصلاح MBR و Active Flag و Boot Sector المعطوب',
    shortLabel: 'On-Mode MBR Boot',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'sfdisk / ms-sys / bootrec / parted',
    smartFocus: 'MBR|55AA|bootable|active|partition_table',
    vendorNote: 'أعد كتابة توقيع 55AA وجدول MBR متوافق مع 2048s وفعّل علم Bootable عند رفض الإقلاع أو التهيئة.',
  },
  {
    id: 'onmode_part_dynamic_raw',
    label: 'On-Mode: تحويل Dynamic / Superfloppy / RAW إلى Basic NTFS',
    shortLabel: 'On-Mode RAW->Basic',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'wipefs / sgdisk / parted / diskpart',
    smartFocus: 'RAW|Dynamic|LDM|Superfloppy|unallocated|I/O',
    vendorNote: 'مسح تواقيع LDM/RAID القديمة عبر wipefs -a يفتح قفل التقسيم فوراً في Windows وLinux دون الحاجة لقفلة بوردة.',
  },
  {
    id: 'safemode_part_reinit',
    label: 'Safe-Mode: إعادة تهيئة جدول التقسيم بعد الخروج من ROM Mode',
    shortLabel: 'Safe Post-ROM Part',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smi_flash_id / phison_flash_id / parted / gdisk',
    smartFocus: 'ROM|ISP|MPTool|GPT|MBR|Power_Cycle',
    vendorNote: 'بعد نجاح MPTool في Safe Mode افصل الكهرباء 20 ثانية ثم أنشئ جدول GPT/MBR جديد واختبر 4K align والكتابة.',
  },
  {
    id: 'safemode_part_fw_drop',
    label: 'Safe-Mode: حل ظهور الهارد 0MB / 20MB / SATAFIRM S11 / 1GB',
    shortLabel: 'Safe 0MB/S11 Part',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'repairS11 / smi_flash_id / rtl_flash_id / maxio_nvme_fid',
    smartFocus: '0MB|20MB|1GB|SATAFIRM|SM2258|Loader|Panic',
    vendorNote: 'الهارد في هذه الحالة لا يقبل أي فورمات لأن FTL متوقف — الحل الجذري تفليش فيرموير في Safe Mode ثم تقسيم.',
  },
  {
    id: 'safemode_part_lba_shift',
    label: 'Safe-Mode: ترحيل بداية البارتشن (100MB/1GB) لتخطي أول قطاع ميت',
    shortLabel: 'Safe LBA Shift',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'sfdisk / parted / dd oflag=direct',
    smartFocus: 'LBA|offset|204800|bad_start|EIO|fsync',
    vendorNote: 'إذا رفض الهارد التقسيم عند Sector 2048 بسبب تلف المنطقة الأولى، رحّل البداية لـ 204800 (100MiB) أو 2097152 (1GiB).',
  },
  {
    id: 'safemode_part_translate',
    label: 'Safe-Mode: تحضير إعادة بناء Translator / FTL / G-List & P-List',
    shortLabel: 'Safe FTL/Translator',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'MPTool / F3 Terminal / Victoria / hdparm',
    smartFocus: 'Translator|FTL|G-list|P-list|Pending|Reallocated|BSY',
    vendorNote: 'مشاكل المترجم تمنع التقسيم وتجمّد الجهاز — التزم بالتوصيل المباشر SATA واختبر قراءة LBA0 وLBA2048 بعد المعالجة.',
  },
  {
    id: 'safemode_part_usb_bypass',
    label: 'Safe-Mode: تجاوز جسر USB المسبب لفشل التقسيم (Direct SATA Prep)',
    shortLabel: 'Safe USB Bypass',
    bus: 'USB',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'sg_inq / sg_turs / usb-storage quirks / dmesg',
    smartFocus: 'Yongzhen|UAS|EIO|BLKRRPART|udisks|reset|5V',
    vendorNote: 'لا تقم أبداً بالتفليش أو إصلاح Safe Mode عبر محول USB — انقل القرص مباشرة على SATA الداخلي أو عطّل UAS مؤقتاً.',
  },
  {
    id: 'oneclick_full_unformat',
    label: 'استرجاع شامل بزر واحد (One-Click Unformat + 22+ صيغة + CSV)',
    shortLabel: 'One-Click Recover',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'blockdev --setro / ntfsundelete / foremost / ddrescue',
    smartFocus: 'unformat|carve|MFT|GPT|EXFAT|TRIM|CSV',
    vendorNote: 'التسلسل القياسي بزر واحد: قفل RO → فحص TRIM → صيد البارتشن → استعادة MFT → استخراج شامل → خريطة CSV.',
  },
  {
    id: 'smart_diff_forensic',
    label: 'مقارنة ملفات SMART قبل وبعد الإصلاح (JSON / TXT Diff Audit)',
    shortLabel: 'SMART Compare',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smartctl -j -x / diff / jq / python3',
    smartFocus: 'Reallocated|Pending|Uncorrectable|UDMA_CRC|Wear|Temp|Power_On',
    vendorNote: 'اسحب ملف SMART عند استلام الهارد وآخر بعد الإصلاح وقارنهما لتوثيق نزول Pending وثبات الصحة أمام العميل.',
  },
  {
    id: 'fw_bin_diff_verify',
    label: 'مقارنة ملفات الفيرموير (.bin / .rom) بالبايت و SHA-256',
    shortLabel: 'FW .bin Compare',
    bus: 'BOTH',
    media: 'SSD',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'cmp -l / sha256sum / xxd / python3',
    smartFocus: 'SHA256|offset|byte|diff|firmware|bin|header',
    vendorNote: 'قارن دائماً الملف الأصلي والمعدّل قبل الزرع للتحقق من العناوين المتغيرة فقط وعدم تلف الترويسة.',
  },
  {
    id: 'shop_intake_fast_triage',
    label: 'فرز سريع لدفعة هاردات الورشة (Intake Triage & Quick Health)',
    shortLabel: 'Shop Intake QC',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'smartctl / lsblk / hdparm -I',
    smartFocus: 'Health|Model|Serial|Size|Power_On|Reallocated|Pending',
    vendorNote: 'فحص أولي خلال ثوانٍ لتصنيف كل هارد: جاهز للبيع / يحتاج تصفير / يحتاج فيرموير / خردة.',
  },
  {
    id: 'shop_warranty_certificate',
    label: 'توثيق شهادة الفحص والضمان وحرق الجودة للعميل (QC Handover)',
    shortLabel: 'Warranty & QC',
    bus: 'BOTH',
    media: 'BOTH',
    masterPasswords: [' ', 'NULL'],
    flashIdTool: 'fio / smartctl / sgdisk / sha256sum',
    smartFocus: 'Serial|CRC32C|Health|Warranty|Label|GENIUS',
    vendorNote: 'أصدر شهادة ضمان العميل برقم سيريال وختم الورشة وتقرير صحة SMART قبل تسليم أي هارد.',
  },
];

// 100 real, distinct parameterized repair/recovery/branding/QC/battery templates
// 80 families * 100 templates = 8,000 unique runnable scripts (+54 core = 8,054 total)!
export const MATRIX_TEMPLATES: MatrixTemplate[] = [
  // ---- 1. DIAGNOSTICS (14) ----
  ...([
    ['01', 'smart_health', 'فحص صحة SMART السريع', 'smartctl -H -i "$DEV" 2>&1 || smartctl -d sat -H -i "$DEV" 2>&1'],
    ['02', 'smart_vendor_attrs', 'استخراج مؤشرات التآكل الخاصة بالشركة', 'smartctl -x "$DEV" 2>&1 | grep -iE "__FOCUS__" || true'],
    ['03', 'smart_selftest_short', 'تشغيل اختبار ذاتي قصير (Short Self-Test)', 'smartctl -t short "$DEV" && sleep 10 && smartctl -l selftest "$DEV"'],
    ['04', 'smart_selftest_long', 'تشغيل اختبار ذاتي شامل (Long Self-Test)', 'smartctl -t long "$DEV" && echo "Check progress later: smartctl -c $DEV"'],
    ['05', 'smart_error_log', 'استخراج سجل الأخطاء التاريخية', 'smartctl -l error "$DEV" 2>&1 || nvme error-log "$DEV" 2>&1 || true'],
    ['06', 'lsblk_detail', 'فحص السعة والموديل والسيريال والقطاعات', 'lsblk -b -o NAME,MODEL,SERIAL,SIZE,RO,LOG-SEC,PHY-SEC,TRAN,STATE "$DEV"'],
    ['07', 'dmesg_kernel_grep', 'مسح أخطاء نواة Linux الخاصة بالقرص', 'dmesg | grep -iE "$(basename "$DEV")|ata[0-9]|COMRESET|FPDMA|nvme|UAS" | tail -n 80'],
    ['08', 'sector_boundary_read', 'اختبار قراءة أول وآخر قطاع خام', 'dd if="$DEV" of=/dev/null bs=512 count=1 iflag=direct status=none && echo HEAD_OK || echo HEAD_FAIL\nS=$(blockdev --getsz "$DEV" 2>/dev/null || echo 0)\n[ "$S" -gt 16 ] && dd if="$DEV" of=/dev/null bs=512 skip=$((S-1)) count=1 iflag=direct status=none && echo TAIL_OK || echo TAIL_FAIL'],
    ['09', 'mid_disk_probe', 'اختبار قراءة منتصف الهارد لاكتشاف Bad Block مخفي', 'S=$(blockdev --getsz "$DEV" 2>/dev/null || echo 0)\n[ "$S" -gt 2048 ] && dd if="$DEV" of=/dev/null bs=1M skip=$((S/4096)) count=8 iflag=direct status=progress'],
    ['10', 'sector_size_check', 'فحص حجم القطاع المنطقي والفيزيائي (512/4Kn/520)', 'echo "LOG=$(blockdev --getss "$DEV") PHY=$(blockdev --getpbsz "$DEV") SECS=$(blockdev --getsz "$DEV")"'],
    ['11', 'nvme_fw_info', 'قراءة إصدار الفيرموير وإمكانيات Sanitize/Format', 'nvme id-ctrl "$DEV" 2>&1 | grep -iE "mn|sn|fr|tnvmcap|oacs|sanicap|fna" || hdparm -I "$DEV" | grep -iE "Firmware|Model|Serial"'],
    ['12', 'power_hours_temp', 'فحص ساعات العمل ودرجة الحرارة', 'smartctl -A "$DEV" 2>&1 | grep -iE "Power_On|Temperature|Airflow|Power_Cycle|Unsafe_Shutdown" || nvme smart-log "$DEV"'],
    ['13', 'ro_status_check', 'فحص قفل القراءة فقط (Read-Only State)', 'echo "sys_ro=$(cat /sys/block/$(basename "$DEV")/ro 2>/dev/null || echo ?)"\nblockdev --getro "$DEV"'],
    ['14', 'full_diag_bundle', 'تجميع تقرير تشخيصي شامل في ملف TXT', 'OUT="genius___ID___$(date +%Y%m%d_%H%M%S).txt"\n{ lsblk -o NAME,MODEL,SERIAL,SIZE,RO "$DEV"; smartctl -x "$DEV"; hdparm -I "$DEV"; } > "$OUT" 2>&1 || true\necho "Saved $OUT"'],
  ] as const).map(([code, slug, titleAr, body]): MatrixTemplate => ({
    code,
    category: 'diag',
    slug,
    titleAr,
    os: 'linux',
    build: (f) => `#!/usr/bin/env bash
# Genius Lab — ${f.label} | ${titleAr}
# Note: ${f.vendorNote}
DEV="\${1:?Usage: $0 /dev/sdX}"
${body.replace(/__FOCUS__/g, f.smartFocus).replace(/__ID__/g, f.id)}
`,
  })),

  // ---- 2. ATA PASSWORD (PASS), FROZEN, HPA/DCO & FAKE CAPACITY (14) ----
  ...([
    ['15', 'pass_status_probe', 'فحص قفل كلمة السر (ATA pass / Locked / Frozen / Expired)', 'hdparm -I "$DEV" | grep -iE "Security|enabled|locked|frozen|expired|count|enhanced"'],
    ['16', 'pass_unfreeze_check', 'توجيه فك تجميد Frozen قبل فك pass', 'if hdparm -I "$DEV" | grep -q "not[[:space:]]*frozen"; then echo "READY: NOT FROZEN"; else echo "FROZEN -> Run: sudo systemctl suspend (5s) then wake up, or hot-unplug SATA power"; fi'],
    ['17', 'pass_master_erase', 'محاولة مسح pass بكلمات سر المصنع (Master Password Erase)', 'for P in __PASSES__; do\n  echo "Trying master erase password..."\n  hdparm --user-master m --security-erase "$P" "$DEV" && echo "UNLOCKED_ERASED" && exit 0\n  hdparm --user-master m --security-erase-enhanced "$P" "$DEV" && echo "UNLOCKED_ENHANCED" && exit 0\ndone\necho "All default master passwords failed — check PSID or MPTool."'],
    ['18', 'pass_user_set_erase', 'وضع كلمة سر مؤقتة GENIUS ثم تنفيذ Secure Erase لإزالة القفل', 'hdparm --user-master u --security-set-pass GENIUS "$DEV"\nhdparm --user-master u --security-erase GENIUS "$DEV"'],
    ['19', 'pass_user_enhanced_erase', 'إزالة القفل وتصفير FTL عبر Enhanced Security Erase', 'hdparm --user-master u --security-set-pass GENIUS "$DEV"\nhdparm --user-master u --security-erase-enhanced GENIUS "$DEV"'],
    ['20', 'pass_disable_empty', 'إلغاء كلمة سر فارغة إن كان القفل بدون رمز حقيقي', 'hdparm --user-master u --security-disable " " "$DEV" 2>&1 || hdparm --user-master u --security-disable "" "$DEV" 2>&1 || true'],
    ['21', 'pass_psid_revert', 'فك قفل التشفير SED/Opal عبر كود PSID المطبوع على الملصق', 'PSID="\${2:?Pass PSID printed on SSD label as 2nd arg}"\nsedutil-cli --yesIreallywanttoERASEALLmydatausingthePSID "$PSID" "$DEV"'],
    ['22', 'pass_nvme_crypto_unlock', 'فك وتصفير هارد NVMe مقفول عبر Crypto Erase', 'nvme format "$DEV" --ses=2 --force 2>&1 || nvme sanitize "$DEV" --sanact=4 2>&1 || true'],
    ['23', 'pass_check_win_diskpart', 'فك قفل القرص على Windows وإزالة Attributes', 'REM Windows CMD/BAT — pass disk number as %1\n(echo select disk %1 & echo attributes disk clear readonly & echo online disk & echo clean) | diskpart'],
    ['24', 'hpa_check_restore', 'كشف وإعادة المساحة المخفية HPA للحد الأصلي', 'INFO=$(hdparm -N "$DEV" | grep -oE "[0-9]+/[0-9]+" | head -n1)\nMAX=$(echo "$INFO" | cut -d/ -f2)\n[ -n "$MAX" ] && echo "Restoring to $MAX sectors..." && hdparm -N "p$MAX" "$DEV"'],
    ['25', 'dco_restore_factory', 'إلغاء تقييد السعة العميق DCO Restore', 'hdparm --yes-i-know-what-i-am-doing --dco-restore "$DEV"'],
    ['26', 'fake_cap_f3probe', 'كشف السعة الوهمية (مثل 128GB يظهر 4TB) عبر f3probe', 'command -v f3probe >/dev/null || { echo "Install f3: sudo apt install -y f3"; exit 1; }\nf3probe --destructive --time-ops "$DEV"'],
    ['27', 'fake_cap_wrap_test', 'اختبار التفاف العناوين (LBA Wrap) لكشف تهيس الصيني 4TB', 'TMP=/tmp/genius_wrap_$$\nmkdir -p "$TMP"\ndd if=/dev/urandom of="$TMP/p1" bs=1M count=1 status=none\ndd if=/dev/urandom of="$TMP/p2" bs=1M count=1 status=none\nSZ=$(blockdev --getsz "$DEV")\nif [ "$SZ" -gt 1048576 ]; then\n  dd if="$TMP/p1" of="$DEV" bs=1M seek=10 count=1 oflag=direct status=none\n  dd if="$TMP/p2" of="$DEV" bs=1M seek=$((SZ/2048 - 10)) count=1 oflag=direct status=none\n  dd if="$DEV" of="$TMP/r1" bs=1M skip=10 count=1 iflag=direct status=none\n  cmp -s "$TMP/p1" "$TMP/r1" && echo "NO WRAP DETECTED (still run f3probe for full check)" || echo "FAKE CAPACITY DETECTED: LBA WRAPPED!"\nfi\nrm -rf "$TMP"'],
    ['28', 'fake_cap_fix_guide', 'تقرير إصلاح هارد صيني يعطي 4TB وهمية وتحديد أداة Flash ID', 'echo "Model/Size mismatch report for __LABEL__:"\nlsblk -b -o NAME,MODEL,SIZE "$DEV"\necho "Run on Windows native SATA: __FLASHID__"\necho "Then re-flash with matching MPTool setting REAL NAND capacity (e.g. 128GB/240GB) — do NOT sell at fake 4TB!"'],
  ] as const).map(([code, slug, titleAr, body]): MatrixTemplate => ({
    code,
    category: 'pass_fake',
    slug,
    titleAr,
    os: slug.includes('win_') ? 'windows' : 'linux',
    build: (f) => {
      const passes = f.masterPasswords.map((p) => `"${p}"`).join(' ');
      if (slug.includes('win_')) {
        return `@echo off\nREM Genius Lab — ${f.label} | ${titleAr}\n${body}\n`;
      }
      return `#!/usr/bin/env bash
# Genius Lab — ${f.label} | ${titleAr}
# Note: ${f.vendorNote}
DEV="\${1:?Usage: $0 /dev/sdX}"
${body.replace(/__PASSES__/g, passes).replace(/__FLASHID__/g, f.flashIdTool).replace(/__LABEL__/g, f.label)}
`;
    },
  })),

  // ---- 3. FORCE PARTITIONING & FORMAT (14) ----
  ...([
    ['29', 'wipefs_all_force', 'مسح كل تواقيع الأنظمة القديمة wipefs -a -f', 'umount ${DEV}?* 2>/dev/null || true\nwipefs -a -f "$DEV"', 'linux'],
    ['30', 'sgdisk_zap_all', 'تدمير GPT الأساسي والاحتياطي sgdisk --zap-all', 'sgdisk --zap-all "$DEV"\nblockdev --rereadpt "$DEV" 2>/dev/null || true', 'linux'],
    ['31', 'parted_gpt_ntfs', 'إنشاء GPT + NTFS 1MiB محاذٍ', 'parted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%\npartprobe "$DEV"; sleep 1\nP="${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ntfs -Q -L "GENIUS" "$P"', 'linux'],
    ['32', 'parted_mbr_ntfs', 'إنشاء MBR + NTFS (بديل للهاردات العنيدة)', 'parted -s "$DEV" mklabel msdos mkpart primary ntfs 1MiB 100%\npartprobe "$DEV"; sleep 1\nP="${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ntfs -Q -L "GENIUS" "$P"', 'linux'],
    ['33', 'parted_gpt_exfat', 'إنشاء GPT + exFAT للعمل على كل الأجهزة', 'parted -s "$DEV" mklabel gpt mkpart primary 1MiB 100%\npartprobe "$DEV"; sleep 1\nP="${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.exfat -n "GENIUS" "$P"', 'linux'],
    ['34', 'parted_gpt_ext4', 'إنشاء GPT + ext4 لاختبار الثبات على Linux', 'parted -s "$DEV" mklabel gpt mkpart primary ext4 1MiB 100%\npartprobe "$DEV"; sleep 1\nP="${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmkfs.ext4 -F -L "GENIUS" "$P"', 'linux'],
    ['35', 'sgdisk_new_guid', 'إعادة توليد Disk GUID جديد كلياً', 'sgdisk --zap-all "$DEV"\nsgdisk -G "$DEV"\nsgdisk -n 1:2048:0 -t 1:0700 "$DEV"\npartprobe "$DEV"', 'linux'],
    ['36', 'nvme_lbaf0_512', 'تحويل قطاع الهارد إلى 512 بايت لظهوره في Windows', 'nvme format "$DEV" --lbaf=0 --ses=1 --force 2>&1 || sg_format --format --size=512 "$DEV"', 'linux'],
    ['37', 'reread_pt_udev', 'تحديث جدول الأقسام في النواة udevadm settle', 'sync\nblockdev --rereadpt "$DEV" 2>/dev/null || true\npartprobe "$DEV" 2>/dev/null || true\nudevadm settle', 'linux'],
    ['38', 'skip_front_100m', 'تقسيم مع تخطي أول 100MB تالفة (إنقاذ طارئ)', 'parted -s "$DEV" mklabel gpt mkpart primary ntfs 100MiB 100%\npartprobe "$DEV"', 'linux'],
    ['39', 'win_diskpart_gpt', 'Windows DiskPart: clean + convert gpt + NTFS', '@echo off\n(echo select disk %1 & echo attributes disk clear readonly & echo online disk & echo clean & echo convert gpt & echo create partition primary & echo format fs=ntfs quick label="GENIUS" & echo assign) | diskpart', 'windows'],
    ['40', 'win_diskpart_mbr', 'Windows DiskPart: clean + convert mbr + exFAT', '@echo off\n(echo select disk %1 & echo attributes disk clear readonly & echo clean & echo convert mbr & echo create partition primary & echo format fs=exfat quick label="GENIUS" & echo assign) | diskpart', 'windows'],
    ['41', 'win_ps_force_gpt', 'Windows PowerShell: Clear-Disk + RemoveOEM + GPT', 'param([int]$D)\nif ($D -le 0) { throw "Protected disk 0" }\nSet-Disk -Number $D -IsReadOnly $false -EA SilentlyContinue\nClear-Disk -Number $D -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $D -PartitionStyle GPT\nNew-Partition -DiskNumber $D -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS" -Confirm:$false', 'windows'],
    ['42', 'win_ps_raw_uninit', 'Windows PowerShell: إعادة تهيئة Storage Cache + Rescan', 'Update-HostStorageCache\n"rescan" | diskpart\nGet-Disk | Format-Table Number,FriendlyName,Size,PartitionStyle,IsReadOnly,OperationalStatus -AutoSize', 'windows'],
  ] as const).map(([code, slug, titleAr, body, os]): MatrixTemplate => ({
    code,
    category: 'partition',
    slug,
    titleAr,
    os,
    build: (f) =>
      os === 'windows'
        ? `# Genius Lab — ${f.label} | ${titleAr}\n${body}\n`
        : `#!/usr/bin/env bash\n# Genius Lab — ${f.label} | ${titleAr}\nDEV="\${1:?Usage: $0 /dev/sdX}"\n${body}\n`,
  })),

  // ---- 4. HIGH-SPEED FULL REWRITE & ERASE (14) ----
  ...([
    ['43', 'rewrite_fast_16m_00', 'إعادة كتابة كاملة فائقة السرعة (16MB Direct 0x00)', 'dd if=/dev/zero of="$DEV" bs=16M oflag=direct conv=fsync status=progress', 'linux'],
    ['44', 'rewrite_fast_32m_00', 'إعادة كتابة M.2/NVMe بسرعة قصوى (32MB Direct 0x00)', 'dd if=/dev/zero of="$DEV" bs=32M oflag=direct conv=fsync status=progress', 'linux'],
    ['45', 'rewrite_head_tail_128m', 'تصفير خام سريع لأول وآخر 128MB (رأس وذيل GPT)', 'dd if=/dev/zero of="$DEV" bs=16M count=8 oflag=direct conv=fsync status=progress\nTMB=$(( $(blockdev --getsz "$DEV") / 2048 ))\n[ "$TMB" -gt 256 ] && dd if=/dev/zero of="$DEV" bs=16M seek=$(( (TMB-128)/16 )) count=8 oflag=direct conv=fsync status=progress', 'linux'],
    ['46', 'rewrite_pattern_ff', 'كتابة كاملة بنمط 0xFF (محاكاة تفريغ NAND)', 'tr "\\000" "\\377" < /dev/zero | dd of="$DEV" bs=16M oflag=direct conv=fsync status=progress', 'linux'],
    ['47', 'rewrite_twopass_ff_00', 'إعادة كتابة مزدوجة عنيفة (0xFF ثم 0x00)', 'tr "\\000" "\\377" < /dev/zero | dd of="$DEV" bs=16M oflag=direct conv=fsync status=progress\ndd if=/dev/zero of="$DEV" bs=16M oflag=direct conv=fsync status=progress', 'linux'],
    ['48', 'rewrite_toggle_55aa', 'كتابة نمط متبدل 0x55/0xAA لكسر القطاعات العالقة', 'yes $\'\\x55\\xaa\' | dd of="$DEV" bs=16M count=32 oflag=direct conv=fsync status=progress', 'linux'],
    ['49', 'rewrite_noerror_skip', 'إعادة كتابة مرنة تتخطى البلوكات الميتة (noerror,sync)', 'dd if=/dev/zero of="$DEV" bs=4M conv=noerror,sync oflag=direct status=progress', 'linux'],
    ['50', 'rewrite_tail_512m', 'مسح آخر 512MB لإزالة تعليق نهاية القرص', 'TMB=$(( $(blockdev --getsz "$DEV") / 2048 ))\n[ "$TMB" -gt 512 ] && dd if=/dev/zero of="$DEV" bs=16M seek=$(( (TMB-512)/16 )) count=32 oflag=direct conv=fsync status=progress', 'linux'],
    ['51', 'blkdiscard_force', 'تفريغ TRIM عتادي كامل (blkdiscard -f)', 'blkdiscard -f -v "$DEV"', 'linux'],
    ['52', 'nvme_sanitize_block', 'NVMe Sanitize Block Erase (تصفير عتادي كامل)', 'nvme sanitize "$DEV" --sanact=2 && sleep 4 && nvme sanitize-log "$DEV"', 'linux'],
    ['53', 'nvme_format_ses1', 'NVMe Format User Data Erase (--ses=1)', 'nvme format "$DEV" --ses=1 --force', 'linux'],
    ['54', 'shred_quick_pass', 'مسح سريع بمرور واحد ثم تصفير (shred -n 1 -z)', 'shred -v -n 1 -z "$DEV"', 'linux'],
    ['55', 'win_ps_fast_rewrite_16m', 'Windows PowerShell إعادة كتابة خام ببافر 16MB', 'param([int]$D, [int]$MB=256)\nif ($D -le 0) { throw "Protected disk 0" }\n$fs = New-Object System.IO.FileStream("\\\\.\\PhysicalDrive$D", "Open", "ReadWrite", "ReadWrite")\n$buf = New-Object byte[] (16MB)\ntry {\n  $fs.Position = 0\n  for ($i=0; $i -lt [math]::Ceiling($MB/16); $i++) { $fs.Write($buf, 0, $buf.Length) }\n  $fs.Flush()\n} finally { $fs.Close() }', 'windows'],
    ['56', 'win_diskpart_clean_all', 'Windows DiskPart: clean all كامل', '@echo off\n(echo select disk %1 & echo attributes disk clear readonly & echo clean all & echo exit) | diskpart', 'windows'],
  ] as const).map(([code, slug, titleAr, body, os]): MatrixTemplate => ({
    code,
    category: 'rewrite',
    slug,
    titleAr,
    os,
    build: (f) =>
      os === 'windows'
        ? `# Genius Lab — ${f.label} | ${titleAr}\n${body}\n`
        : `#!/usr/bin/env bash\n# Genius Lab — ${f.label} | ${titleAr}\nDEV="\${1:?Usage: $0 /dev/sdX}"\n${body}\n`,
  })),

  // ---- 5. FIRMWARE, CONTROLLER & STABILIZE (12) ----
  ...([
    ['57', 'disable_ncq_qd1', 'تعطيل NCQ وخفض queue_depth=1 لاستقرار الهارد المنهك', 'N="$(basename "$DEV")"; [ -f "/sys/block/$N/device/queue_depth" ] && echo 1 > "/sys/block/$N/device/queue_depth"'],
    ['58', 'sata_max_perf', 'إلغاء توفير طاقة SATA لمنع COMRESET', 'for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance > "$p" 2>/dev/null || true; done'],
    ['59', 'scsi_rescan_all', 'إعادة فحص جميع منافذ SATA/SCSI لإيقاظ الهارد', 'for h in /sys/class/scsi_host/host*/scan; do echo "- - -" > "$h" 2>/dev/null || true; done; udevadm settle'],
    ['60', 'clear_mdadm_dm', 'إزالة أقفال RAID / LVM / dmsetup المعلقة', 'dmsetup remove_all 2>/dev/null || true; mdadm --stop --scan 2>/dev/null || true; mdadm --zero-superblock "$DEV" 2>/dev/null || true'],
    ['61', 'nvme_reset_ctrl', 'إعادة تشغيل متحكم NVMe برمجياً', 'nvme reset "$DEV" && sleep 2 && nvme list'],
    ['62', 'nvme_apst_off', 'تعطيل النوم العميق APST لهاردات NVMe', '[ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ] && echo 0 > /sys/module/nvme_core/parameters/default_ps_max_latency_us || true'],
    ['63', 'usb_uas_quirk', 'تعطيل UAS لكابلات USB الضعيفة', 'VIDPID="\${2:?Pass VID:PID from lsusb}"\necho "options usb-storage quirks=\${VIDPID}:u" > /etc/modprobe.d/genius-no-uas.conf'],
    ['64', 'libata_force_note', 'دليل خفض سرعة رابط SATA إلى 1.5Gbps/3Gbps', 'echo "Add kernel boot param: libata.force=1.5Gbps,noncq to stabilize failing SATA links."'],
    ['65', 'fw_version_backup_log', 'استخراج وتصدير بيانات الفيرموير وتحديد Flash ID', 'OUT="fw_info___ID___$(date +%Y%m%d).txt"\n{ smartctl -i "$DEV"; nvme fw-log "$DEV" 2>/dev/null; hdparm -I "$DEV" 2>/dev/null; echo "Flash ID Tool: __FLASHID__"; } > "$OUT" 2>&1\necho "Saved $OUT"'],
    ['66', 'fw_update_fwupdmgr', 'فحص تحديث الفيرموير الرسمي عبر fwupdmgr (Linux)', 'command -v fwupdmgr >/dev/null && fwupdmgr get-devices && fwupdmgr get-updates || echo "Install fwupd: sudo apt install fwupd"'],
    ['67', 'hdd_remap_bad_overwrite', 'إجبار الهارد على إعادة تخصيص قطاعات Pending (Remap)', 'dd if=/dev/zero of="$DEV" bs=512 count=20480 conv=noerror,sync oflag=direct status=progress\nsmartctl -A "$DEV" | grep -iE "Pending|Reallocated|Uncorrectable"'],
    ['68', 'cooldown_retry_3x', 'حلقة تهدئة وإعادة محاولة (3 محاولات × 6 ثوانٍ)', 'for i in 1 2 3; do dd if=/dev/zero of="$DEV" bs=1M count=8 oflag=direct status=none && echo "RECOVERED_TRY_$i" && exit 0; sleep 6; done; exit 1'],
  ] as const).map(([code, slug, titleAr, body]): MatrixTemplate => ({
    code,
    category: 'stabilize',
    slug,
    titleAr,
    os: 'linux',
    build: (f) => `#!/usr/bin/env bash
# Genius Lab — ${f.label} | ${titleAr}
# Note: ${f.vendorNote}
DEV="\${1:?Usage: $0 /dev/sdX}"
${body.replace(/__ID__/g, f.id).replace(/__FLASHID__/g, f.flashIdTool)}
`,
  })),

  // ---- 6. MODERN FAST DATA RECOVERY (12) ----
  ...([
    ['69', 'rec_ro_mount_safe', 'تركيب القرص للقراءة فقط (noload,ro) لاستخراج الملفات بأمان', 'MNT="/mnt/genius_ro"\nmkdir -p "$MNT"\nblockdev --setro "$DEV"\nmount -o ro,noload,noexec "$DEV" "$MNT" 2>&1 || echo "Use ddrescue / testdisk if filesystem damaged."'],
    ['70', 'rec_ddrescue_pass1_fast', 'استرجاع حديث المرحلة 1: نسخ سريع للقطاعات السليمة (ddrescue -n)', 'OUT="\${2:-genius_image.img}"\nMAP="\${OUT}.map"\nddrescue -n -b 4096 -c 128 "$DEV" "$OUT" "$MAP"'],
    ['71', 'rec_ddrescue_pass2_reverse', 'استرجاع حديث المرحلة 2: قراءة عكسية للقطاعات المتوقفة', 'OUT="\${2:-genius_image.img}"\nMAP="\${OUT}.map"\nddrescue -R -d -r 1 "$DEV" "$OUT" "$MAP"'],
    ['72', 'rec_ddrescue_pass3_deep', 'استرجاع حديث المرحلة 3: إعادة محاولة عميقة للقطاعات الضعيفة', 'OUT="\${2:-genius_image.img}"\nMAP="\${OUT}.map"\nddrescue -d -r 3 -c 1 "$DEV" "$OUT" "$MAP"'],
    ['73', 'rec_testdisk_scan', 'فحص وإصلاح جداول التقسيم المفقودة (TestDisk)', 'testdisk "$DEV"'],
    ['74', 'rec_photorec_all', 'استرجاع الملفات بالبصمة (صور/فيديو/مستندات) PhotoRec', 'OUT="\${2:-./genius_recovered}"\nmkdir -p "$OUT"\nphotorec /d "$OUT" /cmd "$DEV" search'],
    ['75', 'rec_foremost_media', 'استرجاع سريع للصور والفيديو وPDF عبر Foremost', 'OUT="\${2:-./genius_foremost}"\nmkdir -p "$OUT"\nforemost -v -t jpg,png,pdf,doc,zip,mp4 -i "$DEV" -o "$OUT"'],
    ['76', 'rec_ntfs_undelete', 'استرجاع الملفات المحذوفة من NTFS مباشرة (ntfsundelete)', 'ntfsundelete "$DEV" -s | head -n 60'],
    ['77', 'rec_list_partitions', 'استخراج جميع الأقسام المخفية أو المحذوفة بدون كتابة', 'fdisk -l "$DEV"\nparted -s "$DEV" unit s print free 2>/dev/null || true'],
    ['78', 'rec_head_backup_img', 'نسخ احتياطي سريع لأول 100MB (جدول التقسيم + MFT)', 'OUT="\${2:-head_100mb.bin}"\ndd if="$DEV" of="$OUT" bs=1M count=100 iflag=direct conv=noerror,sync status=progress'],
    ['79', 'rec_map_summary', 'تقرير نسبة البيانات المسترجعة من خريطة ddrescue', 'MAP="\${1:?Pass .map file}"\nddrescueview --help >/dev/null 2>&1 || cat "$MAP" | head -n 50'],
    ['80', 'rec_win_robocopy_fast', 'Windows: سحب سريع متعدد المسارات للملفات الظاهرة', 'param([string]$Src="E:\\", [string]$Dst="D:\\Genius_Recovered")\nrobocopy $Src $Dst /E /COPY:DAT /R:1 /W:1 /MT:16 /V /LOG+:C:\\genius_recovery.log'],
  ] as const).map(([code, slug, titleAr, body]): MatrixTemplate => ({
    code,
    category: 'recovery',
    slug,
    titleAr,
    os: slug.includes('win_') ? 'windows' : 'linux',
    build: (f) =>
      slug.includes('win_')
        ? `# Genius Lab — ${f.label} | ${titleAr}\n${body}\n`
        : `#!/usr/bin/env bash\n# Genius Lab — ${f.label} | ${titleAr} (READ-ONLY SAFE)\nDEV="\${1:?Usage: $0 /dev/sdX [output]}"\n${body}\n`,
  })),

  // ---- 7. DRIVE BRANDING ("جينس") & QC VERIFICATION (10) ----
  ...([
    ['81', 'brand_label_linux', 'وضع بصمة محل جينس على البارتيشن (GPT Partlabel + Volume Label)', 'TAG="\${2:-GENIUS}"\nPART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nsgdisk -c "1:GENIUS_\${TAG}_$(date +%Y%m%d)" "$DEV" 2>/dev/null || true\nntfslabel "$PART" "GENIUS_\${TAG}" 2>/dev/null || exfatlabel "$PART" "GENIUS_\${TAG}" 2>/dev/null || true', 'linux'],
    ['82', 'brand_stamp_marker', 'كتابة ملف ضمان مخفي موقع باسم جينس للتحقق عند المرتجع', 'TAG="\${2:-GENIUS-001}"\nMNT="/mnt/genius_stamp"\nmkdir -p "$MNT"\nPART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nmount "$PART" "$MNT" && printf \'{"shop":"GENIUS","owner":"Eng. Ahmed Sherif","tag":"%s","date":"%s","serial":"%s"}\\n\' "$TAG" "$(date -I)" "$(lsblk -dn -o SERIAL "$DEV")" > "$MNT/.genius_warranty.json" && umount "$MNT"\necho "Stamped .genius_warranty.json"', 'linux'],
    ['83', 'brand_verify_return', 'فحص هل الهارد مباع فعلاً من محل جينس أم لا', 'PART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\necho "GPT Label:" && sgdisk -i 1 "$DEV" 2>/dev/null | grep -i "Partition name" || true\nMNT="/mnt/genius_chk"\nmkdir -p "$MNT"\nmount -o ro "$PART" "$MNT" 2>/dev/null && { [ -f "$MNT/.genius_warranty.json" ] && echo "VERIFIED GENIUS DRIVE:" && cat "$MNT/.genius_warranty.json" || echo "NOT STAMPED BY GENIUS"; umount "$MNT"; }', 'linux'],
    ['84', 'brand_win_stamp', 'Windows: تسمية القرص وبصمة ضمان جينس المخفية', 'param([string]$Letter="E", [string]$Tag="GENIUS-001")\nSet-Volume -DriveLetter $Letter -NewFileSystemLabel "GENIUS"\n$obj = @{ shop="GENIUS"; owner="Eng. Ahmed Sherif"; tag=$Tag; date=(Get-Date -Format "yyyy-MM-dd") } | ConvertTo-Json\n$path = "$($Letter):\\.genius_warranty.json"\nSet-Content -Path $path -Value $obj -Encoding UTF8\n(Get-Item $path).Attributes = "Hidden,ReadOnly"', 'windows'],
    ['85', 'qc_fio_4g_crc', 'اختبار جودة البيع: كتابة وقراءة 4GB مع تحقق CRC32C', 'fio --name=genius_qc4 --filename="$DEV" --rw=write --bs=1M --size=4G --direct=1 --verify=crc32c --do_verify=1', 'linux'],
    ['86', 'qc_fio_16g_stress', 'اختبار ضغط كامل 16GB قبل تسليم الهارد للعميل', 'fio --name=genius_qc16 --filename="$DEV" --rw=write --bs=1M --size=16G --direct=1 --verify=crc32c --do_verify=1', 'linux'],
    ['87', 'qc_speed_seq_write', 'قياس سرعة الكتابة المتسلسلة (2GB) لكشف بطء الفلاش', 'dd if=/dev/zero of="$DEV" bs=16M count=128 oflag=direct conv=fsync status=progress', 'linux'],
    ['88', 'qc_speed_seq_read', 'قياس سرعة القراءة المتسلسلة (2GB)', 'dd if="$DEV" of=/dev/null bs=16M count=128 iflag=direct status=progress', 'linux'],
    ['89', 'qc_persistence_verify', 'اختبار كتابة حقيقية بعد Sync لكشف القفل الوهمي', 'M="GENIUS_OK_$(date +%s)"\necho "$M" | dd of="$DEV" bs=512 count=1 oflag=direct conv=notrunc status=none && sync\nR=$(dd if="$DEV" bs=512 count=1 iflag=direct status=none | tr -cd "A-Za-z0-9_")\n[ "$R" = "$M" ] && echo "PASS: REAL WRITE OK" || echo "FAIL: WRITE NOT PERSISTED"', 'linux'],
    ['90', 'qc_final_cert', 'إصدار شهادة فحص نهائية للبيع مع حفظ SMART', 'S=$(lsblk -dn -o SERIAL "$DEV" | tr -cd "A-Za-z0-9_-")\nOUT="genius_CERT_\${S:-__ID__}_$(date +%Y%m%d).txt"\n{ echo "GENIUS LAB QC CERTIFICATE"; lsblk -o NAME,MODEL,SERIAL,SIZE "$DEV"; smartctl -H -A "$DEV"; } > "$OUT" 2>&1 || true\necho "Saved $OUT"', 'linux'],
  ] as const).map(([code, slug, titleAr, body, os]): MatrixTemplate => ({
    code,
    category: 'brand_qc',
    slug,
    titleAr,
    os,
    build: (f) =>
      os === 'windows'
        ? `# Genius Lab — ${f.label} | ${titleAr}\n${body}\n`
        : `#!/usr/bin/env bash\n# Genius Lab — ${f.label} | ${titleAr}\nDEV="\${1:?Usage: $0 /dev/sdX [TAG]}"\n${body.replace(/__ID__/g, f.id)}\n`,
  })),

  // ---- 8. EXTRA ADVANCED DIAGNOSTICS, RECOVERY & BATTERY TOOLS (10 -> total 100) ----
  ...([
    ['91', 'diag', 'smart_conveyance_test', 'اختبار النقل والصدمات (SMART Conveyance Self-Test)', 'smartctl -t conveyance "$DEV" 2>&1 || smartctl -t short "$DEV" 2>&1'],
    ['92', 'diag', 'nvme_list_subsys', 'عرض مسارات PCIe والـ Namespace وحالة الربط', 'nvme list 2>&1 || true; nvme list-subsys 2>&1 || true'],
    ['93', 'pass_fake', 'fake_f3_rw_check', 'فحص السعة الحقيقية غير المدمر (f3write / f3read)', 'MNT="\${2:?Pass mounted folder path on target drive}"\nf3write "$MNT" && f3read "$MNT"'],
    ['94', 'partition', 'gpt_backup_restore', 'نسخ احتياطي لجدول التقسيم GPT قبل أي تعديل خطير', 'OUT="gpt_backup_$(basename "$DEV")_$(date +%Y%m%d).bin"\nsgdisk --backup="$OUT" "$DEV" && echo "Saved $OUT"'],
    ['95', 'partition', 'ntfs_fix_mount', 'إصلاح سريع لنظام ملفات NTFS وفتح القفل Dirty Flag', 'PART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nntfsfix -d "$PART" 2>&1 || ntfsfix "$DEV" 2>&1'],
    ['96', 'rewrite', 'badblocks_ro_scan', 'فحص القطاعات التالفة بدون مسح (badblocks -sv)', 'badblocks -sv -b 4096 "$DEV"'],
    ['97', 'stabilize', 'hdd_apm_acoustic_max', 'إيقاف النوم التلقائي للهارد لمنع الفصل أثناء العمل', 'hdparm -B 254 -S 0 "$DEV" 2>&1 || true'],
    ['98', 'stabilize', 'usb_reset_bus', 'إعادة تنشيط منافذ USB وإزالة تعليق الهاردات الخارجية', 'lsusb; echo "Rebinding usb-storage..."; modprobe -r uas 2>/dev/null || true; udevadm trigger --subsystem-match=block'],
    ['99', 'recovery', 'exfat_fat_fsck', 'فحص وإصلاح نظام ملفات exFAT/FAT32 بدون فقدان ملفات', 'PART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo p1 || echo 1)"\nfsck.exfat -a "$PART" 2>&1 || fsck.vfat -a "$PART" 2>&1 || true'],
    ['100', 'brand_qc', 'battery_smbus_probe', 'فحص سريع لصحة بطارية اللابتوب وحافلة SMBus (0x0B)', 'upower -e | grep -i BAT | xargs -r upower -i; i2cdetect -l 2>/dev/null || true'],
  ] as const).map(([code, category, slug, titleAr, body]): MatrixTemplate => ({
    code,
    category,
    slug,
    titleAr,
    os: 'linux',
    build: (f) => `#!/usr/bin/env bash
# Genius Lab v3.2 — ${f.label} | ${titleAr}
# Note: ${f.vendorNote}
DEV="\${1:-/dev/sdb}"
${body}
`,
  })),
];

export const TOTAL_MATRIX_SCRIPTS = MATRIX_FAMILIES.length * MATRIX_TEMPLATES.length;

export function buildMatrixCatalog(
  familyFilter?: MatrixFamilyId | 'all',
  categoryFilter?: MatrixCategory | 'all',
): MatrixScriptItem[] {
  const result: MatrixScriptItem[] = [];
  let counter = 1;
  for (const family of MATRIX_FAMILIES) {
    if (familyFilter && familyFilter !== 'all' && family.id !== familyFilter) {
      counter += MATRIX_TEMPLATES.length;
      continue;
    }
    for (const tpl of MATRIX_TEMPLATES) {
      if (categoryFilter && categoryFilter !== 'all' && tpl.category !== categoryFilter) {
        counter += 1;
        continue;
      }
      const ext = tpl.os === 'windows' ? (tpl.slug.includes('diskpart') ? 'bat' : 'ps1') : 'sh';
      const filename = `${family.id}_${tpl.code}_${tpl.slug}.${ext}`;
      result.push({
        index: counter,
        filename,
        relPath: `scripts/matrix/${family.id}/${filename}`,
        familyId: family.id,
        familyLabel: family.shortLabel,
        category: tpl.category,
        os: tpl.os,
        title: `${family.shortLabel} — ${tpl.titleAr}`,
        content: tpl.build(family),
      });
      counter += 1;
    }
  }
  return result;
}
