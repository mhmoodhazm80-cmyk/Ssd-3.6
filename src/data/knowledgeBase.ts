import { FaultProfile, SampleLogPreset, SymptomOption } from '../types/ssd';

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    id: 'win_no_partition',
    label: 'يظهر في Disk Management ويرفض التقسيم أو التهيئة',
    hint: 'يقبل الاتصال لكن تفشل خطوة New Simple Volume أو Initialize',
    group: 'windows',
  },
  {
    id: 'win_io_error',
    label: 'خطأ I/O Device Error أو 0x8007045D / 0x800701B1',
    hint: 'فشل قراءة أو كتابة قطاع الصفر (Sector 0) أو GPT',
    group: 'windows',
  },
  {
    id: 'win_invisible_linux_sees',
    label: 'يظهر في تيرمنال Linux فقط ولا يظهر في Disk Management',
    hint: 'موجود في lsblk أو dmesg لكن ويندوز لا يبني له Drive',
    group: 'linux',
  },
  {
    id: 'linux_size_no_read',
    label: 'Linux يقرأ المساحة الكاملة لكن أي قراءة أو فورمات تفشل',
    hint: 'Buffer I/O error أو Input/output error عند dd أو fdisk',
    group: 'linux',
  },
  {
    id: 'read_only_lock',
    label: 'متحول إلى Read-Only / Write Protected',
    hint: 'يرفض المسح أو يبدو أنه يتمسح ثم تعود الملفات بعد إعادة التشغيل',
    group: 'firmware',
  },
  {
    id: 'satafirm_s11',
    label: 'الاسم تغير إلى SATAFIRM S11 أو PS3111',
    hint: 'انهيار فيرموير متحكم Phison S11 الشائع',
    group: 'firmware',
  },
  {
    id: 'rom_size_tiny',
    label: 'المساحة 0MB أو 20MB أو 128MB أو 1GB',
    hint: 'المتحكم داخل في وضع الأمان / ROM Safe Mode',
    group: 'firmware',
  },
  {
    id: 'security_frozen',
    label: 'الهارد Frozen أو مقفول بكلمة سر ATA Security',
    hint: 'يرفض أوامر Secure Erase في Linux / hdparm',
    group: 'linux',
  },
  {
    id: 'hpa_dco_shrunk',
    label: 'يقرأ مساحة أقل بكثير من المساحة الحقيقية',
    hint: 'مثلاً 240GB يظهر 120GB أو 33MB بسبب HPA/DCO',
    group: 'windows',
  },
  {
    id: 'crc_error',
    label: 'خطأ Cyclic Redundancy Check (CRC)',
    hint: 'قد يكون تلف كابل أو أطراف تلامس أو قطاعات حرجة',
    group: 'hardware',
  },
  {
    id: 'comreset_link',
    label: 'dmesg يعطي COMRESET failed أو link down',
    hint: 'تذبذب كهرباء أو لحام أو تعارض SATA link speed',
    group: 'linux',
  },
  {
    id: 'nvme_dead_ns',
    label: 'هارد NVMe لا يقبل التهيئة أو Namespace مفقود',
    hint: 'يظهر في lspci أو nvme list بدون قسم صالح',
    group: 'linux',
  },
  {
    id: 'usb_adapter',
    label: 'موصل عبر راك / كابل USB-to-SATA أو NVMe',
    hint: 'الأوامر المباشرة غالباً تُحجب بسبب جسر UAS/JMicron',
    group: 'hardware',
  },
  {
    id: 'severe_slow',
    label: 'بطء قاتل وتهنيج كامل عند الكتابة أو التقسيم',
    hint: 'تآكل ذاكرة SLC Cache أو حاجة إلى Sanitize كامل',
    group: 'hardware',
  },
  {
    id: 'bios_not_detected',
    label: 'ميت تماماً ولا يظهر لا في BIOS ولا في Linux',
    hint: 'يحتاج فحص طاقة أو قفل نقاط ROM Mode Jumper',
    group: 'firmware',
  },
  {
    id: 'bad_blocks',
    label: 'Bad Blocks كثيرة أو SMART Reallocated مرتفع',
    hint: 'نفاذ مساحة الاحتياط (Spare Area) في شرائح NAND',
    group: 'hardware',
  },
];

export const FAULT_PROFILES: FaultProfile[] = [
  {
    id: 'win-unpartitionable-io',
    code: '01',
    title: 'الهارد يظهر في Disk Management ويرفض التقسيم (Initialize / Partition Failure)',
    shortTitle: 'رفض التقسيم وتهيئة Disk Management',
    category: 'partition',
    interfaces: ['SATA', 'NVMe', 'USB'],
    severity: 'recoverable',
    summary:
      'النظام يتعرف على الهارد ووحدة التخزين، لكن إنشاء GPT/MBR أو تقسيمه يفشل بسبب تلف بقايا Partition Table أو حجز قطاع الصفر أو تعليق الـ Read-Only البرمجي أو رفض Windows cache للقطاعات الأخيرة.',
    symptoms: [
      'يظهر Unknown / Not Initialized أو Unallocated ويرفض New Simple Volume.',
      'DiskPart يفشل عند create partition primary أو يعطي خطأ I/O.',
      'بعد إعادة التشغيل يعود الهارد لنفس حالته السابقة.',
    ],
    symptomIds: ['win_no_partition', 'win_io_error'],
    rootCause:
      'بقايا جدول تقسيم GPT/MBR معطوب في أول 34 قطاع أو آخر 34 قطاع، أو تعليق ملف نظام قديم، أو حاجة لتجاوز كاش الويندوز والكتابة المباشرة على PhysicalDrive عبر Win32 IOCTL أو Linux.',
    verdict: 'غالباً قابل للإصلاح بنسبة عالية بالمسح المباشر (Zero Header/Tail) ثم إعادة البناء.',
    estimatedTime: '3 – 12 دقيقة',
    wipeNotice: 'جميع الطرق هنا ستمسح كل البيانات والبارتيشنات نهائياً لإرجاع الهارد زيرو.',
    recommendedEngine: 'win_c',
    signatureRules: [
      { pattern: '0x8007045d', label: 'رمز خطأ I/O ويندوز 0x8007045D', weight: 32 },
      { pattern: '0x800701b1', label: 'رمز فصل جهاز 0x800701B1', weight: 28 },
      { pattern: 'not initialized', label: 'Not Initialized', weight: 22 },
      { pattern: 'i/o device error', label: 'I/O Device Error', weight: 26 },
      { pattern: 'virtual disk service error', label: 'Virtual Disk Service Error', weight: 24 },
      { pattern: 'failed to clear disk attributes', label: 'فشل مسح خصائص DiskPart', weight: 22 },
      { pattern: 'cannot initialize', label: 'تعذر التهيئة', weight: 22 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تنظيف عنيف عبر DiskPart + PowerShell مع إلغاء Read-Only',
        environment: 'Windows Admin',
        aggressiveness: 'standard',
        duration: '1–2 دقيقة',
        whyItWorks:
          'يزيل سمات القفل على مستوى مدير الأقراص في ويندوز ويعيد تهيئة Disk ID بدون الاعتماد على واجهة Disk Management المحدودة.',
        commandLang: 'powershell',
        commands: `# شغّل PowerShell كمسؤول (استبدل 2 برقم الهارد الصحيح — لا تلمس 0 أبداً!)
Get-Disk | Format-Table Number, FriendlyName, SerialNumber, Size, PartitionStyle, IsReadOnly -AutoSize

$n = 2
Set-Disk -Number $n -IsReadOnly $false -ErrorAction SilentlyContinue
Set-Disk -Number $n -IsOffline $false -ErrorAction SilentlyContinue
Clear-Disk -Number $n -RemoveData -RemoveOEM -Confirm:$false
Initialize-Disk -Number $n -PartitionStyle GPT
New-Partition -DiskNumber $n -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "SSD_OK" -Confirm:$false`,
        expectedOutcome: 'يظهر بارتيشن NTFS جديد سليم وجاهز للقراءة والكتابة فوراً.',
        ifFails: 'انتقل للطريقة 2 (مسح خام مباشر من نواة ويندوز أو Linux لتجاوز طبقة VDS).',
      },
      {
        tier: 2,
        title: 'الكتابة الخام المباشرة على أول وآخر 64MB (Win32 IOCTL / C Engine)',
        environment: 'Windows C / IOCTL',
        aggressiveness: 'nuclear',
        duration: '1–3 دقائق',
        whyItWorks:
          'يتجاوز Virtual Disk Service وكاش نظام الملفات تماماً عبر فتح \\\\.\\PhysicalDriveN بـ FILE_FLAG_NO_BUFFERING، ويحذف نسخة GPT الأساسية في البداية والنسخة الاحتياطية في النهاية معاً.',
        commandLang: 'text',
        commands: `افتح تبويب "مولد المحرك" واختر: Windows Native C (Win32 IOCTL)
ثم جمّع الملف بأمر MinGW:
gcc -O2 -Wall genius_ssd_wiper.c -o genius_ssd_wiper.exe
وشغّله كمسؤول على رقم القرص المستهدف (مثال: PhysicalDrive2).`,
        expectedOutcome: 'يُصفّر أول وآخر قطاعات الهارد غصباً عن كاش ويندوز ويكسر GPT العالق.',
        ifFails: 'لو رجع Win32 Error 5/21/1117، الهارد عليه قفل متحكم أو BIOS: انتقل للطريقة 3 عبر Linux.',
      },
      {
        tier: 3,
        title: 'مسح جميع تواقيع التقسيم + TRIM/Discard قسري عبر Linux LiveUSB',
        environment: 'Linux LiveUSB',
        aggressiveness: 'nuclear',
        duration: '2–5 دقائق',
        whyItWorks:
          'نواة Linux تسمح بمسح توقيعات RAID/LVM/GPT/MBR حتى لو فشل نظام الملفات، وأمر blkdiscard يُفرّغ خلايا الفلاش من جدول الترجمة FTL فيعود الهارد زيرو بسرعة هائلة.',
        commandLang: 'bash',
        commands: `# استبدل /dev/sdX بالمسار الصحيح بعد التحقق بـ lsblk
DEV="/dev/sdX"
lsblk -o NAME,MODEL,SERIAL,SIZE,RO,TRAN "$DEV"

sudo umount \${DEV}?* 2>/dev/null || true
sudo wipefs -a -f "$DEV"
sudo sgdisk --zap-all "$DEV"
sudo dd if=/dev/zero of="$DEV" bs=1M count=64 oflag=direct status=progress
sudo blkdiscard -f -v "$DEV" || true
sudo blockdev --rereadpt "$DEV"
sudo parted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%`,
        expectedOutcome: 'إعادة قراءة جدول تقسيم جديد بدون أخطاء واختفاء كل بقايا العطل.',
        ifFails: 'لو blkdiscard أو dd توقف بأخطاء I/O متكررة فالعطل غالباً Read-Only Lock أو Firmware Panic — راجع العطل 02 أو 05.',
      },
      {
        tier: 4,
        title: 'تنفيذ Secure Erase / NVMe Sanitize لإعادة بناء جدول FTL',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '2–10 دقائق',
        whyItWorks:
          'عندما يفشل المسح العادي لأن المتحكم نفسه يرفض الكتابة على قطاعات تالفة منطقياً، يجبر Secure Erase / Sanitize المتحكم الداخلي على تفريغ كل الكتل وإعادة ترقيتها كجديد.',
        commandLang: 'bash',
        commands: `# لهاردات SATA:
sudo hdparm --user-master u --security-set-pass GENIUS /dev/sdX
sudo hdparm --user-master u --security-erase-enhanced GENIUS /dev/sdX

# لهاردات NVMe:
sudo nvme sanitize /dev/nvmeXn1 --sanact=2
sudo nvme format /dev/nvmeXn1 --ses=1 --force`,
        expectedOutcome: 'مسح عتادي كامل خلال ثوانٍ وعودة سرعة الهارد وقدرته على التقسيم.',
        ifFails: 'جرّب توصيل الهارد مباشرة بكابل SATA على البوردة (بدون راك USB) ثم أعد المحاولة، أو انتقل لتفليش الفيرموير (MPTool).',
      },
    ],
  },
  {
    id: 'phison-satafirm-s11',
    code: '02',
    title: 'انهيار فيرموير Phison PS3111-S11 (ظهور باسم SATAFIRM S11)',
    shortTitle: 'خطأ SATAFIRM S11 (Phison)',
    category: 'firmware',
    interfaces: ['SATA'],
    severity: 'critical',
    summary:
      'أشهر عطل في هاردات Kingston A400 و Patriot Burst و Gigabyte و PNY و Hikvision الاقتصادية. يتوقف الفيرموير في وضع الإنقاذ ويُظهر الاسم SATAFIRM S11 وغالباً يرفض أي فورمات أو كتابة.',
    symptoms: [
      'اسم الهارد في BIOS أو Linux يتحول إلى SATAFIRM S11.',
      'أحياناً يقرأ المساحة كاملة وأحياناً 20MB أو 0B.',
      'كل محاولات DiskPart أو dd تعطي خطأ I/O أو تعود كما كانت.',
    ],
    symptomIds: ['satafirm_s11', 'rom_size_tiny', 'read_only_lock'],
    rootCause:
      'تلف قطاع الفيرموير الداخلي (Service Area) في متحكم Phison PS3111-S11 بسبب انقطاع كهرباء مفاجئ أو امتلاء Bad Blocks في صفحة الفيرموير.',
    verdict: 'لا يُحل بأوامر ويندوز أو لينكس نهائياً! يُحل بإعادة شحن الفيرموير الصحيح (S11 Firmware Flasher) أو MPTool.',
    estimatedTime: '10 – 25 دقيقة',
    wipeNotice: 'تفليش الفيرموير يصفّر كل البيانات ويبني جدول FTL جديد تماماً.',
    recommendedEngine: 'win_ps',
    signatureRules: [
      { pattern: 'satafirm s11', label: 'توقيع SATAFIRM S11', weight: 65 },
      { pattern: 'satafirm', label: 'توقيع SATAFIRM', weight: 45 },
      { pattern: 'ps3111', label: 'متحكم PS3111', weight: 45 },
      { pattern: 'sbfm', label: 'بادئة فيرموير Phison SBFM', weight: 30 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تحديد نوع الفلاش NAND بدقة بأداة phison_flash_id',
        environment: 'Windows Admin',
        aggressiveness: 'firmware',
        duration: '2 دقيقة',
        whyItWorks:
          'نفس موديل الهارد قد يأتي بشريحة Toshiba أو Micron أو SK Hynix. شحن فيرموير لشريحة خاطئة يقتل الهارد أو يعطي سعة خاطئة.',
        commandLang: 'cmd',
        commands: `REM وصّل الهارد مباشرة على منفذ SATA (بدون راك USB)
REM شغّل الأداة كمسؤول واكتب رقم القرص أو اقرأ القائمة:
phison_flash_id.exe
REM سجّل هذه القيم من النتيجة:
REM 1) FW Version (مثال: SBFM61.3 / SBFK71F1)
REM 2) Flash ID (مثال: 98 3C 98 B3 76 72)
REM 3) Die/CE & Bank count`,
        expectedOutcome: 'استخراج رقم إصدار الفيرموير الدقيق ورمز شريحة الـ NAND Flash ID.',
        ifFails: 'لو لم يقرأه البرنامج مباشرة، افتح الهارد وفعّل وضع ROM Mode ثم أعد الفحص.',
      },
      {
        tier: 2,
        title: 'أداة الإصلاح المباشر S11 Flasher / repairS11 (حسب عائلة الفيرموير)',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '3–8 دقائق',
        whyItWorks:
          'يعيد بناء جدول الفيرموير السطحي ويكتب صورة FW مطابقة لنفس Flash ID، مما يخرج المتحكم فوراً من وضع SATAFIRM S11.',
        commandLang: 'text',
        commands: `الخطوات العملية في ورشة جينس:
1. وصّل الهارد على SATA Native بوضع AHCI (تأكد أن رقم القرص معروف).
2. اختر حزمة الفيرموير المطابقة للبادئة:
   - عائلة SBFMxx -> استخدم repairS11 أو S11 Flasher بإصدار SBFMxx المطابق
   - عائلة SBFKxx -> استخدم SBFKxx المطابق (غالباً لـ Kingston)
3. اضغط Run / Flash وانتظر حتى تظهر رسالة Success.
4. افصل الكهرباء عن الهارد 15 ثانية (Power Cycle ضروري) ثم أعد توصيله.`,
        expectedOutcome: 'عودة الاسم الحقيقي للهارد ومساحته الكاملة وقبوله GPT/NTFS بشكل طبيعي.',
        ifFails: 'إذا فشل بسبب عدم استجابة الفيرموير، نفّذ الطريقة 3 (ROM Mode Jumper + S11 MPTool).',
      },
      {
        tier: 3,
        title: 'تفعيل ROM Mode (قفل نقطتي التلامس) وإعادة التهيئة عبر Phison S11 MPTool',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '10–20 دقيقة',
        whyItWorks:
          'إجبار المتحكم على الإقلاع من الـ Boot ROM الداخلي يتجاوز الفيرموير التالف كلياً ويسمح لـ MPTool بإجراء Bad Block Scan وبناء فيرموير مصنعي نظيف.',
        commandLang: 'text',
        commands: `1. افصل الطاقة عن الهارد وافتح الغطاء بحرص.
2. حدد نقطتي ROM / Safe Mode بجانب شريحة PS3111 (غالباً JP1 أو نقطتين ذهبيتين غير ملحومتين).
3. وصّل كابل SATA + Power أثناء قفل النقطتين بملقط ESD لمدة 3 ثوانٍ، ثم ارفع الملقط.
4. يجب أن يظهر الهارد في MPTool / flash_id بحالة PS3111-S11 ROM (سعة ~20MB).
5. فعّل خيار Erase Bad Block / Reset Smart ثم ابدأ Flash.
6. أعد تشغيل الكهرباء (Power Cycle) ثم افحص الهارد بـ SMART + كتابة كاملة.`,
        expectedOutcome: 'إعادة إحياء الهارد من الصفر وفحص البلوكات التالفة وإزالتها.',
        ifFails: 'إذا فشل MPTool في تمرير Test/Sorting مع كثرة Bad Blocks، يُصنّف الهارد قطع غيار (Scrap).',
      },
    ],
  },
  {
    id: 'smi-rom-mode',
    code: '03',
    title: 'متحكم Silicon Motion عالق في وضع ROM (SM2258XT / SM2259XT)',
    shortTitle: 'وضع ROM في متحكمات SMI',
    category: 'firmware',
    interfaces: ['SATA'],
    severity: 'critical',
    summary:
      'يظهر الهارد باسم SM2258XT أو SM2259XT أو SM2246 أو SMI MODEL وبحجم 0MB أو 20MB أو 128MB أو 1GB. منتشر جداً في ADATA SU650/SU630 و Crucial BX500 و Lexar و TeamGroup والماركات الصينية.',
    symptoms: [
      'يظهر الموديل SM2258XT أو SM2259AB أو ROM في BIOS و Linux.',
      'السعة تظهر 0B أو 20MB أو 1GB بدلاً من 120/240/480GB.',
      'يرفض كل أوامر ويندوز ولينكس العادية.',
    ],
    symptomIds: ['rom_size_tiny'],
    rootCause:
      'سقوط المتحكم في وضع الإقلاع الآمن (ROM Mode) نتيجة تلف الفيرموير أو خطأ في ترجمة الـ FTL بعد فصل مفاجئ أو امتلاء قطاعات النظام.',
    verdict: 'لا تضيّع وقتك مع DiskPart! يحتاج أداة SMI MPTool المطابقة للمتحكم وشريحة الفلاش.',
    estimatedTime: '15 – 40 دقيقة',
    wipeNotice: 'عملية MPTool تفرمت الشرائح خام وتعيد بناء المصنع بالكامل.',
    recommendedEngine: 'win_ps',
    signatureRules: [
      { pattern: 'sm2258', label: 'متحكم Silicon Motion SM2258', weight: 55 },
      { pattern: 'sm2259', label: 'متحكم Silicon Motion SM2259', weight: 55 },
      { pattern: 'sm2246', label: 'متحكم Silicon Motion SM2246', weight: 50 },
      { pattern: 'sm2256', label: 'متحكم Silicon Motion SM2256', weight: 50 },
      { pattern: 'smi model', label: 'توقيع SMI MODEL', weight: 45 },
    ],
    methods: [
      {
        tier: 1,
        title: 'استخراج Flash ID عبر smi_flash_id',
        environment: 'Windows Admin',
        aggressiveness: 'firmware',
        duration: '2 دقيقة',
        whyItWorks:
          'أدوات SMI MPTool حساسة جداً لنوع شريحة الفلاش (Samsung / Micron / Intel / Hynix / Toshiba / YMTC) وبدون Flash ID ستختار الحزمة الخطأ.',
        commandLang: 'cmd',
        commands: `REM وصّل الهارد على SATA Native ثم شغّل الأداة كمسؤول:
smi_flash_id.exe
REM انسخ قيم: Controller Model + Flash ID + Firmware Version
REM إن لم يظهر في SATA، جرّب محول USB يعتمد على JMicron JMS578 (استثناء لبعض SMI MPTools).`,
        expectedOutcome: 'تحديد الموديل الدقيق مثل SM2259XT ورمز الشريحة مثل B16A / B27A / N18A / BiCS3.',
        ifFails: 'وصّل الهارد مع قفل نقطتي ROM Jumper على اللوحة ثم أعد تشغيل smi_flash_id.',
      },
      {
        tier: 2,
        title: 'إعادة التفليش عبر حزمة SMI MPTool المطابقة',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '12–30 دقيقة',
        whyItWorks:
          'تُعيد كتابة الـ Firmware وتجري مسح Pretest + ISP لإزالة البلوكات المعطلة وضبط السعة الرسمية للهارد.',
        commandLang: 'text',
        commands: `إعدادات SMI MPTool الأساسية:
1. كلمة مرور الإعدادات (Edit Config) في أغلب النسخ: 320 أو فراغ.
2. اضغط Auto Detect في خانة Flash Select وتأكد أن نوع الشريحة مطابق لـ smi_flash_id.
3. فعّل Auto Capacity أو اضبط السعة الحقيقية (مثلاً 240GB / 256GB).
4. في خانة Test Mode / Pretest اختر: Erase All Block / Scan Level 2 (للبيع النظيف).
5. اضغط Scan Drive ثم Start وانتظر علامة PASS الخضراء.
6. افصل الكهرباء 15 ثانية وأعد التوصيل وتأكد من السعة الحقيقية.`,
        expectedOutcome: 'ظهور علامة PASS وعودة الهارد بمساحته الكاملة كأنه جديد من المصنع.',
        ifFails: 'لو ظهر خطأ ISP Fail أو Too Many Bad Blocks، جرّب إصدار MPTool أحدث أو قلل السعة يدوياً (Over-Provisioning) أو استخدم Pretest Level 3.',
      },
      {
        tier: 3,
        title: 'حيلة إنقاذ البيانات/المساحة عند Bad Blocks عالية (تثبيت سعة أقل بأمان)',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '15–35 دقيقة',
        whyItWorks:
          'بعض هاردات 256GB/240GB بها داي أو بلوك واحد تالف فقط؛ خفض السعة في MPTool إلى 120GB/128GB يعزل المنطقة المعيبة تماماً.',
        commandLang: 'text',
        commands: `في Config داخل SMI MPTool:
- فعّل خيار Check Bad Block / Keep Original Bad Block
- اضبط Capacity Mode على Manual وأدخل سعة أقل خطوة (مثال: 240GB -> 120GB)
- أعد التشغيل واختبر الهارد بكتابة قراءة كاملة باستخدام H2testw / fio قبل عرضه للبيع.`,
        expectedOutcome: 'إنقاذ الهارد للاستخدام الموثوق بسعة أقل بدلاً من رميه.',
        ifFails: 'إذا تكرر السقوط بعد اختبار كتابة كامل (Full Write)، لا يُباع الهارد ويُحوّل إلى Scrap.',
      },
    ],
  },
  {
    id: 'linux-sees-win-blind',
    code: '04',
    title: 'يظهر في تيرمنال Linux فقط ولا يظهر في Disk Management على Windows',
    shortTitle: 'يظهر في Linux ومختفي في Windows',
    category: 'io',
    interfaces: ['SATA', 'NVMe', 'USB'],
    severity: 'recoverable',
    summary:
      'المشكلة التي ذكرتها تحديداً: تيرمنال Linux يعرض الجهاز في lsblk أو dmesg لكن Disk Management في ويندوز يتجاهله تماماً أو يتجمد عند فتحه.',
    symptoms: [
      'lsblk أو fdisk -l يعرض الهارد في Linux.',
      'Disk Management في Windows لا يعرض الهارد أو يبقى عالقاً في Connecting to Virtual Disk Service.',
      'أحياناً يكون حجم القطاع المنطقي 4Kn أو عليه توقيع RAID / Intel RST / Linux LVM / ZFS.',
    ],
    symptomIds: ['win_invisible_linux_sees', 'linux_size_no_read'],
    rootCause:
      'ويندوز يخفي الأقراص التي تحمل توقيعات غير مألوفة، أو حجم قطاع 4096-byte متعارض، أو التي تتأخر في الاستجابة لـ READ_CAPACITY/INQUIRY، أو المحجوبة بتعريف Intel RST/VMD، أو المقسّمة بـ Storage Spaces قديم.',
    verdict: 'نسبة نجاح ممتازة طالما الهارد يستجيب لـ smartctl أو dd أو nvme list في Linux.',
    estimatedTime: '5 – 15 دقيقة',
    wipeNotice: 'مسح الهارد بالكامل في Linux سيكسر أي توقيع RAID/VMD/LVM ليظهر في ويندوز فوراً.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'lsblk', label: 'مخرج lsblk في لينكس', weight: 15 },
      { pattern: 'storage spaces', label: 'تعارض Storage Spaces', weight: 28 },
      { pattern: 'lvm', label: 'توقيع Linux LVM', weight: 25 },
      { pattern: 'zfs', label: 'توقيع ZFS', weight: 25 },
      { pattern: '4096 logical', label: 'قطاع منطقي 4Kn', weight: 24 },
      { pattern: 'intel rst', label: 'تعارض Intel RST', weight: 22 },
      { pattern: 'sector size', label: 'عدم تطابق حجم القطاع', weight: 18 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تنظيف شامل لكل التواقيع في Linux وإعادة فرض قطاع 512e + GPT',
        environment: 'Linux LiveUSB',
        aggressiveness: 'nuclear',
        duration: '2–5 دقائق',
        whyItWorks:
          'Disk Management يتجاهل الهارد لو وجد بيانات Metadata قديمة لـ mdadm أو dmraid أو GPT فاسد؛ مسحها من أول وآخر الهارد يجعله يظهر كـ Unallocated جديد فوراً.',
        commandLang: 'bash',
        commands: `DEV="/dev/sdX"   # تأكد من الحرف الصحيح أولاً
sudo fdisk -l "$DEV"
sudo smartctl -i "$DEV"

# إزالة أي قفل DM / RAID / LVM
sudo dmsetup remove_all 2>/dev/null || true
sudo mdadm --zero-superblock "$DEV" 2>/dev/null || true
sudo wipefs -a -f "$DEV"
sudo sgdisk --zap-all "$DEV"

# مسح أول 100MB وآخر 10MB
sudo dd if=/dev/zero of="$DEV" bs=1M count=100 oflag=direct status=progress
SECS=$(sudo blockdev --getsz "$DEV")
SKIP=$(( (SECS / 2048) - 10 ))
if [ "$SKIP" -gt 100 ]; then
  sudo dd if=/dev/zero of="$DEV" bs=1M seek="$SKIP" count=10 oflag=direct status=progress
fi

sudo blockdev --rereadpt "$DEV"
sudo parted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%`,
        expectedOutcome: 'يظهر الهارد في Windows Disk Management كقرص سليم وجاهز.',
        ifFails: 'انتقل للطريقة 2 للتحقق من وضع NVMe/SATA أو تعريف التخزين.',
      },
      {
        tier: 2,
        title: 'فحص سريع لاستجابة الجهاز (Timeout / Hidden / Frozen) عبر Win32 / DiskPart',
        environment: 'Windows Admin',
        aggressiveness: 'strong',
        duration: '2 دقيقة',
        whyItWorks:
          'بعض الهاردات تكون ظاهرة في Device Manager ومخفية في Disk Management بسبب تعريف Intel VMD/RST أو لكونها Online=False أو Foreign/Offline.',
        commandLang: 'powershell',
        commands: `# فحص كل الأقراص بما فيها المخفية/التالفة
Get-PhysicalDisk | Format-Table DeviceId, FriendlyName, MediaType, BusType, HealthStatus, OperationalStatus, Size -AutoSize
Get-Disk | Format-Table Number, FriendlyName, OperationalStatus, IsOffline, IsReadOnly, PartitionStyle, Size -AutoSize

# إذا ظهر بدون رقم Drive Letter جرّب تحديث القرص:
Update-HostStorageCache
Rescan-Disk`,
        expectedOutcome: 'اكتشاف القرص ومعرفة هل هو Hidden/Offline أم لا يصل أصلاً لطبقة Storage.',
        ifFails: 'في BIOS غيّر SATA Mode من RAID/RST إلى AHCI وجرّب منفذ SATA آخر مباشرة بدون محوّل.',
      },
      {
        tier: 3,
        title: 'تهيئة عتادية للقطاع (NVMe LBAF 512 / SATA Secure Erase)',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '2–5 دقائق',
        whyItWorks:
          'لو كان الهارد مُفرمتاً بقطاع منطقي غريب مثل 520/528 بايت (هاردات سيرفرات) أو 4096 متعارض مع USB bridge، فلن يراه ويندوز أبداً إلا بعد تحويله إلى 512 بايت.',
        commandLang: 'bash',
        commands: `# لهاردات NVMe (التحقق من تنسيق القطاعات LBA Formats):
sudo nvme id-ns /dev/nvmeXn1 -H | grep -E "lbaf|in use"
# للتحويل إلى 512 بايت (غالباً lbaf=0):
sudo nvme format /dev/nvmeXn1 --lbaf=0 --ses=1 --force

# لهاردات SATA/SAS (لو حجم القطاع 520 بايت):
sudo sg_format --format --size=512 /dev/sdX`,
        expectedOutcome: 'تحويل القطاع إلى 512 بايت القياسي وظهور الهارد فوراً في ويندوز.',
        ifFails: 'إذا رفض الأداة بـ I/O Error مع قراءة الاسم فقط فالعطل في المتحكم أو كابل الطاقة — راجع العطل 03 و 11.',
      },
    ],
  },
  {
    id: 'linux-size-no-read',
    code: '05',
    title: 'Linux يقرأ المساحة الكاملة لكن لا يقرأ أي بيانات أو يرفض التهيئة',
    shortTitle: 'المساحة تظهر لكن القراءة/الكتابة تفشل',
    category: 'io',
    interfaces: ['SATA', 'NVMe'],
    severity: 'advanced',
    summary:
      'يعرض Linux السعة الصحيحة (مثلاً 240GB أو 512GB)، لكن أي أمر fdisk أو dd أو fsck يتوقف فوراً بأخطاء Input/output error أو Buffer I/O error على قطاع 0.',
    symptoms: [
      'lsblk يظهر السعة الصحيحة بالضبط.',
      'dd أو fdisk أو wipefs يعطي Buffer I/O error on dev sdX.',
      'dmesg ممتلئ برسائل failed command: READ FPDMA QUEUED أو Medium Error.',
    ],
    symptomIds: ['linux_size_no_read', 'win_io_error'],
    rootCause:
      'إما تلف جدول الترجمة FTL في الفيرموير (يسمح للـ Identify بالرد بالسعة لكن يعلق عند قراءة الـ NAND)، أو تعطيل قناة NAND، أو دخول الهارد في وضع قفل I/O بعد أخطاء طاقة متكررة.',
    verdict: 'اختبر أولاً هل السبب NCQ/Queueing أو تعليق الطاقة، ثم جرب Secure Erase، وإن فشل فالعطل Firmware/NAND.',
    estimatedTime: '5 – 20 دقيقة',
    wipeNotice: 'التصفير وإلغاء NCQ لا يحفظان أي بيانات — الهدف استعادة سلامة الهارد.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'buffer i/o error', label: 'خطأ Buffer I/O في نواة Linux', weight: 40 },
      { pattern: 'read fpdma queued', label: 'فشل أمر READ FPDMA QUEUED', weight: 38 },
      { pattern: 'write fpdma queued', label: 'فشل أمر WRITE FPDMA QUEUED', weight: 38 },
      { pattern: 'medium error', label: 'خطأ وسائط Medium Error', weight: 35 },
      { pattern: 'unrecovered read error', label: 'خطأ قراءة غير قابل للاسترداد', weight: 35 },
      { pattern: 'sense key: medium error', label: 'Sense Key Medium Error', weight: 34 },
      { pattern: 'input/output error', label: 'خطأ Input/output error', weight: 28 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تعطيل NCQ + إجبار رابط SATA 1.5/3Gbps ثم محاولة القراءة والمسح',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '2 دقيقة',
        whyItWorks:
          'بعض متحكمات SSD المنهكة تنهار عند استقبال أوامر متزامنة (Queue Depth 32). خفض عمق الطابور إلى 1 (تعطيل NCQ) يجعل الهارد يستجيب بما يكفي لتصفيره أو تنفيذ Secure Erase.',
        commandLang: 'bash',
        commands: `# استبدل sdX باسم الهارد
DEV="sdX"
echo 1 | sudo tee /sys/block/$DEV/device/queue_depth
# تعطيل إدارة الطاقة المتشددة لمنافذ SATA
echo max_performance | sudo tee /sys/class/scsi_host/host*/link_power_management_policy 2>/dev/null || true

# اختبار قراءة قطاع واحد مباشر فقط
sudo dd if=/dev/$DEV of=/dev/null bs=512 count=1 iflag=direct
# لو نجح، جرب تصفير أول 32MB فوراً
sudo dd if=/dev/zero of=/dev/$DEV bs=1M count=32 oflag=direct status=progress`,
        expectedOutcome: 'استجابة الهارد لقراءة/كتابة قطاع الصفر بعد تخفيف الضغط عن المتحكم.',
        ifFails: 'انتقل فوراً للطريقة 2 (تنفيذ Secure Erase / Sanitize).',
      },
      {
        tier: 2,
        title: 'إرسال أمر ATA Secure Erase / Enhanced Erase مباشرة بدون قراءة قطاع الصفر',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '2–8 دقائق',
        whyItWorks:
          'أمر Secure Erase لا يحتاج لقراءة البيانات التالفة الموجودة على الفلاش، بل يخبر المتحكم نفسه بمسح كامل الكتل داخلياً وتصفير خريطة FTL.',
        commandLang: 'bash',
        commands: `# تأكد أولاً أن الهارد غير Frozen:
sudo hdparm -I /dev/sdX | grep -iE "frozen|locked|erase|enabled"
# لو not frozen نفّذ:
sudo hdparm --user-master u --security-set-pass GENIUS /dev/sdX
sudo hdparm --user-master u --security-erase GENIUS /dev/sdX
# لو Enhanced مدعوم وهو الأفضل:
sudo hdparm --user-master u --security-erase-enhanced GENIUS /dev/sdX`,
        expectedOutcome: 'مسح الهارد كلياً رغم فشل dd و fdisk في القراءة.',
        ifFails: 'لو ظهر Input/output error عند --security-erase أيضاً، جرّب الطريقة 3 (إعادة بناء الفيرموير بـ MPTool).',
      },
      {
        tier: 3,
        title: 'إعادة شحن الفيرموير + فحص Bad Blocks عبر MPTool',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '15–40 دقيقة',
        whyItWorks:
          'عندما تتلف خريطة الـ FTL الداخلية نفسها أو يفشل مسح الصفحات التالفة، لا يمكن إصلاح الهارد إلا عبر أداة المصنع الخاصة بالمتحكم.',
        commandLang: 'text',
        commands: `1. افحص نوع المتحكم بـ smartctl / flash_id.
2. افتح تبويب "المتحكمات و MPTools" في البرنامج واختر الحزمة المطابقة.
3. وصّل الهارد في وضع ROM Mode إن لم يستجب مباشرة.
4. بعد التفليش اعمل Power Cycle ثم اختبار كتابة وقراءة 100% للتحقق من عدم تكرار Medium Error.`,
        expectedOutcome: 'تجاوز FTL التالف واستعادة الهارد للعمل أو عزله قطع غيار لو الشرائح ميتة.',
        ifFails: 'لو استمرت أخطاء Medium Error بعد التفليش، فشريحة NAND تالفة فيزيائياً ولا يُنصح ببيعه.',
      },
    ],
  },
  {
    id: 'read-only-critical',
    code: '06',
    title: 'الهارد مقفول وضع القراءة فقط (Read-Only / Critical Warning 0x08)',
    shortTitle: 'قفل القراءة فقط (Read-Only)',
    category: 'security',
    interfaces: ['SATA', 'NVMe'],
    severity: 'advanced',
    summary:
      'أخطر خدعة في هاردات SSD: يسمح لك بعمل Delete أو Format ظاهرياً أحياناً لكن بمجرد عمل Restart تعود كل الملفات كما كانت، أو يعطي Media is write protected.',
    symptoms: [
      'رسالة The media is write protected أو Read-only file system.',
      'تمسح الملفات وتعمل فورمات، لكن بعد إعادة التشغيل ترجع الملفات!',
      'في NVMe يظهر Critical Warning: 0x08 أو 0x04.',
    ],
    symptomIds: ['read_only_lock', 'win_no_partition'],
    rootCause:
      'له سببان مختلفان تماماً: (1) قفل برمجي بسيط من Windows/Linux Disk Attribute، أو (2) قفل حماية عتادي من الفيرموير نفسه عند نفاذ مساحة الاحتياط أو وصول عمر الشرائح للنهاية.',
    verdict: 'حدد أولاً هل هو قفل نظام (يُحل في دقيقة) أم قفل فيرموير عتادي (يحتاج Sanitize أو MPTool أو Scrap).',
    estimatedTime: '2 – 20 دقيقة',
    wipeNotice: 'تجربة الكتابة والتحقق بعد إعادة التوصيل (Power Cycle) ضرورية لإثبات فك القفل فعلياً.',
    recommendedEngine: 'win_ps',
    signatureRules: [
      { pattern: 'write protected', label: 'Media is write protected', weight: 40 },
      { pattern: 'read-only file system', label: 'Read-only file system', weight: 38 },
      { pattern: 'critical warning.*0x0?[489c]', isRegex: true, label: 'NVMe Critical Warning Read-Only', weight: 48 },
      { pattern: 'media has been placed in read only', label: 'وضع Read Only من متحكم NVMe', weight: 50 },
      { pattern: 'isreadonly.*true', isRegex: true, label: 'سمة IsReadOnly مفعلة', weight: 30 },
    ],
    methods: [
      {
        tier: 1,
        title: 'فك قفل السمة البرمجية (Windows + Linux)',
        environment: 'Windows Admin',
        aggressiveness: 'standard',
        duration: '1 دقيقة',
        whyItWorks:
          'يتأكد أولاً أن القفل ليس مجرد علم ReadOnly مضبوط داخل جدول Windows/Linux.',
        commandLang: 'powershell',
        commands: `# Windows PowerShell Admin (استبدل 2 برقم القرص):
Set-Disk -Number 2 -IsReadOnly $false
diskpart
# داخل diskpart:
# select disk 2
# attributes disk clear readonly
# detail disk   <-- تأكد أن Current Read-only State = No`,
        expectedOutcome: 'تحوّل Current Read-only State إلى No.',
        ifFails: 'لو قال Current Read-only State: Yes بينما Read-only: No، فالقفل عتادي من الفيرموير نفسه — انتقل للطريقة 2.',
      },
      {
        tier: 2,
        title: 'اختبار الحقيقة بالـ Power Cycle + Linux hdparm/blockdev',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '2 دقيقة',
        whyItWorks:
          'هاردات SSD المقفولة عتادياً أحياناً تخدع نظام التشغيل بقبول الكتابة في الـ RAM Cache. هذا الاختبار يكشف إن كان الهارد يكتب فعلاً في الفلاش أم لا.',
        commandLang: 'bash',
        commands: `DEV="/dev/sdX"
sudo blockdev --setrw "$DEV"
sudo smartctl -x "$DEV" | grep -iE "readonly|wear|reserve|realloc|critical|percentage|media"
# لو NVMe:
# sudo nvme smart-log /dev/nvmeXn1

# اكتب توقيع مميز في أول قطاع، افصل الكابل 5 ثوانٍ، أعد التوصيل واقرأه:
echo "GENIUS_TEST_$(date +%s)" | sudo dd of="$DEV" bs=512 count=1 oflag=direct conv=notrunc
# بعد الفصل وإعادة التوصيل نفّذ:
sudo dd if="$DEV" bs=512 count=1 iflag=direct | strings | head -n 5`,
        expectedOutcome: 'لو ظهر النص بعد الفصل وإعادة التوصيل فالهارد سليم للكتابة.',
        ifFails: 'لو اختفى النص أو رفضت الكتابة، فالقفل داخلي في الفيرموير — انتقل للطريقة 3.',
      },
      {
        tier: 3,
        title: 'كسر قفل الفيرموير بـ Secure Erase / Sanitize أو إعادة تفليش MPTool',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '10–30 دقيقة',
        whyItWorks:
          'بعض المتحكمات تدخل Read-Only بسبب خطأ FTL منطقي وتخرج منه فور Secure Erase أو تفليش MPTool مع تصفير عدادات الـ SMART.',
        commandLang: 'text',
        commands: `1. جرّب أولاً nvme sanitize / hdparm --security-erase-enhanced.
2. إن فشل (معظم حالات Critical Warning 0x08 في NVMe):
   - في هاردات SATA الاقتصادية (Phison/SMI/Realtek/Maxio): استخدم MPTool مع خيار Clear SMART / Erase All.
   - في هاردات Samsung/WD/Intel الأصلية لو Percentage Used >= 100% أو Available Spare = 0%:
     الهارد وصل نهاية عمره المصنعي وغالباً لا يوجد له MPTool عام.`,
        expectedOutcome: 'إما خروج الهارد للعمل الطبيعي أو إثبات أنه منتهي الصلاحية قبل بيعه للعملاء.',
        ifFails: 'ضع علامة Scrap على الهارد ولا تبعه أبداً حتى لو قرأ بياناته بشكل مؤقت.',
      },
    ],
  },
  {
    id: 'ata-security-frozen',
    code: '07',
    title: 'تجمّد أمني (ATA Security Frozen / Locked)',
    shortTitle: 'قفل أمان ATA Frozen',
    category: 'security',
    interfaces: ['SATA'],
    severity: 'recoverable',
    summary:
      'عند محاولة عمل Secure Erase في Linux يرد hdparm برسالة Security is frozen أو يرفض الأمر، وهذا ليس تلفاً في الهارد بل حماية قياسية يضعها BIOS أثناء الإقلاع.',
    symptoms: [
      'hdparm -I يُظهر الكلمة frozen (بدون كلمة not).',
      'أوامر --security-erase تفشل فوراً.',
      'أحياناً يكون Locked بكلمة سر قديمة من لاب توب HP/Dell/Lenovo.',
    ],
    symptomIds: ['security_frozen'],
    rootCause:
      'الـ BIOS يرسل أمر SECURITY FREEZE LOCK أثناء إقلاع الجهاز لمنع البرامج من وضع كلمة سر على الهارد. وبعض أجهزة اللابتوب تضع كلمة سر تلقائية.',
    verdict: 'أسهل مشكلة في الفك! تُحل بـ Sleep/Suspend سريع أو Hot-Unplug كهرباء.',
    estimatedTime: '2 – 5 دقائق',
    wipeNotice: 'فك التجميد وتنفيذ Secure Erase يمسح الهارد كلياً في ثوانٍ.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: '\\bfrozen\\b', isRegex: true, label: 'حالة ATA Frozen', weight: 42 },
      { pattern: 'security is frozen', label: 'Security is frozen', weight: 48 },
      { pattern: '\\blocked\\b', isRegex: true, label: 'حالة ATA Locked', weight: 32 },
      { pattern: 'security_erase', label: 'أمر Security Erase', weight: 20 },
    ],
    methods: [
      {
        tier: 1,
        title: 'إزالة التجميد عبر وضع السكون (Linux Suspend) ثم Secure Erase',
        environment: 'Linux LiveUSB',
        aggressiveness: 'standard',
        duration: '2 دقيقة',
        whyItWorks:
          'أثناء دخول الكمبيوتر وضع Sleep وإيقاظه، تُفصل طاقة الهارد لحظياً ويستعيد الجهاز الاتصال بدون إرسال أمر BIOS Freeze مجدداً.',
        commandLang: 'bash',
        commands: `# 1. تأكد من الحالة:
sudo hdparm -I /dev/sdX | grep -i frozen

# 2. ادخل سكون لمدة 5 ثوانٍ ثم أيقظ الجهاز:
sudo systemctl suspend

# 3. بعد الإيقاظ تأكد أن الكلمة صارت (not frozen):
sudo hdparm -I /dev/sdX | grep -i frozen

# 4. نفّذ المسح العتادي الفوري:
sudo hdparm --user-master u --security-set-pass GENIUS /dev/sdX
sudo hdparm --user-master u --security-erase-enhanced GENIUS /dev/sdX`,
        expectedOutcome: 'تحوّل frozen إلى not frozen وإتمام Secure Erase في ثوانٍ.',
        ifFails: 'انتقل للطريقة 2 (فصل كابل الطاقة Hot-Plug على بوردة ديسكتوب).',
      },
      {
        tier: 2,
        title: 'فك التجميد بفصل وتوصيل كابل طاقة SATA (Hot-Unplug / Re-plug)',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '2 دقيقة',
        whyItWorks:
          'على كمبيوتر الورشة المكتبي مع تفعيل AHCI Hot-Plug في BIOS، فصل كابل الطاقة (الباور فقط مع بقاء البيانات) لثوانٍ يصفر حالة Frozen فوراً.',
        commandLang: 'bash',
        commands: `# 1. افصل كابل طاقة SATA عن الهارد المستهدف فقط (لا تفصل هارد النظام!)
# 2. انتظر 5 ثوانٍ ثم أعد توصيله.
# 3. أعد مسح منفذ SATA من Linux:
for h in /sys/class/scsi_host/host*/scan; do echo "- - -" | sudo tee "$h"; done
sudo hdparm -I /dev/sdX | grep -iE "frozen|locked"`,
        expectedOutcome: 'ظهور not frozen فوراً.',
        ifFails: 'إذا كان locked بكلمة سر لاب توب قديمة، جرّب الطريقة 3 (كلمات سر Master الشائعة أو Factory PSID).',
      },
      {
        tier: 3,
        title: 'فك الهارد المقفول بكلمة سر قديمة (Master Password / PSID Revert)',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '3–5 دقائق',
        whyItWorks:
          'هاردات SED/TCG Opal التي بها ملصق PSID على الغطاء تُصفر فوراً بـ sedutil-cli، أما ATA Locked فتستجيب أحياناً لكلمة سر المصنع الافتراضية.',
        commandLang: 'bash',
        commands: `# لهاردات عليها كود PSID مطبوع على الملصق (مثل Samsung/Crucial/WD/Kingston):
sudo sedutil-cli --yesIreallywanttoERASEALLmydatausingthePSID <PSID_CODE> /dev/sdX

# أو تجربة كلمات سر Master الافتراضية لعمل Security Erase فقط:
# (بدون الحاجة لمعرفة كلمة سر المستخدم!)
sudo hdparm --user-master m --security-erase "NULL" /dev/sdX
# بدائل شائعة لكلمة سر Master حسب الشركة: "WDWDC..." / "Seagate" / "Crucial" / " "`,
        expectedOutcome: 'مسح الهارد بالكامل وإلغاء كلمة السر القديمة نهائياً.',
        ifFails: 'إذا فشل PSID و Master Password معاً (محاولات عداد منتهية)، يحتاج الهارد MPTool.',
      },
    ],
  },
  {
    id: 'hpa-dco-shrunk',
    code: '08',
    title: 'مساحة مخفية مقصوصة (HPA / DCO Locked)',
    shortTitle: 'سعة ناقصة (HPA / DCO)',
    category: 'security',
    interfaces: ['SATA'],
    severity: 'recoverable',
    summary:
      'هارد 240GB يظهر 120GB أو 33MB، أو هارد 512GB يظهر 160GB في Windows و Linux معاً بسبب حد مخفي في إعدادات الهارد نفسها.',
    symptoms: [
      'المساحة المعلنة على الملصق أكبر بكثير من السعة في BIOS.',
      'حذف كل البارتيشنات لا يعيد المساحة الأصلية.',
    ],
    symptomIds: ['hpa_dco_shrunk'],
    rootCause:
      'تفعيل Host Protected Area (HPA) أو Device Configuration Overlay (DCO) من برنامج استنساخ قديم أو جهاز DVR/لاب توب شركة.',
    verdict: 'قابل للاستعادة 100% في دقيقتين بأمر واحد عبر hdparm أو Victoria.',
    estimatedTime: '2 – 4 دقائق',
    wipeNotice: 'إزالة HPA/DCO تفتح كامل المساحة المصنعية ثم نعمل GPT نظيف.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'hpa is enabled', label: 'تفعيل HPA', weight: 45 },
      { pattern: 'dco', label: 'ذكر DCO في السجل', weight: 32 },
      { pattern: 'max sectors', label: 'فرق في Max Sectors', weight: 28 },
    ],
    methods: [
      {
        tier: 1,
        title: 'استرجاع كامل القطاعات الحقيقية عبر hdparm -N',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '1 دقيقة',
        whyItWorks:
          'يعيد تعيين عدد القطاعات المتاح (Host Max Sectors) إلى الحد المصنعي الأقصى (Native Max Sectors).',
        commandLang: 'bash',
        commands: `DEV="/dev/sdX"
# اعرض القيمة الحالية مقابل القيمة الأصلية (مثال: 234441648/468862128)
sudo hdparm -N "$DEV"

# استبدل <NATIVE_MAX> بالرقم الأكبر بعد العلامة /
sudo hdparm -N p<NATIVE_MAX> "$DEV"

# أعد قراءة الجدول
sudo blockdev --rereadpt "$DEV"
lsblk "$DEV"`,
        expectedOutcome: 'عودة السعة الكاملة الأصلية للهارد بشكل دائم (الحرف p يعني permanent).',
        ifFails: 'لو قال frozen أو لم تتغير القيمة، أزل التجميد (Sleep/Hotplug) ثم جرب إزالة DCO في الطريقة 2.',
      },
      {
        tier: 2,
        title: 'استعادة إعدادات المصنع عبر dco-restore في Linux أو Victoria على Windows',
        environment: 'Windows Admin',
        aggressiveness: 'firmware',
        duration: '3 دقائق',
        whyItWorks:
          'بعض الأنظمة تقفل المساحة على مستوى DCO الأعمق من HPA، والذي يتطلب أمر DEVICE CONFIGURATION RESTORE.',
        commandLang: 'bash',
        commands: `# على Linux:
sudo hdparm --yes-i-know-what-i-am-doing --dco-restore /dev/sdX
# على Windows:
# افتح برنامج Victoria 5.37 -> اختر الهارد -> Service -> Restore Max LBA / Reset DCO`,
        expectedOutcome: 'تحرير كل مساحة الهارد المصنعية المخفية.',
        ifFails: 'لو بقيت السعة 20MB أو 1GB فهذه ليست HPA بل وضع ROM Mode (راجع العطل 03).',
      },
    ],
  },
  {
    id: 'nvme-namespace-corrupt',
    code: '09',
    title: 'هارد NVMe لا يظهر كقرص أو Namespace تالف',
    shortTitle: 'تعطل NVMe Namespace / Controller',
    category: 'firmware',
    interfaces: ['NVMe'],
    severity: 'advanced',
    summary:
      'يظهر الهارد في lspci أو Device Manager كمتحكم NVMe لكن لا يوجد /dev/nvme0n1 صالح أو يفشل عند التهيئة والتقسيم.',
    symptoms: [
      'أمر lspci يرى الهارد لكن nvme list لا يظهر سعة صحيحة.',
      'فشل فورمات NVMe أو ظهور Size = 0B.',
      'رسائل NVMe controller is reset أو I/O timeout.',
    ],
    symptomIds: ['nvme_dead_ns', 'rom_size_tiny'],
    rootCause:
      'تلف جدول الـ Namespace أو عطل في بنية الـ Metadata، أو حاجة لتمرير أمر nvme sanitize / format بمستوى المتحكم، أو وضع حماية الطاقة APST.',
    verdict: 'نسبة إنقاذ جيدة عبر nvme-cli من Linux بشرط ألا يكون المتحكم في ROM Mode.',
    estimatedTime: '3 – 15 دقيقة',
    wipeNotice: 'أوامر nvme format و sanitize ستمسح الهارد تماماً على مستوى العتاد.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'nvme.*reset', isRegex: true, label: 'إعادة تعيين متحكم NVMe', weight: 36 },
      { pattern: 'nvme.*timeout', isRegex: true, label: 'مهلة انتهت NVMe Timeout', weight: 38 },
      { pattern: 'namespace', label: 'خلل في NVMe Namespace', weight: 34 },
      { pattern: 'controller is dead', label: 'NVMe Controller is dead', weight: 52 },
      { pattern: 'invalid namespace', label: 'Invalid Namespace', weight: 42 },
    ],
    methods: [
      {
        tier: 1,
        title: 'فحص المتحكم وإلغاء وضع توفير الطاقة APST في نواة Linux',
        environment: 'Linux LiveUSB',
        aggressiveness: 'standard',
        duration: '2 دقيقة',
        whyItWorks:
          'عديد من هاردات NVMe الصينية والاقتصادية (مثل Maxio/Realtek/Silicon Motion) تفقد الاتصال بسبب APST؛ تعطيله يستعيد الاستقرار فوراً.',
        commandLang: 'bash',
        commands: `# عند إقلاع Linux LiveUSB أضف للـ Kernel parameter:
# nvme_core.default_ps_max_latency_us=0
sudo nvme list
sudo nvme id-ctrl /dev/nvme0 | grep -iE "mn|fr|tnvmcap|oacs|sanicap"
sudo nvme smart-log /dev/nvme0`,
        expectedOutcome: 'ثبات ظهور الهارد وقراءة السعة الكلية TNVMCAP وإمكانيات Sanitize.',
        ifFails: 'انتقل للطريقة 2 (تنفيذ Sanitize + Format + إعادة إنشاء Namespace).',
      },
      {
        tier: 2,
        title: 'مسح عتادي شامل عبر nvme sanitize و nvme format',
        environment: 'Linux LiveUSB',
        aggressiveness: 'nuclear',
        duration: '2–6 دقائق',
        whyItWorks:
          'يعيد بناء جدول الفلاش الداخلي ويحرر الكتل العالقة ويعيد تنسيق LBA Format إلى 512 بايت القياسي.',
        commandLang: 'bash',
        commands: `DEV="/dev/nvme0n1"
CTRL="/dev/nvme0"

# 1. مسح Block Erase (الأفضل للـ SSD)
sudo nvme sanitize "$CTRL" --sanact=2
sleep 3
sudo nvme sanitize-log "$CTRL"

# 2. فورمات عتادي وإلغاء التشفير مع قطاع 512
sudo nvme format "$DEV" --lbaf=0 --ses=1 --force

# 3. إن لم يظهر القسم:
sudo nvme reset "$CTRL"
lsblk "$DEV"`,
        expectedOutcome: 'إعادة الهارد للحياة بحالة المصنع واستعداده للـ GPT.',
        ifFails: 'لو nvme list فارغ بينما lspci يرى المتحكم، جرب الطريقة 3 (إعادة بناء Namespace).',
      },
      {
        tier: 3,
        title: 'إعادة إنشاء وتوصيل Namespace (لمتحكمات تدعم Namespace Management)',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '3 دقائق',
        whyItWorks:
          'إذا تم حذف Namespace 1 عن طريق الخطأ أو فسد، لا ترى الأنظمة أي سعة رغم سلامة المتحكم والفلاش.',
        commandLang: 'bash',
        commands: `CTRL="/dev/nvme0"
sudo nvme list-ns "$CTRL" --all
# استخرج أقصى سعة متاحة بالبايت واقسمها على 512 للحصول على عدد القطاعات
sudo nvme id-ctrl "$CTRL" | grep -i tnvmcap
# مثال (عدّل رقم القطاعات حسب الهارد):
sudo nvme create-ns "$CTRL" -s <SECTORS> -c <SECTORS> -f 0 -d 0 -m 0
sudo nvme attach-ns "$CTRL" -n 1 -c 0
sudo nvme reset "$CTRL"`,
        expectedOutcome: 'ظهور /dev/nvme0n1 بسعته الأصلية الكاملة.',
        ifFails: 'استخدم أداة Flash ID (maxio_nvme_fid / rtl_nvme_flash_id / smi_nvme_flash_id) وفكّر في MPTool.',
      },
    ],
  },
  {
    id: 'comreset-link-down',
    code: '10',
    title: 'أخطاء اتصال SATA (COMRESET failed / link down / hard resetting link)',
    shortTitle: 'انقطاع اتصال SATA / COMRESET',
    category: 'hardware',
    interfaces: ['SATA'],
    severity: 'advanced',
    summary:
      'يعطي dmesg سيل من رسائل COMRESET failed (errno=-16 أو -32) و hard resetting link ثم يسقط الهارد من القائمة أو يتأخر الإقلاع دقائق.',
    symptoms: [
      'dmesg ممتلئ بـ COMRESET failed أو SATA link down.',
      'الهارد يظهر أحياناً ويختفي أحياناً عند التحميل.',
      'أحياناً يفشل التقسيم في منتصف العملية.',
    ],
    symptomIds: ['comreset_link'],
    rootCause:
      'إما تلف كابل SATA أو ضعف تغذية 5V/3.3V من مزود الطاقة/الراك، أو أكسدة سنون الموصل، أو عطل كهربائي في مكثفات/منظمات الجهد داخل الهارد، أو انهيار فيرموير أثناء الرد.',
    verdict: 'ابدأ دائماً بعزل الكابل ومنفذ البوردة وخفض سرعة SATA قبل الحكم على الهارد.',
    estimatedTime: '5 – 10 دقائق',
    wipeNotice: 'بعد تثبيت الاتصال، نفّذ مسح صفر كامل لاختبار الثبات تحت الضغط.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'comreset failed', label: 'COMRESET failed', weight: 48 },
      { pattern: 'hard resetting link', label: 'Hard resetting link', weight: 40 },
      { pattern: 'sata link down', label: 'SATA link down', weight: 42 },
      { pattern: 'softreset failed', label: 'Softreset failed', weight: 38 },
      { pattern: 'errno=-16', label: 'رمز نواة errno=-16 (Busy)', weight: 28 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تنظيف التلامس + تغيير كابل البيانات ومخرج الطاقة (بدون تحويلات)',
        environment: 'Hardware / MPTool',
        aggressiveness: 'standard',
        duration: '2 دقيقة',
        whyItWorks:
          'أكثر من 40% من أخطاء COMRESET في ورش الصيانة سببها كابل SATA رديء أو سنون نحاسية مؤكسدة أو راك USB ضعيف الأمبير.',
        commandLang: 'text',
        commands: `1. نظف سنون SATA الذهبية للهارد بممحاة نظيفة أو كحول أيزوبروبيل 99%.
2. وصّل كابل SATA قصير جديد مباشرة على المنفذ الأول/الثاني في الماذربورد.
3. وصّل كابل باور مباشرة من الـ PSU (تجنب وصلات Molex-to-SATA الرخيصة!).
4. تأكد في dmesg بعد الإقلاع أن الأخطاء توقفت.`,
        expectedOutcome: 'استقرار الرابط وتعرف فوري على الهارد بسرعة 6.0 Gbps.',
        ifFails: 'انتقل للطريقة 2 (إجبار Linux على سرعة 1.5Gbps أو 3.0Gbps).',
      },
      {
        tier: 2,
        title: 'إجبار منفذ SATA على سرعة 1.5Gbps عبر Linux Kernel (libata.force)',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '3 دقائق',
        whyItWorks:
          'بعض هاردات SSD بها ضعف طفيف في خط الإشارة فلا تثبت على 6Gbps لكنها تستقر تماماً على 1.5Gbps لإجراء التشخيص والتصفير.',
        commandLang: 'bash',
        commands: `# عند إقلاع Linux LiveUSB أضف للـ boot line:
# libata.force=1.5Gbps
# أو لمنفذ محدد فقط (مثلاً ata3):
# libata.force=3:1.5Gbps,3:noncq

# بعد الإقلاع راقب النتيجة:
sudo dmesg | grep -iE "ata|sata|comreset|sd[a-z]" | tail -n 30`,
        expectedOutcome: 'هبوط سرعة الرابط لـ 1.5Gbps واستقرار الهارد بدون سقوط.',
        ifFails: 'افحص البوردة الداخلية للهارد بحثاً عن مكثف SMD محترق أو منظم جهد ساخن جداً (Short Circuit).',
      },
    ],
  },
  {
    id: 'usb-bridge-passthrough',
    code: '11',
    title: 'تعارض محوّل USB-to-SATA أو USB-to-NVMe (UAS / SAT Crash)',
    shortTitle: 'مشاكل راك وكابل USB',
    category: 'io',
    interfaces: ['USB', 'SATA', 'NVMe'],
    severity: 'recoverable',
    summary:
      'استخدام راك أو أدابتر USB رديء يفسد أوامر التقسيم والـ SMART ويقطع عملية التصفير في منتصفها ويجعل أوامر hdparm و MPTools تفشل تماماً.',
    symptoms: [
      'يعطي smartctl خطأ Unknown USB bridge أو يحتاج -d sat.',
      'أمر hdparm --security-erase أو nvme sanitize يفشل أو يُحجب.',
      'الهارد يفصل ويرجع فجأة أثناء النسخ أو التهيئة.',
    ],
    symptomIds: ['usb_adapter', 'win_io_error'],
    rootCause:
      'شرائح الجسور (JMicron / ASMedia / Realtek RTL9210 / Norelsys) تعطل تمرير أوامر ATA/NVMe الخام وتفعّل UAS الذي يعلّق مع الهاردات المعيبة.',
    verdict: 'للفحص العميق والـ 160 هارد في ورشتك: جهّز جهاز ديسكتوب بتوصيل SATA و M.2 NVMe مباشر!',
    estimatedTime: '2 – 5 دقائق',
    wipeNotice: 'تغيير التوصيل يضمن أن أوامر التصفير والتفليش تصل للمتحكم مباشرة.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'uas', label: 'تعريف USB UAS', weight: 28 },
      { pattern: 'unknown usb bridge', label: 'جسر USB غير مدعوم', weight: 42 },
      { pattern: 'jmicron', label: 'جسر JMicron USB', weight: 26 },
      { pattern: 'asmedia', label: 'جسر ASMedia', weight: 22 },
      { pattern: 'rtl9210', label: 'جسر NVMe-USB RTL9210', weight: 26 },
      { pattern: 'usb-storage', label: 'تعريف usb-storage', weight: 22 },
    ],
    methods: [
      {
        tier: 1,
        title: 'إجبار smartctl على التمرير المباشر (SAT / NVMe) لمعرفة حالة الهارد',
        environment: 'Linux LiveUSB',
        aggressiveness: 'standard',
        duration: '1 دقيقة',
        whyItWorks:
          'يتجاوز التخمين التلقائي لـ smartctl ويرسل أوامر قراءة SMART داخل حزمة SCSI Pass-through.',
        commandLang: 'bash',
        commands: `# لهاردات SATA عبر USB:
sudo smartctl -d sat -x /dev/sdX
# لهاردات NVMe عبر جسر Realtek/JMicron:
sudo smartctl -d sntrealtek -x /dev/sdX
sudo smartctl -d sntjmicron -x /dev/sdX
sudo smartctl -d sntasmedia -x /dev/sdX`,
        expectedOutcome: 'قراءة بيانات الفيرموير والأخطاء الحقيقية خلف راك الـ USB.',
        ifFails: 'تخلص من الـ USB فوراً ووصّل الهارد على منفذ SATA/M.2 مباشر في اللوحة الأم.',
      },
      {
        tier: 2,
        title: 'تعطيل UAS مؤقتاً لوقف تجميد الهاردات المعيبة على USB',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '2 دقيقة',
        whyItWorks:
          'يعيد الجهاز لوضع usb-storage الأبطأ لكن الأكثر استقراراً بكثير عند مسح الهاردات المعيبة.',
        commandLang: 'bash',
        commands: `# 1. اعرف Vendor:Product للراك عبر lsusb (مثال 152d:0578)
lsusb
# 2. أضف quirk=u لإيقاف UAS عند التحميل:
echo "options usb-storage quirks=152d:0578:u" | sudo tee /etc/modprobe.d/disable-uas.conf
# ثم أعد توصيل كابل USB أو أعد التشغيل`,
        expectedOutcome: 'ثبات الاتصال وإتمام المسح والتقسيم بدون انقطاع مفاجئ.',
        ifFails: 'الأفضل دائماً في ورش الصيانة استخدام PCIe-to-M.2 و SATA Hot-Swap Bay مباشر.',
      },
    ],
  },
  {
    id: 'crc-cable-interface',
    code: '12',
    title: 'خطأ Cyclic Redundancy Check (CRC) في Windows أو SMART C7',
    shortTitle: 'خطأ CRC (واجهة البيانات)',
    category: 'io',
    interfaces: ['SATA', 'USB'],
    severity: 'recoverable',
    summary:
      'يرفض ويندوز تهيئة الهارد أو نسخ الملفات ويعطي Data error (cyclic redundancy check)، بينما يرتفع عداد UDMA_CRC_Error_Count (0xC7).',
    symptoms: [
      'رسالة Data error (cyclic redundancy check) في Windows.',
      'ارتفاع عداد SMART ID 199 (C7 UDMA_CRC_Error_Count).',
    ],
    symptomIds: ['crc_error', 'win_no_partition'],
    rootCause:
      'أكثر من 60% من المرات يكون خطأ نقل بيانات بسبب كابل/منفذ/أكسدة، و40% يكون قطاعات تالفة حقيقية لا تستطيع الـ ECC تصحيحها (تظهر مع ارتفاع Uncorrectable Errors C5/C6/05).',
    verdict: 'فرّق بين CRC (مشكلة كابل) و Uncorrectable/Reallocated (مشكلة NAND) قبل أي قرار بيع.',
    estimatedTime: '3 – 10 دقائق',
    wipeNotice: 'بعد تغيير الكابل، يجب تصفير القطاع الأول وإجراء اختبار قراءة كامل.',
    recommendedEngine: 'win_c',
    signatureRules: [
      { pattern: 'cyclic redundancy', label: 'Cyclic Redundancy Check', weight: 46 },
      { pattern: 'udma_crc_error_count', label: 'عداد SMART C7 CRC', weight: 38 },
      { pattern: '0x80070017', label: 'خطأ ويندوز CRC 0x80070017', weight: 44 },
      { pattern: 'icrc', label: 'خطأ واجهة SATA ICRC', weight: 36 },
    ],
    methods: [
      {
        tier: 1,
        title: 'مقارنة عداد C7 قبل وبعد تبديل الكابل',
        environment: 'Linux LiveUSB',
        aggressiveness: 'standard',
        duration: '3 دقائق',
        whyItWorks:
          'عداد C7 لا يعود للصفر أبداً حتى لو أصلحت الكابل؛ العبرة هل يثبت الرقم أم يزيد مع التشغيل.',
        commandLang: 'bash',
        commands: `sudo smartctl -A /dev/sdX | grep -iE "Reallocated|Pending|Uncorrectable|CRC|Wear|Reserve"
# بدّل الكابل ومنفذ البوردة، ثم شغّل مسح أول 100MB وأعد الفحص:
sudo dd if=/dev/zero of=/dev/sdX bs=1M count=100 oflag=direct status=progress
sudo smartctl -A /dev/sdX | grep -iE "CRC|Uncorrectable"`,
        expectedOutcome: 'لو ثبت رقم C7 والكتابة تمت بنجاح فالـ SSD سليم تماماً والكابل السابق كان السبب.',
        ifFails: 'لو زاد رقم Uncorrectable أو توقفت الكتابة بـ I/O Error فالشرائح بها تلف حقيقي.',
      },
      {
        tier: 2,
        title: 'تصفير شامل من نواة Windows عبر C/IOCTL أو Linux',
        environment: 'Windows C / IOCTL',
        aggressiveness: 'nuclear',
        duration: '3–6 دقائق',
        whyItWorks:
          'يفرض إعادة كتابة القطاعات الملوثة بتواقيع CRC خاطئة حتى يتجدد ترميز ECC داخل المتحكم.',
        commandLang: 'bash',
        commands: `# من Linux (بعد التأكد من ثبات الكابل):
sudo blkdiscard -f /dev/sdX || sudo dd if=/dev/zero of=/dev/sdX bs=4M status=progress oflag=direct
sudo parted -s /dev/sdX mklabel gpt mkpart primary ntfs 1MiB 100%`,
        expectedOutcome: 'زوال رسالة CRC تماماً بعد إعادة التقسيم.',
        ifFails: 'إذا عاد خطأ CRC في نفس القطاع بعد التصفير، افحص الهارد بـ Victoria/badblocks لتأكيد Scrap.',
      },
    ],
  },
  {
    id: 'bad-blocks-spare',
    code: '13',
    title: 'نفاذ مساحة الاحتياط وتلف شرائح الفلاش (Bad Blocks / Spare Exhausted)',
    shortTitle: 'تلف NAND / Spare Area',
    category: 'hardware',
    interfaces: ['SATA', 'NVMe'],
    severity: 'critical',
    summary:
      'أثناء الكتابة تظهر آلاف القطاعات التالفة أو تهبط الصحة إلى 0% و Available Spare يقترب من الصفر أو تظهر سرعة متقطعة جداً ثم ينهار الهارد.',
    symptoms: [
      'SMART: Available Spare = 0% أو Reallocated Sectors في الآلاف.',
      'بطء جنوني أو فشل عند ملء الهارد أكثر من 20% من سعته.',
      'اختبار H2testw / Victoria يُظهر كتل حمراء/سوداء متكررة.',
    ],
    symptomIds: ['bad_blocks', 'severe_slow'],
    rootCause:
      'وصول خلايا NAND Flash لنهاية عمر دورات الكتابة P/E Cycles أو تلف أحد قوالب الفلاش داخلياً.',
    verdict: 'قرار أمانة الورشة: لا يُباع هذا الهارد أبداً كـ SSD سليم إلا إذا أمكن عزله فعلياً بـ MPTool واجتياز اختبار كامل.',
    estimatedTime: '15 – 45 دقيقة',
    wipeNotice: 'الفحص الكامل يشمل كتابة وقراءة كامل السعة لفضح أي تلف خفي قبل البيع.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'available spare.*\\b[0-5]%', isRegex: true, label: 'نفاذ Available Spare في NVMe', weight: 46 },
      { pattern: 'percentage used.*(9[5-9]|100)%', isRegex: true, label: 'استهلاك عمر الهارد ~100%', weight: 44 },
      { pattern: 'reallocated_sector', label: 'تضخم Reallocated Sectors', weight: 28 },
      { pattern: 'offline_uncorrectable', label: 'قطاعات Uncorrectable', weight: 32 },
      { pattern: 'media and data integrity errors.*[1-9]', isRegex: true, label: 'أخطاء Media Integrity في NVMe', weight: 42 },
    ],
    methods: [
      {
        tier: 1,
        title: 'فحص سطحي سريع لتمييز هل التلف في داي واحد أم شامل',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '5–15 دقيقة',
        whyItWorks:
          'يكشف إن كانت الكتل التالفة موزعة عشوائياً (موت كامل) أم محصورة في منطقة واحدة فقط.',
        commandLang: 'bash',
        commands: `# فحص غير تدميري للسرعة + القراءة بـ dd أو badblocks (تدميري بالكامل أسرع!)
sudo badblocks -wsv -b 4096 -t 0x00 /dev/sdX
# بديل أسرع على NVMe لاختبار الثبات تحت ضغط:
sudo fio --name=verify --filename=/dev/nvmeXn1 --rw=write --bs=1M --size=10G --direct=1 --verify=crc32c`,
        expectedOutcome: 'تقرير دقيق بعدد البلوكات التالفة وموقعها.',
        ifFails: 'توقف فوري عن الفحص لو تجاوزت الأخطاء 500 بلوك متتالي.',
      },
      {
        tier: 2,
        title: 'إعادة فرز البلوكات (Factory Scan) عبر MPTool لو المتحكم مدعوم',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '20–45 دقيقة',
        whyItWorks:
          'أداة المصنع تفحص كل Channel/CE وتستبعد الشريحة أو البلوكات التالفة من الخريطة، فتنتج أحياناً هارد بنصف السعة لكن مستقر 100%.',
        commandLang: 'text',
        commands: `استخدم Pretest Scan + Manual Capacity أقل درجة (مثال: 480GB -> 240GB) في SMI / Realtek / Maxio / Yeestor MPTool.
ممنوع بيعه قبل اجتياز اختبار H2testw / f3write+f3read كامل على السعة الجديدة بدون خطأ واحد!`,
        expectedOutcome: 'إما إنقاذ الهارد بسعة أصغر مستقرة أو الحكم النهائي Scrap.',
        ifFails: 'انزع الملصق السليم واستخدم اللوحة كقطع غيار (مكثفات/منظمات طاقة/علبة).',
      },
    ],
  },
  {
    id: 'dead-no-bios',
    code: '14',
    title: 'هارد ميت تماماً ولا يظهر في BIOS أو Linux',
    shortTitle: 'ميت لا يظهر في BIOS',
    category: 'firmware',
    interfaces: ['SATA', 'NVMe'],
    severity: 'critical',
    summary:
      'بمجرد التوصيل لا يظهر أي أثر للهارد لا في BIOS ولا في dmesg ولا في Disk Management.',
    symptoms: [
      'لا يظهر إطلاقاً في lsblk أو lspci أو BIOS.',
      'أحياناً ترتفع حرارة المتحكم أو منظم الطاقة بسرعة عالية.',
    ],
    symptomIds: ['bios_not_detected'],
    rootCause:
      'احتمالان أساسيان: (1) انهيار كامل للفيرموير يمنع حتى تعريف نفسه للـ BIOS (يُنقذ أحياناً بـ ROM Jumper)، أو (2) قصر كهربائي / تلف فيوز / منظم جهد PMIC / احتراق المتحكم.',
    verdict: 'افحص الكهرباء والحرارة أولاً بملتميتر أو كاميرا حرارية، ثم جرّب ROM Mode.',
    estimatedTime: '10 – 30 دقيقة',
    wipeNotice: 'إذا أفاق الهارد عبر ROM Mode، سيحتاج إعادة تفليش كامل يمسح كل البيانات.',
    recommendedEngine: 'win_ps',
    signatureRules: [
      { pattern: 'no such device', label: 'No such device', weight: 28 },
      { pattern: 'not detected in bios', label: 'غير مرئي في BIOS', weight: 40 },
      { pattern: '0 devices found', label: 'لم يتم العثور على أجهزة', weight: 30 },
    ],
    methods: [
      {
        tier: 1,
        title: 'الفحص الكهربائي السريع (فيوز / مكثفات SMD / شورت)',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '5 دقائق',
        whyItWorks:
          'في هاردات SATA/NVMe كثير من الأعطال تكون مجرد مكثف فلتر 5V/3.3V به شورت أو فيوز/مقاومة صفرية مفتوحة عند المدخل.',
        commandLang: 'text',
        commands: `1. ضع الملتميتر على وضع الصفارة (Diode/Continuity).
2. افحص خط 5V (لـ SATA) وخط 3.3V (لـ M.2 NVMe) مع الأرضي (GND).
3. لو وجدت شورت كامل (0 Ohm)، لا توصّله مجدداً قبل فحص المكثفات أو حقن جهد منخفض بباور سبلاي.
4. قس خارج منظمات الجهد (1.2V / 1.8V / 3.3V / VCCQ / VCC).`,
        expectedOutcome: 'تحديد إن كان العطل كهربائي سهل الإصلاح أم احتراق شريحة.',
        ifFails: 'لو الفولتيات سليمة ولا يوجد شورت، انتقل للطريقة 2 (إجبار ROM Mode).',
      },
      {
        tier: 2,
        title: 'إجبار وضع ROM Mode عبر نقاط Test Points (Jumper Short)',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '10–25 دقيقة',
        whyItWorks:
          'بعض هاردات SMI / Phison / Realtek / Maxio / Yeestor تتجمد قبل الـ BIOS بسبب تلف الـ FW؛ قفل نقطتي ROM أثناء التشغيل يجبرها على الظهور كمتحكم خام.',
        commandLang: 'text',
        commands: `1. ابحث على البوردة عن نقطتين مكتوب بجانبهما: ROM / JP1 / TP / Safe Mode أو ابحث برقم البوردة.
2. اقفل النقطتين أثناء لحظة توصيل الطاقة فقط (3 ثوانٍ) ثم ارفع الملقط.
3. راقب Device Manager أو أداة flash_id / MPTool: يجب أن يظهر بحجم ~20MB أو باسم المتحكم.`,
        expectedOutcome: 'استيقاظ الهارد في وضع البرمجة لإعادة تفليشه بالفيرموير الصحيح.',
        ifFails: 'لو ظل ميتاً مع سلامة الفولتيات فالمتحكم نفسه ميت فيزيائياً (Scrap).',
      },
    ],
  },
  {
    id: 'slc-cache-stuck',
    code: '15',
    title: 'بطء قاتل وتجمد مؤقت (SLC Cache Stuck / TRIM معطل)',
    shortTitle: 'بطء شديد وتهنيج عند الكتابة',
    category: 'io',
    interfaces: ['SATA', 'NVMe'],
    severity: 'recoverable',
    summary:
      'الهارد سليم في SMART لكن سرعة الكتابة تهبط إلى 5–20 MB/s ويتجمد Windows عند النسخ أو التقسيم وتظن أنه تالف.',
    symptoms: [
      'سرعة الكتابة تنهار إلى أرقام ضئيلة جداً بعد ثوانٍ.',
      'صحة SMART جيدة ولا توجد أخطاء I/O.',
      'أحياناً يأخذ الفورمات وقتاً طويلاً جداً.',
    ],
    symptomIds: ['severe_slow'],
    rootCause:
      'امتلاء كامل خلايا NAND ببيانات قديمة ممسوحة منطقياً دون تنفيذ TRIM/Garbage Collection، خاصة الهاردات المستخدمة لفترة طويلة بدون تفعيل TRIM.',
    verdict: 'يعود لحالته الجديدة تماماً خلال دقيقة عبر Sanitize / blkdiscard!',
    estimatedTime: '2 – 6 دقائق',
    wipeNotice: 'أمر blkdiscard و Sanitize يمسحان كامل البيانات لإرجاع السرعة المصنعية القصوى.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'slow write', label: 'بطء كتابة', weight: 28 },
      { pattern: 'trim not supported', label: 'تعطل TRIM', weight: 22 },
      { pattern: 'freeze', label: 'تجمد مؤقت', weight: 18 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تفريغ كامل الخلايا عبر Linux blkdiscard -f',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '1–2 دقيقة',
        whyItWorks:
          'يخبر المتحكم فوراً أن جميع الكتل فارغة، فيعيد تصفير الـ SLC Cache والـ Garbage Collection كأن الهارد خرج من المصنع.',
        commandLang: 'bash',
        commands: `DEV="/dev/sdX"   # أو /dev/nvme0n1
sudo blkdiscard -f -v "$DEV"
# أو على Windows بعد تهيئة القرص كمسؤول:
# Optimize-Volume -DriveLetter E -ReTrim -Verbose`,
        expectedOutcome: 'عودة سرعة الكتابة الكاملة (400–550MB/s لـ SATA أو أعلى لـ NVMe).',
        ifFails: 'نفّذ Secure Erase / NVMe Sanitize من الطريقة 2.',
      },
      {
        tier: 2,
        title: 'تنفيذ Secure Erase / NVMe Sanitize + اختبار سرعة سريع',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '3 دقائق',
        whyItWorks:
          'يقوم بمسح كهربائي كامل لكل الكتل (Block Erase) وإعادة توازن الفولتيات داخل الشرائح.',
        commandLang: 'bash',
        commands: `# اختبار سريع للسرعة بعد التنظيف (على هارد فارغ):
sudo dd if=/dev/zero of=/dev/sdX bs=4M count=512 oflag=direct status=progress`,
        expectedOutcome: 'ثبات سرعة كتابة طبيعية فوق 350MB/s لـ SATA.',
        ifFails: 'لو بقيت السرعة أقل من 40MB/s بعد Sanitize وبدون كابل USB، فالشرائح ضعيفة ومتهالكة.',
      },
    ],
  },
  {
    id: 'realtek-maxio-economy',
    code: '16',
    title: 'أعطال متحكمات Realtek / Maxio / Yeestor الاقتصادية',
    shortTitle: 'متحكمات Realtek / Maxio / Yeestor',
    category: 'firmware',
    interfaces: ['SATA', 'NVMe'],
    severity: 'critical',
    summary:
      'منتشر جداً في الهاردات الاقتصادية المنتشرة في السوق (Hikvision / Netac / Patriot / Lexar / KingSpec / DAHUA / Colorful / Walram). تدخل في وضع ROM أو Read-Only أو ترفض التقسيم.',
    symptoms: [
      'أسماء مثل RTS5732 / RTS5735 / MAS0902 / MAS1102 / YS9082 / MAP1202 / MAP1602.',
      'الهارد يظهر بمساحة 0MB أو 2MB أو 1GB أو يرفض المسح.',
    ],
    symptomIds: ['rom_size_tiny', 'win_io_error'],
    rootCause:
      'انهيار فيرموير في شرائح اقتصادية DRAM-less غالباً بعد امتلاء الهارد أو انقطاع التيار المفاجئ.',
    verdict: 'تُصلح بنجاح عالٍ جداً في ورشتك لأن أدوات MPTools الخاصة بها متوفرة وبسيطة!',
    estimatedTime: '15 – 35 دقيقة',
    wipeNotice: 'التفليش يفرمت الهارد تماماً ويعيد ضبط السعة والأداء كأنه جديد.',
    recommendedEngine: 'win_ps',
    signatureRules: [
      { pattern: 'rts573', label: 'متحكم Realtek RTS573x', weight: 52 },
      { pattern: 'rts576', label: 'متحكم Realtek RTS576x', weight: 52 },
      { pattern: 'mas0902|mas1102|map1202|map1602', isRegex: true, label: 'متحكم Maxio', weight: 52 },
      { pattern: 'ys9082|ys9083|yeestor', isRegex: true, label: 'متحكم Yeestor YS9082', weight: 52 },
      { pattern: 'mn-5236|ig5236', isRegex: true, label: 'متحكم Innogrit', weight: 48 },
    ],
    methods: [
      {
        tier: 1,
        title: 'تحديد الشريحة الدقيقة بأدوات Vadim Ochkin (vlo) Flash ID',
        environment: 'Windows Admin',
        aggressiveness: 'firmware',
        duration: '2 دقيقة',
        whyItWorks:
          'يوفر لك نوع الـ Controller بالضبط مع Flash ID الذي يحدد حزمة MPTool الصحيحة بدون تخمين عشوائي.',
        commandLang: 'cmd',
        commands: `REM اختر الأداة المطابقة للعلامة:
rtl_flash_id.exe        REM لمتحكمات Realtek SATA
rtl_nvme_flash_id.exe   REM لمتحكمات Realtek NVMe
maxio_nvme_fid.exe      REM لمتحكمات Maxio NVMe
yeestor_flash_id.exe    REM لمتحكمات Yeestor / SiliconGo`,
        expectedOutcome: 'معرفة المتحكم ورمز شريحة الـ NAND بالكامل.',
        ifFails: 'فعّل وضع ROM Jumper وأعد تشغيل نفس الأداة.',
      },
      {
        tier: 2,
        title: 'إعادة التفليش عبر Realtek SSDMP / Maxio MPTool / Yeestor MPTool',
        environment: 'Hardware / MPTool',
        aggressiveness: 'firmware',
        duration: '15–30 دقيقة',
        whyItWorks:
          'يعيد تحميل كود التشغيل ويجري Low-Level Format & Bad Block Sorting.',
        commandLang: 'text',
        commands: `نصائح ورشة جينس لتفادي الفشل:
- استخدم منفذ SATA Native أو كارت M.2 PCIe مباشر.
- في Realtek SSDMP فعّل خيار RDT/MP ثم تأكد من Flash Type مطابق للـ ID.
- في Yeestor YS9082 تذكر إلغاء علامة Lock FW ثم اضغط Scan Drive قبل Start.
- بعد ظهور PASS، اعمل Power Cycle كامل (فصل الكهرباء 15 ثانية) قبل توصيله بويندوز.`,
        expectedOutcome: 'إعادة الهارد للحياة بحالة المصنع ومهيأ للبيع.',
        ifFails: 'ابحث عن إصدار MPTool يحتوي على نفس البادئة الخاصة بـ Flash ID (مثلاً BiCS5 / B47R / N38A / YMTC).',
      },
    ],
  },
  {
    id: 'sandforce-legacy-lock',
    code: '17',
    title: 'انهيار هاردات قديمة (SandForce SF-2281 / Marvell)',
    shortTitle: 'أعطال SandForce / Marvell القديمة',
    category: 'firmware',
    interfaces: ['SATA'],
    severity: 'critical',
    summary:
      'هاردات مثل Kingston V300 / OCZ Agility / Intel 520 / Corsair Force القديمة التي تعلق بمساحة 20MB أو تفشل تماماً بعد انقطاع الكهرباء.',
    symptoms: [
      'يظهر باسم SANDFORCE {200026BB} أو بسعة ~20MB.',
      'أو هارد Marvell (Crucial/Plextor/WD Blue) عالق BSY.',
    ],
    symptomIds: ['rom_size_tiny'],
    rootCause:
      'تلف Metadata في فيرموير SandForce أو تعليق BSY في متحكمات Marvell القديمة.',
    verdict: 'الأدوات الرسمية محدودة جداً مقارنة بـ Phison/SMI؛ قيّم هل يستحق الوقت.',
    estimatedTime: '10 – 25 دقيقة',
    wipeNotice: 'لا توجد أي أهمية للبيانات — محاولة Reset كاملة فقط.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'sandforce|sf-2281|200026bb', isRegex: true, label: 'توقيع SandForce ROM', weight: 52 },
      { pattern: 'marvell|88ss1074|88nv1120', isRegex: true, label: 'متحكم Marvell', weight: 46 },
    ],
    methods: [
      {
        tier: 1,
        title: 'خدعة Power Cycle للإنعاش (خاصة هاردات Crucial / Marvell)',
        environment: 'BIOS',
        aggressiveness: 'standard',
        duration: '30 دقيقة (انتظار سلبي)',
        whyItWorks:
          'في هاردات Crucial و Marvell التي علقت في حلقة FTL، إمدادها بالباور فقط (بدون كابل بيانات SATA) لـ 20 دقيقة يجعل المعالج الداخلي ينهي صيانة الخريطة ويعود للعمل.',
        commandLang: 'text',
        commands: `1. افصل كابل بيانات SATA واترك كابل الطاقة (5V) موصولاً فقط.
2. اترك الجهاز شغالاً في شاشة BIOS لمدة 20 دقيقة.
3. اطفئ الجهاز 30 ثانية ثم أعد الكرّة مرة ثانية.
4. وصّل كابل البيانات وافحص الهارد.`,
        expectedOutcome: 'استيقاظ الهارد وعودته لقراءة السعة والبيانات.',
        ifFails: 'بالنسبة لـ SandForce 200026BB يحتاج أداة المصنع/تخطي أمني وغير مجدي غالباً للكميات الاقتصادية.',
      },
      {
        tier: 2,
        title: 'تنفيذ Secure Erase فوري عند عودة الظهور',
        environment: 'Linux LiveUSB',
        aggressiveness: 'firmware',
        duration: '3 دقائق',
        whyItWorks:
          'بعد أن يعود الهارد للظهور ولو مرة واحدة، يجب تصفيره عتادياً فوراً قبل أن يعود للتجمد مجدداً.',
        commandLang: 'bash',
        commands: `sudo hdparm --user-master u --security-set-pass GENIUS /dev/sdX
sudo hdparm --user-master u --security-erase GENIUS /dev/sdX`,
        expectedOutcome: 'استعادة استقرار الهارد وتنظيفه بالكامل.',
        ifFails: 'يُصنّف Scrap ما لم تكن لديك أداة PC-3000 SSD أو Kingston/Intel toolbox مناسب.',
      },
    ],
  },
  {
    id: 'resale-zero-qc',
    code: '18',
    title: 'بروتوكول ما قبل البيع — إرجاع زيرو وتوثيق الجودة (QC)',
    shortTitle: 'بروتوكول التجهيز والبيع (زيرو)',
    category: 'qc',
    interfaces: ['SATA', 'NVMe', 'USB'],
    severity: 'recoverable',
    summary:
      'الخطوة الأخيرة لكل هارد من الـ 160+ بعد إصلاحه: مسح كل أثر سابق، تصفير FTL، فحص SMART، اختبار كتابة وقراءة كامل، وتجهيزه بأمان للعميل بدون مرتجعات.',
    symptoms: [
      'الهارد تم إصلاحه لكن تريد التأكد 100% أنه لن يرجع من الزبون بعد يومين.',
    ],
    symptomIds: [],
    rootCause:
      'بيع هارد مُصلّح بدون اختبار كتابة/قراءة حقيقي بعد Power Cycle يؤدي لشكاوى ومرتجعات وسمعة سيئة للمحل.',
    verdict: 'طبّق هذه الـ 4 خطوات على كل هارد يدخل حالة "جاهز للبيع" في سجل جينس.',
    estimatedTime: '8 – 20 دقيقة',
    wipeNotice: 'مسح شامل نهائي + كتابة اختبار + مسح سريع TRIM لتسليم هارد أسرع من الجديد.',
    recommendedEngine: 'linux_sh',
    signatureRules: [
      { pattern: 'resale|factory reset|wipe all', isRegex: true, label: 'تجهيز وإعادة ضبط مصنع', weight: 15 },
    ],
    methods: [
      {
        tier: 1,
        title: 'المسح العتادي (Discard / Sanitize / Secure Erase)',
        environment: 'Linux LiveUSB',
        aggressiveness: 'nuclear',
        duration: '2 دقيقة',
        whyItWorks:
          'يعيد كل خلية لحالة الصفر الحقيقية ويرفع سرعة الكتابة لأعلى قيمة ممكنة.',
        commandLang: 'bash',
        commands: `# SATA:
sudo blkdiscard -f /dev/sdX || sudo hdparm --user-master u --security-erase-enhanced GENIUS /dev/sdX
# NVMe:
sudo nvme sanitize /dev/nvmeXn1 --sanact=2`,
        expectedOutcome: 'تفريغ كل الكتل وإعادة بناء الأداء.',
        ifFails: 'راجع العطل الموافق لخطأ الرفض.',
      },
      {
        tier: 2,
        title: 'اختبار الكتابة والتحقق الفعلي + قراءة SMART بعد Power Cycle',
        environment: 'Linux LiveUSB',
        aggressiveness: 'strong',
        duration: '5–15 دقيقة',
        whyItWorks:
          'يكشف الهاردات "المخادعة" التي تنجح في الفورمات لكنها تسقط أو تقفل Read-Only عند امتلائها ببيانات حقيقية.',
        commandLang: 'bash',
        commands: `# اختبار كتابة متسلسل مع التحقق (عدّل السعة حسب الهارد، مثلاً 100% للثقة الكاملة):
sudo fio --name=qc_test --filename=/dev/sdX --rw=write --bs=1M --direct=1 --verify=crc32c --size=16G --do_verify=1

# فحص سريع لـ SMART (لا يجب ظهور أخطاء Media أو Uncorrectable جديدة):
sudo smartctl -x /dev/sdX | grep -iE "Health|Reallocated|Pending|Uncorrectable|Spare|Percentage|Critical"`,
        expectedOutcome: 'صفر أخطاء في verify و SMART نظيف.',
        ifFails: 'إذا ظهر خطأ CRC32C أو ارتفع Uncorrectable، ارفض بيع الهارد فوراً.',
      },
      {
        tier: 3,
        title: 'تجهيز جدول GPT + NTFS نظيف للعميل',
        environment: 'Windows Admin',
        aggressiveness: 'standard',
        duration: '1 دقيقة',
        whyItWorks:
          'يجعل الهارد يعمل Plug & Play فور تركيبه عند الزبون بدون خطوات تقسيم إضافية.',
        commandLang: 'powershell',
        commands: `$n = 2   # استبدل برقم القرص
Clear-Disk -Number $n -RemoveData -RemoveOEM -Confirm:$false
Initialize-Disk -Number $n -PartitionStyle GPT
New-Partition -DiskNumber $n -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "SSD" -Confirm:$false`,
        expectedOutcome: 'هارد نظيف 100%، جاهز للتسليم مع توثيق الرقم التسلسلي في سجل جينس.',
        ifFails: 'راجع العطل 01.',
      },
    ],
  },
];

export const SAMPLE_LOGS: SampleLogPreset[] = [
  {
    id: 'sample_satafirm',
    label: 'مثال: SATAFIRM S11',
    description: 'هارد Kingston A400 240GB متحوله تسميته إلى SATAFIRM S11',
    symptomIds: ['satafirm_s11', 'win_no_partition'],
    logText: `$ lsblk -o NAME,MODEL,SERIAL,SIZE,RO,TRAN
sdb   SATAFIRM_S11     50026B768214F93A  223.6G  0 sata

$ smartctl -i /dev/sdb
Device Model:     SATAFIRM   S11
Firmware Version: SBFM61.3
User Capacity:    240,057,409,536 bytes [240 GB]

$ diskpart
DISKPART> create partition primary
Virtual Disk Service error:
The request could not be performed because of an I/O device error. (0x8007045D)`,
  },
  {
    id: 'sample_linux_io',
    label: 'مثال: مساحة تظهر ولا تقرأ',
    description: 'يظهر في لينكس بمساحة 256GB لكن dmesg يعطي Buffer I/O error',
    symptomIds: ['linux_size_no_read', 'win_invisible_linux_sees'],
    logText: `[  142.812445] sd 3:0:0:0: [sdc] 500118192 512-byte logical blocks: (256 GB/238 GiB)
[  148.204118] ata4.00: failed command: READ FPDMA QUEUED
[  148.204209] ata4.00: status: { DRDY ERR }
[  148.204218] ata4.00: error: { UNC }
[  148.204390] blk_update_request: I/O error, dev sdc, sector 0 op 0x0:(READ)
[  148.204412] Buffer I/O error on dev sdc, logical block 0, async page read`,
  },
  {
    id: 'sample_nvme_ro',
    label: 'مثال: NVMe مقفول Read-Only',
    description: 'هارد NVMe يرفض المسح مع Critical Warning 0x08',
    symptomIds: ['read_only_lock', 'win_no_partition'],
    logText: `$ sudo nvme smart-log /dev/nvme0n1
Smart Log for NVME device:nvme0n1 namespace-id:ffffffff
critical_warning                    : 0x08
temperature                         : 41 C
available_spare                     : 2%
available_spare_threshold           : 10%
percentage_used                     : 100%
media_errors                        : 184

Note: Media has been placed in read only mode.
DISKPART> clean
Error: The media is write protected.`,
  },
  {
    id: 'sample_smi_rom',
    label: 'مثال: SM2258XT وضع ROM',
    description: 'هارد ADATA SU650 يظهر SM2258XT بسعة 20MB أو 1GB',
    symptomIds: ['rom_size_tiny', 'win_invisible_linux_sees'],
    logText: `$ sudo fdisk -l /dev/sdd
Disk /dev/sdd: 20 MiB, 20971520 bytes, 40960 sectors
Disk model: SM2258XT

$ dmesg | tail -n 5
ata5.00: ATA-10: SM2258XT, V0509B0, max UDMA/133
sd 4:0:0:0: [sdd] Attached SCSI disk`,
  },
];

export const CATEGORY_LABELS: Record<FaultProfile['category'], string> = {
  partition: 'التقسيم والتهيئة',
  firmware: 'الفيرموير و ROM',
  io: 'القراءة والاتصال',
  security: 'الأمان والقفل',
  hardware: 'العتاد والشرائح',
  qc: 'الفحص والتجهيز للبيع',
};

export const SEVERITY_LABELS: Record<FaultProfile['severity'], string> = {
  recoverable: 'قابل للإصلاح البرمجي',
  advanced: 'متقدم (Linux / العتاد)',
  critical: 'حرج (فيرموير / قطع غيار)',
};

export const AGGRESSIVENESS_LABELS: Record<'standard' | 'strong' | 'nuclear' | 'firmware', string> = {
  standard: 'قياسي',
  strong: 'قوي',
  nuclear: 'أقصى عنف (مسح خام)',
  firmware: 'مستوى الفيرموير',
};
