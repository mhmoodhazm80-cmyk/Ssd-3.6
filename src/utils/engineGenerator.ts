import { EngineConfig } from '../types/ssd';

function safeLabel(input: string): string {
  const cleaned = input.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 16);
  return cleaned || 'SSD_ZERO';
}

function safeLinuxDevice(path: string): string {
  const trimmed = path.trim();
  if (/^\/dev\/(sd[a-z]|nvme\d+n\d+)$/.test(trimmed)) return trimmed;
  return '/dev/sdb';
}

export function generateEngineCode(config: EngineConfig): {
  filename: string;
  language: 'c' | 'powershell' | 'bash' | 'cmd';
  code: string;
  compileInstructions: string;
} {
  const label = safeLabel(config.volumeLabel);
  const driveIdx = Math.max(0, Math.min(31, Math.floor(config.windowsDriveIndex)));
  const linuxDev = safeLinuxDevice(config.linuxDevicePath);
  const wipeMb = Math.max(4, Math.min(1024, Math.floor(config.wipeMb)));

  if (config.target === 'win_c') {
    const gptOrMbrFlag =
      config.partitionStyle === 'GPT'
        ? 'PARTITION_STYLE_GPT'
        : config.partitionStyle === 'MBR'
          ? 'PARTITION_STYLE_MBR'
          : 'PARTITION_STYLE_RAW';

    const code = `/*
 * =============================================================================
 * Genius SSD Lab — Windows Native Kernel-Level Drive Wiper & Reset Tool
 * File: genius_ssd_wiper.c
 * Purpose: Raw unbuffered sector overwrite (head + tail), volume lock/dismount,
 *          partition layout destruction, and forced GPT/MBR re-initialization
 *          directly via Win32 DeviceIoControl (bypassing VDS / Explorer cache).
 *
 * Compile (MinGW-w64):
 *   gcc -O2 -Wall -Wextra genius_ssd_wiper.c -o genius_ssd_wiper.exe -lole32 -luuid
 *
 * Compile (MSVC Developer Command Prompt):
 *   cl /O2 /W4 genius_ssd_wiper.c /Fe:genius_ssd_wiper.exe ole32.lib rpcrt4.lib
 *
 * Run as Administrator:
 *   genius_ssd_wiper.exe ${driveIdx}
 * =============================================================================
 */

#define _WIN32_WINNT 0x0601
#define UNICODE
#define _UNICODE

#include <windows.h>
#include <winioctl.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <rpc.h>

#define DEFAULT_DRIVE_INDEX ${driveIdx}
#define WIPE_REGION_MB      ${wipeMb}ULL
#define CHUNK_BYTES         (1024ULL * 1024ULL) /* 1 MiB, sector-aligned */
#define FORCE_STYLE         ${gptOrMbrFlag}
#define FULL_ZERO_PASS      ${config.wipeMode === 'nuclear' ? 1 : 0}

static void print_win32_hint(DWORD err) {
    printf("Win32 Error Code: %lu (0x%08lX)\\n", err, err);
    switch (err) {
        case ERROR_ACCESS_DENIED:
            printf("HINT: Run CMD/PowerShell as Administrator! Also close Explorer/DiskMgmt.\\n");
            break;
        case ERROR_WRITE_PROTECT:
            printf("HINT: Media is WRITE PROTECTED (Read-Only Lock / Firmware Panic).\\n");
            printf("      Try Linux hdparm/nvme sanitize or controller MPTool.\\n");
            break;
        case ERROR_NOT_READY:
            printf("HINT: Drive not ready (ROM Mode / dead NAND / disconnected).\\n");
            break;
        case ERROR_IO_DEVICE:
            printf("HINT: Raw I/O Device Error (1117). Firmware FTL failure or bad SATA cable.\\n");
            break;
        case ERROR_CRC:
            printf("HINT: CRC Data Error (23). Replace SATA cable/port or scan NAND.\\n");
            break;
        case ERROR_INVALID_PARAMETER:
            printf("HINT: Invalid alignment or unsupported IOCTL for this USB bridge.\\n");
            break;
        default:
            printf("HINT: Check cable, SATA AHCI mode, or switch to Linux LiveUSB.\\n");
            break;
    }
}

static void print_drive_identity(HANDLE hDisk) {
    STORAGE_PROPERTY_QUERY query;
    BYTE buf[1024];
    DWORD bytesReturned = 0;

    ZeroMemory(&query, sizeof(query));
    query.PropertyId = StorageDeviceProperty;
    query.QueryType = PropertyStandardQuery;
    ZeroMemory(buf, sizeof(buf));

    if (DeviceIoControl(hDisk, IOCTL_STORAGE_QUERY_PROPERTY,
                        &query, sizeof(query),
                        buf, sizeof(buf),
                        &bytesReturned, NULL)) {
        STORAGE_DEVICE_DESCRIPTOR *desc = (STORAGE_DEVICE_DESCRIPTOR *)buf;
        const char *vendor  = desc->VendorIdOffset  ? (const char *)(buf + desc->VendorIdOffset)  : "Unknown";
        const char *product = desc->ProductIdOffset ? (const char *)(buf + desc->ProductIdOffset) : "Unknown";
        const char *serial  = desc->SerialNumberOffset ? (const char *)(buf + desc->SerialNumberOffset) : "N/A";
        printf("Vendor : %s\\n", vendor);
        printf("Model  : %s\\n", product);
        printf("Serial : %s\\n", serial);
        printf("Bus    : %d (3=ATA, 7=USB, 11=SATA, 17=NVMe)\\n", (int)desc->BusType);
        if (desc->BusType == BusTypeUsb) {
            printf("WARNING: USB bridge detected! Direct SATA/NVMe port is strongly recommended.\\n");
        }
    }
}

static int dismount_volumes_on_disk(DWORD diskIndex) {
    WCHAR volName[MAX_PATH];
    HANDLE hFind = FindFirstVolumeW(volName, MAX_PATH);
    if (hFind == INVALID_HANDLE_VALUE) {
        return 0;
    }

    int count = 0;
    do {
        size_t len = wcslen(volName);
        if (len > 0 && volName[len - 1] == L'\\\\') {
            volName[len - 1] = L'\\0';
        }
        HANDLE hVol = CreateFileW(volName,
                                  GENERIC_READ | GENERIC_WRITE,
                                  FILE_SHARE_READ | FILE_SHARE_WRITE,
                                  NULL,
                                  OPEN_EXISTING,
                                  0,
                                  NULL);
        if (hVol != INVALID_HANDLE_VALUE) {
            VOLUME_DISK_EXTENTS extents;
            DWORD ret = 0;
            if (DeviceIoControl(hVol, IOCTL_VOLUME_GET_VOLUME_DISK_EXTENTS,
                                NULL, 0, &extents, sizeof(extents), &ret, NULL)) {
                for (DWORD i = 0; i < extents.NumberOfDiskExtents; i++) {
                    if (extents.Extents[i].DiskNumber == diskIndex) {
                        DWORD tmp = 0;
                        printf("Locking & dismounting volume on PhysicalDrive%lu ...\\n", diskIndex);
                        DeviceIoControl(hVol, FSCTL_LOCK_VOLUME, NULL, 0, NULL, 0, &tmp, NULL);
                        DeviceIoControl(hVol, FSCTL_DISMOUNT_VOLUME, NULL, 0, NULL, 0, &tmp, NULL);
                        count++;
                        break;
                    }
                }
            }
            CloseHandle(hVol);
        }
    } while (FindNextVolumeW(hFind, volName, MAX_PATH));

    FindVolumeClose(hFind);
    return count;
}

static BOOL zero_range(HANDLE hDisk, uint64_t startOffset, uint64_t lengthBytes, BYTE *zeroBuf, uint64_t bufSize, DWORD sectorSize) {
    uint64_t alignedStart = (startOffset / sectorSize) * sectorSize;
    uint64_t offset = alignedStart;
    uint64_t remaining = lengthBytes;

    while (remaining > 0) {
        DWORD toWrite = (remaining > bufSize) ? (DWORD)bufSize : (DWORD)((remaining / sectorSize) * sectorSize);
        if (toWrite == 0) break;

        LARGE_INTEGER li;
        li.QuadPart = (LONGLONG)offset;
        if (!SetFilePointerEx(hDisk, li, NULL, FILE_BEGIN)) {
            printf("SetFilePointerEx failed at offset %llu\\n", (unsigned long long)offset);
            print_win32_hint(GetLastError());
            return FALSE;
        }

        DWORD written = 0;
        if (!WriteFile(hDisk, zeroBuf, toWrite, &written, NULL) || written != toWrite) {
            printf("WriteFile failed at offset %llu (wrote %lu/%lu bytes)\\n",
                   (unsigned long long)offset, written, toWrite);
            print_win32_hint(GetLastError());
            return FALSE;
        }

        offset += written;
        remaining -= written;

        if ((offset % (64ULL * 1024ULL * 1024ULL)) == 0) {
            printf("  ...zeroed up to %llu MiB\\n", (unsigned long long)(offset / (1024ULL * 1024ULL)));
        }
    }
    return TRUE;
}

static BOOL force_reinit_partition_table(HANDLE hDisk) {
    if (FORCE_STYLE == PARTITION_STYLE_RAW) {
        printf("Leaving disk in clean RAW state (uninitialized) as requested.\\n");
        return TRUE;
    }

    CREATE_DISK disk;
    ZeroMemory(&disk, sizeof(disk));
    disk.PartitionStyle = FORCE_STYLE;

    if (FORCE_STYLE == PARTITION_STYLE_GPT) {
        GUID newGuid;
        if (UuidCreate(&newGuid) == RPC_S_OK) {
            disk.Gpt.DiskId = newGuid;
        }
        disk.Gpt.MaxPartitionCount = 128;
    } else if (FORCE_STYLE == PARTITION_STYLE_MBR) {
        disk.Mbr.Signature = (DWORD)(GetTickCount() ^ 0x47454E53UL); /* "GENS" */
    }

    DWORD ret = 0;
    if (!DeviceIoControl(hDisk, IOCTL_DISK_CREATE_DISK,
                         &disk, sizeof(disk),
                         NULL, 0, &ret, NULL)) {
        printf("IOCTL_DISK_CREATE_DISK failed.\\n");
        print_win32_hint(GetLastError());
        return FALSE;
    }

    DeviceIoControl(hDisk, IOCTL_DISK_UPDATE_PROPERTIES, NULL, 0, NULL, 0, &ret, NULL);
    return TRUE;
}

int wmain(int argc, wchar_t *argv[]) {
    DWORD driveIndex = DEFAULT_DRIVE_INDEX;
    if (argc >= 2) {
        driveIndex = (DWORD)_wtoi(argv[1]);
    }

    printf("=======================================================\\n");
    printf("  Genius SSD Lab - Native Win32 IOCTL Drive Reset Tool\\n");
    printf("=======================================================\\n");

    /* Hard safety lock to protect the shop Windows boot disk */
    if (driveIndex == 0) {
        printf("ABORTED: Refusing to touch PhysicalDrive0 (OS Boot Disk protection).\\n");
        printf("Connect target SSD as PhysicalDrive1, 2, 3... and pass its number.\\n");
        return 1;
    }

    WCHAR path[64];
    swprintf(path, 64, L"\\\\\\\\.\\\\PhysicalDrive%lu", driveIndex);
    printf("Target device: %ls\\n", path);

    dismount_volumes_on_disk(driveIndex);

    HANDLE hDisk = CreateFileW(path,
                               GENERIC_READ | GENERIC_WRITE,
                               FILE_SHARE_READ | FILE_SHARE_WRITE,
                               NULL,
                               OPEN_EXISTING,
                               FILE_FLAG_NO_BUFFERING | FILE_FLAG_WRITE_THROUGH,
                               NULL);
    if (hDisk == INVALID_HANDLE_VALUE) {
        printf("ERROR: Cannot open %ls\\n", path);
        print_win32_hint(GetLastError());
        return 2;
    }

    print_drive_identity(hDisk);

    DISK_GEOMETRY_EX geom;
    DWORD bytesRet = 0;
    if (!DeviceIoControl(hDisk, IOCTL_DISK_GET_DRIVE_GEOMETRY_EX,
                         NULL, 0, &geom, sizeof(geom), &bytesRet, NULL)) {
        printf("ERROR: IOCTL_DISK_GET_DRIVE_GEOMETRY_EX failed.\\n");
        print_win32_hint(GetLastError());
        CloseHandle(hDisk);
        return 3;
    }

    uint64_t diskSize = (uint64_t)geom.DiskSize.QuadPart;
    DWORD sectorSize = geom.Geometry.BytesPerSector ? geom.Geometry.BytesPerSector : 512;
    printf("Disk Size   : %llu bytes (%.2f GiB)\\n",
           (unsigned long long)diskSize,
           (double)diskSize / (1024.0 * 1024.0 * 1024.0));
    printf("Sector Size : %lu bytes\\n", sectorSize);

    /* Interactive confirmation */
    char expected[64];
    char input[64];
    snprintf(expected, sizeof(expected), "WIPE-%lu", driveIndex);
    printf("\\nTHIS WILL DESTROY ALL DATA ON PhysicalDrive%lu.\\n", driveIndex);
    printf("Type '%s' to continue: ", expected);
    if (!fgets(input, sizeof(input), stdin)) {
        CloseHandle(hDisk);
        return 4;
    }
    input[strcspn(input, "\\r\\n")] = 0;
    if (strcmp(input, expected) != 0) {
        printf("Confirmation mismatch. Aborted cleanly.\\n");
        CloseHandle(hDisk);
        return 0;
    }

    /* Step 1: Delete existing drive layout */
    printf("\\n[1/4] Sending IOCTL_DISK_DELETE_DRIVE_LAYOUT ...\\n");
    DWORD ret = 0;
    if (!DeviceIoControl(hDisk, IOCTL_DISK_DELETE_DRIVE_LAYOUT,
                         NULL, 0, NULL, 0, &ret, NULL)) {
        printf("WARN: Delete layout returned non-zero (continuing with raw zero write).\\n");
        print_win32_hint(GetLastError());
    }

    /* Step 2: Allocate page-aligned zero buffer */
    BYTE *zeroBuf = (BYTE *)VirtualAlloc(NULL, (SIZE_T)CHUNK_BYTES, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
    if (!zeroBuf) {
        printf("ERROR: VirtualAlloc failed.\\n");
        CloseHandle(hDisk);
        return 5;
    }
    ZeroMemory(zeroBuf, (SIZE_T)CHUNK_BYTES);

    /* Step 3: Raw unbuffered wipe */
    uint64_t regionBytes = WIPE_REGION_MB * 1024ULL * 1024ULL;
    if (FULL_ZERO_PASS) {
        printf("[2/4] FULL NUCLEAR ZERO-FILL across entire drive ...\\n");
        if (!zero_range(hDisk, 0, diskSize, zeroBuf, CHUNK_BYTES, sectorSize)) {
            VirtualFree(zeroBuf, 0, MEM_RELEASE);
            CloseHandle(hDisk);
            return 6;
        }
    } else {
        uint64_t headBytes = (regionBytes < diskSize) ? regionBytes : diskSize;
        printf("[2/4] Zero-filling first %llu MiB (MBR/GPT primary + boot records) ...\\n",
               (unsigned long long)(headBytes / (1024ULL * 1024ULL)));
        if (!zero_range(hDisk, 0, headBytes, zeroBuf, CHUNK_BYTES, sectorSize)) {
            VirtualFree(zeroBuf, 0, MEM_RELEASE);
            CloseHandle(hDisk);
            return 6;
        }

        if (diskSize > headBytes * 2) {
            uint64_t tailStart = diskSize - headBytes;
            printf("[3/4] Zero-filling last %llu MiB (GPT backup header) ...\\n",
                   (unsigned long long)(headBytes / (1024ULL * 1024ULL)));
            zero_range(hDisk, tailStart, headBytes, zeroBuf, CHUNK_BYTES, sectorSize);
        }
    }

    FlushFileBuffers(hDisk);
    VirtualFree(zeroBuf, 0, MEM_RELEASE);

    /* Step 4: Recreate clean GPT/MBR */
    printf("[4/4] Re-initializing partition table & refreshing OS cache ...\\n");
    if (!force_reinit_partition_table(hDisk)) {
        CloseHandle(hDisk);
        return 7;
    }

    CloseHandle(hDisk);
    printf("\\nSUCCESS: PhysicalDrive%lu reset completed cleanly.\\n", driveIndex);
    printf("Recommended next step: Open Disk Management or run Format + SMART check.\\n");
    return 0;
}
`;
    return {
      filename: 'genius_ssd_wiper.c',
      language: 'c',
      code,
      compileInstructions: `1) ثبّت MinGW-w64 (أو MSYS2) على جهاز Windows الخاص بالورشة.
2) افتح Command Prompt في نفس مجلد الملف ونفّذ:
   gcc -O2 -Wall genius_ssd_wiper.c -o genius_ssd_wiper.exe -lole32 -lrpcrt4
3) لمعرفة رقم القرص نفّذ: wmic diskdrive get index,model,size,serialnumber
4) شغّل الملف كمسؤول (Administrator):
   genius_ssd_wiper.exe ${driveIdx}`,
    };
  }

  if (config.target === 'win_ps') {
    const code = `# =============================================================================
# Genius SSD Lab — PowerShell Raw Force-Reset & Zero Engine
# Target: PhysicalDrive${driveIdx}  |  Mode: ${config.wipeMode.toUpperCase()}  |  Style: ${config.partitionStyle}
# Run PowerShell as Administrator!
# =============================================================================

param(
    [int]$DiskNumber = ${driveIdx},
    [int]$WipeMB     = ${wipeMb}
)

$ErrorActionPreference = 'Stop'

# Safety check: Require Admin & block Disk 0
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) { throw "يجب تشغيل PowerShell كمسؤول (Run as Administrator)." }
if ($DiskNumber -eq 0) { throw "حماية النظام: ممنوع لمس القرص رقم 0 (هارد النظام)." }

Write-Host "=== Genius SSD Lab - Drive Inspector ===" -ForegroundColor Cyan
Get-Disk | Format-Table Number, FriendlyName, SerialNumber, @{L='SizeGB';E={[math]::Round($_.Size/1GB,2)}}, PartitionStyle, IsReadOnly, IsOffline, OperationalStatus -AutoSize

$disk = Get-Disk -Number $DiskNumber
Write-Host "Selected Disk #$($disk.Number): $($disk.FriendlyName) | Serial: $($disk.SerialNumber) | Size: $([math]::Round($disk.Size/1GB,2)) GB" -ForegroundColor Yellow

$confirm = Read-Host "سيتم مسح جميع البيانات على القرص #$DiskNumber نهائياً. اكتب WIPE-$DiskNumber للتأكيد"
if ($confirm -ne "WIPE-$DiskNumber") {
    Write-Host "تم الإلغاء بأمان." -ForegroundColor Gray
    exit 0
}

# 1. Clear Read-Only & Offline flags
Write-Host "[1/5] Clearing ReadOnly / Offline flags..."
Set-Disk -Number $DiskNumber -IsReadOnly $false -ErrorAction SilentlyContinue
Set-Disk -Number $DiskNumber -IsOffline  $false -ErrorAction SilentlyContinue

# 2. Remove all partitions via Clear-Disk (ignore VDS failures and continue raw)
Write-Host "[2/5] Running Clear-Disk..."
try {
    Clear-Disk -Number $DiskNumber -RemoveData -RemoveOEM -Confirm:$false
} catch {
    Write-Warning "Clear-Disk failed ($($_.Exception.Message)) — switching to direct raw PhysicalDrive overwrite!"
}

# 3. Direct unbuffered zero write to head & tail via .NET FileStream
Write-Host "[3/5] Direct raw zero overwrite on \\\\.\\PhysicalDrive$DiskNumber ..."
$rawPath = "\\\\.\\PhysicalDrive$DiskNumber"
$fs = New-Object System.IO.FileStream($rawPath, [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::ReadWrite)
try {
    $bufferSize = 1MB
    $zero = New-Object byte[] $bufferSize
    $headMB = [math]::Min($WipeMB, [math]::Floor($disk.Size / 1MB))

    # Head wipe
    $fs.Position = 0
    for ($i = 0; $i -lt $headMB; $i++) {
        $fs.Write($zero, 0, $zero.Length)
    }

    # Tail wipe (backup GPT header)
    if ($disk.Size -gt ($headMB * 2MB)) {
        $tailStart = [long](([math]::Floor(($disk.Size - ($headMB * 1MB)) / 4096)) * 4096)
        $fs.Position = $tailStart
        for ($i = 0; $i -lt $headMB; $i++) {
            $fs.Write($zero, 0, $zero.Length)
        }
    }

    ${
      config.wipeMode === 'nuclear'
        ? `# Full pass warning: write zeros across remaining capacity
    Write-Host "    Full NUCLEAR pass enabled — this may take several minutes..."
    $fs.Position = 0
    $totalMB = [math]::Floor($disk.Size / 1MB)
    for ($i = 0; $i -lt $totalMB; $i++) {
        $fs.Write($zero, 0, $zero.Length)
        if ($i % 1024 -eq 0) { Write-Host ("    Zeroed {0} / {1} MB" -f $i, $totalMB) }
    }`
        : '# Quick head+tail raw zero completed.'
    }
    $fs.Flush()
} finally {
    $fs.Close()
}

# 4. Refresh cache & rebuild partition table
Write-Host "[4/5] Rebuilding partition table (${config.partitionStyle})..."
Update-HostStorageCache
Start-Sleep -Seconds 2

${
  config.partitionStyle === 'RAW'
    ? 'Write-Host "Leaving disk in RAW uninitialized state as configured."'
    : `Initialize-Disk -Number $DiskNumber -PartitionStyle ${config.partitionStyle}
${
  config.fileSystem === 'NONE'
    ? 'Write-Host "Partition table created (no volume formatted)."'
    : `New-Partition -DiskNumber $DiskNumber -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem ${config.fileSystem} -NewFileSystemLabel "${label}" -Confirm:$false`
}`
}

${
  config.includeSmartDump
    ? `# 5. Reliability Counters Snapshot
Write-Host "[5/5] Saving SMART / Reliability counters..."
$pd = Get-PhysicalDisk | Where-Object { $_.DeviceId -eq "$DiskNumber" }
if ($pd) {
    $rel = $pd | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue
    $report = [ordered]@{
        Timestamp = (Get-Date).ToString("s")
        FriendlyName = $pd.FriendlyName
        SerialNumber = $pd.SerialNumber
        HealthStatus = $pd.HealthStatus
        Wear = $rel.Wear
        Temperature = $rel.Temperature
        ReadErrorsTotal = $rel.ReadErrorsTotal
        WriteErrorsTotal = $rel.WriteErrorsTotal
    }
    $out = "$env:USERPROFILE\\Desktop\\genius_ssd_$($pd.SerialNumber)_report.json"
    $report | ConvertTo-Json | Set-Content -Path $out -Encoding UTF8
    Write-Host "Saved SMART report: $out" -ForegroundColor Green
}`
    : ''
}

Write-Host "DONE: Disk #$DiskNumber reset completed." -ForegroundColor Green
`;
    return {
      filename: `genius_reset_disk${driveIdx}.ps1`,
      language: 'powershell',
      code,
      compileInstructions: `1) احفظ الملف على سطح المكتب باسم genius_reset_disk${driveIdx}.ps1.
2) افتح PowerShell كمسؤول (Run as Administrator).
3) اسمح بتشغيل السكربت للجلسة الحالية فقط:
   Set-ExecutionPolicy -Scope Process Bypass
   .\\genius_reset_disk${driveIdx}.ps1`,
    };
  }

  if (config.target === 'linux_sh') {
    const isNvme = linuxDev.includes('nvme');
    const ctrlDev = isNvme ? linuxDev.replace(/n\d+$/, '') : linuxDev;
    const code = `#!/usr/bin/env bash
# =============================================================================
# Genius SSD Lab — Linux LiveUSB Aggressive Wipe & Repair Pipeline
# Target: ${linuxDev}   |   Mode: ${config.wipeMode.toUpperCase()}   |   Style: ${config.partitionStyle}
# =============================================================================
set -u

DEV="\${1:-${linuxDev}}"
WIPE_MB="${wipeMb}"
LOG_DIR="./genius_ssd_logs"
mkdir -p "$LOG_DIR"

if [[ $EUID -ne 0 ]]; then
  echo "ERROR: Run with sudo -> sudo bash $0 $DEV"
  exit 1
fi

if [[ ! -b "$DEV" ]]; then
  echo "ERROR: Block device $DEV not found! Check lsblk."
  exit 2
fi

# Safety guard: refuse to wipe the device backing root "/"
ROOT_SRC=$(findmnt -no SOURCE / 2>/dev/null || true)
ROOT_PARENT=$(lsblk -no PKNAME "$ROOT_SRC" 2>/dev/null | head -n1 || true)
if [[ -n "$ROOT_PARENT" && "$DEV" == "/dev/$ROOT_PARENT" ]]; then
  echo "ABORTED: $DEV contains the active OS root filesystem!"
  exit 3
fi

echo "=== Genius SSD Lab — Target Inspection ==="
lsblk -o NAME,MODEL,SERIAL,SIZE,RO,STATE,TRAN "$DEV" || true
MODEL=$(lsblk -dn -o MODEL "$DEV" 2>/dev/null | tr ' ' '_' || echo "UNKNOWN")
SERIAL=$(lsblk -dn -o SERIAL "$DEV" 2>/dev/null | tr -cd 'A-Za-z0-9_-' || echo "NOSERIAL")
STAMP=$(date +%Y%m%d_%H%M%S)
REPORT="$LOG_DIR/\${SERIAL}_\${STAMP}.log"

echo ""
echo "WARNING: ALL DATA ON $DEV ($MODEL / $SERIAL) WILL BE DESTROYED."
read -r -p "Type WIPE-OK to proceed: " ANS
if [[ "$ANS" != "WIPE-OK" ]]; then
  echo "Aborted safely."
  exit 0
fi

{
  echo "=== Genius SSD Lab Report: $STAMP ==="
  echo "Device: $DEV | Model: $MODEL | Serial: $SERIAL"
  echo "--- Pre-wipe lsblk ---"
  lsblk -o NAME,SIZE,RO,LOG-SEC,PHY-SEC,TRAN "$DEV" || true
  ${
    config.includeSmartDump
      ? `echo "--- Pre-wipe SMART ---"
  smartctl -x "$DEV" 2>&1 || smartctl -d sat -x "$DEV" 2>&1 || true`
      : ''
  }
} | tee "$REPORT"

# Step 1: Unmount & kill DM/RAID/MD locks
echo "[1/7] Unmounting & clearing software locks..."
umount \${DEV}?* 2>/dev/null || true
blockdev --setrw "$DEV" 2>/dev/null || true
mdadm --zero-superblock "$DEV" 2>/dev/null || true
wipefs -a -f "$DEV" || true
sgdisk --zap-all "$DEV" 2>/dev/null || true

# Step 2: Reduce SATA queue depth to stabilize flaky SSD controllers
SYS_NAME=$(basename "$DEV")
if [[ -f "/sys/block/$SYS_NAME/device/queue_depth" ]]; then
  echo 1 > "/sys/block/$SYS_NAME/device/queue_depth" 2>/dev/null || true
fi

${
  config.includeNvmeSanitize && isNvme
    ? `# Step 3: NVMe Sanitize & Format (hardware-level reset)
echo "[2/7] Executing NVMe Sanitize & Format on ${ctrlDev}..."
nvme sanitize "${ctrlDev}" --sanact=2 2>&1 | tee -a "$REPORT" || true
sleep 3
nvme format "$DEV" --lbaf=0 --ses=1 --force 2>&1 | tee -a "$REPORT" || true`
    : ''
}

${
  config.includeSecurityErase && !isNvme
    ? `# Step 3: ATA Secure Erase (if drive is not frozen)
echo "[2/7] Checking ATA Security Frozen status..."
if hdparm -I "$DEV" 2>/dev/null | grep -q "not[[:space:]]*frozen"; then
  echo "Drive is NOT frozen -> running ATA Security Erase Enhanced..."
  hdparm --user-master u --security-set-pass GENIUS "$DEV" 2>&1 | tee -a "$REPORT" || true
  hdparm --user-master u --security-erase-enhanced GENIUS "$DEV" 2>&1 | tee -a "$REPORT" || \
  hdparm --user-master u --security-erase GENIUS "$DEV" 2>&1 | tee -a "$REPORT" || true
else
  echo "Drive is FROZEN (run 'sudo systemctl suspend', wake up, then re-run)." | tee -a "$REPORT"
fi`
    : ''
}

${
  config.includeTrimOrDiscard
    ? `# Step 4: Force full TRIM / Discard (clears stuck SLC cache & FTL map)
echo "[3/7] Running blkdiscard -f..."
blkdiscard -f -v "$DEV" 2>&1 | tee -a "$REPORT" || true`
    : ''
}

# Step 5: Direct unbuffered zero-fill
echo "[4/7] Direct zero overwrite (head ${wipeMb}MB + tail ${wipeMb}MB)..."
dd if=/dev/zero of="$DEV" bs=1M count="$WIPE_MB" oflag=direct conv=fsync status=progress 2>&1 | tee -a "$REPORT" || true

TOTAL_SECS=$(blockdev --getsz "$DEV" 2>/dev/null || echo 0)
TOTAL_MB=$(( TOTAL_SECS / 2048 ))
if [[ "$TOTAL_MB" -gt $(( WIPE_MB * 2 )) ]]; then
  TAIL_SEEK=$(( TOTAL_MB - WIPE_MB ))
  dd if=/dev/zero of="$DEV" bs=1M seek="$TAIL_SEEK" count="$WIPE_MB" oflag=direct conv=fsync status=progress 2>&1 | tee -a "$REPORT" || true
fi

${
  config.wipeMode === 'nuclear'
    ? `echo "[4b/7] Full NUCLEAR zero pass across entire disk..."
dd if=/dev/zero of="$DEV" bs=4M oflag=direct conv=fsync status=progress 2>&1 | tee -a "$REPORT" || true`
    : ''
}

# Step 6: Rebuild partition table
echo "[5/7] Re-reading partition table & creating ${config.partitionStyle}..."
blockdev --rereadpt "$DEV" 2>/dev/null || true
${
  config.partitionStyle === 'RAW'
    ? 'echo "Left RAW as configured."'
    : `parted -s "$DEV" mklabel ${config.partitionStyle.toLowerCase()}
${
  config.fileSystem === 'NTFS'
    ? `parted -s "$DEV" mkpart primary ntfs 1MiB 100%
partprobe "$DEV" 2>/dev/null || true
sleep 1
PART="\${DEV}$( [[ "$DEV" == *nvme* ]] && echo 'p1' || echo '1' )"
mkfs.ntfs -Q -L "${label}" "$PART" 2>&1 | tee -a "$REPORT" || true`
    : config.fileSystem === 'exFAT'
      ? `parted -s "$DEV" mkpart primary 1MiB 100%
partprobe "$DEV" 2>/dev/null || true
sleep 1
PART="\${DEV}$( [[ "$DEV" == *nvme* ]] && echo 'p1' || echo '1' )"
mkfs.exfat -n "${label}" "$PART" 2>&1 | tee -a "$REPORT" || true`
      : 'echo "Partition table initialized without formatting."'
}`
}

${
  config.includeSurfaceVerify
    ? `# Step 7: Quick read/write CRC32C verification (detects fake "OK" drives)
echo "[6/7] Running quick verification test (4 GiB)..."
if command -v fio >/dev/null 2>&1; then
  fio --name=genius_qc --filename="$DEV" --rw=write --bs=1M --size=4G --direct=1 --verify=crc32c --do_verify=1 2>&1 | tee -a "$REPORT" || true
else
  echo "fio not installed (optional): sudo apt install fio" | tee -a "$REPORT"
fi`
    : ''
}

echo "[7/7] Completed! Report saved to: $REPORT"
echo "IMPORTANT: Perform a 10-second Power Cycle and re-check lsblk before marking ready for sale."
`;
    return {
      filename: `genius_linux_repair.sh`,
      language: 'bash',
      code,
      compileInstructions: `1) شغّل الكمبيوتر على فلاشة Ubuntu / SystemRescue LiveUSB.
2) تأكد من تثبيت الأدوات (مرة واحدة): sudo apt update && sudo apt install -y gdisk hdparm nvme-cli smartmontools ntfs-3g fio
3) أعطِ صلاحية التنفيذ وشغّل السكربت:
   chmod +x genius_linux_repair.sh
   sudo ./genius_linux_repair.sh ${linuxDev}`,
    };
  }

  // win_bat
  const code = `@echo off
setlocal EnableExtensions
title Genius SSD Lab - Fast DiskPart Reset Launcher
color 0B

:: Check Administrator rights
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Please right-click this file and choose "Run as Administrator".
    pause
    exit /b 1
)

echo ========================================================
echo   Genius SSD Lab - DiskPart Force Clean and Rebuild
echo ========================================================
echo.
wmic diskdrive get index,model,interfaceType,size,serialnumber
echo.
set /p DISK_NUM="Enter target Disk Number (DO NOT enter 0!): "
if "%DISK_NUM%"=="" exit /b 1
if "%DISK_NUM%"=="0" (
    echo [ABORTED] Refusing to wipe Disk 0 (OS Boot Drive)!
    pause
    exit /b 1
)

echo.
echo [WARNING] ALL DATA on Disk %DISK_NUM% will be erased forever!
set /p CONF="Type YES to continue: "
if /I not "%CONF%"=="YES" exit /b 0

set SCRIPT_FILE=%TEMP%\\genius_dp_%DISK_NUM%.txt
set LOG_FILE=%USERPROFILE%\\Desktop\\genius_disk_%DISK_NUM%_log.txt

> "%SCRIPT_FILE%" (
    echo select disk %DISK_NUM%
    echo detail disk
    echo attributes disk clear readonly
    echo online disk
    echo clean ${config.wipeMode === 'nuclear' ? 'all' : ''}
    ${config.partitionStyle === 'GPT' ? 'echo convert gpt' : config.partitionStyle === 'MBR' ? 'echo convert mbr' : ''}
    ${config.partitionStyle !== 'RAW' ? 'echo create partition primary' : ''}
    ${config.partitionStyle !== 'RAW' && config.fileSystem !== 'NONE' ? `echo format fs=${config.fileSystem.toLowerCase()} quick label="${label}"` : ''}
    ${config.partitionStyle !== 'RAW' ? 'echo assign' : ''}
    echo exit
)

echo.
echo Running DiskPart...
diskpart /s "%SCRIPT_FILE%" > "%LOG_FILE%" 2>&1
type "%LOG_FILE%"
del "%SCRIPT_FILE%" >nul 2>&1

echo.
echo Log saved to: %LOG_FILE%
echo If DiskPart failed with I/O error, switch to Windows C (IOCTL) or Linux LiveUSB script!
pause
`;
  return {
    filename: 'genius_quick_clean.bat',
    language: 'cmd',
    code,
    compileInstructions: `1) احفظ الملف على سطح المكتب باسم genius_quick_clean.bat.
2) اضغط كليك يمين -> Run as administrator.
3) اختر رقم القرص المطلوب (لا تختر 0 أبداً!) وسيُحفظ سجل التنفيذ تلقائياً على سطح المكتب.`,
  };
}
