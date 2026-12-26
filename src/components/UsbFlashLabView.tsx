import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  HardDrive,
  Search,
  ShieldCheck,
  Terminal,
  Usb,
  Wrench,
  Zap,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { CodeBlock } from './CodeBlock';
import { buildExtraMatrix5000, EXTRA_FAMILIES_50 } from '../data/usbFlashMatrix5000';

interface FlashAction {
  id: string;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  tone: 'red' | 'emerald' | 'amber' | 'neutral';
  linuxCmd: (dev: string) => string;
  winCmd: (disk: string, letter: string) => string;
}

const FLASH_ACTIONS: FlashAction[] = [
  {
    id: 'vidpid',
    labelAr: 'كشف VID:PID والمتحكم',
    labelEn: 'Detect VID:PID & Controller',
    descAr: 'يعرف نوع شريحة الفلاشة (Phison/SMI/Alcor/ChipsBank) والأداة المناسبة لها.',
    descEn: 'Identifies controller chip and matching factory recovery tool.',
    tone: 'neutral',
    linuxCmd: (dev) => `lsusb -v 2>/dev/null | grep -E "idVendor|idProduct|iManufacturer|iProduct" | head -n 60\nlsblk -o NAME,MODEL,SERIAL,SIZE,TRAN,RO "${dev}"`,
    winCmd: () => `Get-PnpDevice -Class USB,DiskDrive -PresentOnly | Select-Object Status,Class,FriendlyName,InstanceId | Format-Table -AutoSize`,
  },
  {
    id: 'clear_wp',
    labelAr: 'فك قفل الكتابة (Write-Protect)',
    labelEn: 'Clear Write-Protect / RO',
    descAr: 'يشيل قفل القراءة فقط من الريجستري و DiskPart والنظام.',
    descEn: 'Clears software read-only and registry WriteProtect flags.',
    tone: 'amber',
    linuxCmd: (dev) => `sudo blockdev --setrw "${dev}" 2>&1 || true\nsudo hdparm -r0 "${dev}" 2>&1 || true\ncat /sys/block/$(basename "${dev}")/ro`,
    winCmd: (d) => `Set-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\StorageDevicePolicies" -Name "WriteProtect" -Value 0 -EA SilentlyContinue\n"select disk ${d}\`nattributes disk clear readonly\`nonline disk" | diskpart`,
  },
  {
    id: 'assign_letter',
    labelAr: 'إظهار الفلاشة المخفية (حرف درايف)',
    labelEn: 'Show Hidden USB (Assign Letter)',
    descAr: 'لو الفلاشة ظاهرة في Disk Management فقط ومش ظاهرة في My Computer.',
    descEn: 'Fixes USB visible in Disk Management but missing from Explorer.',
    tone: 'emerald',
    linuxCmd: (dev) => `sudo partprobe "${dev}"\nsudo udevadm trigger --subsystem-match=block --action=add\nsudo udevadm settle\nlsblk -o NAME,SIZE,FSTYPE,MOUNTPOINT "${dev}"`,
    winCmd: (d) => `"select disk ${d}\`nonline disk\`nselect partition 1\`nassign" | diskpart\nUpdate-HostStorageCache`,
  },
  {
    id: 'raw_fix',
    labelAr: 'إصلاح فلاشة RAW بدون مسح الداتا',
    labelEn: 'Repair RAW Without Formatting',
    descAr: 'يحاول إصلاح نظام الملفات التالف بدون فقدان ملفاتك الموجودة.',
    descEn: 'Attempts non-destructive repair of RAW or dirty USB filesystem.',
    tone: 'emerald',
    linuxCmd: (dev) => `sudo fsck.vfat -a -v "${dev}1" 2>&1 || sudo fsck.exfat -a "${dev}1" 2>&1 || sudo ntfsfix -d "${dev}1" 2>&1`,
    winCmd: (_d, l) => `chkdsk ${l}: /f /r /x`,
  },
  {
    id: 'fmt_fat32',
    labelAr: 'مسح كامل + فورمات FAT32',
    labelEn: 'Wipe & Format FAT32',
    descAr: 'مناسب للأجهزة القديمة والتلفزيونات والسيارات.',
    descEn: 'Best compatibility for TVs, cars, BIOS & older devices.',
    tone: 'red',
    linuxCmd: (dev) => `sudo umount ${dev}?* 2>/dev/null || true\nsudo wipefs -a -f "${dev}"\nsudo parted -s "${dev}" mklabel msdos mkpart primary fat32 1MiB 100%\nsudo partprobe "${dev}"; sleep 1\nsudo mkfs.vfat -F 32 -n "GENIUS_USB" "${dev}1"`,
    winCmd: (d) => `"select disk ${d}\`nattributes disk clear readonly\`nclean\`nconvert mbr\`ncreate partition primary\`nformat fs=fat32 quick label=GENIUS_USB\`nassign" | diskpart`,
  },
  {
    id: 'fmt_exfat',
    labelAr: 'مسح كامل + فورمات exFAT محاذى',
    labelEn: 'Wipe & Format exFAT (1MiB)',
    descAr: 'أفضل اختيار للملفات الكبيرة والعمل على Windows + Linux + Mac.',
    descEn: 'Ideal for large files across Windows, Linux, and macOS.',
    tone: 'red',
    linuxCmd: (dev) => `sudo umount ${dev}?* 2>/dev/null || true\nsudo wipefs -a -f "${dev}"\nsudo parted -s "${dev}" mklabel gpt mkpart primary 1MiB 100%\nsudo partprobe "${dev}"; sleep 1\nsudo mkfs.exfat -n "GENIUS_USB" "${dev}1"`,
    winCmd: (d) => `Clear-Disk -Number ${d} -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number ${d} -PartitionStyle GPT\nNew-Partition -DiskNumber ${d} -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel "GENIUS_USB" -Confirm:$false`,
  },
  {
    id: 'fmt_ntfs',
    labelAr: 'مسح كامل + فورمات NTFS',
    labelEn: 'Wipe & Format NTFS',
    descAr: 'ممتاز لنسخ الويندوز والملفات الأكبر من 4GB على ويندوز.',
    descEn: 'Strong option for Windows boot drives and large files.',
    tone: 'red',
    linuxCmd: (dev) => `sudo umount ${dev}?* 2>/dev/null || true\nsudo wipefs -a -f "${dev}"\nsudo parted -s "${dev}" mklabel msdos mkpart primary ntfs 1MiB 100%\nsudo partprobe "${dev}"; sleep 1\nsudo mkfs.ntfs -Q -L "GENIUS_USB" "${dev}1"`,
    winCmd: (d) => `"select disk ${d}\`nattributes disk clear readonly\`nclean\`nconvert mbr\`ncreate partition primary\`nformat fs=ntfs quick label=GENIUS_USB\`nassign" | diskpart`,
  },
  {
    id: 'trim_4gb',
    labelAr: 'فورمات + إزالة 4GB التالفة',
    labelEn: 'Format & Remove 4GB Damaged Zone',
    descAr: 'يتخطى أول 4GB أو يشيل 4GB من السعة لو فيها باد بلوك تمنع الفورمات.',
    descEn: 'Removes 4GB from the drive so damaged sectors do not block format.',
    tone: 'amber',
    linuxCmd: (dev) => `sudo umount ${dev}?* 2>/dev/null || true\nsudo wipefs -a -f "${dev}"\nsudo parted -s "${dev}" mklabel msdos mkpart primary 4096MiB 100%\nsudo partprobe "${dev}"; sleep 1\nsudo mkfs.exfat -n "GENIUS_4GTRIM" "${dev}1"`,
    winCmd: (d) => `Clear-Disk -Number ${d} -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number ${d} -PartitionStyle MBR\n$sz = (Get-Disk -Number ${d}).Size - 4GB\nNew-Partition -DiskNumber ${d} -Size $sz -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel "GENIUS_4GTRIM" -Confirm:$false`,
  },
  {
    id: 'full_rewrite',
    labelAr: 'إعادة كتابة الفلاشة بالكامل (0x00)',
    labelEn: 'Full Flash Rewrite (0x00)',
    descAr: 'يمسح كل خلية على الفلاشة ويصفرها لإصلاح التهنيج وبطء النقل.',
    descEn: 'Zero-fills every flash cell to fix hangs and collapsed speed.',
    tone: 'red',
    linuxCmd: (dev) => `sudo dd if=/dev/zero of="${dev}" bs=16M oflag=direct conv=noerror,sync,fsync status=progress\nsync`,
    winCmd: (d) => `"select disk ${d}\`nattributes disk clear readonly\`nclean all" | diskpart`,
  },
  {
    id: 'speed_fix',
    labelAr: 'علاج بطء النقل وتقطيع النسخ',
    labelEn: 'Fix Slow Transfer & Stalls',
    descAr: 'يظبط جدولة I/O ويوقف تعليق UAS ويرجع سرعة الكتابة الطبيعية.',
    descEn: 'Tunes scheduler, queue depth and checks UAS quirk stability.',
    tone: 'neutral',
    linuxCmd: (dev) => `N=$(basename "${dev}")\necho 1 | sudo tee "/sys/block/$N/device/queue_depth" 2>/dev/null || true\necho mq-deadline | sudo tee "/sys/block/$N/queue/scheduler" 2>/dev/null || true\nlsusb -t`,
    winCmd: (d) => `Get-Disk -Number ${d} | Format-List Number,FriendlyName,BusType,LogicalSectorSize,PhysicalSectorSize,Size\nWrite-Host "Device Manager -> USB Disk -> Policies -> Better Performance"`,
  },
  {
    id: 'fake_cap',
    labelAr: 'كشف السعة الوهمية (1TB/2TB مزيفة)',
    labelEn: 'Detect Fake USB Capacity',
    descAr: 'يختبر هل الفلاشة فعلاً بالسعة المكتوبة أم بتلتف وتمسح الملفات.',
    descEn: 'Detects wrap-around fake flash sticks that corrupt stored files.',
    tone: 'amber',
    linuxCmd: (dev) => `lsblk -b -o NAME,MODEL,SIZE "${dev}"\nTMP=/tmp/genius_uf_$$; mkdir -p "$TMP"\ndd if=/dev/urandom of="$TMP/a" bs=1M count=1 status=none\nsudo dd if="$TMP/a" of="${dev}" bs=1M seek=8 count=1 oflag=direct conv=notrunc status=none\nsudo dd if="${dev}" of="$TMP/b" bs=1M skip=8 count=1 iflag=direct status=none\ncmp -s "$TMP/a" "$TMP/b" && echo "PASS_SMALL_CHECK (run f3write/f3read on mount for full test)" || echo "FAKE_OR_LOCKED_USB"\nrm -rf "$TMP"`,
    winCmd: () => `Write-Host "Write test pattern or run H2testw / ValiDrive to confirm true NAND capacity."`,
  },
  {
    id: 'rescue_ro',
    labelAr: 'استرجاع بيانات الفلاشة (قراءة فقط)',
    labelEn: 'Rescue Flash Data (READ-ONLY)',
    descAr: 'يسحب الصور والمستندات من الفلاشة الميتة أو التي تطلب فورمات بدون كتابة.',
    descEn: 'Carves photos & docs from failing USB drives without writing to them.',
    tone: 'emerald',
    linuxCmd: (dev) => `OUT="./Genius_USB_Rescue"; mkdir -p "$OUT"\nsudo blockdev --setro "${dev}" 2>/dev/null || true\nsudo foremost -v -t jpg,png,pdf,doc,zip,mp4 -i "${dev}" -o "$OUT" 2>&1 || sudo photorec /d "$OUT" /cmd "${dev}" search`,
    winCmd: (_d, l) => `robocopy ${l}:\\ C:\\Genius_USB_Rescue /E /R:1 /W:1 /MT:8 /ZB /LOG+:C:\\genius_usb_rescue.log`,
  },
];

export const UsbFlashLabView: React.FC = () => {
  const { isEn, t } = useLang();
  const [osMode, setOsMode] = useState<'windows' | 'linux'>('windows');
  const [linuxDev, setLinuxDev] = useState('/dev/sdc');
  const [winDisk, setWinDisk] = useState('2');
  const [winLetter, setWinLetter] = useState('E');
  const [activeAction, setActiveAction] = useState<FlashAction>(FLASH_ACTIONS[0]);
  const [search, setSearch] = useState('');
  const [famFilter, setFamFilter] = useState('all');

  const usbFamilies = useMemo(() => EXTRA_FAMILIES_50.filter((f) => f.kind === 'usb_flash'), []);
  const allUsbScripts = useMemo(() => buildExtraMatrix5000('all', 'usb_flash'), []);
  const filteredScripts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUsbScripts
      .filter((s) => (famFilter === 'all' ? true : s.familyId === famFilter))
      .filter((s) => (osMode === 'windows' ? s.os === 'windows' : s.os === 'linux'))
      .filter((s) =>
        q
          ? s.titleAr.toLowerCase().includes(q) ||
            s.titleEn.toLowerCase().includes(q) ||
            s.filename.toLowerCase().includes(q)
          : true,
      )
      .slice(0, 60);
  }, [allUsbScripts, famFilter, osMode, search]);

  const [selectedScriptIdx, setSelectedScriptIdx] = useState(0);
  const selectedScript = filteredScripts[selectedScriptIdx] ?? filteredScripts[0] ?? null;

  const toneClass = (tone: FlashAction['tone'], active: boolean) => {
    if (tone === 'red')
      return active
        ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/60'
        : 'bg-red-950/40 text-red-200 border-red-800/70 hover:bg-red-900/60';
    if (tone === 'emerald')
      return active
        ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-950/60'
        : 'bg-emerald-950/40 text-emerald-200 border-emerald-800/70 hover:bg-emerald-900/60';
    if (tone === 'amber')
      return active
        ? 'bg-amber-600 text-white border-amber-400 shadow-lg shadow-amber-950/60'
        : 'bg-amber-950/40 text-amber-200 border-amber-800/70 hover:bg-amber-900/60';
    return active
      ? 'bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white border-zinc-400'
      : 'bg-white dark:bg-[#14141A] text-slate-800 dark:text-zinc-200 border-slate-300 dark:border-zinc-700 hover:border-red-500';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="rounded-2xl border border-red-500/40 bg-gradient-to-l from-[#1C0A0E] via-[#111116] to-[#0B0B0F] p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
            <Usb className="w-4 h-4" />
            <span>{t('قسم الفلاشات الجديد v3.7', 'USB Flash Lab v3.7')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('20 عائلة متحكم + 480 سكربت مخصص', '20 Controller Families · 480+ Dedicated Scripts')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {t('مختبر تصليح الفلاشات الشامل (USB Flash & SD)', 'Complete USB Flash & SD Repair Lab')}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
            {t(
              'فلاشة مش بتتفرمت، ظاهرة في البارتيشن ومش ظاهرة في الجهاز، قافلة Write-Protect، بطيئة في النقل، أو عايز تسحب بياناتها قبل ما تفرمتها — كله هنا للويندوز ولينكس.',
              'RAW, missing drive letter, write-protected, slow transfer, fake 2TB, or read-only rescue — identical workflows for Windows and Linux.',
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOsMode('windows')}
            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              osMode === 'windows'
                ? 'bg-red-600 text-white border-red-500'
                : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-red-500'
            }`}
          >
            Windows
          </button>
          <button
            type="button"
            onClick={() => setOsMode('linux')}
            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              osMode === 'linux'
                ? 'bg-red-600 text-white border-red-500'
                : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-red-500'
            }`}
          >
            Linux / Kali
          </button>
        </div>
      </div>

      {/* Target parameters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-white dark:bg-[#111116] border border-slate-200 dark:border-zinc-800">
        {osMode === 'linux' ? (
          <label className="text-xs space-y-1 md:col-span-2">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              {t('مسار الفلاشة (Linux)', 'USB Device Path (Linux)')}
            </span>
            <input
              value={linuxDev}
              onChange={(e) => setLinuxDev(e.target.value)}
              className="w-full px-3 py-2 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#09090D] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100"
              placeholder="/dev/sdc"
            />
          </label>
        ) : (
          <>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-zinc-300">
                {t('رقم القرص (Disk Number — غير 0!)', 'Disk Number (Never 0!)')}
              </span>
              <input
                value={winDisk}
                onChange={(e) => setWinDisk(e.target.value.replace(/\D/g, '') || '1')}
                className="w-full px-3 py-2 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#09090D] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100"
              />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-zinc-300">
                {t('حرف الفلاشة (Drive Letter)', 'Drive Letter')}
              </span>
              <input
                value={winLetter}
                maxLength={1}
                onChange={(e) => setWinLetter(e.target.value.toUpperCase().replace(/[^A-Z]/g, '') || 'E')}
                className="w-full px-3 py-2 rounded-lg font-mono text-xs bg-slate-50 dark:bg-[#09090D] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100"
              />
            </label>
          </>
        )}
        <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {t(
              'تأكد دايماً من رقم الفلاشة قبل أي أمر فورمات أو كتابة صفرية.',
              'Always verify USB target index before wipe or format.',
            )}
          </span>
        </div>
      </div>

      {/* 12 Bold Interactive Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {FLASH_ACTIONS.map((a) => {
          const active = activeAction.id === a.id;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setActiveAction(a)}
              className={`p-3.5 rounded-xl border text-right transition-all duration-150 cursor-pointer flex flex-col gap-1 ${
                isEn ? 'text-left' : 'text-right'
              } ${toneClass(a.tone, active)}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold leading-snug">{isEn ? a.labelEn : a.labelAr}</span>
                {a.tone === 'emerald' ? (
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                ) : a.tone === 'red' ? (
                  <Zap className="w-4 h-4 shrink-0" />
                ) : (
                  <Wrench className="w-4 h-4 shrink-0" />
                )}
              </div>
              <span className="text-[11px] opacity-85 leading-relaxed">{isEn ? a.descEn : a.descAr}</span>
            </button>
          );
        })}
      </div>

      {/* Active Command Preview */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0F0F14] p-5 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              {isEn ? activeAction.labelEn : activeAction.labelAr}
            </h3>
          </div>
          <span className="text-xs font-mono text-zinc-500">
            {osMode === 'windows' ? 'PowerShell / Admin' : 'Bash / Root'}
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-zinc-400">
          {isEn ? activeAction.descEn : activeAction.descAr}
        </p>
        <CodeBlock
          code={
            osMode === 'windows'
              ? activeAction.winCmd(winDisk, winLetter)
              : activeAction.linuxCmd(linuxDev)
          }
          language={osMode === 'windows' ? 'powershell' : 'bash'}
          title={osMode === 'windows' ? 'Windows Admin PowerShell' : 'Linux Terminal (sudo)'}
        />
      </div>

      {/* USB Controller Scripts Browser */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0F0F14] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              {t('سكربتات الفلاشات المتخصصة (حسب المتحكم)', 'USB Controller Scripts Library')}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={famFilter}
              onChange={(e) => {
                setFamFilter(e.target.value);
                setSelectedScriptIdx(0);
              }}
              className="px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#09090D] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100"
            >
              <option value="all">{t('كل متحكمات الفلاشات (20)', 'All USB Controllers (20)')}</option>
              {usbFamilies.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.shortLabel} ({f.vidPidOrSig})
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute top-1/2 -translate-y-1/2 right-2.5 pointer-events-none" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSelectedScriptIdx(0);
                }}
                placeholder={t('ابحث...', 'Search...')}
                className="pl-3 pr-8 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#09090D] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 max-h-80 overflow-y-auto space-y-1.5 pl-1">
            {filteredScripts.map((s, idx) => (
              <button
                key={s.filename}
                type="button"
                onClick={() => setSelectedScriptIdx(idx)}
                className={`w-full px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isEn ? 'text-left' : 'text-right'
                } ${
                  selectedScript?.filename === s.filename
                    ? 'bg-red-950/50 border-red-500/70 text-white'
                    : 'bg-slate-50 dark:bg-[#14141A] border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-red-500/50'
                }`}
              >
                <span className="truncate">{isEn ? s.titleEn : s.titleAr}</span>
                <HardDrive className="w-3.5 h-3.5 shrink-0 opacity-60" />
              </button>
            ))}
          </div>
          <div className="lg:col-span-7">
            {selectedScript ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-emerald-500 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{selectedScript.relPath}</span>
                </div>
                <CodeBlock
                  code={selectedScript.content}
                  language={selectedScript.os === 'windows' ? 'powershell' : 'bash'}
                  title={selectedScript.filename}
                />
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500 border border-dashed border-zinc-700 rounded-xl">
                {t('لا توجد نتائج مطابقة للبحث.', 'No matching scripts.')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
