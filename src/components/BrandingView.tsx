import React, { useMemo, useState } from 'react';
import { BadgeCheck, Shield } from 'lucide-react';
import { CodeBlock } from './CodeBlock';

export const BrandingView: React.FC = () => {
  const [shopName, setShopName] = useState('GENIUS');
  const [ownerName, setOwnerName] = useState('Eng. Ahmed Sherif');
  const [driveTag, setDriveTag] = useState('G-001');
  const [warrantyMonths, setWarrantyMonths] = useState('6');
  const [winLetter, setWinLetter] = useState('E');
  const [linuxDev, setLinuxDev] = useState('/dev/sdb');
  const [tab, setTab] = useState<'stamp' | 'verify' | 'hardware_name'>('stamp');

  const today = new Date().toISOString().slice(0, 10);

  const linuxStamp = useMemo(() => {
    const cleanShop = shopName.replace(/[^A-Za-z0-9_-]/g, '') || 'GENIUS';
    const cleanTag = driveTag.replace(/[^A-Za-z0-9_-]/g, '') || 'G001';
    return `#!/usr/bin/env bash
# Genius Lab — Stamp Drive with Shop Signature (GPT Label + Volume Label + Hidden Warranty JSON)
set -e
DEV="${linuxDev}"
PART="\${DEV}$([[ "${linuxDev}" == *nvme* ]] && echo 'p1' || echo '1')"
SERIAL=$(lsblk -dn -o SERIAL "$DEV" 2>/dev/null | tr -cd 'A-Za-z0-9_-')

# 1) Write GPT internal partition name (visible in fdisk/sgdisk/parted even without mounting!)
sudo sgdisk -c "1:${cleanShop}_${cleanTag}_${today}" "$DEV" 2>/dev/null || true

# 2) Write Volume Label
sudo ntfslabel "$PART" "${cleanShop}_${cleanTag}" 2>/dev/null || \\
sudo exfatlabel "$PART" "${cleanShop}_${cleanTag}" 2>/dev/null || true

# 3) Write hidden warranty signature marker file
mkdir -p /mnt/genius_stamp
sudo mount "$PART" /mnt/genius_stamp
sudo tee /mnt/genius_stamp/.genius_warranty.json >/dev/null <<EOF
{
  "shop": "${shopName}",
  "owner": "${ownerName}",
  "tag": "${driveTag}",
  "serial": "\${SERIAL}",
  "date": "${today}",
  "warranty_months": ${warrantyMonths}
}
EOF
sudo umount /mnt/genius_stamp
echo "STAMPED OK: ${cleanShop}_${cleanTag} (Serial: \${SERIAL})"`;
  }, [shopName, ownerName, driveTag, warrantyMonths, linuxDev, today]);

  const winStamp = useMemo(() => {
    const cleanShop = shopName.replace(/[^A-Za-z0-9_-]/g, '') || 'GENIUS';
    const cleanTag = driveTag.replace(/[^A-Za-z0-9_-]/g, '') || 'G001';
    return `# Genius Lab — Windows Drive Branding & Warranty Stamp
$Letter = "${winLetter}"
$Label  = "${cleanShop}_${cleanTag}"
Set-Volume -DriveLetter $Letter -NewFileSystemLabel $Label.Substring(0, [math]::Min(11, $Label.Length))

$json = [ordered]@{
    shop            = "${shopName}"
    owner           = "${ownerName}"
    tag             = "${driveTag}"
    date            = "${today}"
    warranty_months = ${warrantyMonths}
} | ConvertTo-Json

$marker = "$($Letter):\\.genius_warranty.json"
Set-Content -Path $marker -Value $json -Encoding UTF8
(Get-Item $marker -Force).Attributes = "Hidden,ReadOnly"
Write-Host "Stamped $Letter: as $Label with hidden warranty signature!" -ForegroundColor Green`;
  }, [shopName, ownerName, driveTag, warrantyMonths, winLetter, today]);

  const verifyScript = useMemo(() => {
    return `#!/usr/bin/env bash
# Genius Lab — Verify Returned Drive (Was it sold by Genius?)
DEV="${linuxDev}"
PART="\${DEV}$([[ "${linuxDev}" == *nvme* ]] && echo 'p1' || echo '1')"

echo "=== 1) Hardware Serial & Model ==="
lsblk -o NAME,MODEL,SERIAL,SIZE "$DEV"

echo "=== 2) Internal GPT Partition Name ==="
sudo sgdisk -i 1 "$DEV" 2>/dev/null | grep -i "Partition name" || echo "No GPT name found"

echo "=== 3) Hidden Warranty Marker ==="
mkdir -p /mnt/genius_verify
if sudo mount -o ro "$PART" /mnt/genius_verify 2>/dev/null; then
  if [ -f /mnt/genius_verify/.genius_warranty.json ]; then
    echo ">>> VERIFIED: THIS DRIVE IS FROM ${shopName} <<<"
    cat /mnt/genius_verify/.genius_warranty.json
  else
    echo ">>> NOT FOUND: File marker missing (still check serial in shop inventory!)."
  fi
  sudo umount /mnt/genius_verify
fi`;
  }, [linuxDev, shopName]);

  const hardwareNameGuide = `# تغيير اسم الهارد نفسه من جوه الفيرموير (Model String: مثل "GENIUS SSD 240GB")
# ملاحظة هندسية مهمة:
# 1) متحكمات OEM الكبيرة (Samsung / Intel / WD / Seagate) تقفل اسم الموديل بتوقيع رقمي ولا تقبل تغييره.
# 2) المتحكمات الاقتصادية (SMI / Phison / Realtek / Maxio / Yeestor) تقبل تعديل اسم الهارد أثناء التفليش عبر MPTool:

SMI MPTool (SM2258XT / SM2259XT):
  Edit Config (Pass: 320) -> Model Name = "GENIUS SSD 240GB" -> Vendor = "GENIUS" -> Save -> Start

Realtek SSDMP (RTS5732 / RTS5735):
  Settings -> Device Info -> Model Name = "GENIUS_SSD" -> Start

Yeestor MPTool (YS9082HP / YS9082HC):
  Parameter -> Model = "GENIUS SSD" -> Save -> Start

# النتيجة: أي عميل أو فني يفتح Task Manager أو BIOS أو CrystalDiskInfo هيلاقي اسم الهارد نفسه "GENIUS SSD"!`;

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
      <div className="pb-5 border-b border-slate-200 dark:border-[#1E293B] space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          بصمة محل جينس وتوقيع الهاردات المباعة
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          حط بصمتك واسم <strong>جينس</strong> وكود الهارد وتاريخ البيع داخل كل هارد تبيعه عشان لما يرجع لك أي عميل تعرف فوراً في ثانية هل الهارد من محلك ولا لأ.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#101620] rounded-lg border border-slate-200 dark:border-[#1E293B] w-fit">
        {(
          [
            { id: 'stamp', label: 'وضع بصمة جينس على الهارد' },
            { id: 'verify', label: 'فحص مرتجع (هل من جينس؟)' },
            { id: 'hardware_name', label: 'تغيير اسم الموديل جوه الفيرموير' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-[#0A0E14] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <aside className="xl:col-span-4 rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-200 dark:border-[#1E293B]">
            {tab === 'verify' ? (
              <BadgeCheck className="w-4 h-4 text-emerald-500" />
            ) : (
              <Shield className="w-4 h-4 text-blue-500" />
            )}
            <span>بيانات البصمة</span>
          </div>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs text-slate-500 mb-1">اسم المحل</label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">اسم المسؤول</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs text-slate-500 mb-1">كود الهارد (Tag)</label>
                <input
                  type="text"
                  value={driveTag}
                  onChange={(e) => setDriveTag(e.target.value)}
                  className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">الضمان (شهور)</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs text-slate-500 mb-1">قرص Linux</label>
                <input
                  type="text"
                  value={linuxDev}
                  onChange={(e) => setLinuxDev(e.target.value)}
                  className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">حرف Windows</label>
                <input
                  type="text"
                  maxLength={1}
                  value={winLetter}
                  onChange={(e) => setWinLetter(e.target.value.toUpperCase())}
                  className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </aside>

        <section className="xl:col-span-8 space-y-5">
          {tab === 'stamp' && (
            <>
              <CodeBlock
                code={linuxStamp}
                title="genius_stamp_drive.sh"
                language="bash"
                maxHeightClass="max-h-80"
                onDownload={() => downloadFile('genius_stamp_drive.sh', linuxStamp)}
                downloadLabel="تحميل سكربت Linux"
              />
              <CodeBlock
                code={winStamp}
                title="genius_stamp_drive.ps1"
                language="powershell"
                maxHeightClass="max-h-72"
                onDownload={() => downloadFile('genius_stamp_drive.ps1', winStamp)}
                downloadLabel="تحميل سكربت Windows"
              />
            </>
          )}
          {tab === 'verify' && (
            <CodeBlock
              code={verifyScript}
              title="genius_verify_return.sh"
              language="bash"
              maxHeightClass="max-h-96"
              onDownload={() => downloadFile('genius_verify_return.sh', verifyScript)}
              downloadLabel="تحميل سكربت التحقق"
            />
          )}
          {tab === 'hardware_name' && (
            <CodeBlock
              code={hardwareNameGuide}
              title="firmware_model_rename_guide.txt"
              language="text"
              maxHeightClass="max-h-96"
            />
          )}
        </section>
      </div>
    </div>
  );
};
