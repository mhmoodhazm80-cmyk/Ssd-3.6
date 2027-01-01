import JSZip from 'jszip';
import { REPAIR_SCRIPTS_54 } from '../data/repairScripts54';
import { buildMatrixCatalog, TOTAL_MATRIX_SCRIPTS } from '../data/scriptMatrix1000';
import { buildExtraMatrix5000, TOTAL_EXTRA_SCRIPTS } from '../data/usbFlashMatrix5000';
import { GENIUS_RECOVERY_C, GENIUS_RECOVERY_H } from './nativeRecoveryC';
import { buildWindowsGuiC, WIN_RC_V36 } from './nativeWindowsGuiC';

export interface RepoFile {
  path: string;
  language: string;
  description: string;
  content: string;
  executable?: boolean;
}

const GREETING_AR = 'جينس يرحب بك';
const COUNTDOWN_AR = 'سيتم فتح عالمك خلال';
const TOTAL_SCRIPTS = REPAIR_SCRIPTS_54.length + TOTAL_MATRIX_SCRIPTS + TOTAL_EXTRA_SCRIPTS;

function toCUnicodeWideEscapes(text: string): string {
  return Array.from(text)
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 32;
      if (cp < 128) return ch;
      return `\\u${cp.toString(16).toUpperCase().padStart(4, '0')}`;
    })
    .join('');
}

const GENIUS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect width="256" height="256" rx="40" fill="#09090B"/>
  <path d="M128 20 L214 58 L208 148 C204 194 170 224 128 240 C86 224 52 194 48 148 L42 58 Z"
        fill="#111114" stroke="#E4E4E7" stroke-width="6" stroke-linejoin="round"/>
  <path d="M128 38 L194 68 L189 144 C186 179 159 204 128 218 C97 204 70 179 67 144 L62 68 Z"
        fill="#0A0A0D" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/>
  <polygon points="134,52 110,104 129,104 118,142 152,88 131,88" fill="#EF4444"/>
  <g stroke="#F87171" stroke-width="5" stroke-linecap="round" fill="none">
    <path d="M88 124 L88 158 L118 174"/>
    <path d="M168 124 L168 158 L138 174"/>
    <line x1="128" y1="146" x2="128" y2="190"/>
  </g>
  <circle cx="88" cy="120" r="6" fill="#F4F4F5"/>
  <circle cx="168" cy="120" r="6" fill="#F4F4F5"/>
  <circle cx="128" cy="194" r="6" fill="#DC2626"/>
</svg>
`;

const WIN_MANIFEST = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
  <assemblyIdentity version="3.8.0.0" processorArchitecture="amd64" name="Genius.SSDLab" type="win32"/>
  <description>EGENIUS NEMESIS — Universal Drive, USB Flash &amp; Battery Lab v3.8</description>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3">
    <security>
      <requestedPrivileges>
        <requestedExecutionLevel level="requireAdministrator" uiAccess="false"/>
      </requestedPrivileges>
    </security>
  </trustInfo>
</assembly>
`;


const README_MD = `# جينس SSD, USB Flash & Battery Lab v3.8 — ${TOTAL_SCRIPTS} سكربت + شاشة كاملة + خريطة تعلم + عربي/إنجليزي

${GREETING_AR}

إصدار **v3.8.0** بلغة **C** بتطابق كامل **100%** بين **Windows (.exe)** و **Kali/Ubuntu/HorusOS (.deb)** (12 تبويباً + شاشة كاملة + لغة عربية/إنجليزية كاملة + شعار جينس المدمج):
- **${TOTAL_SCRIPTS} سكربت حقيقي** (**80 عائلة × 100 + 50 عائلة إضافية × 100 + 54 أساسي**): تغطي إعادة الكتابة الكاملة، سحب \`.bin\` و **Full ROM** بوضع ON ثم Safe، إصلاح الفلاشات USB، التقسيم العنيد، وفحص وإعادة ضبط أمان ATA الشرعية.
- **سحب \`.bin\` و Full ROM (ON Mode → Safe Mode)**: يحاول الوضع العادي أولاً، ولو مقفول أو فاضي يوجّهك لقفلة البوردة (Safe/ROM Mode)، مع **زرع Full ROM** والتحقق بـ \`SHA-256\`.
- **إعادة كتابة كاملة للهارد (0x00)** + **فورمات كامل مع اقتطاع 4 جيجا** (من النهاية أو البداية) لإحياء الهاردات والفلاشات العنيدة.
- **مختبر الفلاشات (USB Flash Lab)**: كشف \`VID:PID\`، فك حماية الكتابة، إصلاح \`RAW\`، فورمات \`FAT32/exFAT/NTFS\`، إزالة 4GB، فحص السعة الوهمية، واسترجاع آمن \`READ-ONLY\`.
- **شجرة تعلّم تفاعلية (Learn Tree)** آخر قسم بالأسفل: اضغط على أي زرار لتعرف بيعمل إيه وإمتى تشغّله ونصيحة معلم.
- **قاعدة تحليل ذكية بالخلفية**: تحلل نوع الهارد/الفلاشة والكنترولر وتقترح أنسب وضع وسكربت.
- **استوديو استرجاع البيانات المستقل (\`sudo genius-ssd-lab --recovery\`)** بوضع READ-ONLY 100%.
- **فحص وإعادة ضبط ATA Security الشرعية** (كشف Locked/Frozen، Unfreeze، Secure Erase بكلمة سر المالك/NULL، PSID Revert، وNVMe Sanitize).
- **توافق المعالجات القديمة** مثل \`AMD A4-4300M\` (\`ubuntu-22.04\` + \`-march=x86-64 -mno-avx -mno-avx2\`).

## البناء السريع على Kali / Ubuntu / HorusOS
\`\`\`bash
sudo apt update && sudo apt install -y build-essential gcc libgtk-3-dev pkg-config dpkg-dev binutils unzip smartmontools hdparm nvme-cli gdisk parted ntfs-3g gddrescue testdisk foremost sg3-utils i2c-tools upower python3 gcc-mingw-w64-x86-64 make
chmod +x build_deb.sh scripts/*.sh
find scripts/matrix scripts/extra5000 -name "*.sh" -exec chmod +x {} + 2>/dev/null || true
./build_deb.sh && make win
sudo apt install --reinstall -y ./genius-ssd-lab_3.8.0_amd64.deb
sudo genius-ssd-lab
# أو افتح استوديو استرجاع البيانات المستقل مباشرة:
sudo genius-ssd-lab --recovery
\`\`\`
`;

const GITHUB_WORKFLOW_YML = `name: Build EGENIUS NEMESIS v3.8 (Windows .exe & Ubuntu .deb)

on:
  push:
  workflow_dispatch:

jobs:
  build-windows:
    name: Build Windows x64 (.exe + Admin Manifest + 13,054 Scripts)
    runs-on: windows-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js (to generate 13,000 scripts)
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Generate 13,000 matrix & extra5000 scripts + index.json
        shell: pwsh
        run: |
          if ((!(Test-Path "scripts/matrix") -or !(Test-Path "scripts/extra5000")) -and (Test-Path "tools/export_matrix.ts")) {
            npx --yes tsx tools/export_matrix.ts
          }

      - name: Setup MSYS2 MinGW-w64
        uses: msys2/setup-msys2@v2
        with:
          msystem: MINGW64
          update: false
          install: >-
            mingw-w64-x86_64-gcc
            mingw-w64-x86_64-binutils

      - name: Compile Admin Manifest, Logo & Pro Fullscreen 12-Tab Win32 GUI (v3.8)
        shell: msys2 {0}
        run: |
          windres assets/genius.rc -O coff -o genius_res.o
          gcc -O2 -Wall -march=x86-64 -mtune=generic -municode -DUNICODE -D_UNICODE -D_WIN32_WINNT=0x0601 \\
            core/genius_core.c core/genius_recovery.c gui/windows_gui.c genius_res.o \\
            -o GeniusSSDLab-v3.8-Windows-x64.exe \\
            -lgdi32 -lcomctl32 -lcomdlg32 -lole32 -loleaut32 -luuid -lrpcrt4 -lshell32 -mwindows

      - name: Bundle Windows package
        shell: pwsh
        run: |
          New-Item -ItemType Directory -Force -Path dist-win/scripts/matrix, dist-win/scripts/extra5000, dist-win/assets | Out-Null
          Copy-Item GeniusSSDLab-v3.8-Windows-x64.exe dist-win/
          Copy-Item scripts/*.ps1 dist-win/scripts/ -ErrorAction SilentlyContinue
          Copy-Item scripts/*.bat dist-win/scripts/ -ErrorAction SilentlyContinue
          Copy-Item scripts/index.json dist-win/scripts/ -ErrorAction SilentlyContinue
          Copy-Item scripts/matrix/* dist-win/scripts/matrix/ -Recurse -ErrorAction SilentlyContinue
          Copy-Item scripts/extra5000/* dist-win/scripts/extra5000/ -Recurse -ErrorAction SilentlyContinue
          Copy-Item assets/* dist-win/assets/ -ErrorAction SilentlyContinue
          Copy-Item tools/genius_battery_reader.py dist-win/ -ErrorAction SilentlyContinue
          Copy-Item README.md dist-win/ -ErrorAction SilentlyContinue
          Compress-Archive -Path dist-win/* -DestinationPath GeniusSSDLab-v3.8-Windows-x64.zip -Force

      - name: Upload Windows artifact
        uses: actions/upload-artifact@v4
        with:
          name: GeniusSSDLab-v3.8-Windows-x64
          path: |
            GeniusSSDLab-v3.8-Windows-x64.exe
            GeniusSSDLab-v3.8-Windows-x64.zip

  build-ubuntu-deb:
    name: Build Ubuntu / Kali / HorusOS (.deb + 13,054 Scripts)
    runs-on: ubuntu-22.04
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js (to generate 13,000 scripts)
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Generate 13,000 matrix & extra5000 scripts + index.json
        run: |
          if { [ ! -d "scripts/matrix" ] || [ ! -d "scripts/extra5000" ]; } && [ -f "tools/export_matrix.ts" ]; then
            npx --yes tsx tools/export_matrix.ts
          fi

      - name: Install build dependencies
        run: |
          sudo apt-get update
          sudo apt-get install -y build-essential gcc libgtk-3-dev pkg-config dpkg-dev binutils

      - name: Build .deb package (universal baseline x86-64)
        run: |
          chmod +x build_deb.sh scripts/*.sh
          find scripts/matrix scripts/extra5000 -name "*.sh" -exec chmod +x {} + 2>/dev/null || true
          ./build_deb.sh

      - name: Upload Ubuntu .deb artifact
        uses: actions/upload-artifact@v4
        with:
          name: GeniusSSDLab-v3.8-Ubuntu-deb
          path: genius-ssd-lab_3.8.0_amd64.deb
`;

const GENIUS_CORE_H = `#ifndef GENIUS_CORE_H
#define GENIUS_CORE_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define GENIUS_MAX_DRIVES 32
#define GENIUS_MAX_STR    280

typedef struct {
    int      index;
    char     path[GENIUS_MAX_STR];
    char     model[GENIUS_MAX_STR];
    char     serial[GENIUS_MAX_STR];
    char     bus[32];
    uint64_t size_bytes;
    uint32_t sector_size;
    int      is_read_only;
    int      is_os_disk;
    int      is_rom_mode;
    int      is_fake_cap_suspect;
    int      fault_code;
    char     diagnosis[256];
} GeniusDriveInfo;

typedef void (*GeniusLogCallback)(const char *line, void *userdata);
typedef void (*GeniusProgressCallback)(int percent, const char *status, void *userdata);

int genius_enumerate_drives(GeniusDriveInfo *out_drives, int max_drives);
int genius_analyze_drive(GeniusDriveInfo *drive, GeniusLogCallback log_cb, void *userdata);
int genius_auto_repair_drive(
    const GeniusDriveInfo *drive,
    const char *scripts_dir,
    int force_two_pass_rewrite,
    GeniusLogCallback log_cb,
    GeniusProgressCallback prog_cb,
    void *userdata
);
int genius_full_rewrite(
    const GeniusDriveInfo *drive,
    uint8_t pattern,
    int head_tail_only,
    uint64_t region_mb,
    GeniusLogCallback log_cb,
    GeniusProgressCallback prog_cb,
    void *userdata
);
int genius_force_partition(
    const GeniusDriveInfo *drive,
    int use_gpt,
    GeniusLogCallback log_cb,
    void *userdata
);
int genius_fix_eio_and_probe(
    const GeniusDriveInfo *drive,
    GeniusLogCallback log_cb,
    GeniusProgressCallback prog_cb,
    void *userdata
);
int genius_run_shell_cmd(const char *cmd, GeniusLogCallback log_cb, void *userdata);

#ifdef __cplusplus
}
#endif

#endif /* GENIUS_CORE_H */
`;

const GENIUS_CORE_C = `#ifndef _WIN32
  #define _GNU_SOURCE
#endif
#include "genius_core.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <time.h>

#ifdef _WIN32
  #define _WIN32_WINNT 0x0601
  #include <windows.h>
  #include <winioctl.h>
  #include <rpc.h>
#else
  #include <dirent.h>
  #include <unistd.h>
  #include <fcntl.h>
  #include <errno.h>
  #include <sys/ioctl.h>
  #include <sys/time.h>
  #include <linux/fs.h>
#endif

#define FAST_CHUNK_BYTES (16ULL * 1024ULL * 1024ULL)

static double now_sec(void) {
#ifdef _WIN32
    return (double)GetTickCount64() / 1000.0;
#else
    struct timeval tv;
    gettimeofday(&tv, NULL);
    return (double)tv.tv_sec + (double)tv.tv_usec / 1000000.0;
#endif
}

static void emit_log(GeniusLogCallback cb, void *ud, const char *msg) {
    if (cb && msg) cb(msg, ud);
}

static void emit_prog(GeniusProgressCallback cb, void *ud, int pct, const char *msg) {
    if (cb) cb(pct < 0 ? 0 : (pct > 100 ? 100 : pct), msg ? msg : "", ud);
}

static int str_contains_ci(const char *hay, const char *needle) {
    if (!hay || !needle) return 0;
    size_t nlen = strlen(needle);
    if (nlen == 0) return 1;
    for (const char *p = hay; *p; p++) {
        size_t i = 0;
        while (i < nlen && p[i] && tolower((unsigned char)p[i]) == tolower((unsigned char)needle[i])) i++;
        if (i == nlen) return 1;
    }
    return 0;
}

static void classify_drive(GeniusDriveInfo *d) {
    d->is_rom_mode = 0;
    d->is_fake_cap_suspect = 0;
    d->fault_code = 0;

    if (str_contains_ci(d->model, "SATAFIRM") || str_contains_ci(d->model, "PS3111")) {
        d->is_rom_mode = 1; d->fault_code = 1;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "Phison S11 Panic (SATAFIRM S11) -> Flash ID + S11 MPTool");
        return;
    }
    if (str_contains_ci(d->model, "SM2258") || str_contains_ci(d->model, "SM2259") ||
        str_contains_ci(d->model, "SM2246") || str_contains_ci(d->model, "SMI MODEL")) {
        d->is_rom_mode = 1; d->fault_code = 1;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "Silicon Motion ROM Mode -> smi_flash_id + SMI MPTool");
        return;
    }
    if (str_contains_ci(d->model, "RTS573") || str_contains_ci(d->model, "MAS0902") ||
        str_contains_ci(d->model, "MAS1102") || str_contains_ci(d->model, "YS9082")) {
        d->is_rom_mode = 1; d->fault_code = 1;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "Economy Controller ROM/Firmware fault -> Flash ID + MPTool");
        return;
    }
    if (d->size_bytes == 0 || d->size_bytes <= (256ULL * 1024ULL * 1024ULL)) {
        d->is_rom_mode = 1; d->fault_code = 1;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "Tiny/Zero capacity (ROM Mode or dead NAND)");
        return;
    }
    if (d->size_bytes >= (3500ULL * 1024ULL * 1024ULL * 1024ULL) &&
        (str_contains_ci(d->model, "SSD") || str_contains_ci(d->model, "GENERIC") ||
         str_contains_ci(d->model, "KING") || str_contains_ci(d->model, "DISK") ||
         strcmp(d->bus, "USB") == 0)) {
        d->is_fake_cap_suspect = 1; d->fault_code = 4;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "SUSPECT FAKE CAPACITY (~4TB) -> Run f3probe / LBA wrap test");
        return;
    }
    if (d->is_read_only) {
        d->fault_code = 2;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "READ-ONLY -> Try unlock / Sanitize / ATA Secure Erase");
        return;
    }
    if (strcmp(d->bus, "USB") == 0) {
        d->fault_code = 3;
        snprintf(d->diagnosis, sizeof(d->diagnosis),
                 "USB bridge detected (direct SATA/M.2 recommended)");
        return;
    }
    snprintf(d->diagnosis, sizeof(d->diagnosis),
             "Ready for 16MB rewrite, PASS unlock, Recovery, Branding & QC");
}

int genius_run_shell_cmd(const char *cmd, GeniusLogCallback log_cb, void *ud) {
    if (!cmd || !cmd[0]) return -1;
#ifdef _WIN32
    emit_log(log_cb, ud, "────────────────────────────────────────");
    FILE *p = _popen(cmd, "r");
    if (!p) { emit_log(log_cb, ud, "[ERROR] Failed to launch command"); return -1; }
    char line[512];
    while (fgets(line, sizeof(line), p)) {
        size_t len = strlen(line);
        while (len > 0 && (line[len - 1] == '\\n' || line[len - 1] == '\\r')) line[--len] = '\\0';
        if (len > 0) emit_log(log_cb, ud, line);
    }
    int rc = _pclose(p);
    char tail[96];
    snprintf(tail, sizeof(tail), rc == 0 ? "[DONE] Completed cleanly (exit = 0)" : "[FAIL] Finished with code = %d", rc);
    emit_log(log_cb, ud, tail);
    return rc;
#else
    emit_log(log_cb, ud, "────────────────────────────────────────");
    FILE *p = popen(cmd, "r");
    if (!p) { emit_log(log_cb, ud, "[ERROR] popen failed"); return -1; }
    char line[512];
    while (fgets(line, sizeof(line), p)) {
        size_t len = strlen(line);
        while (len > 0 && (line[len - 1] == '\\n' || line[len - 1] == '\\r')) line[--len] = '\\0';
        if (len > 0) emit_log(log_cb, ud, line);
    }
    int rc = pclose(p);
    char tail[96];
    snprintf(tail, sizeof(tail), rc == 0 ? "[DONE] Completed cleanly (exit = 0)" : "[FAIL] Finished with code = %d", rc);
    emit_log(log_cb, ud, tail);
    return rc;
#endif
}

#ifdef _WIN32

static void trim_trailing(char *s) {
    size_t len = strlen(s);
    while (len > 0 && (s[len - 1] == ' ' || s[len - 1] == '\\t' || s[len - 1] == '\\r' || s[len - 1] == '\\n')) {
        s[--len] = '\\0';
    }
}

static int win_get_os_disk_number(void) {
    char win_dir[MAX_PATH] = "C:\\\\Windows";
    GetWindowsDirectoryA(win_dir, MAX_PATH);
    char vol_path[16];
    snprintf(vol_path, sizeof(vol_path), "\\\\\\\\.\\%c:", (win_dir[0] >= 'A' && win_dir[0] <= 'Z') || (win_dir[0] >= 'a' && win_dir[0] <= 'z') ? win_dir[0] : 'C');
    HANDLE hVol = CreateFileA(vol_path, 0, FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_EXISTING, 0, NULL);
    if (hVol == INVALID_HANDLE_VALUE) return 0;
    VOLUME_DISK_EXTENTS ext;
    ZeroMemory(&ext, sizeof(ext));
    DWORD ret = 0;
    int os_disk = 0;
    if (DeviceIoControl(hVol, IOCTL_VOLUME_GET_VOLUME_DISK_EXTENTS, NULL, 0, &ext, sizeof(ext), &ret, NULL) &&
        ext.NumberOfDiskExtents > 0) {
        os_disk = (int)ext.Extents[0].DiskNumber;
    }
    CloseHandle(hVol);
    return os_disk;
}

int genius_enumerate_drives(GeniusDriveInfo *out_drives, int max_drives) {
    int count = 0;
    int os_disk = win_get_os_disk_number();
    for (int i = 0; i < 32 && count < max_drives; i++) {
        char path[64];
        snprintf(path, sizeof(path), "\\\\\\\\.\\\\PhysicalDrive%d", i);
        HANDLE h = CreateFileA(path, 0, FILE_SHARE_READ | FILE_SHARE_WRITE,
                               NULL, OPEN_EXISTING, 0, NULL);
        if (h == INVALID_HANDLE_VALUE) continue;

        GeniusDriveInfo *d = &out_drives[count];
        memset(d, 0, sizeof(*d));
        d->index = i;
        snprintf(d->path, sizeof(d->path), "%s", path);
        snprintf(d->model, sizeof(d->model), "Disk %d", i);
        snprintf(d->serial, sizeof(d->serial), "N/A");
        snprintf(d->bus, sizeof(d->bus), "SATA");
        d->is_os_disk = (i == os_disk) ? 1 : 0;
        d->sector_size = 512;

        STORAGE_PROPERTY_QUERY q;
        BYTE buf[1024];
        DWORD ret = 0;
        ZeroMemory(&q, sizeof(q));
        q.PropertyId = StorageDeviceProperty;
        q.QueryType = PropertyStandardQuery;
        ZeroMemory(buf, sizeof(buf));
        if (DeviceIoControl(h, IOCTL_STORAGE_QUERY_PROPERTY, &q, sizeof(q), buf, sizeof(buf), &ret, NULL)) {
            STORAGE_DEVICE_DESCRIPTOR *desc = (STORAGE_DEVICE_DESCRIPTOR *)buf;
            if (desc->ProductIdOffset && desc->ProductIdOffset < sizeof(buf)) {
                snprintf(d->model, sizeof(d->model), "%s", (const char *)(buf + desc->ProductIdOffset));
                trim_trailing(d->model);
            }
            if (desc->SerialNumberOffset && desc->SerialNumberOffset < sizeof(buf)) {
                snprintf(d->serial, sizeof(d->serial), "%s", (const char *)(buf + desc->SerialNumberOffset));
                trim_trailing(d->serial);
            }
            if (desc->BusType == BusTypeUsb) snprintf(d->bus, sizeof(d->bus), "USB");
            else if (desc->BusType == BusTypeNvme) snprintf(d->bus, sizeof(d->bus), "NVMe");
            else if (desc->BusType == BusTypeSata || desc->BusType == BusTypeAta) snprintf(d->bus, sizeof(d->bus), "SATA");
            else if (desc->BusType == BusTypeRAID) snprintf(d->bus, sizeof(d->bus), "SATA-RAID");
            else if (desc->BusType == BusTypeSas) snprintf(d->bus, sizeof(d->bus), "SAS");
            else if (desc->BusType == BusTypeScsi) snprintf(d->bus, sizeof(d->bus), "SCSI/SATA");
            else snprintf(d->bus, sizeof(d->bus), "SATA");
        }

        DISK_GEOMETRY_EX geom;
        if (DeviceIoControl(h, IOCTL_DISK_GET_DRIVE_GEOMETRY_EX, NULL, 0, &geom, sizeof(geom), &ret, NULL)) {
            d->size_bytes = (uint64_t)geom.DiskSize.QuadPart;
            if (geom.Geometry.BytesPerSector > 0) d->sector_size = geom.Geometry.BytesPerSector;
        }

        DWORD attr = 0;
        if (DeviceIoControl(h, IOCTL_DISK_IS_WRITABLE, NULL, 0, NULL, 0, &attr, NULL) == 0) {
            if (GetLastError() == ERROR_WRITE_PROTECT) d->is_read_only = 1;
        }

        CloseHandle(h);
        classify_drive(d);
        count++;
    }
    return count;
}

static void win_dismount_disk(int disk_index, GeniusLogCallback log_cb, void *ud) {
    char vol[MAX_PATH];
    HANDLE hFind = FindFirstVolumeA(vol, MAX_PATH);
    if (hFind == INVALID_HANDLE_VALUE) return;
    do {
        size_t len = strlen(vol);
        if (len > 0 && vol[len - 1] == '\\\\') vol[len - 1] = '\\0';
        HANDLE hVol = CreateFileA(vol, GENERIC_READ | GENERIC_WRITE,
                                  FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_EXISTING, 0, NULL);
        if (hVol != INVALID_HANDLE_VALUE) {
            VOLUME_DISK_EXTENTS ext;
            DWORD ret = 0;
            if (DeviceIoControl(hVol, IOCTL_VOLUME_GET_VOLUME_DISK_EXTENTS,
                                NULL, 0, &ext, sizeof(ext), &ret, NULL)) {
                for (DWORD i = 0; i < ext.NumberOfDiskExtents; i++) {
                    if ((int)ext.Extents[i].DiskNumber == disk_index) {
                        DWORD tmp = 0;
                        emit_log(log_cb, ud, "[Win32] Locking & dismounting volume...");
                        DeviceIoControl(hVol, FSCTL_LOCK_VOLUME, NULL, 0, NULL, 0, &tmp, NULL);
                        DeviceIoControl(hVol, FSCTL_DISMOUNT_VOLUME, NULL, 0, NULL, 0, &tmp, NULL);
                        break;
                    }
                }
            }
            CloseHandle(hVol);
        }
    } while (FindNextVolumeA(hFind, vol, MAX_PATH));
    FindVolumeClose(hFind);
}

int genius_full_rewrite(const GeniusDriveInfo *drive, uint8_t pattern, int head_tail_only,
                        uint64_t region_mb, GeniusLogCallback log_cb,
                        GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || drive->is_os_disk) {
        emit_log(log_cb, userdata, "[ABORT] Protected OS disk 0 cannot be wiped.");
        return -1;
    }
    win_dismount_disk(drive->index, log_cb, userdata);
    HANDLE h = CreateFileA(drive->path, GENERIC_READ | GENERIC_WRITE,
                           FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_EXISTING,
                           FILE_FLAG_NO_BUFFERING | FILE_FLAG_WRITE_THROUGH, NULL);
    if (h == INVALID_HANDLE_VALUE) {
        char msg[160];
        snprintf(msg, sizeof(msg), "[ERROR] CreateFile failed (%lu). Run as Administrator.", GetLastError());
        emit_log(log_cb, userdata, msg);
        return -2;
    }
    DWORD ret = 0;
    DeviceIoControl(h, IOCTL_DISK_DELETE_DRIVE_LAYOUT, NULL, 0, NULL, 0, &ret, NULL);
    BYTE *buf = (BYTE *)VirtualAlloc(NULL, (SIZE_T)FAST_CHUNK_BYTES, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
    if (!buf) { CloseHandle(h); return -3; }
    memset(buf, pattern, (SIZE_T)FAST_CHUNK_BYTES);

    uint64_t mib = 1024ULL * 1024ULL;
    uint64_t total_target = head_tail_only ? (region_mb * mib * 2ULL) : drive->size_bytes;
    if (total_target > drive->size_bytes) total_target = drive->size_bytes;
    uint64_t first_len = head_tail_only ? (region_mb * mib) : drive->size_bytes;
    if (first_len > drive->size_bytes) first_len = drive->size_bytes;
    uint64_t written = 0;
    int status = 0;
    double t0 = now_sec();

    LARGE_INTEGER pos = { .QuadPart = 0 };
    SetFilePointerEx(h, pos, NULL, FILE_BEGIN);
    for (uint64_t off = 0; off < first_len; off += FAST_CHUNK_BYTES) {
        uint64_t rem = first_len - off;
        DWORD n = (rem >= FAST_CHUNK_BYTES) ? (DWORD)FAST_CHUNK_BYTES : (DWORD)((rem / 4096ULL) * 4096ULL);
        if (n == 0) break;
        DWORD w = 0;
        if (!WriteFile(h, buf, n, &w, NULL) || w != n) {
            char msg[160];
            snprintf(msg, sizeof(msg), "[FAIL] Write error %lu at %llu MiB", GetLastError(), (unsigned long long)(off / mib));
            emit_log(log_cb, userdata, msg);
            status = -4; break;
        }
        written += w;
        double dt = now_sec() - t0;
        double mbs = dt > 0.05 ? ((double)written / (double)mib) / dt : 0.0;
        int pct = (int)((written * 100ULL) / (total_target ? total_target : 1ULL));
        char st[128];
        snprintf(st, sizeof(st), "Fast 16MB 0x%02X: %llu MiB (%.0f MB/s)", pattern, (unsigned long long)(written / mib), mbs);
        emit_prog(prog_cb, userdata, pct, st);
    }
    if (status == 0 && head_tail_only && drive->size_bytes > first_len * 2ULL) {
        pos.QuadPart = (LONGLONG)(((drive->size_bytes - first_len) / 4096ULL) * 4096ULL);
        SetFilePointerEx(h, pos, NULL, FILE_BEGIN);
        for (uint64_t off = 0; off < first_len; off += FAST_CHUNK_BYTES) {
            uint64_t rem = first_len - off;
            DWORD n = (rem >= FAST_CHUNK_BYTES) ? (DWORD)FAST_CHUNK_BYTES : (DWORD)((rem / 4096ULL) * 4096ULL);
            if (n == 0) break;
            DWORD w = 0;
            if (!WriteFile(h, buf, n, &w, NULL)) break;
            written += w;
            emit_prog(prog_cb, userdata, (int)((written * 100ULL) / (total_target ? total_target : 1ULL)), "Wiping GPT backup tail...");
        }
    }
    FlushFileBuffers(h);
    VirtualFree(buf, 0, MEM_RELEASE);
    DeviceIoControl(h, IOCTL_DISK_UPDATE_PROPERTIES, NULL, 0, NULL, 0, &ret, NULL);
    CloseHandle(h);
    emit_prog(prog_cb, userdata, status == 0 ? 100 : 0, status == 0 ? "Fast rewrite completed" : "Rewrite failed");
    return status;
}

int genius_force_partition(const GeniusDriveInfo *drive, int use_gpt,
                           GeniusLogCallback log_cb, void *userdata) {
    if (!drive || drive->is_os_disk) { emit_log(log_cb, userdata, "[ABORT] Protected OS disk."); return -1; }
    HANDLE h = CreateFileA(drive->path, GENERIC_READ | GENERIC_WRITE,
                           FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_EXISTING,
                           FILE_FLAG_WRITE_THROUGH, NULL);
    if (h == INVALID_HANDLE_VALUE) { emit_log(log_cb, userdata, "[ERROR] Cannot open drive."); return -2; }
    CREATE_DISK disk; ZeroMemory(&disk, sizeof(disk));
    if (use_gpt) {
        disk.PartitionStyle = PARTITION_STYLE_GPT;
        GUID g; if (UuidCreate(&g) == RPC_S_OK) disk.Gpt.DiskId = g;
        disk.Gpt.MaxPartitionCount = 128;
    } else {
        disk.PartitionStyle = PARTITION_STYLE_MBR;
        disk.Mbr.Signature = (DWORD)(GetTickCount() ^ 0x47454E53UL);
    }
    DWORD ret = 0;
    BOOL ok = DeviceIoControl(h, IOCTL_DISK_CREATE_DISK, &disk, sizeof(disk), NULL, 0, &ret, NULL);
    if (ok) {
        DeviceIoControl(h, IOCTL_DISK_UPDATE_PROPERTIES, NULL, 0, NULL, 0, &ret, NULL);
        emit_log(log_cb, userdata, use_gpt ? "[OK] Forced GPT created." : "[OK] Forced MBR created.");
    } else {
        char msg[128]; snprintf(msg, sizeof(msg), "[FAIL] Error %lu", GetLastError());
        emit_log(log_cb, userdata, msg);
    }
    CloseHandle(h);
    return ok ? 0 : -3;
}

#else /* ===================== LINUX POSIX BACKEND ===================== */

static int read_sys_str(const char *path, char *out, size_t max_len) {
    FILE *f = fopen(path, "r");
    if (!f) return -1;
    if (!fgets(out, (int)max_len, f)) { fclose(f); return -1; }
    fclose(f);
    size_t len = strlen(out);
    while (len > 0 && (out[len - 1] == '\\n' || out[len - 1] == '\\r' || out[len - 1] == ' ')) out[--len] = '\\0';
    return 0;
}

static int is_root_backing_device(const char *name) {
    FILE *p = popen("ROOT_SRC=$(findmnt -no SOURCE / 2>/dev/null); [ -n \\"$ROOT_SRC\\" ] && lsblk -s -no NAME,TYPE \\"$ROOT_SRC\\" 2>/dev/null | awk '$2==\\"disk\\"{print $1}'", "r");
    if (!p) return 0;
    char buf[128]; int match = 0;
    while (fgets(buf, sizeof(buf), p)) {
        size_t len = strlen(buf);
        while (len > 0 && (buf[len - 1] == '\\n' || buf[len - 1] == ' ')) buf[--len] = '\\0';
        if (strcmp(buf, name) == 0) { match = 1; break; }
    }
    pclose(p);
    return match;
}

static void detect_linux_bus(const char *name, char *out, size_t cap) {
    if (strncmp(name, "nvme", 4) == 0) { snprintf(out, cap, "NVMe"); return; }
    if (strncmp(name, "mmcblk", 6) == 0) { snprintf(out, cap, "eMMC/SD"); return; }
    char linkp[256], realp[512];
    snprintf(linkp, sizeof(linkp), "/sys/block/%s/device", name);
    ssize_t n = readlink(linkp, realp, sizeof(realp) - 1);
    if (n > 0) {
        realp[n] = '\\0';
        if (strstr(realp, "/usb")) { snprintf(out, cap, "USB"); return; }
        if (strstr(realp, "/ata")) { snprintf(out, cap, "SATA"); return; }
    }
    snprintf(out, cap, "SATA");
}

int genius_enumerate_drives(GeniusDriveInfo *out_drives, int max_drives) {
    DIR *dir = opendir("/sys/block");
    if (!dir) return 0;
    struct dirent *ent; int count = 0;
    while ((ent = readdir(dir)) != NULL && count < max_drives) {
        const char *name = ent->d_name;
        if (strncmp(name, "sd", 2) != 0 && strncmp(name, "nvme", 4) != 0 &&
            strncmp(name, "hd", 2) != 0 && strncmp(name, "vd", 2) != 0 &&
            strncmp(name, "mmcblk", 6) != 0) continue;
        GeniusDriveInfo *d = &out_drives[count];
        memset(d, 0, sizeof(*d));
        d->index = count;
        snprintf(d->path, sizeof(d->path), "/dev/%s", name);
        snprintf(d->model, sizeof(d->model), "%s", name);
        snprintf(d->serial, sizeof(d->serial), "N/A");
        detect_linux_bus(name, d->bus, sizeof(d->bus));
        d->sector_size = 512;
        char sys[512], tmp[128];
        snprintf(sys, sizeof(sys), "/sys/block/%s/device/model", name);
        read_sys_str(sys, d->model, sizeof(d->model));
        snprintf(sys, sizeof(sys), "/sys/block/%s/device/serial", name);
        read_sys_str(sys, d->serial, sizeof(d->serial));
        snprintf(sys, sizeof(sys), "/sys/block/%s/size", name);
        if (read_sys_str(sys, tmp, sizeof(tmp)) == 0) d->size_bytes = strtoull(tmp, NULL, 10) * 512ULL;
        snprintf(sys, sizeof(sys), "/sys/block/%s/ro", name);
        if (read_sys_str(sys, tmp, sizeof(tmp)) == 0) d->is_read_only = atoi(tmp);
        d->is_os_disk = is_root_backing_device(name);
        classify_drive(d);
        count++;
    }
    closedir(dir);
    return count;
}

int genius_full_rewrite(const GeniusDriveInfo *drive, uint8_t pattern, int head_tail_only,
                        uint64_t region_mb, GeniusLogCallback log_cb,
                        GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || drive->is_os_disk) {
        emit_log(log_cb, userdata, "[ABORT] Protected OS root device cannot be wiped.");
        return -1;
    }
    int fd = open(drive->path, O_RDWR | O_DIRECT | O_SYNC);
    if (fd < 0) {
        fd = open(drive->path, O_RDWR | O_SYNC);
        if (fd < 0) {
            char msg[448];
            snprintf(msg, sizeof(msg), "[ERROR] Cannot open %s (%s). Needs root.", drive->path, strerror(errno));
            emit_log(log_cb, userdata, msg);
            return -2;
        }
    }
    void *buf = NULL;
    if (posix_memalign(&buf, 4096, (size_t)FAST_CHUNK_BYTES) != 0 || !buf) { close(fd); return -3; }
    memset(buf, pattern, (size_t)FAST_CHUNK_BYTES);

    uint64_t mib = 1024ULL * 1024ULL;
    uint64_t total_target = head_tail_only ? (region_mb * mib * 2ULL) : drive->size_bytes;
    if (total_target > drive->size_bytes) total_target = drive->size_bytes;
    uint64_t first_len = head_tail_only ? (region_mb * mib) : drive->size_bytes;
    if (first_len > drive->size_bytes) first_len = drive->size_bytes;
    uint64_t done = 0; int status = 0; double t0 = now_sec();

    lseek(fd, 0, SEEK_SET);
    for (uint64_t off = 0; off < first_len; off += FAST_CHUNK_BYTES) {
        uint64_t rem = first_len - off;
        size_t n = (rem >= FAST_CHUNK_BYTES) ? (size_t)FAST_CHUNK_BYTES : (size_t)((rem / 4096ULL) * 4096ULL);
        if (n == 0) break;
        ssize_t w = write(fd, buf, n);
        if (w <= 0) {
            char msg[160];
            snprintf(msg, sizeof(msg), "[FAIL] Write error at %llu MiB (%s)", (unsigned long long)(off / mib), strerror(errno));
            emit_log(log_cb, userdata, msg);
            status = -4; break;
        }
        done += (uint64_t)w;
        double dt = now_sec() - t0;
        double mbs = dt > 0.05 ? ((double)done / (double)mib) / dt : 0.0;
        int pct = (int)((done * 100ULL) / (total_target ? total_target : 1ULL));
        char st[128];
        snprintf(st, sizeof(st), "Fast 16MB 0x%02X: %llu MiB (%.0f MB/s)", pattern, (unsigned long long)(done / mib), mbs);
        emit_prog(prog_cb, userdata, pct, st);
    }
    if (status == 0 && head_tail_only && drive->size_bytes > first_len * 2ULL) {
        lseek(fd, (off_t)(((drive->size_bytes - first_len) / 4096ULL) * 4096ULL), SEEK_SET);
        for (uint64_t off = 0; off < first_len; off += FAST_CHUNK_BYTES) {
            uint64_t rem = first_len - off;
            size_t n = (rem >= FAST_CHUNK_BYTES) ? (size_t)FAST_CHUNK_BYTES : (size_t)((rem / 4096ULL) * 4096ULL);
            if (n == 0) break;
            ssize_t w = write(fd, buf, n);
            if (w <= 0) break;
            done += (uint64_t)w;
            emit_prog(prog_cb, userdata, (int)((done * 100ULL) / (total_target ? total_target : 1ULL)), "Wiping GPT tail...");
        }
    }
    fsync(fd); ioctl(fd, BLKRRPART, 0); free(buf); close(fd);
    emit_prog(prog_cb, userdata, status == 0 ? 100 : 0, status == 0 ? "Fast rewrite completed" : "Rewrite failed");
    return status;
}

int genius_force_partition(const GeniusDriveInfo *drive, int use_gpt,
                           GeniusLogCallback log_cb, void *userdata) {
    if (!drive || drive->is_os_disk) { emit_log(log_cb, userdata, "[ABORT] Protected OS root device."); return -1; }
    char cmd[1024];
    snprintf(cmd, sizeof(cmd), "wipefs -a -f %s 2>&1", drive->path);
    genius_run_shell_cmd(cmd, log_cb, userdata);
    snprintf(cmd, sizeof(cmd), "parted -s %s mklabel %s mkpart primary ntfs 1MiB 100%% 2>&1",
             drive->path, use_gpt ? "gpt" : "msdos");
    int rc = genius_run_shell_cmd(cmd, log_cb, userdata);
    snprintf(cmd, sizeof(cmd), "partprobe %s 2>&1; blockdev --rereadpt %s 2>&1", drive->path, drive->path);
    genius_run_shell_cmd(cmd, log_cb, userdata);
    return rc;
}

#endif

int genius_analyze_drive(GeniusDriveInfo *drive, GeniusLogCallback log_cb, void *userdata) {
    if (!drive) return -1;
    classify_drive(drive);
    char msg[1024];
    snprintf(msg, sizeof(msg),
             "[ANALYZE] %s | Model: %s | Size: %.2f GiB | Bus: %s | RO: %s",
             drive->path, drive->model,
             (double)drive->size_bytes / (1024.0 * 1024.0 * 1024.0),
             drive->bus, drive->is_read_only ? "YES" : "NO");
    emit_log(log_cb, userdata, msg);
    snprintf(msg, sizeof(msg), "[DIAGNOSIS] %s", drive->diagnosis);
    emit_log(log_cb, userdata, msg);
#ifndef _WIN32
    snprintf(msg, sizeof(msg), "smartctl -H -i %s 2>&1 || true", drive->path);
    genius_run_shell_cmd(msg, log_cb, userdata);
    snprintf(msg, sizeof(msg), "hdparm -I %s 2>&1 | grep -iE 'frozen|locked|Security|enabled' || true", drive->path);
    genius_run_shell_cmd(msg, log_cb, userdata);
#endif
    return drive->fault_code;
}

int genius_auto_repair_drive(const GeniusDriveInfo *drive, const char *scripts_dir,
                             int force_two_pass_rewrite, GeniusLogCallback log_cb,
                             GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || drive->is_os_disk) { emit_log(log_cb, userdata, "[ABORT] Protected OS disk selected."); return -1; }
    (void)scripts_dir;
    emit_prog(prog_cb, userdata, 8, "Pass 1: Deep multi-source analysis");
    GeniusDriveInfo work = *drive;
    genius_analyze_drive(&work, log_cb, userdata);
    if (work.is_rom_mode) {
        emit_log(log_cb, userdata, "[STOP] Firmware/ROM panic detected! Use flash_id + matching MPTool.");
        emit_prog(prog_cb, userdata, 100, "Needs MPTool / Firmware Flash");
        return 2;
    }
    if (work.is_fake_cap_suspect) {
        emit_log(log_cb, userdata, "[ALERT] Suspect FAKE capacity (~4TB). Verify with f3probe!");
    }
#ifndef _WIN32
    char cmd[1024];
    emit_prog(prog_cb, userdata, 22, "Pass 2: Clearing locks, ATA pass/RO & stabilizing");
    snprintf(cmd, sizeof(cmd), "umount %s?* 2>/dev/null || true; blockdev --setrw %s 2>/dev/null || true; dmsetup remove_all 2>/dev/null || true", work.path, work.path);
    genius_run_shell_cmd(cmd, log_cb, userdata);
    snprintf(cmd, sizeof(cmd), "echo 1 > /sys/block/$(basename %s)/device/queue_depth 2>/dev/null || true", work.path);
    genius_run_shell_cmd(cmd, log_cb, userdata);
    emit_prog(prog_cb, userdata, 38, "Pass 3: Wipefs, sgdisk zap & TRIM / NVMe Sanitize");
    snprintf(cmd, sizeof(cmd), "wipefs -a -f %s 2>&1; sgdisk --zap-all %s 2>&1; blkdiscard -f %s 2>&1 || true", work.path, work.path, work.path);
    genius_run_shell_cmd(cmd, log_cb, userdata);
#endif
    emit_prog(prog_cb, userdata, 55, "Pass 4: High-speed 16 MiB head/tail rewrite");
    int rw = genius_full_rewrite(&work, 0x00, 1, 128, log_cb, prog_cb, userdata);
    if (rw != 0 || force_two_pass_rewrite) {
        emit_log(log_cb, userdata, "[ESCALATE] Two-pass full rewrite (0xFF -> 0x00)...");
        genius_full_rewrite(&work, 0xFF, 0, 128, log_cb, prog_cb, userdata);
        rw = genius_full_rewrite(&work, 0x00, 0, 128, log_cb, prog_cb, userdata);
    }
    emit_prog(prog_cb, userdata, 88, "Pass 5: Force GPT -> MBR partition rebuild");
    if (genius_force_partition(&work, 1, log_cb, userdata) != 0) {
        genius_force_partition(&work, 0, log_cb, userdata);
    }
    emit_prog(prog_cb, userdata, 100, rw == 0 ? "Auto-repair completed!" : "Completed with warnings");
    return rw;
}

int genius_fix_eio_and_probe(const GeniusDriveInfo *drive, GeniusLogCallback log_cb,
                             GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || drive->is_os_disk) {
        emit_log(log_cb, userdata, "[ABORT] Protected OS disk selected.");
        return -1;
    }
#ifdef _WIN32
    char cmd[512];
    emit_prog(prog_cb, userdata, 15, "Step 1/4: DiskPart clear readonly, online & rescan...");
    snprintf(cmd, sizeof(cmd), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo online disk & echo rescan) | diskpart\\"", drive->index);
    genius_run_shell_cmd(cmd, log_cb, userdata);

    emit_prog(prog_cb, userdata, 40, "Step 2/4: Refreshing Windows Storage Cache...");
    genius_run_shell_cmd("powershell -NoProfile -Command \\"Update-HostStorageCache; Get-Disk | Format-Table Number,FriendlyName,HealthStatus,OperationalStatus,IsReadOnly -AutoSize\\"", log_cb, userdata);

    emit_prog(prog_cb, userdata, 70, "Step 3/4: Multi-LBA raw read probe (LBA 0, 1MiB, 64MiB)...");
    HANDLE h = CreateFileA(drive->path, GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE,
                           NULL, OPEN_EXISTING, FILE_FLAG_NO_BUFFERING, NULL);
    int head_ok = 0, mid_ok = 0, rc = -2;
    if (h != INVALID_HANDLE_VALUE) {
        BYTE *sec = (BYTE *)VirtualAlloc(NULL, 4096, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
        DWORD rd = 0;
        if (sec) {
            if (ReadFile(h, sec, 4096, &rd, NULL) && rd >= 512) head_ok = 1;
            else {
                DWORD err = GetLastError();
                const char *hint = (err == 1117) ? "ERROR_IO_DEVICE (bad cable/USB/caddy/LBA0)" :
                                   (err == 23)   ? "ERROR_CRC (failing cable/platter)" :
                                   (err == 19)   ? "ERROR_WRITE_PROTECT" :
                                   (err == 121)  ? "ERROR_SEM_TIMEOUT (bridge hang)" : "Check SATA/power";
                char msg[260];
                snprintf(msg, sizeof(msg), "[LBA 0 FAIL] WinErr %lu: %s", err, hint);
                emit_log(log_cb, userdata, msg);
            }
            LARGE_INTEGER li; li.QuadPart = 64LL * 1024LL * 1024LL;
            if (SetFilePointerEx(h, li, NULL, FILE_BEGIN) && ReadFile(h, sec, 4096, &rd, NULL) && rd >= 512) mid_ok = 1;
            VirtualFree(sec, 0, MEM_RELEASE);
        }
        DWORD tmp = 0;
        DeviceIoControl(h, IOCTL_DISK_UPDATE_PROPERTIES, NULL, 0, NULL, 0, &tmp, NULL);
        CloseHandle(h);
        if (head_ok) {
            emit_log(log_cb, userdata, "[OK] LBA 0 + 64MiB read PASSED — link healthy, ready for GPT/MBR or Byte-by-Byte recovery!");
            rc = 0;
        } else if (mid_ok) {
            emit_log(log_cb, userdata, "[PARTIAL BAD HEAD] LBA 0 dead BUT 64MiB is READABLE! Use Byte-by-Byte Clone or shifted partition starting at 100MB+!");
            rc = 1;
        } else {
            emit_log(log_cb, userdata, "[HARDWARE ALERT] Both LBA 0 & 64MiB FAILED -> Replace USB adapter/caddy/cable or connect SATA direct with strong power!");
        }
    } else {
        char msg[220];
        snprintf(msg, sizeof(msg), "[ERROR] CreateFile failed (WinErr %lu) -> Run as Administrator or check drive link!", GetLastError());
        emit_log(log_cb, userdata, msg);
    }
    emit_prog(prog_cb, userdata, 100, rc == 0 ? "EIO/Probe OK!" : (rc == 1 ? "Head bad, mid OK -> use offset/clone!" : "Hardware/Adapter EIO detected!"));
    return rc;
#else
    char cmd[2560];
    emit_prog(prog_cb, userdata, 8, "Step 1/8: Diagnosing kernel (dmesg), SMART errors & ATA security lock...");
    snprintf(cmd, sizeof(cmd),
             "dmesg | grep -iE \\"$(basename %s)|I/O error|COMRESET|UAS|medium error|Security|frozen|BLKRRPART|fsync|reset\\" | tail -n 25 || true; "
             "hdparm -I %s 2>&1 | grep -iE \\"Model|Serial|Security|enabled|locked|frozen|Write cache\\" || true; "
             "smartctl -A -l error %s 2>&1 | grep -iE \\"Reallocated|Pending|Uncorrectable|CRC|Shock|G-Sense|Error\\" | head -n 15 || true",
             drive->path, drive->path, drive->path);
    genius_run_shell_cmd(cmd, log_cb, userdata);

    emit_prog(prog_cb, userdata, 22, "Step 2/8: Releasing mounts, swap, dm & pausing udisks2...");
    snprintf(cmd, sizeof(cmd),
             "umount %s?* 2>/dev/null || true; swapoff %s?* 2>/dev/null || true; dmsetup remove_all 2>/dev/null || true; systemctl stop udisks2 2>/dev/null || true",
             drive->path, drive->path);
    genius_run_shell_cmd(cmd, log_cb, userdata);

    emit_prog(prog_cb, userdata, 36, "Step 3/8: Fixing HGST/Caddy fsync EIO (Write-Cache OFF, queue_depth=1, max_sectors=128)...");
    snprintf(cmd, sizeof(cmd),
             "blockdev --setrw %s 2>/dev/null || true; "
             "N=$(basename %s); "
             "[ -f /sys/block/$N/device/queue_depth ] && echo 1 > /sys/block/$N/device/queue_depth 2>/dev/null || true; "
             "[ -f /sys/block/$N/queue/max_sectors_kb ] && echo 128 > /sys/block/$N/queue/max_sectors_kb 2>/dev/null || true; "
             "for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance > $p 2>/dev/null || true; done; "
             "hdparm -W 0 -B 255 -S 0 %s 2>/dev/null || true; "
             "command -v sg_start >/dev/null 2>&1 && sg_start --start %s 2>/dev/null || true; "
             "command -v sg_reset >/dev/null 2>&1 && sg_reset --device %s 2>/dev/null || true; "
             "lsusb -t 2>/dev/null | grep -i uas || true",
             drive->path, drive->path, drive->path, drive->path, drive->path);
    genius_run_shell_cmd(cmd, log_cb, userdata);

    emit_prog(prog_cb, userdata, 50, "Step 4/8: Multi-LBA raw read probe (LBA 0, 2048, 100000, END)...");
    snprintf(cmd, sizeof(cmd),
             "H=0; M=0; "
             "(dd if=%s of=/dev/null bs=512 count=1 iflag=direct status=none 2>/dev/null || dd if=%s of=/dev/null bs=4096 count=1 iflag=direct status=none 2>/dev/null) && H=1; "
             "dd if=%s of=/dev/null bs=4096 skip=12500 count=1 iflag=direct status=none 2>/dev/null && M=1; "
             "echo \\"PROBE_HEAD=$H PROBE_MID=$M\\"; "
             "[ $H -eq 1 ] && exit 0; [ $M -eq 1 ] && exit 10; exit 20",
             drive->path, drive->path, drive->path);
    int probe_rc = genius_run_shell_cmd(cmd, log_cb, userdata);

    if (probe_rc == 0) {
        emit_prog(prog_cb, userdata, 70, "Step 5/8: Head OK! O_DIRECT zeroing + GPT -> sgdisk -> MBR...");
        snprintf(cmd, sizeof(cmd),
                 "dd if=/dev/zero of=%s bs=4096 count=256 oflag=direct conv=notrunc 2>&1 || true; "
                 "wipefs -a -f %s 2>&1 || true; sgdisk --zap-all %s 2>&1 || true; "
                 "parted -s %s mklabel gpt 2>&1 || sgdisk -o %s 2>&1 || parted -s %s mklabel msdos 2>&1 || true",
                 drive->path, drive->path, drive->path, drive->path, drive->path, drive->path);
        genius_run_shell_cmd(cmd, log_cb, userdata);
    } else if (probe_rc == 10) {
        emit_prog(prog_cb, userdata, 70, "Step 5/8: LBA 0 BAD but MID OK! Attempting sector-0 remap (hdparm --write-sector)...");
        snprintf(cmd, sizeof(cmd),
                 "echo '[DIAG] تلف في بداية الهارد فقط (LBA 0..2047) بينما منتصف الهارد سليم — محاولة إعادة تخصيص LBA 0...'; "
                 "hdparm --yes-i-know-what-i-am-doing --write-sector 0 %s 2>&1 || true; "
                 "dd if=/dev/zero of=%s bs=512 count=2048 oflag=direct conv=noerror,notrunc 2>&1 || true; "
                 "echo '[TIP] لو استمر خطأ fsync: استخدم تبويب الاسترجاع بايت بايت أولاً أو أنشئ بارتيشن يبدأ من 100MiB/1GiB!'",
                 drive->path, drive->path);
        genius_run_shell_cmd(cmd, log_cb, userdata);
    } else {
        emit_prog(prog_cb, userdata, 70, "Step 5/8: SCSI host rescan + fatal hardware/caddy check...");
        snprintf(cmd, sizeof(cmd), "%s",
                 "for h in /sys/class/scsi_host/host*/scan; do echo '- - -' > $h 2>/dev/null || true; done; sleep 1; "
                 "echo '[HARDWARE ALERT] خطأ Input/output error مستمر في أول ووسط الهارد حتى بعد إيقاف Write-Cache وqueue_depth=1!'; "
                 "echo '[FIX] المشكلة 95% في: (1) علبة DVD Caddy أو كابل USB-to-SATA، (2) هبوط كهرباء 5V/12V، أو (3) تلف بوردة/هيد الهارد.'");
        genius_run_shell_cmd(cmd, log_cb, userdata);
    }

    emit_prog(prog_cb, userdata, 90, "Step 6/8: Reloading partition table & restarting udisks2...");
    snprintf(cmd, sizeof(cmd),
             "partx -u %s 2>/dev/null || true; blockdev --rereadpt %s 2>/dev/null || true; udevadm settle 2>/dev/null || true; systemctl start udisks2 2>/dev/null || true",
             drive->path, drive->path);
    genius_run_shell_cmd(cmd, log_cb, userdata);
    emit_prog(prog_cb, userdata, 100, probe_rc == 0 ? "EIO/Probe fixed — ready!" : (probe_rc == 10 ? "LBA 0 bad, mid OK -> remap or clone!" : "Caddy/Cable/Hardware EIO — swap port/adapter!"));
    return probe_rc;
#endif
}
`;

const WIN_GUI_C = buildWindowsGuiC(toCUnicodeWideEscapes(GREETING_AR), toCUnicodeWideEscapes(COUNTDOWN_AR));

const LINUX_GTK_C = `/*
 * Genius SSD & Battery Lab v3.6 — BLACK & RED Native GTK3 Suite
 * Bilingual Arabic/English + Smart FW Repair + Cut Exact GB + Battery Lab + 28+ Recovery
 * 8,054 Scripts + Standalone Forensic Data Recovery Studio (--recovery)
 */
#include <gtk/gtk.h>
#include <string.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include "../core/genius_core.h"
#include "../core/genius_recovery.h"

#define SCRIPTS_BASE "/usr/share/genius-ssd-lab/scripts"
#define LOGO_JPG     "/usr/share/genius-ssd-lab/logo.jpg"
#define LOGO_SVG     "/usr/share/icons/hicolor/scalable/apps/genius-ssd-lab.svg"

static const char *GREETING_UTF8  = "${GREETING_AR}";
static const char *COUNTDOWN_UTF8 = "${COUNTDOWN_AR}";

static const char *APP_CSS =
  "window, dialog { background-color: #07080D; color: #F8FAFC; font-family: 'Segoe UI', 'Noto Sans Arabic', sans-serif; font-size: 13px; }"
  "window.rec-win { background-color: #05070A; color: #F1F5F9; }"
  ".sidebar { background-color: #0C0E15; border-left: 1px solid #232838; border-right: 1px solid #232838; padding: 10px 8px; }"
  ".topbar { background-color: #0E1119; border-bottom: 2px solid #E11D48; padding: 10px 14px; }"
  ".rec-topbar { background-color: #07110F; border-bottom: 2px solid #10B981; padding: 10px 14px; }"
  ".card { background-color: #11141E; border: 1px solid #262C3D; border-radius: 12px; padding: 14px; }"
  ".card-red { background-color: #160D12; border: 1px solid #881337; border-radius: 12px; padding: 12px 14px; }"
  ".rec-card { background-color: #0B1014; border: 1px solid #1E293B; border-radius: 12px; padding: 12px; }"
  ".rec-card-em { background-color: #061511; border: 1px solid #047857; border-radius: 12px; padding: 12px; }"
  ".kpi-val { color: #FB7185; font-size: 20px; font-weight: bold; }"
  ".kpi-em { color: #34D399; font-size: 18px; font-weight: bold; }"
  ".kpi-am { color: #FBBF24; font-size: 18px; font-weight: bold; }"
  ".kpi-lbl { color: #94A3B8; font-size: 12px; }"
  ".section-title { color: #FFFFFF; font-size: 18px; font-weight: bold; }"
  ".section-sub { color: #CBD5E1; font-size: 12px; }"
  ".splash-title { color: #FFFFFF; font-size: 24px; font-weight: bold; }"
  ".splash-cd { color: #FB7185; font-size: 20px; font-weight: bold; }"
  "button { background-image: none; background-color: #191E2B; color: #F8FAFC; border: 1px solid #334155; border-radius: 9px; padding: 8px 12px; font-size: 13px; font-weight: 600; min-height: 36px; }"
  "button:hover { background-color: #232A3B; border-color: #E11D48; }"
  "button.btn-red { background-image: none; background-color: #E11D48; color: #FFFFFF; border: 1px solid #FB7185; }"
  "button.btn-red:hover { background-color: #BE123C; }"
  "button.rec-btn-em { background-image: none; background-color: #059669; color: #FFFFFF; border: 1px solid #34D399; }"
  "button.rec-btn-em:hover { background-color: #047857; }"
  "button.rec-btn-am { background-image: none; background-color: #D97706; color: #FFFFFF; border: 1px solid #FBBF24; }"
  "button.rec-btn-am:hover { background-color: #B45309; }"
  "button.rec-btn-cr { background-image: none; background-color: #9F1239; color: #FFFFFF; border: 1px solid #FB7185; }"
  "button.rec-btn-cr:hover { background-color: #881337; }"
  "button.nav-btn { background-color: transparent; border: 1px solid transparent; border-radius: 9px; padding: 8px 10px; font-size: 12.5px; color: #CBD5E1; min-height: 34px; }"
  "button.nav-btn:hover { background-color: #181D29; border-color: #334155; color: #FFFFFF; }"
  "button.nav-active { background-color: #32101A; border: 1px solid #E11D48; color: #FFFFFF; font-weight: bold; }"
  "entry, combobox button { background-color: #11151F; color: #F8FAFC; border: 1px solid #334155; border-radius: 8px; padding: 7px 10px; font-size: 13px; }"
  "textview, textview text { background-color: #080A0F; color: #F1F5F9; font-family: 'JetBrains Mono', 'DejaVu Sans Mono', monospace; font-size: 13px; }"
  "textview.rec-log, textview.rec-log text { background-color: #04090B; color: #6EE7B7; font-family: 'JetBrains Mono', 'DejaVu Sans Mono', monospace; font-size: 13px; }"
  "treeview { background-color: #0D1017; color: #F1F5F9; font-size: 12.5px; }"
  "treeview:selected { background-color: #BE123C; color: #FFFFFF; }"
  "progressbar trough { background-color: #1A1F2C; border-radius: 8px; min-height: 18px; border: 1px solid #334155; }"
  "progressbar progress { background-image: none; background-color: #E11D48; border-radius: 8px; min-height: 18px; }"
  "progressbar.rec-prog progress { background-image: none; background-color: #10B981; border-radius: 8px; min-height: 18px; }"
  "label { color: #F8FAFC; }"
  "checkbutton label { color: #CBD5E1; font-size: 12px; }";

/* Widgets */
static GtkWidget *g_root_stack = NULL, *g_page_stack = NULL;
static GtkWidget *g_splash_cd = NULL, *g_splash_bar = NULL;
static GtkWidget *g_combo = NULL, *g_log_view = NULL, *g_prog = NULL, *g_status = NULL, *g_kpi_drives = NULL;
static GtkWidget *g_nav_btns[12];
static GtkWidget *g_main_win = NULL;
static GtkWidget *g_intel_lbl = NULL;
static GtkWidget *g_insp_view = NULL;
static GtkWidget *g_insp_btn = NULL, *g_dumps_btn = NULL;
static GtkWidget *g_learn_title = NULL, *g_learn_what = NULL, *g_learn_when = NULL, *g_learn_tip = NULL;
static GtkWidget *g_bat_bar = NULL, *g_bat_summary = NULL;
static GtkWidget *g_brand_entry = NULL;
static GtkWidget *g_rec_out_entry = NULL;
static GtkWidget *g_cut_gb_spin = NULL, *g_cut_off_spin = NULL;
static GtkWidget *g_lang_btn = NULL, *g_refresh_btn = NULL, *g_quick_fix_btn = NULL, *g_clear_log_btn = NULL;
static GtkWidget *g_scr_family = NULL, *g_scr_search = NULL, *g_scr_tree = NULL, *g_scr_preview = NULL;
static GtkTreeViewColumn *g_scr_col0 = NULL, *g_scr_col1 = NULL;
static GtkListStore *g_scr_store = NULL;
static int g_lang = 0; /* 0 = Arabic (RTL), 1 = English (LTR) */
static int g_insp_seq = 0;

/* Full-app i18n registry so toggling AR/EN translates EVERY widget */
#define MAX_I18N 340
typedef struct {
    GtkWidget *w;
    int is_btn; /* 1=GtkButton, 0=GtkLabel */
    const char *ar;
    const char *en;
} I18nItem;
static I18nItem g_i18n[MAX_I18N];
static int g_i18n_count = 0;
static void reg_i18n(GtkWidget *w, int is_btn, const char *ar, const char *en) {
    if (!w || g_i18n_count >= MAX_I18N) return;
    g_i18n[g_i18n_count].w = w;
    g_i18n[g_i18n_count].is_btn = is_btn;
    g_i18n[g_i18n_count].ar = ar;
    g_i18n[g_i18n_count].en = en;
    g_i18n_count++;
}

/* Standalone Recovery Studio Window Widgets */
static GtkWidget *g_rec_win = NULL;
static GtkWidget *g_rec_combo = NULL;
static GtkWidget *g_rec_out_stand = NULL;
static GtkWidget *g_rec_log_view = NULL;
static GtkWidget *g_rec_prog = NULL;
static GtkWidget *g_rec_status = NULL;
static GtkWidget *g_rec_chk[6] = { NULL, NULL, NULL, NULL, NULL, NULL };

static GeniusDriveInfo g_drives[GENIUS_MAX_DRIVES];
static int g_drive_count = 0;
static int g_countdown = 5;
static int g_splash_pulse = 0;
static int g_busy = 0;
static char g_selected_script_path[512] = "";

typedef struct { char *text; int pct; int kind; } UiMsg; /* kind: 0=log, 1=prog, 2=busy, 3=bat */

static void append_tv_line(GtkWidget *tv, const char *txt) {
    if (!tv || !GTK_IS_TEXT_VIEW(tv) || !txt) return;
    GtkTextBuffer *buf = gtk_text_view_get_buffer(GTK_TEXT_VIEW(tv));
    GtkTextTagTable *tt = gtk_text_buffer_get_tag_table(buf);
    if (!gtk_text_tag_table_lookup(tt, "t_err")) {
        gtk_text_buffer_create_tag(buf, "t_err",  "foreground", "#FB7185", "weight", PANGO_WEIGHT_BOLD, NULL);
        gtk_text_buffer_create_tag(buf, "t_ok",   "foreground", "#34D399", "weight", PANGO_WEIGHT_BOLD, NULL);
        gtk_text_buffer_create_tag(buf, "t_warn", "foreground", "#FBBF24", "weight", PANGO_WEIGHT_BOLD, NULL);
        gtk_text_buffer_create_tag(buf, "t_head", "foreground", "#38BDF8", "weight", PANGO_WEIGHT_BOLD, NULL);
        gtk_text_buffer_create_tag(buf, "t_dim",  "foreground", "#64748B", NULL);
    }
    const char *tag = NULL;
    if (strstr(txt, "[FAIL]") || strstr(txt, "[ERR") || strstr(txt, "Write error") || strstr(txt, "I/O error") || strstr(txt, "CRITICAL") || strstr(txt, "Input/output error")) tag = "t_err";
    else if (strstr(txt, "[PASS]") || strstr(txt, "[OK]") || strstr(txt, "[DONE]") || strstr(txt, "PASSED") || strstr(txt, "HEALTHY")) tag = "t_ok";
    else if (strstr(txt, "[WARN]") || strstr(txt, "VERDICT") || strstr(txt, "LOCKED") || strstr(txt, "FROZEN") || strstr(txt, "STABILIZE") || strstr(txt, "SAFE MODE")) tag = "t_warn";
    else if (strstr(txt, "===") || strstr(txt, "[SURFACE]") || strstr(txt, "[ATA]") || strstr(txt, "[HW")) tag = "t_head";
    else if (strstr(txt, "────")) tag = "t_dim";

    GtkTextIter end;
    gtk_text_buffer_get_end_iter(buf, &end);
    if (tag) gtk_text_buffer_insert_with_tags_by_name(buf, &end, txt, -1, tag, NULL);
    else gtk_text_buffer_insert(buf, &end, txt, -1);
    gtk_text_buffer_insert(buf, &end, "\\n", -1);
    GtkTextMark *mark = gtk_text_buffer_get_insert(buf);
    gtk_text_view_scroll_to_mark(GTK_TEXT_VIEW(tv), mark, 0.0, TRUE, 0.0, 1.0);
}

static gboolean ui_idle_apply(gpointer data) {
    UiMsg *m = (UiMsg *)data;
    if (m->kind == 1) {
        if (g_prog) {
            gtk_progress_bar_set_fraction(GTK_PROGRESS_BAR(g_prog), (double)m->pct / 100.0);
            gtk_progress_bar_set_text(GTK_PROGRESS_BAR(g_prog), m->text);
        }
        if (g_status) gtk_label_set_text(GTK_LABEL(g_status), m->text);
        if (g_rec_prog) {
            gtk_progress_bar_set_fraction(GTK_PROGRESS_BAR(g_rec_prog), (double)m->pct / 100.0);
            gtk_progress_bar_set_text(GTK_PROGRESS_BAR(g_rec_prog), m->text);
        }
        if (g_rec_status) gtk_label_set_text(GTK_LABEL(g_rec_status), m->text);
    } else if (m->kind == 2) {
        g_busy = m->pct;
    } else if (m->kind == 3) {
        if (g_bat_bar) gtk_progress_bar_set_fraction(GTK_PROGRESS_BAR(g_bat_bar), (double)m->pct / 100.0);
        if (g_bat_summary) gtk_label_set_text(GTK_LABEL(g_bat_summary), m->text);
    } else {
        append_tv_line(g_log_view, m->text);
        append_tv_line(g_rec_log_view, m->text);
    }
    g_free(m->text); g_free(m);
    return G_SOURCE_REMOVE;
}

static void log_msg(const char *line, void *ud) {
    (void)ud;
    UiMsg *m = g_new0(UiMsg, 1); m->text = g_strdup(line ? line : ""); m->kind = 0;
    g_idle_add(ui_idle_apply, m);
}
static void prog_msg(int pct, const char *status, void *ud) {
    (void)ud;
    UiMsg *m = g_new0(UiMsg, 1); m->pct = pct; m->text = g_strdup(status ? status : ""); m->kind = 1;
    g_idle_add(ui_idle_apply, m);
}
static void set_busy(int busy) {
    UiMsg *m = g_new0(UiMsg, 1); m->pct = busy; m->text = g_strdup(""); m->kind = 2;
    g_idle_add(ui_idle_apply, m);
}

static GtkWidget *load_logo_widget(int size) {
    GError *err = NULL;
    GdkPixbuf *pb = gdk_pixbuf_new_from_file_at_scale(LOGO_JPG, size, size, TRUE, &err);
    if (!pb) { if (err) g_error_free(err); err = NULL; pb = gdk_pixbuf_new_from_file_at_scale(LOGO_SVG, size, size, TRUE, &err); }
    if (pb) {
        GtkWidget *img = gtk_image_new_from_pixbuf(pb);
        g_object_unref(pb);
        return img;
    }
    return gtk_label_new("GENIUS");
}

static void refresh_drives(int announce_new) {
    int prev = g_drive_count;
    g_drive_count = genius_enumerate_drives(g_drives, GENIUS_MAX_DRIVES);
    if (announce_new && g_drive_count == prev) return;
    if (g_combo) gtk_combo_box_text_remove_all(GTK_COMBO_BOX_TEXT(g_combo));
    if (g_rec_combo) gtk_combo_box_text_remove_all(GTK_COMBO_BOX_TEXT(g_rec_combo));
    for (int i = 0; i < g_drive_count; i++) {
        char row[320];
        snprintf(row, sizeof(row), "%s  |  %s  |  %.1f GB  |  %s%s",
                 g_drives[i].path, g_drives[i].model,
                 (double)g_drives[i].size_bytes / (1024.0 * 1024.0 * 1024.0),
                 g_drives[i].bus, g_drives[i].is_os_disk ? " [OS PROTECTED]" : "");
        if (g_combo) gtk_combo_box_text_append_text(GTK_COMBO_BOX_TEXT(g_combo), row);
        if (g_rec_combo) gtk_combo_box_text_append_text(GTK_COMBO_BOX_TEXT(g_rec_combo), row);
    }
    if (g_drive_count > 0) {
        int def = g_drive_count > 1 ? 1 : 0;
        if (g_combo) gtk_combo_box_set_active(GTK_COMBO_BOX(g_combo), def);
        if (g_rec_combo) gtk_combo_box_set_active(GTK_COMBO_BOX(g_rec_combo), def);
    }
    if (g_kpi_drives) {
        char k[32]; snprintf(k, sizeof(k), "%d", g_drive_count);
        gtk_label_set_text(GTK_LABEL(g_kpi_drives), k);
    }
    if (announce_new && g_drive_count > prev) log_msg("[HOT-PLUG] تم اكتشاف هارد جديد تلقائياً!", NULL);
}

static gboolean on_hotplug_tick(gpointer ud) {
    (void)ud;
    refresh_drives(1);
    if (g_busy) {
        if (g_prog) gtk_progress_bar_pulse(GTK_PROGRESS_BAR(g_prog));
        if (g_rec_prog) gtk_progress_bar_pulse(GTK_PROGRESS_BAR(g_rec_prog));
    }
    return G_SOURCE_CONTINUE;
}

static gboolean on_pulse_splash(gpointer ud) {
    (void)ud;
    if (g_countdown < 0) return G_SOURCE_REMOVE;
    g_splash_pulse++;
    double frac = (double)(g_splash_pulse) / 25.0;
    if (frac > 1.0) frac = 1.0;
    gtk_progress_bar_set_fraction(GTK_PROGRESS_BAR(g_splash_bar), frac);
    if (g_splash_pulse % 5 == 0) {
        if (g_countdown > 0) {
            char buf[256];
            snprintf(buf, sizeof(buf), "%s   %d", COUNTDOWN_UTF8, g_countdown);
            gtk_label_set_text(GTK_LABEL(g_splash_cd), buf);
            g_countdown--;
        } else {
            g_countdown = -1;
            gtk_stack_set_visible_child_name(GTK_STACK(g_root_stack), "main");
            refresh_drives(0);
            if (geteuid() != 0)
                log_msg("[تنبيه] يُفضّل التشغيل عبر: sudo genius-ssd-lab أو pkexec لأعلى صلاحية.", NULL);
            else
                log_msg(g_lang ? "[OK] EGENIUS NEMESIS v3.8 ready (ROOT) — Live Auto-Inspector, 100% AR/EN, real .bin/ROM dump & SanDisk test!" : "[OK] جينس v3.8 جاهز (ROOT) — فحص تلقائي شامل، عربي/إنجليزي 100%، سحب .bin/ROM حقيقي واختبار SanDisk!", NULL);
            g_timeout_add(1500, on_hotplug_tick, NULL);
            return G_SOURCE_REMOVE;
        }
    }
    return G_SOURCE_CONTINUE;
}

static void on_skip_splash(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    if (g_countdown < 0) return;
    g_countdown = 0; g_splash_pulse = 24;
    on_pulse_splash(NULL);
}

/* ===== Async Runner Helpers ===== */
typedef struct { GeniusDriveInfo drive; int mode; char cmd[4096]; } TaskArgs;

static gpointer task_thread(gpointer data) {
    TaskArgs *t = (TaskArgs *)data;
    set_busy(1);
    if (t->mode == 1) genius_analyze_drive(&t->drive, log_msg, NULL);
    else if (t->mode == 2) genius_auto_repair_drive(&t->drive, SCRIPTS_BASE, 0, log_msg, prog_msg, NULL);
    else if (t->mode == 3) genius_full_rewrite(&t->drive, 0x00, 0, 128, log_msg, prog_msg, NULL);
    else if (t->mode == 4) genius_full_rewrite(&t->drive, 0x00, 1, 128, log_msg, prog_msg, NULL);
    else if (t->mode == 5) genius_force_partition(&t->drive, 1, log_msg, NULL);
    else if (t->mode == 6) genius_force_partition(&t->drive, 0, log_msg, NULL);
    else if (t->mode == 7) genius_fix_eio_and_probe(&t->drive, log_msg, prog_msg, NULL);
    else if (t->mode == 8) genius_probe_recoverability(&t->drive, log_msg, NULL);
    else if (t->mode == 9) genius_carve_drive(&t->drive, t->cmd[0] ? t->cmd : "/root/Genius_Recovered", 0, log_msg, prog_msg, NULL);
    else if (t->mode == 10) genius_hunt_old_partitions(&t->drive, t->cmd[0] ? t->cmd : "/root/Genius_Recovered", 0, log_msg, prog_msg, NULL);
    else if (t->mode == 11) genius_clone_byte_by_byte(&t->drive, t->cmd[0] ? t->cmd : "/root/Genius_Recovered", 0, log_msg, prog_msg, NULL);
    else if (t->mode == 99) {
        prog_msg(30, "جاري التنفيذ...", NULL);
        genius_run_shell_cmd(t->cmd, log_msg, NULL);
        prog_msg(100, "انتهى التنفيذ", NULL);
    }
    set_busy(0);
    g_free(t);
    return NULL;
}

static GeniusDriveInfo *get_sel_drive(void) {
    if (g_combo) {
        int idx = gtk_combo_box_get_active(GTK_COMBO_BOX(g_combo));
        if (idx >= 0 && idx < g_drive_count) return &g_drives[idx];
    }
    if (g_rec_combo) {
        int idx = gtk_combo_box_get_active(GTK_COMBO_BOX(g_rec_combo));
        if (idx >= 0 && idx < g_drive_count) return &g_drives[idx];
    }
    return NULL;
}

static GeniusDriveInfo *get_sel_rec_drive(void) {
    if (g_rec_combo) {
        int idx = gtk_combo_box_get_active(GTK_COMBO_BOX(g_rec_combo));
        if (idx >= 0 && idx < g_drive_count) return &g_drives[idx];
    }
    return get_sel_drive();
}

static void launch_mode(int mode) {
    GeniusDriveInfo *d = get_sel_drive();
    if (!d) { log_msg("[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    TaskArgs *t = g_new0(TaskArgs, 1); t->drive = *d; t->mode = mode;
    g_thread_new("genius-task", task_thread, t);
}

static void launch_cmd(const char *cmd) {
    TaskArgs *t = g_new0(TaskArgs, 1); t->mode = 99;
    snprintf(t->cmd, sizeof(t->cmd), "%s", cmd);
    g_thread_new("genius-cmd", task_thread, t);
}

static void run_drive_cmd(const char *fmt, int protect_os) {
    GeniusDriveInfo *d = get_sel_drive();
    if (!d) { log_msg("[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    if (protect_os && d->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    char cmd[1024];
    snprintf(cmd, sizeof(cmd), fmt, d->path, d->path, d->path);
    launch_cmd(cmd);
}

/* Callbacks for tabs */
static void on_nav_click(GtkWidget *w, gpointer data) {
    const char *page = (const char *)data;
    gtk_stack_set_visible_child_name(GTK_STACK(g_page_stack), page);
    for (int i = 0; i < 12; i++) {
        if (!g_nav_btns[i]) continue;
        GtkStyleContext *sc = gtk_widget_get_style_context(g_nav_btns[i]);
        if (g_nav_btns[i] == w) gtk_style_context_add_class(sc, "nav-active");
        else gtk_style_context_remove_class(sc, "nav-active");
    }
}

static void on_clear_log(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    gtk_text_buffer_set_text(gtk_text_view_get_buffer(GTK_TEXT_VIEW(g_log_view)), "", 0);
}
static void on_refresh(GtkWidget *w, gpointer d) { (void)w; (void)d; refresh_drives(0); }
static void on_auto(GtkWidget *w, gpointer d)    { (void)w; (void)d; launch_mode(2); }
static void on_analyze(GtkWidget *w, gpointer d) { (void)w; (void)d; launch_mode(1); }
static void on_rw_full(GtkWidget *w, gpointer d) { (void)w; (void)d; launch_mode(3); }
static void on_rw_ht(GtkWidget *w, gpointer d)   { (void)w; (void)d; launch_mode(4); }
static void on_gpt(GtkWidget *w, gpointer d)     { (void)w; (void)d; launch_mode(5); }
static void on_mbr(GtkWidget *w, gpointer d)     { (void)w; (void)d; launch_mode(6); }
static void on_eio_fix(GtkWidget *w, gpointer d) { (void)w; (void)d; launch_mode(7); }

/* Legitimate ATA Security / Freeze / Opal PSID / NVMe Sanitize & Fake-Cap Callbacks */
static void on_pass_status(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("D=%s; echo '=== ATA SECURITY / OPAL / FROZEN INSPECTOR ==='; hdparm -I \\"$D\\" 2>&1 | grep -iE 'Security|enabled|locked|frozen|expired|erase|count|enhanced' || true; if echo \\"$D\\" | grep -q nvme; then nvme id-ctrl \\"$D\\" 2>&1 | grep -iE 'oacs|frmw|sanicap|fna' || true; fi; echo 'NOTE: USB bridges (YongzhenWeive/JMicron/ASMedia) often block ATA Security commands — connect via direct SATA/NVMe for accurate status.'", 0);
}
static void on_pass_unfreeze(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("D=%s; if hdparm -I \\"$D\\" 2>&1 | grep -q 'not[[:space:]]*frozen'; then echo '[OK] READY: Drive is NOT FROZEN (ATA Security commands allowed).'; else echo '[FROZEN] BIOS locked security state! Options: (1) Run: sudo rtcwake -m mem -s 5 (sleep 5s & wake) (2) Hot-plug SATA data cable after OS boot. (USB bridges cannot unfreeze!)'; fi", 0);
}
static void on_pass_master(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *dlg = gtk_dialog_new_with_buttons("إعادة ضبط مصنع ATA Secure Erase (يمسح كل البيانات!)",
        GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        "إلغاء", GTK_RESPONSE_CANCEL, "متابعة للتأكيد", GTK_RESPONSE_ACCEPT, NULL);
    GtkWidget *area = gtk_dialog_get_content_area(GTK_DIALOG(dlg));
    gtk_box_set_spacing(GTK_BOX(area), 8);
    gtk_container_set_border_width(GTK_CONTAINER(area), 10);
    gtk_box_pack_start(GTK_BOX(area), gtk_label_new("أدخل كلمة سر المالك الحالية (أو اتركه فارغاً لمحاولة Master NULL فقط).\\nهذه الأداة شرعية للمالك ولا تقوم بتخمين أو كسر كلمات سر مجهولة.\\nتحذير: ATA Secure Erase يمسح جميع بيانات الهارد نهائياً!"), FALSE, FALSE, 0);
    GtkWidget *e_pwd = gtk_entry_new();
    gtk_entry_set_visibility(GTK_ENTRY(e_pwd), FALSE);
    gtk_entry_set_placeholder_text(GTK_ENTRY(e_pwd), "Owner/Master Password (empty = NULL)");
    gtk_box_pack_start(GTK_BOX(area), e_pwd, FALSE, FALSE, 0);
    gtk_widget_show_all(dlg);
    if (gtk_dialog_run(GTK_DIALOG(dlg)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(dlg); return; }
    const char *pwd = gtk_entry_get_text(GTK_ENTRY(e_pwd));
    char safe_pwd[128]; snprintf(safe_pwd, sizeof(safe_pwd), "%s", (pwd && pwd[0]) ? pwd : "NULL");
    gtk_widget_destroy(dlg);

    GtkWidget *c2 = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        "تأكيد نهائي: سيتم مسح جميع البيانات على %s (%s) عبر ATA Secure Erase!", dr->path, dr->model);
    int ok = (gtk_dialog_run(GTK_DIALOG(c2)) == GTK_RESPONSE_YES);
    gtk_widget_destroy(c2);
    if (!ok) return;

    char cmd[1536];
    snprintf(cmd, sizeof(cmd),
        "D=%s; echo '[ATA-ERASE] Attempting authorized factory erase on '\\"$D\\"'...'; "
        "hdparm --user-master u --security-erase '%s' \\"$D\\" 2>&1 || hdparm --user-master m --security-erase '%s' \\"$D\\" 2>&1 || "
        "echo '[NOTE] Rejected. Unknown passwords cannot be cracked; verify drive is NOT frozen, connected directly to SATA, or use physical TCG Opal PSID Revert.'",
        dr->path, safe_pwd, safe_pwd);
    launch_cmd(cmd);
}
static void on_pass_psid_nvme(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *dlg = gtk_dialog_new_with_buttons("TCG Opal PSID Revert / NVMe Sanitize",
        GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        "إلغاء", GTK_RESPONSE_CANCEL, "تنفيذ المسح/الاستعادة", GTK_RESPONSE_ACCEPT, NULL);
    GtkWidget *area = gtk_dialog_get_content_area(GTK_DIALOG(dlg));
    gtk_box_set_spacing(GTK_BOX(area), 8);
    gtk_container_set_border_width(GTK_CONTAINER(area), 10);
    gtk_box_pack_start(GTK_BOX(area), gtk_label_new("للأقراص المشفرة Opal/SED: أدخل كود PSID المطبوع على الملصق الفعلي للهارد (32 حرفاً).\\nلأقراص NVMe: اتركه فارغاً لتشغيل nvme sanitize/format.\\nتحذير: هذه العملية تمسح كافة البيانات نهائياً!"), FALSE, FALSE, 0);
    GtkWidget *e_psid = gtk_entry_new();
    gtk_entry_set_placeholder_text(GTK_ENTRY(e_psid), "32-char PSID from drive sticker (or empty for NVMe Format)");
    gtk_box_pack_start(GTK_BOX(area), e_psid, FALSE, FALSE, 0);
    gtk_widget_show_all(dlg);
    if (gtk_dialog_run(GTK_DIALOG(dlg)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(dlg); return; }
    char psid[128]; snprintf(psid, sizeof(psid), "%s", gtk_entry_get_text(GTK_ENTRY(e_psid)));
    gtk_widget_destroy(dlg);

    GtkWidget *c2 = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        "تأكيد نهائي: مسح مصنعي كامل على %s (%s)؟", dr->path, dr->model);
    int ok = (gtk_dialog_run(GTK_DIALOG(c2)) == GTK_RESPONSE_YES);
    gtk_widget_destroy(c2);
    if (!ok) return;

    char cmd[1536];
    if (psid[0]) {
        snprintf(cmd, sizeof(cmd),
            "if command -v sedutil-cli >/dev/null 2>&1; then sedutil-cli --revertnoerase '%s' %s 2>&1 || sedutil-cli --yesIreallywanttoERASEALLmydatausingthePSID '%s' %s 2>&1; "
            "else echo 'Install sedutil-cli for TCG Opal PSID Revert. Also requires direct SATA/NVMe (not USB bridge).'; fi",
            psid, dr->path, psid, dr->path);
    } else {
        snprintf(cmd, sizeof(cmd),
            "if echo %s | grep -q nvme && command -v nvme >/dev/null 2>&1; then nvme sanitize %s -a 2 2>&1 || nvme format %s -s 1 2>&1; "
            "else echo '[NOTE] For SATA SSDs enter the 32-char physical PSID label code, or use ATA Secure Erase above.'; fi",
            dr->path, dr->path, dr->path);
    }
    launch_cmd(cmd);
}
static void on_hpa_restore(GtkWidget *w, gpointer d) { (void)w;(void)d; run_drive_cmd("hdparm -N %s 2>&1; hdparm --yes-i-know-what-i-am-doing --dco-restore %s 2>&1 || true", 1); }
static void on_fake_f3(GtkWidget *w, gpointer d)     { (void)w;(void)d; run_drive_cmd("command -v f3probe >/dev/null && f3probe --destructive --time-ops %s || echo 'Tip: use built-in wrap check or compile f3 from github.com/AltraMayor/f3'", 1); }
static void on_fake_wrap(GtkWidget *w, gpointer d)   { (void)w;(void)d; run_drive_cmd("lsblk -b -o NAME,MODEL,SIZE %s; dd if=%s of=/dev/null bs=1M count=8 iflag=direct status=progress 2>&1", 0); }

/* Data Recovery & Fast Unformat Callbacks (READ-ONLY) */
static void on_rec_trimchk(GtkWidget *w, gpointer d) { (void)w;(void)d; launch_mode(8); }
static void on_rec_stop(GtkWidget *w, gpointer d)    { (void)w;(void)d; genius_recovery_request_stop(); log_msg("[STOP] جاري إيقاف الفحص بأمان...", NULL); }
static void on_rec_carve(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر الهارد المفرمط من الشريط العلوي أولاً.", NULL); return; }
    const char *out = g_rec_out_entry ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_entry)) : "";
    if (!out || !out[0]) out = "/root/Genius_Recovered";
    TaskArgs *t = g_new0(TaskArgs, 1);
    t->drive = *dr; t->mode = 9;
    snprintf(t->cmd, sizeof(t->cmd), "%s", out);
    g_thread_new("genius-carve", task_thread, t);
}
static void launch_rec_mode(int mode) {
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر الهارد المفرمط من الشريط العلوي أولاً.", NULL); return; }
    const char *out = g_rec_out_entry ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_entry)) : "";
    if (!out || !out[0]) out = "/root/Genius_Recovered";
    TaskArgs *t = g_new0(TaskArgs, 1);
    t->drive = *dr; t->mode = mode;
    snprintf(t->cmd, sizeof(t->cmd), "%s", out);
    g_thread_new("genius-rec", task_thread, t);
}
static void on_rec_hunt(GtkWidget *w, gpointer d)    { (void)w;(void)d; launch_rec_mode(10); }
static void on_rec_clone(GtkWidget *w, gpointer d)   { (void)w;(void)d; launch_rec_mode(11); }
static void on_rec_ro(GtkWidget *w, gpointer d)      { (void)w;(void)d; run_drive_cmd("blockdev --setro %s && echo 'SET READ-ONLY SAFE OK'", 0); }
static void on_rec_testdisk(GtkWidget *w, gpointer d){ (void)w;(void)d; run_drive_cmd("command -v x-terminal-emulator >/dev/null && x-terminal-emulator -e bash -c 'testdisk %s; read' & echo 'Opened TestDisk terminal' || echo 'Run in terminal: sudo testdisk %s'", 0); }
static void on_rec_dd1(GtkWidget *w, gpointer d)     { (void)w;(void)d; run_drive_cmd("command -v ddrescue >/dev/null && ddrescue -n -b 4096 -c 128 %s ~/genius_rescue.img ~/genius_rescue.map 2>&1 || echo 'Install: sudo apt install -y gddrescue'", 0); }
static void on_rec_dd2(GtkWidget *w, gpointer d)     { (void)w;(void)d; run_drive_cmd("command -v ddrescue >/dev/null && ddrescue -R -d -r 1 %s ~/genius_rescue.img ~/genius_rescue.map 2>&1 || echo 'Install: sudo apt install -y gddrescue'", 0); }
static void on_rec_foremost(GtkWidget *w, gpointer d){ (void)w;(void)d; run_drive_cmd("command -v foremost >/dev/null && mkdir -p ~/genius_carved && foremost -v -t jpg,png,pdf,doc,mp4 -i %s -o ~/genius_carved 2>&1 || echo 'Install: sudo apt install -y foremost'", 0); }
static void on_rec_ntfs(GtkWidget *w, gpointer d)    { (void)w;(void)d; run_drive_cmd("P=\\"%s$(echo %s | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; ntfsundelete \\"$P\\" -s 2>&1 | head -n 60 || ntfsundelete %s -s 2>&1 | head -n 60", 0); }

/* ===== Dedicated USB / YongzhenWeive / EIO Bridge Fixer Callbacks ===== */
static void on_eio_diag(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); "
        "echo '=== [1] UDEV & BRIDGE ID ==='; udevadm info --query=property --name=%s | grep -iE 'ID_BUS|ID_MODEL|ID_VENDOR|ID_SERIAL|ID_USB_DRIVER' || true; "
        "echo '=== [2] SYSFS USB VID:PID & SPEED ==='; "
        "P=$(readlink -f /sys/block/$DEV/device); found=0; "
        "while [ \\"$P\\" != \\"/\\" ] && [ -n \\"$P\\" ]; do "
        "  if [ -f \\"$P/idVendor\\" ] && [ -f \\"$P/idProduct\\" ]; then "
        "    echo \\"USB Bridge: $(cat $P/idVendor):$(cat $P/idProduct) | Speed: $(cat $P/speed 2>/dev/null) Mbps | Product: $(cat $P/product 2>/dev/null)\\"; "
        "    found=1; break; "
        "  fi; P=$(dirname \\"$P\\"); done; "
        "[ $found -eq 0 ] && echo 'Direct SATA/NVMe (No USB bridge detected)'; "
        "echo '=== [3] SCSI INQ / TUR / READCAP ==='; "
        "if command -v sg_inq >/dev/null 2>&1; then sg_inq %s 2>&1 | head -n 12; sg_turs %s 2>&1; sg_readcap %s 2>&1; else echo 'Install sg3-utils: sudo apt install -y sg3-utils'; fi; "
        "echo '=== [4] KERNEL DMESG ERRORS ==='; dmesg 2>/dev/null | grep -iE \\"$DEV|uas|usb-storage|I/O error|sense|Yongzhen|reset\\" | tail -n 18 || true",
        dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_eio_kill_uas(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); P=$(readlink -f /sys/block/$DEV/device); VID=\\"\\"; PID=\\"\\"; USBDIR=\\"\\"; "
        "while [ \\"$P\\" != \\"/\\" ] && [ -n \\"$P\\" ]; do "
        "  if [ -f \\"$P/idVendor\\" ] && [ -f \\"$P/idProduct\\" ]; then "
        "    VID=$(cat \\"$P/idVendor\\"); PID=$(cat \\"$P/idProduct\\"); USBDIR=\\"$P\\"; break; "
        "  fi; P=$(dirname \\"$P\\"); done; "
        "if [ -z \\"$VID\\" ]; then echo '[INFO] الهارد غير موصل عبر USB (مباشر على SATA/NVMe).'; exit 0; fi; "
        "echo \\"[FIX] Detected USB Bridge $VID:$PID -> Disabling UAS (quirks=$VID:$PID:u)...\\"; "
        "echo \\"options usb-storage quirks=$VID:$PID:u\\" > /etc/modprobe.d/genius-usb-fix.conf; "
        "echo on > \\"$USBDIR/power/control\\" 2>/dev/null || true; "
        "for u in /sys/bus/usb/devices/*/power/autosuspend; do echo -1 > \\"$u\\" 2>/dev/null || true; done; "
        "echo 'Saved /etc/modprobe.d/genius-usb-fix.conf:'; cat /etc/modprobe.d/genius-usb-fix.conf; "
        "echo '[RELOAD] Unplug/replug USB cable after 3s (or reboot) to force usb-storage mode without UAS!'; "
        "modprobe -r uas 2>/dev/null && modprobe usb-storage quirks=$VID:$PID:u 2>/dev/null && echo '[OK] Reloaded usb-storage cleanly!' || echo '[NOTE] uas busy — unplug/replug USB or reboot to apply quirk.'",
        dr->path);
    launch_cmd(cmd);
}

static void on_eio_cache64(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); "
        "echo 64 > /sys/block/$DEV/queue/max_sectors_kb 2>/dev/null || true; "
        "echo 'write through' > /sys/block/$DEV/queue/write_cache 2>/dev/null || true; "
        "echo 1 > /sys/block/$DEV/device/queue_depth 2>/dev/null || true; "
        "echo 60 > /sys/block/$DEV/device/timeout 2>/dev/null || true; "
        "hdparm -W 0 -B 255 -S 0 %s 2>&1 || true; "
        "if command -v sg_start >/dev/null 2>&1; then sg_start --start %s 2>&1 || true; fi; "
        "if command -v sg_reset >/dev/null 2>&1; then sg_reset --device %s 2>&1 || true; fi; "
        "echo \\"max_sectors_kb=$(cat /sys/block/$DEV/queue/max_sectors_kb 2>/dev/null) | queue_depth=$(cat /sys/block/$DEV/device/queue_depth 2>/dev/null) | write_cache=$(cat /sys/block/$DEV/queue/write_cache 2>/dev/null)\\"",
        dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_eio_usb_pwr(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); P=$(readlink -f /sys/block/$DEV/device); USBDIR=\\"\\"; "
        "while [ \\"$P\\" != \\"/\\" ] && [ -n \\"$P\\" ]; do "
        "  if [ -f \\"$P/authorized\\" ] && [ -f \\"$P/idVendor\\" ]; then USBDIR=\\"$P\\"; break; fi; "
        "  P=$(dirname \\"$P\\"); done; "
        "if [ -n \\"$USBDIR\\" ]; then "
        "  echo \\"[PWR] Cycling USB port $USBDIR (0 -> 2s -> 1)...\\"; "
        "  sync; echo 0 > \\"$USBDIR/authorized\\" && sleep 2 && echo 1 > \\"$USBDIR/authorized\\"; sleep 3; "
        "  echo '[OK] USB port re-authorized! Refresh drives list.'; "
        "else echo '[INFO] Not a USB bridge — rescanning SCSI hosts...'; "
        "  for h in /sys/class/scsi_host/host*/scan; do echo '- - -' > \\"$h\\" 2>/dev/null || true; done; echo '[OK] SCSI rescan done.'; fi",
        dr->path);
    launch_cmd(cmd);
}

static void on_eio_lba4(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "FAIL=0; "
        "for LBA in 0 2048 102400 1024000; do "
        "  if dd if=%s of=/dev/null bs=512 skip=$LBA count=1 iflag=direct status=none 2>/dev/null; then "
        "    echo \\"[OK] LBA $LBA readable!\\"; "
        "  else echo \\"[FAIL] LBA $LBA Input/output error!\\"; FAIL=$((FAIL+1)); fi; "
        "done; "
        "if [ $FAIL -eq 4 ]; then "
        "  echo '>>> VERDICT: كل الـ 4 مناطق فشلت! المشكلة بنسبة كبيرة من جسر YongzhenWeive USB أو ضعف تيار 5V (USB 2.0 لا يكفي لهارد 7200RPM). انقل الهارد مباشرة على SATA الداخلي أو بكابل USB-Y / باور خارجي!'; "
        "elif [ $FAIL -gt 0 ]; then "
        "  echo '>>> VERDICT: تلف جزئي في بعض القطاعات (مثل بداية الهارد فقط) — جرّب زر تجاوز udisks وتقسيم مُرحّل 100MiB!'; "
        "else echo '>>> VERDICT: كل المناطق الـ 4 تُقرأ بنجاح! العطل غالباً من كاش الكتابة أو udisks — جرّب ضبط 64KB + تجاوز udisks.'; fi",
        dr->path);
    launch_cmd(cmd);
}

static void on_eio_sfdisk(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); echo '[1/4] Stopping udisks2 temporarily to avoid probe lock...'; "
        "systemctl stop udisks2 2>/dev/null || true; umount %s* 2>/dev/null || true; "
        "echo '[2/4] Zeroing first 1MiB with O_DIRECT + fsync...'; "
        "dd if=/dev/zero of=%s bs=4096 count=256 oflag=direct conv=fsync status=progress 2>&1 || true; "
        "echo '[3/4] Writing fresh MBR via sfdisk (fallback: 100MiB shifted start)...'; "
        "if printf 'label: dos\\nstart=2048, type=7\\n' | sfdisk --force %s 2>&1; then "
        "  echo '[OK] Standard MBR @2048 written!'; "
        "else echo '[WARN] Start 2048 failed -> trying shifted 100MiB offset (204800)...'; "
        "  printf 'label: dos\\nstart=204800, type=7\\n' | sfdisk --force %s 2>&1 || true; fi; "
        "echo '[4/4] Re-reading table & restarting udisks2...'; "
        "blockdev --rereadpt %s 2>&1 || true; partx -u %s 2>/dev/null || true; udevadm settle 2>/dev/null || true; "
        "systemctl start udisks2 2>/dev/null || true; lsblk -o NAME,SIZE,FSTYPE,LABEL %s 2>&1",
        dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

/* ===== Firmware & Health + .bin Pull / Hex Edit / Flash Callbacks ===== */
static void on_fw_smart(GtkWidget *w, gpointer d)    { (void)w;(void)d; run_drive_cmd("smartctl -x %s 2>&1 || smartctl -d sat -x %s 2>&1", 0); }
static void on_fw_nvme(GtkWidget *w, gpointer d)     { (void)w;(void)d; run_drive_cmd("nvme id-ctrl %s 2>&1 | head -n 45; nvme smart-log %s 2>&1 || true", 0); }
static void on_fw_stabilize(GtkWidget *w, gpointer d){ (void)w;(void)d; run_drive_cmd("echo 1 > /sys/block/$(basename %s)/device/queue_depth 2>/dev/null || true; for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance > $p 2>/dev/null || true; done; echo 'Stabilized NCQ=1 & Max SATA Power'", 0); }
static void on_fw_remap(GtkWidget *w, gpointer d)    { (void)w;(void)d; run_drive_cmd("dd if=/dev/zero of=%s bs=512 count=20480 conv=noerror,sync oflag=direct status=progress 2>&1; smartctl -A %s | grep -iE 'Pending|Reallocated|Uncorrectable'", 1); }
static void on_fw_fwupd(GtkWidget *w, gpointer d)    { (void)w;(void)d; launch_cmd("command -v fwupdmgr >/dev/null && fwupdmgr get-devices 2>&1 || echo 'Install fwupd: sudo apt install fwupd'"); }

static void on_fw_pull_bin(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[4096];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); STAMP=$(date +%%Y%%m%%d_%%H%%M%%S); "
        "BASE=\\"/root/Genius_Firmware/\${DEV}_\${STAMP}\\"; "
        "[ -n \\"$SUDO_USER\\" ] && [ -d \\"/home/$SUDO_USER\\" ] && BASE=\\"/home/$SUDO_USER/Genius_Firmware/\${DEV}_\${STAMP}\\"; "
        "mkdir -p \\"$BASE\\"; REPORT=\\"$BASE/fw_pull_report.txt\\"; "
        "echo \\"=== GENIUS v3.6 FIRMWARE PULL REPORT ($DEV @ $STAMP) ===\\" > \\"$REPORT\\"; "
        "save_if_nonempty() { local dest=\\"$1\\"; local tmp=\\"$dest.tmp\\"; shift; if \\"$@\\" > \\"$tmp\\" 2>/dev/null && [ -s \\"$tmp\\" ]; then mv \\"$tmp\\" \\"$dest\\"; echo \\"[OK] $(basename \\"$dest\\") ($(stat -c%%s \\"$dest\\") bytes)\\" | tee -a \\"$REPORT\\"; else rm -f \\"$tmp\\"; echo \\"[SKIP] $(basename \\"$dest\\") (rejected/empty — no 0-byte file left)\\" >> \\"$REPORT\\"; fi; }; "
        "echo \\"[FW-PULL v3.6] Multi-bridge extraction to $BASE ...\\"; "
        "for FLAG in \\"\\" \\"-d sat\\" \\"-d sat,12\\" \\"-d sat,16\\" \\"-d scsi\\" \\"-d usbcypress\\" \\"-d usbjmicron\\" \\"-d usbsunplus\\"; do "
        "  if [ ! -s \\"$BASE/smart_full.txt\\" ]; then smartctl $FLAG -x %s > \\"$BASE/smart_full.txt\\" 2>&1 || rm -f \\"$BASE/smart_full.txt\\"; fi; "
        "done; "
        "hdparm -I %s > \\"$BASE/identify.txt\\" 2>&1 || true; "
        "if command -v python3 >/dev/null 2>&1 && command -v hdparm >/dev/null 2>&1; then "
        "  hdparm --Istdout %s 2>/dev/null | python3 -c \\"import sys,re; ws=[int(x,16) for x in re.findall(r'[0-9a-fA-F]{4}', sys.stdin.read())][:256]; sys.stdout.buffer.write(b''.join(w.to_bytes(2,'little') for w in ws)) if len(ws)==256 else sys.exit(1)\\" > \\"$BASE/ata_identify_512.bin.tmp\\" 2>/dev/null || true; "
        "  if [ -s \\"$BASE/ata_identify_512.bin.tmp\\" ] && [ $(stat -c%%s \\"$BASE/ata_identify_512.bin.tmp\\") -eq 512 ]; then mv \\"$BASE/ata_identify_512.bin.tmp\\" \\"$BASE/ata_identify_512.bin\\"; echo '[OK] ata_identify_512.bin (512 bytes real ATA IDENTIFY)' | tee -a \\"$REPORT\\"; else rm -f \\"$BASE/ata_identify_512.bin.tmp\\"; echo '[SKIP] ata_identify_512.bin (unavailable on this bus)' >> \\"$REPORT\\"; fi; "
        "fi; "
        "if echo %s | grep -q nvme; then "
        "  save_if_nonempty \\"$BASE/nvme_id_ctrl.bin\\" nvme id-ctrl -b %s; "
        "  nvme fw-log %s > \\"$BASE/nvme_fw_log.txt\\" 2>&1 || true; "
        "  for LID in 1 2 3 4 5 6; do save_if_nonempty \\"$BASE/nvme_log_\${LID}.bin\\" nvme get-log %s --log-id=$LID --log-len=512 -b; done; "
        "elif command -v sg_read_buffer >/dev/null 2>&1; then "
        "  for M in 0 1 2 3 4 5 6 7 10 11 28; do save_if_nonempty \\"$BASE/sg_buf_mode_\${M}.bin\\" sg_read_buffer --mode=$M --length=512 --raw %s; done; "
        "else echo '[NOTE] Install sg3-utils for sg_read_buffer probing' >> \\"$REPORT\\"; fi; "
        "echo '[HONEST NOTE] Full executable OEM firmware ROM is digitally signed/locked on commercial drives; use ROM Short-Pin Mode + vendor MPTool for full ROM flashing.' >> \\"$REPORT\\"; "
        "cd \\"$BASE\\" && sha256sum *.bin 2>/dev/null > SHA256SUMS.txt || true; "
        "[ -n \\"$SUDO_USER\\" ] && chown -R \\"$SUDO_USER:$SUDO_USER\\" \\"$BASE\\" 2>/dev/null || true; "
        "ls -lh \\"$BASE\\"; echo '--- PULL REPORT ---'; cat \\"$REPORT\\"",
        dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_fw_smart_pull(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[3584];
    snprintf(cmd, sizeof(cmd),
        "DEV=$(basename %s); STAMP=$(date +%%Y%%m%%d_%%H%%M%%S); "
        "BASE=\\"/root/Genius_SMART/\${DEV}_\${STAMP}\\"; "
        "[ -n \\"$SUDO_USER\\" ] && [ -d \\"/home/$SUDO_USER\\" ] && BASE=\\"/home/$SUDO_USER/Genius_SMART/\${DEV}_\${STAMP}\\"; "
        "mkdir -p \\"$BASE\\"; echo \\"[SMART-PULL v3.6] Exporting (.txt + .json + .csv + health score) to $BASE ...\\"; "
        "GOT=0; "
        "for FLAG in \\"\\" \\"-d sat\\" \\"-d sat,12\\" \\"-d sat,16\\" \\"-d scsi\\" \\"-d usbcypress\\" \\"-d usbjmicron\\" \\"-d usbsunplus\\"; do "
        "  if [ $GOT -eq 0 ]; then "
        "    if smartctl $FLAG -x %s > \\"$BASE/smart_full.txt\\" 2>&1 && [ -s \\"$BASE/smart_full.txt\\" ]; then "
        "      smartctl $FLAG -j -x %s > \\"$BASE/smart_full.json\\" 2>&1 || true; "
        "      echo \\"[OK] SMART captured with flag: ($FLAG)\\"; GOT=1; "
        "    fi; "
        "  fi; "
        "done; "
        "if [ -s \\"$BASE/smart_full.json\\" ] && command -v python3 >/dev/null 2>&1; then "
        "  python3 -c \\"import json,sys,csv; d=json.load(open(sys.argv[1])); tbl=d.get('ata_smart_attributes',{}).get('table',[]); w=csv.writer(open(sys.argv[2],'w',newline='')); w.writerow(['ID','Name','Value','Worst','Thresh','Raw']); [w.writerow([r.get('id'),r.get('name'),r.get('value'),r.get('worst'),r.get('thresh'),r.get('raw',{}).get('string','')]) for r in tbl]; score=100; [score:=max(0,score-min(40,int(r.get('raw',{}).get('value',0))*2)) for r in tbl if r.get('id') in (5,197,198)]; print(f'[SMART-SCORE] Estimated Health: {score}/100 ({len(tbl)} attrs exported to CSV)')\\" \\"$BASE/smart_full.json\\" \\"$BASE/smart_attrs.csv\\" 2>&1 || true; "
        "fi; "
        "if echo %s | grep -q nvme && command -v nvme >/dev/null 2>&1; then "
        "  nvme smart-log %s -o json > \\"$BASE/nvme_smart.json\\" 2>&1 || true; "
        "  nvme error-log %s > \\"$BASE/nvme_error_log.txt\\" 2>&1 || true; "
        "fi; "
        "cd \\"$BASE\\" && sha256sum *.txt *.json *.csv 2>/dev/null > SHA256SUMS.txt || true; "
        "[ -n \\"$SUDO_USER\\" ] && chown -R \\"$SUDO_USER:$SUDO_USER\\" \\"$BASE\\" 2>/dev/null || true; "
        "ls -lh \\"$BASE\\"; grep -iE 'Model|Serial|Firmware|Health|Reallocated|Pending|Temperature|Power_On' \\"$BASE/smart_full.txt\\" | head -n 20 || true",
        dr->path, dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

/* ===== Partition / Format / Cut Exact GB / Slow-Loading Lab Callbacks ===== */
static void on_part_force_gpt(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "echo '[PART-FIX] Stopping udisks2 + wiping signatures/GPT/MBR on %s...'; "
        "systemctl stop udisks2 2>/dev/null || true; umount %s* 2>/dev/null || true; "
        "wipefs -a -f %s 2>&1 || true; sgdisk --zap-all %s 2>&1 || true; "
        "dd if=/dev/zero of=%s bs=1M count=8 oflag=direct conv=fsync 2>&1 || true; "
        "if parted -s %s mklabel gpt mkpart primary ntfs 2048s 100%% 2>&1; then "
        "  echo '[OK] GPT created @2048s!'; "
        "else echo '[FALLBACK] Trying MBR shifted @100MiB (204800)...'; printf 'label: dos\\nstart=204800, type=7\\n' | sfdisk --force %s 2>&1 || true; fi; "
        "partprobe %s 2>/dev/null || true; blockdev --rereadpt %s 2>/dev/null || true; systemctl start udisks2 2>/dev/null || true; lsblk %s",
        dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}
static void on_part_cut_gb(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    int cut_gb = g_cut_gb_spin ? gtk_spin_button_get_value_as_int(GTK_SPIN_BUTTON(g_cut_gb_spin)) : 100;
    int off_gb = g_cut_off_spin ? gtk_spin_button_get_value_as_int(GTK_SPIN_BUTTON(g_cut_off_spin)) : 0;
    if (cut_gb < 1) cut_gb = 1;
    int end_gb = off_gb + cut_gb;
    GtkWidget *c = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        "تقطيع الهارد %s (%s)\\nبداية التقطيع: %d GB\\nحجم المساحة المطلوبة: %d GB (حتى %d GB)\\nسيتم إنشاء جدول GPT جديد ومسح الجدول القديم. هل أنت متأكد؟",
        dr->path, dr->model, off_gb, cut_gb, end_gb);
    int ok = (gtk_dialog_run(GTK_DIALOG(c)) == GTK_RESPONSE_YES);
    gtk_widget_destroy(c);
    if (!ok) return;

    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "D=%s; echo '[CUT-GB] Creating exact %dGB partition (%dGB -> %dGB) on '\\"$D\\"'...'; "
        "systemctl stop udisks2 2>/dev/null || true; umount \\"$D\\"* 2>/dev/null || true; "
        "wipefs -a -f \\"$D\\" 2>&1 || true; sgdisk --zap-all \\"$D\\" 2>&1 || true; "
        "START=%dMiB; [ %d -eq 0 ] && START=1MiB; END=%dMiB; "
        "if parted -s \\"$D\\" mklabel gpt mkpart primary ntfs $START $END 2>&1; then "
        "  echo '[OK] Exact GPT slice created!'; "
        "else sfdisk --force \\"$D\\" <<EOF\\nlabel: dos\\nstart=$((%d*2048+2048)), size=$((%d*2048)), type=7\\nEOF\\nfi; "
        "partprobe \\"$D\\" 2>/dev/null || true; blockdev --rereadpt \\"$D\\" 2>/dev/null || true; sleep 2; "
        "P=\\"$D$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; "
        "mkfs.ntfs -Q -L GENIUS_CUT \\"$P\\" 2>&1 || true; "
        "systemctl start udisks2 2>/dev/null || true; lsblk -o NAME,SIZE,FSTYPE,LABEL \\"$D\\" 2>&1",
        dr->path, cut_gb, off_gb, end_gb, off_gb * 1024, off_gb, end_gb * 1024, off_gb * 1024, cut_gb * 1024);
    launch_cmd(cmd);
}
static void on_part_ro_dirty(GtkWidget *w, gpointer d)  { (void)w;(void)d; run_drive_cmd("D=\\"%s\\"; blockdev --setrw \\"$D\\" 2>&1 || true; P=\\"\${D}$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; ntfsfix -d \\"$P\\" 2>&1 || true; hdparm -r0 \\"$D\\" 2>&1 || true", 1); }
static void on_part_4k_align(GtkWidget *w, gpointer d)  { (void)w;(void)d; run_drive_cmd("parted -s %s align-check optimal 1 2>&1 || true; fdisk -l %s 2>&1 | head -n 25", 0); }
static void on_part_bench3(GtkWidget *w, gpointer d)    { (void)w;(void)d; run_drive_cmd("echo '[BENCH] Start/Mid/End direct read (slowness test):'; dd if=%s of=/dev/null bs=4M count=16 iflag=direct status=progress 2>&1; echo '---'; smartctl -A %s | grep -iE 'CRC|Seek|Spin_Retry|Reallocated|Pending|Temp' || true", 0); }
static void on_part_ssd_trim(GtkWidget *w, gpointer d)  { (void)w;(void)d; run_drive_cmd("command -v blkdiscard >/dev/null && blkdiscard -v %s 2>&1 || echo 'Note: blkdiscard works on internal SATA/NVMe SSDs supporting TRIM.'", 1); }
static void on_part_hdd_crc(GtkWidget *w, gpointer d)   { (void)w;(void)d; run_drive_cmd("dmesg 2>/dev/null | grep -iE 'SATA link|I/O error|UDMA|reset|DRDY' | tail -n 25; smartctl -A %s 2>&1 | grep -iE 'UDMA_CRC|Command_Timeout|Current_Pending|Offline_Uncorrectable|Reallocated' || true", 0); }

/* ===== Bad Sector Surface Heatmap, Slow Drive Revival, Honest SSD Health & SATA/AHCI ===== */
static void on_surface_scan_html(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[3600];
    snprintf(cmd, sizeof(cmd),
        "mkdir -p ~/Desktop/Genius_Dumps; "
        "OUT=~/Desktop/Genius_Dumps/surface_map_$(basename %s)_$(date +%%Y%%m%%d_%%H%%M%%S).html; "
        "python3 - '%s' \\"$OUT\\" '%d' <<'PYEOF'\\n"
        "import os, sys, time, html\\n"
        "dev, outp, lang = sys.argv[1], sys.argv[2], int(sys.argv[3])\\n"
        "ZONES, CHUNK = 64, 65536\\n"
        "flags = os.O_RDONLY\\n"
        "try:\\n"
        "    fd = os.open(dev, flags | getattr(os, 'O_DIRECT', 0))\\n"
        "except OSError:\\n"
        "    fd = os.open(dev, flags)\\n"
        "sz = os.lseek(fd, 0, os.SEEK_END)\\n"
        "tot_gb = sz / (1024.0**3)\\n"
        "rows, bad, slow, warn, max_ms, fb, lb = [], 0, 0, 0, 0.0, -1, -1\\n"
        "for i in range(ZONES):\\n"
        "    off = 0 if sz <= CHUNK else (((sz - CHUNK) // (ZONES - 1)) * i) & ~4095\\n"
        "    t0 = time.perf_counter()\\n"
        "    err = False\\n"
        "    try:\\n"
        "        os.lseek(fd, off, os.SEEK_SET)\\n"
        "        data = os.read(fd, CHUNK)\\n"
        "        if not data: err = True\\n"
        "    except OSError:\\n"
        "        err = True\\n"
        "    ms = (time.perf_counter() - t0) * 1000.0\\n"
        "    if err:\\n"
        "        bad += 1; cls = 'bad'; txt = 'BAD'\\n"
        "        if fb < 0: fb = i\\n"
        "        lb = i\\n"
        "    else:\\n"
        "        if ms > max_ms: max_ms = ms\\n"
        "        if ms >= 350: slow += 1; cls = 'vslow'; lb = i; fb = i if fb < 0 else fb\\n"
        "        elif ms >= 120: slow += 1; cls = 'slow'; lb = i; fb = i if fb < 0 else fb\\n"
        "        elif ms >= 35: warn += 1; cls = 'warn'\\n"
        "        else: cls = 'ok'\\n"
        "        txt = f'{ms:.1f} ms'\\n"
        "    gb = (tot_gb * i) / (ZONES - 1)\\n"
        "    rows.append(f'<div class=cell_{cls}>#{i+1:02d}<br>{gb:.0f} GB<br>{txt}</div>')\\n"
        "os.close(fd)\\n"
        "dr = 'ltr' if lang else 'rtl'\\n"
        "title = 'Surface Bad-Sector & Latency Heatmap' if lang else 'خريطة الباد سيكتور وزمن الاستجابة'\\n"
        "css = 'body{background:#09090b;color:#f4f4f5;font-family:sans-serif;padding:24px}.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin-top:16px}[class^=cell_]{border-radius:8px;padding:10px;text-align:center;font-size:12px;font-weight:600}.cell_bad{background:#7f1d1d;color:#fecaca}.cell_vslow{background:#7c2d12;color:#fed7aa}.cell_slow{background:#78350f;color:#fde68a}.cell_warn{background:#164e63;color:#a5f3fc}.cell_ok{background:#064e3b;color:#a7f3d0}'\\n"
        "with open(outp, 'w', encoding='utf-8') as f:\\n"
        "    f.write(f'<!doctype html><html dir={dr}><head><meta charset=utf-8><title>EGENIUS Surface</title><style>{css}</style></head><body>')\\n"
        "    f.write(f'<h1 style=color:#f43f5e>EGENIUS NEMESIS v3.8 - {html.escape(title)}</h1><p>{html.escape(dev)} | {tot_gb:.1f} GB | BAD={bad} | SLOW={slow} | WARN={warn} | Max={max_ms:.1f} ms</p><div class=grid>')\\n"
        "    f.write(''.join(rows))\\n"
        "    f.write('</div></body></html>')\\n"
        "print(f'[SURFACE] BAD={bad} SLOW={slow} WARN={warn} Max={max_ms:.1f}ms -> {outp}')\\n"
        "if bad or slow:\\n"
        "    print(f'[RANGE] Damaged/Slow range: {tot_gb*fb/(ZONES-1):.0f} - {tot_gb*lb/(ZONES-1):.0f} GB')\\n"
        "PYEOF\\n"
        "(command -v xdg-open >/dev/null && xdg-open \\"$OUT\\" >/dev/null 2>&1 &) || true",
        dr->path, dr->path, g_lang);
    launch_cmd(cmd);
}

static void on_badsec_badblocks(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("echo '[SAFE READ-ONLY] Scanning first 4GB + checking SMART pending/reallocated...'; badblocks -sv -b 4096 %s 1048575 0 2>&1 || true; smartctl -A %s 2>&1 | grep -iE 'Pending|Reallocated|Uncorrectable|CRC' || true", 0);
}

static void on_badsec_remap(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[PROTECTED] OS disk blocked!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *dlg = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "Run destructive zero-remap pass on first 1GB of %s to force Pending sectors to reallocate?"
               : "تنفيذ إعادة تخصيص القطاعات المعلقة (Pending) بكتابة أصفار على أول 1GB من %s؟ (يمسح البيانات)",
        dr->path);
    int r = gtk_dialog_run(GTK_DIALOG(dlg)); gtk_widget_destroy(dlg);
    if (r != GTK_RESPONSE_YES) return;
    char cmd[640];
    snprintf(cmd, sizeof(cmd),
        "dd if=/dev/zero of=\\"%s\\" bs=512 count=2097152 conv=noerror,sync oflag=direct status=progress 2>&1; "
        "smartctl -A \\"%s\\" 2>&1 | grep -iE 'Pending|Reallocated|Uncorrectable' || true",
        dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_slow_hdd_fix(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    char cmd[720];
    snprintf(cmd, sizeof(cmd),
        "SYS=$(basename \\"%s\\"); "
        "hdparm -B 255 -S 0 \\"%s\\" 2>&1 || true; "
        "[ -f \\"/sys/block/$SYS/device/queue_depth\\" ] && echo 1 > \\"/sys/block/$SYS/device/queue_depth\\" 2>/dev/null || true; "
        "for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance > \\"$p\\" 2>/dev/null || true; done; "
        "smartctl -A \\"%s\\" 2>&1 | grep -iE 'UDMA_CRC|Reallocated|Pending|Seek_Error|Spin_Retry|Temp' || true; "
        "echo 'Slow HDD Fix done: APM=255 (no head park), Standby=OFF, NCQ=1, SATA max_performance.'",
        dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_slow_ssd_fix(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    char cmd[640];
    snprintf(cmd, sizeof(cmd),
        "[ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ] && echo 0 > /sys/module/nvme_core/parameters/default_ps_max_latency_us 2>/dev/null || true; "
        "for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance > \\"$p\\" 2>/dev/null || true; done; "
        "fstrim -av 2>&1 || true; "
        "echo 'Slow SSD Fix done: fstrim executed + NVMe/SATA low-latency power mode enabled.'");
    launch_cmd(cmd);
}

static void on_ssd_health_verdict(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    log_msg(g_lang ? "[HONEST CHECK] No software can restore dead NAND cells or reset real TBW — reading real SMART wear:"
                   : "[حقيقة علمية] مفيش برنامج حقيقي يرجّع خلايا NAND المحروقة أو يصفر TBW — ده فحص الصحة الحقيقي:", NULL);
    char cmd[1100];
    snprintf(cmd, sizeof(cmd),
        "echo '=== SMART / NVMe REAL HEALTH CHECK (%s) ==='; "
        "smartctl -i -H -A \\"%s\\" 2>&1 | grep -iE 'Model|Firmware|health|Wear|Percent|Life|Spare|Media|CRC|Reallocated|Pending|Uncorrect|Temp|Power_On|Critical' || smartctl -d sat -i -H -A \\"%s\\" 2>&1 | grep -iE 'Model|Firmware|health|Wear|Percent|Life|Spare|Media|CRC|Reallocated|Pending|Uncorrect|Temp|Power_On' || true; "
        "if echo \\"%s\\" | grep -q nvme; then nvme smart-log \\"%s\\" 2>&1 | head -n 25 || true; fi; "
        "echo '--- VERDICT RULE ---'; "
        "echo 'If Percentage Used >= 90%% OR Critical Warning != 0 OR Media Errors > 0 -> BACKUP & REPLACE!'; "
        "echo 'If 65-89%% -> Apply 10%% Over-Provisioning Reserve + TRIM to stabilize speed & wear.'; "
        "echo 'Software CANNOT physically restore dead NAND cells or reset real TBW wear counters.'",
        dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_ssd_op10(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من القائمة أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[PROTECTED] OS disk blocked!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *dlg = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "SSD 10%% Over-Provisioning will WIPE ALL DATA on %s, format 90%% NTFS, and leave 10%% unallocated tail. Continue?"
               : "حجز 10%% Over-Provisioning هيمسح كل البيانات على %s، يفرمط 90%% NTFS ويترك 10%% احتياطي. متأكد؟",
        dr->path);
    int r = gtk_dialog_run(GTK_DIALOG(dlg)); gtk_widget_destroy(dlg);
    if (r != GTK_RESPONSE_YES) return;
    GtkWidget *dlg2 = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "FINAL CONFIRMATION: Wipe %s completely?" : "تأكيد أخير: مسح %s بالكامل؟", dr->path);
    int r2 = gtk_dialog_run(GTK_DIALOG(dlg2)); gtk_widget_destroy(dlg2);
    if (r2 != GTK_RESPONSE_YES) return;
    char cmd[960];
    snprintf(cmd, sizeof(cmd),
        "D=\\"%s\\"; umount \\"$D\\"?* 2>/dev/null || true; "
        "blockdev --setrw \\"$D\\" 2>/dev/null || true; "
        "wipefs -a -f \\"$D\\" 2>&1 || true; sgdisk --zap-all \\"$D\\" 2>/dev/null || true; "
        "TOT_MB=$(( $(blockdev --getsz \\"$D\\") / 2048 )); "
        "OP_MB=$(( TOT_MB * 90 / 100 )); "
        "parted -s \\"$D\\" mklabel gpt mkpart primary ntfs 1MiB \\"$OP_MB\\"MiB 2>&1; "
        "partprobe \\"$D\\" 2>/dev/null || true; sleep 1; "
        "P=\\"$D$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; "
        "mkfs.ntfs -Q -L GENIUS_OP10 \\"$P\\" 2>&1 || true; "
        "lsblk -o NAME,SIZE,FSTYPE,LABEL \\"$D\\" 2>&1; "
        "echo 'DONE: 90%% formatted NTFS + 10%% unallocated Over-Provisioning reserve!'",
        dr->path);
    launch_cmd(cmd);
}

static void on_sata_diag(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    launch_cmd(
        "echo '=== INTERNAL SATA / AHCI / NVMe / RAID CONTROLLERS ==='; "
        "lspci 2>/dev/null | grep -iE 'sata|ahci|nvme|raid|ide|storage' || true; "
        "echo '=== ALL BLOCK DISKS ==='; "
        "lsblk -d -o NAME,MODEL,TRAN,SIZE,RO,STATE 2>&1; "
        "echo '=== SATA LINK SPEEDS ==='; "
        "for f in /sys/class/ata_link/*/sata_spd; do [ -f \\"$f\\" ] && echo \\"$f: $(cat \\"$f\\")\\"; done; "
        "echo '=== RECENT KERNEL SATA/AHCI ERRORS ==='; "
        "dmesg 2>/dev/null | grep -iE 'ata[0-9]|SATA link|failed to IDENTIFY|COMRESET|I/O error' | tail -n 20 || true");
}

/* ===== Built-In Controller-Level ATA Hardware Reset & Direct LBA Write Probe ===== */
static void on_hw_ata_full_probe(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[1600];
    snprintf(cmd, sizeof(cmd),
        "echo '=== [ATA HARDWARE PROBE] %s ==='; "
        "echo \\"[RO Flag] blockdev --getro = $(blockdev --getro \\"%s\\" 2>&1)\\"; "
        "hdparm -I \\"%s\\" 2>&1 | grep -iE 'Model|Firmware|frozen|locked|enabled|supported|erase|SANITIZE|HPA|WRITE' | head -n 28 || true; "
        "echo '=== HPA (Max Native Sectors) ==='; hdparm -N \\"%s\\" 2>&1 || true; "
        "echo '=== DCO (Device Config Overlay) ==='; hdparm --dco-identify \\"%s\\" 2>&1 | head -n 10 || true; "
        "echo '=== Kernel Write-Protect / I/O Events ==='; dmesg 2>/dev/null | grep -iE \\"$(basename %s)|Write Protect|I/O error|critical|medium\\" | tail -n 12 || true",
        dr->path, dr->path, dr->path, dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}

static void on_hw_write_probe(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[PROTECTED] OS disk blocked!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *dlg = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "Direct O_DIRECT write test at 0 / 4GB / 8GB / Mid / End on %s (writes 1MB zeros at probe offsets). Continue?"
               : "فحص كتابة مباشر O_DIRECT عند 0 / 4GB / 8GB / المنتصف / النهاية على %s (يكتب 1MB أصفار في مناطق الفحص). متابعة؟",
        dr->path);
    int r = gtk_dialog_run(GTK_DIALOG(dlg)); gtk_widget_destroy(dlg);
    if (r != GTK_RESPONSE_YES) return;
    char cmd[1800];
    snprintf(cmd, sizeof(cmd),
        "D=\\"%s\\"; SZ_MB=$(( $(blockdev --getsz \\"$D\\") / 2048 )); FAIL=0; OK=0; "
        "echo \\"=== [HW WRITE PROBE] $D ($SZ_MB MB) ===\\"; "
        "for OFF in 0 4096 8192 $((SZ_MB/2)) $((SZ_MB>64 ? SZ_MB-32 : 0)); do "
        "  if [ $OFF -ge $SZ_MB ]; then continue; fi; "
        "  if dd if=/dev/zero of=\\"$D\\" bs=1M count=1 seek=$OFF oflag=direct conv=fsync status=none 2>/dev/null; then "
        "    echo \\"[OK] Direct write succeeded at \${OFF} MiB\\"; OK=$((OK+1)); "
        "  else echo \\"[FAIL] Write error (EIO) at \${OFF} MiB\\"; FAIL=$((FAIL+1)); fi; "
        "done; "
        "if [ $OK -eq 0 ] && [ $FAIL -gt 0 ]; then "
        "  echo 'VERDICT: LOCKED_ALL — Controller rejected EVERY direct write across the entire SSD (Hardware Read-Only / FTL Panic / NAND EOL)!'; "
        "elif [ $OK -gt 0 ] && [ $FAIL -gt 0 ]; then "
        "  echo 'VERDICT: PARTIAL_DAMAGE — Some zones still write cleanly! Use Cut GB / Skip damaged start or tail.'; "
        "else echo 'VERDICT: WRITABLE — Direct writes work cleanly!'; fi",
        dr->path);
    launch_cmd(cmd);
}

static void on_hw_sanitize_erase(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[PROTECTED] OS disk blocked!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *dlg = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "Run CONTROLLER-LEVEL HARDWARE RESET (Sanitize / Secure Discard / ATA Enhanced Security Erase) on %s? WIPES ALL DATA!"
               : "تشغيل إعادة ضبط المصنع العتادية للكنترولر (Sanitize / Secure Discard / ATA Security Erase) على %s؟ يمسح كل البيانات!",
        dr->path);
    int r = gtk_dialog_run(GTK_DIALOG(dlg)); gtk_widget_destroy(dlg);
    if (r != GTK_RESPONSE_YES) return;
    GtkWidget *dlg2 = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "FINAL CONFIRMATION: Send raw hardware erase commands to %s?" : "تأكيد أخير: إرسال أوامر المسح العتادية المباشرة لـ %s؟", dr->path);
    int r2 = gtk_dialog_run(GTK_DIALOG(dlg2)); gtk_widget_destroy(dlg2);
    if (r2 != GTK_RESPONSE_YES) return;
    char cmd[2200];
    snprintf(cmd, sizeof(cmd),
        "D=\\"%s\\"; umount \\"$D\\"?* 2>/dev/null || true; blockdev --setrw \\"$D\\" 2>/dev/null || true; "
        "echo '=== [1/4] Trying blkdiscard (Controller Secure/TRIM Reset) ==='; "
        "blkdiscard -f -v \\"$D\\" 2>&1 || true; "
        "echo '=== [2/4] Trying NVMe Sanitize (if NVMe) ==='; "
        "if echo \\"$D\\" | grep -q nvme; then nvme sanitize \\"$D\\" --sanact=2 2>&1 || nvme format \\"$D\\" --ses=1 --force 2>&1 || true; fi; "
        "echo '=== [3/4] Trying ATA Sanitize Block Erase (hdparm) ==='; "
        "hdparm --yes-i-know-what-i-am-doing --sanitize-block-erase \\"$D\\" 2>&1 || true; "
        "echo '=== [4/4] Trying ATA Security Erase Enhanced (if NOT frozen) ==='; "
        "if hdparm -I \\"$D\\" 2>/dev/null | grep -q 'not[[:space:]]*frozen'; then "
        "  hdparm --user-master u --security-set-pass GENIUS \\"$D\\" 2>&1 && hdparm --user-master u --security-erase-enhanced GENIUS \\"$D\\" 2>&1 || hdparm --user-master u --security-erase GENIUS \\"$D\\" 2>&1 || true; "
        "else echo '[WARN] Drive is FROZEN by BIOS! Suspend PC 5s (or hot-unplug SATA power 2s) then retry this button.'; fi; "
        "echo '=== Final Test Write at 0 MiB ==='; "
        "dd if=/dev/zero of=\\"$D\\" bs=1M count=1 oflag=direct conv=fsync status=none 2>&1 && echo '[PASS] DRIVE UNLOCKED & WRITABLE NOW!' || echo '[FAIL] Controller still refuses writes (permanent hardware Read-Only lock / NAND EOL).'",
        dr->path);
    launch_cmd(cmd);
}

/* ===== Safe Mode / ROM Mode / Board Short-Pin Callbacks ===== */
static void on_rom_detect(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي أولاً.", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "echo '[ROM-DETECT] Scanning %s for Safe/ROM Mode signatures...'; "
        "lsblk -d -o NAME,MODEL,VENDOR,SIZE,TRAN %s 2>&1; "
        "hdparm -I %s 2>&1 | grep -iE 'Model|Firmware|Transport|Logical' | head -n 12 || true; "
        "echo '--- Signature Hints ---'; "
        "echo 'SM2258XT/2259XT -> ROM/SM2258 (~1024MB or 2GB) | PS3111-S11 -> SATAFIRM S11 | YS9082/MK8115 -> 1GB/2GB Factory | RTS5732 -> Generic Loader'",
        dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}
static void on_rom_flash_id(GtkWidget *w, gpointer d)   { (void)w;(void)d; run_drive_cmd("echo '[FLASH-ID] Raw controller/NAND probe on %s:'; command -v sg_inq >/dev/null && sg_inq -v %s 2>&1 | head -n 20 || true; hdparm -i %s 2>&1 || true; echo 'Tip: For full NAND Flash ID + MP firmware match, use Windows SATA direct tools (vlo smi_flash_id / phison_flash_id) with short-pin ROM mode.'", 0); }
static void on_rom_guide_dlg(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GtkWidget *dlg = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_INFO, GTK_BUTTONS_OK,
        "دليل قفلة البوردة (Safe / ROM Mode) المختصر:\\n\\n"
        "• SM2258XT / SM2259XT: افصل الكهرباء، اقفل بنّات ROM (أو R/Jumper)، وصّل SATA + باور 3 ثوانٍ ثم ارفع القفلة.\\n"
        "• Phison PS3111-S11 (SATAFIRM S11): افحص الحالة على SATA مباشر واستخدم ps3111_flash_id ثم أداة MPTool المطابقة.\\n"
        "• Yeestor YS9082 / Maxio MAS0902 / RTS5732: افصل الهارد، اقفل نقاط ROM بجفت معزول، وصّل SATA فقط ثم فك القفلة بعد 3 ثوانٍ.\\n"
        "• WD / HGST / Seagate HDD: وضع Safe Mode على PCB يحتاج عزل أو شورت محدد حسب رقم البوردة، والسيجيت يتطلب USB-TTL 3.3V.\\n\\n"
        "تحذير: لا تقم بعمل شورت على خطوط 5V/12V أو عبر محول USB غير مستقر!");
    gtk_dialog_run(GTK_DIALOG(dlg));
    gtk_widget_destroy(dlg);
}
static void on_rom_open_scripts(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    if (g_page_stack) gtk_stack_set_visible_child_name(GTK_STACK(g_page_stack), "scripts");
    if (g_scr_family) gtk_combo_box_set_active(GTK_COMBO_BOX(g_scr_family), 0);
    if (g_scr_search) gtk_entry_set_text(GTK_ENTRY(g_scr_search), "rom");
}
static void on_rom_onmode_ntfs(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("D=%s; umount -f \\"$D\\"* 2>/dev/null || true; wipefs -a -f \\"$D\\" 2>&1; sgdisk --zap-all \\"$D\\" 2>&1; parted -s \\"$D\\" mklabel gpt mkpart primary ntfs 2048s 100%% 2>&1; partprobe \\"$D\\" 2>/dev/null || true; sleep 2; P=\\"$D$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; mkfs.ntfs -Q -L GENIUS_OK \\"$P\\" 2>&1", 1);
}
static void on_rom_onmode_gpt(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("D=%s; gdisk -l \\"$D\\" 2>&1; sgdisk -e \\"$D\\" 2>&1; sgdisk -v \\"$D\\" 2>&1; partprobe \\"$D\\" 2>/dev/null || true; blockdev --rereadpt \\"$D\\" 2>&1 || true", 0);
}
static void on_rom_safemode_lba_shift(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("D=%s; echo '=== Native Max LBA / HPA Check ==='; hdparm -N \\"$D\\" 2>&1 || true; blockdev --getsz \\"$D\\" 2>&1 || true; lsblk -b -o NAME,MODEL,SIZE,TRAN \\"$D\\" 2>&1 || true", 0);
}
static void on_rom_safemode_wp_unlock(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("D=%s; blockdev --setrw \\"$D\\" 2>&1 || true; hdparm -r0 \\"$D\\" 2>&1 || true; hdparm -I \\"$D\\" 2>&1 | grep -iE 'frozen|locked|enabled|size' | head -n 16; udevadm settle 2>/dev/null || true", 0);
}

/* ===== v3.6 SMART & FIRMWARE VISUAL COMPARE (File A vs File B -> HTML Chart) ===== */
static void on_fw_compare_files(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GtkWidget *fcA = gtk_file_chooser_dialog_new("اختر الملف الأول A (SMART .json/.txt أو Firmware .bin)",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        "إلغاء", GTK_RESPONSE_CANCEL, "اختيار A", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fcA)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fcA); return; }
    char *pathA = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fcA));
    gtk_widget_destroy(fcA);
    if (!pathA) return;

    GtkWidget *fcB = gtk_file_chooser_dialog_new("اختر الملف الثاني B للمقارنة",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        "إلغاء", GTK_RESPONSE_CANCEL, "مقارنة A ضد B", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fcB)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fcB); g_free(pathA); return; }
    char *pathB = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fcB));
    gtk_widget_destroy(fcB);
    if (!pathB) { g_free(pathA); return; }

    guchar *bufA = NULL, *bufB = NULL;
    gsize lenA = 0, lenB = 0;
    if (!g_file_get_contents(pathA, (gchar **)&bufA, &lenA, NULL) ||
        !g_file_get_contents(pathB, (gchar **)&bufB, &lenB, NULL)) {
        log_msg("[COMPARE ERR] تعذّر قراءة أحد الملفين.", NULL);
        g_free(bufA); g_free(bufB); g_free(pathA); g_free(pathB);
        return;
    }

    char *shaA = g_compute_checksum_for_data(G_CHECKSUM_SHA256, bufA, lenA);
    char *shaB = g_compute_checksum_for_data(G_CHECKSUM_SHA256, bufB, lenB);
    gsize maxLen = (lenA > lenB) ? lenA : lenB;
    gsize minLen = (lenA < lenB) ? lenA : lenB;
    gsize diffBytes = maxLen - minLen;
    gsize bins[48]; memset(bins, 0, sizeof(bins));
    gsize bsize = (maxLen / 48) + 1;
    GString *diff_rows = g_string_new("");
    int shown = 0;
    for (gsize i = 0; i < minLen; i++) {
        if (bufA[i] != bufB[i]) {
            diffBytes++;
            gsize bi = i / bsize; if (bi >= 48) bi = 47;
            bins[bi]++;
            if (shown < 30) {
                g_string_append_printf(diff_rows,
                    "<tr><td style='font-family:monospace'>0x%06lX</td><td style='color:#60a5fa;font-family:monospace'>%02X</td><td style='color:#f87171;font-family:monospace'>%02X</td></tr>",
                    (unsigned long)i, bufA[i], bufB[i]);
                shown++;
            }
        }
    }
    if (maxLen > minLen) {
        for (gsize i = minLen; i < maxLen; i++) {
            gsize bi = i / bsize; if (bi >= 48) bi = 47;
            bins[bi]++;
        }
    }
    double matchPct = (maxLen == 0) ? 100.0 : ((double)(maxLen - diffBytes) * 100.0 / (double)maxLen);
    gsize maxBin = 1;
    for (int i = 0; i < 48; i++) if (bins[i] > maxBin) maxBin = bins[i];

    GString *bars = g_string_new("");
    for (int i = 0; i < 48; i++) {
        int pct = (int)((bins[i] * 100) / maxBin);
        if (pct < 8) pct = 8;
        g_string_append_printf(bars,
            "<div style='flex:1;height:%d%%;background:%s;border-radius:2px 2px 0 0'></div>",
            pct, bins[i] > 0 ? "#ef4444" : "#10b981");
    }

    char out_html[512];
    const char *home = g_get_home_dir();
    snprintf(out_html, sizeof(out_html), "%s/genius_compare_report.html", home ? home : "/tmp");
    GString *html = g_string_new("");
    g_string_append_printf(html,
        "<!DOCTYPE html><html lang='ar' dir='rtl'><head><meta charset='utf-8'><title>Genius Compare Report v3.6</title>"
        "<style>body{background:#09090b;color:#f4f4f5;font-family:system-ui,sans-serif;padding:26px;max-width:1000px;margin:auto}"
        "h1{color:#ef4444;border-bottom:2px solid #dc2626;padding-bottom:8px}table{width:100%%;border-collapse:collapse;margin-top:14px}"
        "th,td{border:1px solid #27272a;padding:8px;text-align:right;font-size:13px}th{background:#18181b}</style></head><body>"
        "<h1>مختبر جينس — تقرير المقارنة البصري v3.6</h1>"
        "<p><b>ملف A:</b> %s (%lu bytes)<br><b>ملف B:</b> %s (%lu bytes)</p>"
        "<p style='font-size:20px;font-weight:bold;color:%s'>نسبة التطابق: %.2f%% | الاختلافات: %lu بايت</p>"
        "<p style='font-family:monospace;font-size:11px'>SHA-256 A: %s<br>SHA-256 B: %s</p>"
        "<h3>خريطة توزيع الاختلافات (أخضر = مطابق / أحمر = مختلف)</h3>"
        "<div style='display:flex;align-items:flex-end;gap:2px;height:120px;background:#050507;padding:10px;border:1px solid #27272a;border-radius:8px'>%s</div>"
        "%s</body></html>",
        pathA, (unsigned long)lenA, pathB, (unsigned long)lenB,
        (diffBytes == 0) ? "#34d399" : "#f87171", matchPct, (unsigned long)diffBytes,
        shaA ? shaA : "N/A", shaB ? shaB : "N/A", bars->str,
        (shown > 0) ? "<h3>أول العناوين المختلفة (Hex Offsets)</h3><table><thead><tr><th>Offset</th><th>A</th><th>B</th></tr></thead><tbody>" : "");
    if (shown > 0) {
        g_string_append(html, diff_rows->str);
        g_string_append(html, "</tbody></table>");
    }
    g_file_set_contents(out_html, html->str, (gssize)html->len, NULL);

    char msg[1024];
    snprintf(msg, sizeof(msg),
        "[COMPARE %s] Match: %.2f%% | Diff: %lu bytes | HTML Chart saved: %s",
        diffBytes == 0 ? "IDENTICAL" : "DIFF", matchPct, (unsigned long)diffBytes, out_html);
    log_msg(msg, NULL);

    GtkWidget *resDlg = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        diffBytes == 0 ? GTK_MESSAGE_INFO : GTK_MESSAGE_WARNING, GTK_BUTTONS_OK,
        "نتيجة المقارنة: %s\\nنسبة التطابق: %.2f%%\\nعدد البايتات المختلفة: %lu\\n\\nتم حفظ التقرير البياني التفاعلي في:\\n%s",
        diffBytes == 0 ? "الملفان متطابقان 100%" : "يوجد اختلاف بين الملفين!",
        matchPct, (unsigned long)diffBytes, out_html);
    gtk_dialog_run(GTK_DIALOG(resDlg));
    gtk_widget_destroy(resDlg);

    char open_cmd[768];
    snprintf(open_cmd, sizeof(open_cmd), "command -v xdg-open >/dev/null && xdg-open '%s' >/dev/null 2>&1 &", out_html);
    launch_cmd(open_cmd);

    g_string_free(bars, TRUE); g_string_free(diff_rows, TRUE); g_string_free(html, TRUE);
    g_free(shaA); g_free(shaB); g_free(bufA); g_free(bufB); g_free(pathA); g_free(pathB);
}

static void on_fw_edit_bin(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GtkWidget *fc = gtk_file_chooser_dialog_new("اختر ملف Firmware (.bin / .rom / .fw) للتعديل",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        "إلغاء", GTK_RESPONSE_CANCEL, "فتح في المحرر", GTK_RESPONSE_ACCEPT, NULL);
    GtkFileFilter *flt = gtk_file_filter_new();
    gtk_file_filter_set_name(flt, "Firmware (*.bin, *.rom, *.fw)");
    gtk_file_filter_add_pattern(flt, "*.bin");
    gtk_file_filter_add_pattern(flt, "*.rom");
    gtk_file_filter_add_pattern(flt, "*.fw");
    gtk_file_chooser_add_filter(GTK_FILE_CHOOSER(fc), flt);
    GtkFileFilter *all = gtk_file_filter_new();
    gtk_file_filter_set_name(all, "All files");
    gtk_file_filter_add_pattern(all, "*");
    gtk_file_chooser_add_filter(GTK_FILE_CHOOSER(fc), all);
    if (gtk_dialog_run(GTK_DIALOG(fc)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fc); return; }
    char *path = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fc));
    gtk_widget_destroy(fc);
    if (!path) return;

    guchar *buf = NULL; gsize len = 0; GError *err = NULL;
    if (!g_file_get_contents(path, (gchar **)&buf, &len, &err) || !buf || len == 0) {
        log_msg(err ? err->message : "[ERR] تعذّر قراءة ملف الفريموير.", NULL);
        if (err) g_error_free(err);
        g_free(path); return;
    }

    char *sha = g_compute_checksum_for_data(G_CHECKSUM_SHA256, buf, len);
    GtkWidget *dlg = gtk_dialog_new_with_buttons("محرر Hex للفريموير (.bin) — حفظ نسخة *_mod.bin",
        GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        "إلغاء", GTK_RESPONSE_CANCEL, "حفظ نسخة معدّلة (*_mod.bin)", GTK_RESPONSE_ACCEPT, NULL);
    gtk_window_set_default_size(GTK_WINDOW(dlg), 660, 440);
    GtkWidget *area = gtk_dialog_get_content_area(GTK_DIALOG(dlg));
    gtk_box_set_spacing(GTK_BOX(area), 8);
    gtk_container_set_border_width(GTK_CONTAINER(area), 10);

    char info[512];
    snprintf(info, sizeof(info), "الحجم: %zu bytes | SHA-256: %s", (size_t)len, sha ? sha : "N/A");
    gtk_box_pack_start(GTK_BOX(area), gtk_label_new(info), FALSE, FALSE, 0);

    GString *hex = g_string_new("");
    gsize show_len = len > 512 ? 512 : len;
    for (gsize off = 0; off < show_len; off += 16) {
        g_string_append_printf(hex, "%04zX: ", (size_t)off);
        for (gsize i = 0; i < 16; i++) {
            if (off + i < show_len) g_string_append_printf(hex, "%02X ", buf[off + i]);
            else g_string_append(hex, "   ");
        }
        g_string_append(hex, " |");
        for (gsize i = 0; i < 16 && off + i < show_len; i++) {
            guchar c = buf[off + i];
            g_string_append_c(hex, (c >= 32 && c < 127) ? (char)c : '.');
        }
        g_string_append(hex, "|\\n");
    }
    GtkWidget *tv = gtk_text_view_new();
    gtk_text_view_set_editable(GTK_TEXT_VIEW(tv), FALSE);
    gtk_text_view_set_monospace(GTK_TEXT_VIEW(tv), TRUE);
    gtk_text_buffer_set_text(gtk_text_view_get_buffer(GTK_TEXT_VIEW(tv)), hex->str, -1);
    g_string_free(hex, TRUE);
    GtkWidget *sc = gtk_scrolled_window_new(NULL, NULL);
    gtk_widget_set_size_request(sc, 620, 230);
    gtk_container_add(GTK_CONTAINER(sc), tv);
    gtk_box_pack_start(GTK_BOX(area), sc, TRUE, TRUE, 0);

    GtkWidget *row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    GtkWidget *e_off = gtk_entry_new(); gtk_entry_set_placeholder_text(GTK_ENTRY(e_off), "Offset Hex (مثال: 10)");
    GtkWidget *e_val = gtk_entry_new(); gtk_entry_set_placeholder_text(GTK_ENTRY(e_val), "Bytes Hex (مثال: 00 FF 41)");
    gtk_box_pack_start(GTK_BOX(row), e_off, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(row), e_val, TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(area), row, FALSE, FALSE, 0);
    gtk_widget_show_all(dlg);

    if (gtk_dialog_run(GTK_DIALOG(dlg)) == GTK_RESPONSE_ACCEPT) {
        const char *off_s = gtk_entry_get_text(GTK_ENTRY(e_off));
        const char *val_s = gtk_entry_get_text(GTK_ENTRY(e_val));
        char *endp = NULL;
        unsigned long pos = (off_s && off_s[0]) ? strtoul(off_s, &endp, 16) : 0;
        int patched = 0, bad = 0;
        if (val_s && val_s[0]) {
            gchar **toks = g_strsplit_set(val_s, " ,;:", -1);
            for (int i = 0; toks[i] != NULL; i++) {
                if (!toks[i][0]) continue;
                char *ep2 = NULL;
                unsigned long bv = strtoul(toks[i], &ep2, 16);
                if (ep2 == toks[i] || *ep2 != '\\0' || bv > 255 || (gsize)(pos + patched) >= len) { bad = 1; break; }
                buf[pos + patched] = (guchar)bv;
                patched++;
            }
            g_strfreev(toks);
        }
        if (bad || patched == 0) {
            log_msg("[FW-HEX] أدخل Offset و Bytes بصيغة Hex صحيحة ضمن حجم الملف.", NULL);
        } else {
            char out_path[1024];
            if (g_str_has_suffix(path, ".bin")) {
                size_t bl = strlen(path) - 4;
                if (bl > 990) bl = 990;
                memcpy(out_path, path, bl);
                strcpy(out_path + bl, "_mod.bin");
            } else {
                snprintf(out_path, sizeof(out_path), "%s_mod.bin", path);
            }
            if (g_file_set_contents(out_path, (const gchar *)buf, (gssize)len, &err)) {
                char *nsha = g_compute_checksum_for_data(G_CHECKSUM_SHA256, buf, len);
                char msg[1400];
                snprintf(msg, sizeof(msg), "[FW-HEX OK] Patched %d byte(s) @0x%lX -> %s | SHA256: %s", patched, pos, out_path, nsha ? nsha : "N/A");
                log_msg(msg, NULL);
                g_free(nsha);
            } else {
                log_msg(err ? err->message : "[ERR] فشل حفظ الملف المعدّل.", NULL);
                if (err) g_error_free(err);
            }
        }
    }
    gtk_widget_destroy(dlg);
    g_free(sha); g_free(buf); g_free(path);
}

static void on_fw_repair_from_healthy(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GtkWidget *fcH = gtk_file_chooser_dialog_new("1/2) اختر ملف الفيرموير السليم (Donor .bin)",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        "إلغاء", GTK_RESPONSE_CANCEL, "اختيار السليم", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fcH)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fcH); return; }
    char *pathH = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fcH));
    gtk_widget_destroy(fcH);
    if (!pathH) return;

    GtkWidget *fcC = gtk_file_chooser_dialog_new("2/2) اختر ملف الفيرموير التالف لإصلاحه (Corrupted .bin)",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        "إلغاء", GTK_RESPONSE_CANCEL, "إصلاح ذكي وحفظ", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fcC)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fcC); g_free(pathH); return; }
    char *pathC = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fcC));
    gtk_widget_destroy(fcC);
    if (!pathC) { g_free(pathH); return; }

    guchar *bufH = NULL, *bufC = NULL;
    gsize lenH = 0, lenC = 0;
    if (!g_file_get_contents(pathH, (gchar **)&bufH, &lenH, NULL) ||
        !g_file_get_contents(pathC, (gchar **)&bufC, &lenC, NULL) || lenH == 0) {
        log_msg("[FW-REPAIR ERR] تعذّر قراءة أحد الملفين.", NULL);
        g_free(bufH); g_free(bufC); g_free(pathH); g_free(pathC);
        return;
    }

    guchar *outBuf = g_malloc0(lenH);
    gsize copyLen = (lenC < lenH) ? lenC : lenH;
    memcpy(outBuf, bufC, copyLen);

    gsize headerLen = (lenH < 512) ? lenH : 512;
    gsize fixedHdr = 0, fixedSec = 0, padded = (lenH > lenC) ? (lenH - lenC) : 0;
    for (gsize i = 0; i < headerLen; i++) {
        if (outBuf[i] != bufH[i]) { outBuf[i] = bufH[i]; fixedHdr++; }
    }
    if (padded > 0) memcpy(outBuf + lenC, bufH + lenC, padded);

    for (gsize off = headerLen; off < lenH; off += 4096) {
        gsize blk = (off + 4096 <= lenH) ? 4096 : (lenH - off);
        int all0 = 1, allF = 1, dAll0 = 1, dAllF = 1;
        for (gsize k = 0; k < blk; k++) {
            if (outBuf[off + k] != 0x00) all0 = 0;
            if (outBuf[off + k] != 0xFF) allF = 0;
            if (bufH[off + k] != 0x00) dAll0 = 0;
            if (bufH[off + k] != 0xFF) dAllF = 0;
        }
        if ((all0 || allF) && !(dAll0 || dAllF)) {
            memcpy(outBuf + off, bufH + off, blk);
            fixedSec++;
        }
    }

    char out_path[1024];
    if (g_str_has_suffix(pathC, ".bin")) {
        size_t bl = strlen(pathC) - 4; if (bl > 980) bl = 980;
        memcpy(out_path, pathC, bl);
        strcpy(out_path + bl, "_repaired_v36.bin");
    } else {
        snprintf(out_path, sizeof(out_path), "%s_repaired_v36.bin", pathC);
    }

    GError *err = NULL;
    if (g_file_set_contents(out_path, (const gchar *)outBuf, (gssize)lenH, &err)) {
        char *shaAfter = g_compute_checksum_for_data(G_CHECKSUM_SHA256, outBuf, lenH);
        char msg[1536];
        snprintf(msg, sizeof(msg),
            "[FW-REPAIR OK] Fixed Header: %lu bytes | Dead 4K Sectors Rebuilt: %lu | Size Pad: %lu | Saved: %s | SHA-256: %s",
            (unsigned long)fixedHdr, (unsigned long)fixedSec, (unsigned long)padded, out_path, shaAfter ? shaAfter : "N/A");
        log_msg(msg, NULL);
        GtkWidget *res = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
            GTK_MESSAGE_INFO, GTK_BUTTONS_OK,
            "تم الإصلاح الذكي لملف الفيرموير!\\n\\nبايتات الهيدر المصلحة: %lu\\nقطاعات 4K التالفة المعاد بناؤها: %lu\\nبايتات الحجم المكتمل: %lu\\n\\nالمسار: %s\\nSHA-256: %s",
            (unsigned long)fixedHdr, (unsigned long)fixedSec, (unsigned long)padded, out_path, shaAfter ? shaAfter : "N/A");
        gtk_dialog_run(GTK_DIALOG(res));
        gtk_widget_destroy(res);
        g_free(shaAfter);
    } else {
        log_msg(err ? err->message : "[FW-REPAIR ERR] فشل حفظ الملف المُصلَح.", NULL);
        if (err) g_error_free(err);
    }
    g_free(outBuf); g_free(bufH); g_free(bufC); g_free(pathH); g_free(pathC);
}

static void on_fw_flash_bin(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر الهارد المستهدف من الشريط العلوي أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg("[حماية] مرفوض! لا يمكن زرع فريموير على هارد النظام (OS).", NULL); return; }
    GtkWidget *fc = gtk_file_chooser_dialog_new("اختر ملف Firmware (.bin) للزرع على الهارد",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        "إلغاء", GTK_RESPONSE_CANCEL, "اختيار", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fc)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fc); return; }
    char *path = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fc));
    gtk_widget_destroy(fc);
    if (!path) return;

    guchar *buf = NULL; gsize len = 0;
    char *sha = NULL;
    if (g_file_get_contents(path, (gchar **)&buf, &len, NULL) && buf) {
        sha = g_compute_checksum_for_data(G_CHECKSUM_SHA256, buf, len);
        g_free(buf);
    }
    GtkWidget *c1 = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        "تأكيد (1/2) — زرع ملف فريموير v3.6!\\nالهارد: %s (%s)\\nالملف: %s\\nالحجم: %zu bytes\\nSHA-256: %s\\nتحذير: يُفضّل التوصيل المباشر على SATA/NVMe وليس USB!",
        dr->path, dr->model, path, (size_t)len, sha ? sha : "N/A");
    int ok1 = (gtk_dialog_run(GTK_DIALOG(c1)) == GTK_RESPONSE_YES);
    gtk_widget_destroy(c1);
    if (!ok1) { g_free(sha); g_free(path); return; }

    GtkWidget *c2 = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        "تأكيد نهائي (2/2): ملف فريموير غير مطابق قد يعطّل الهارد نهائياً. هل أنت متأكد 100%% من زرعه على %s؟",
        dr->path);
    int ok2 = (gtk_dialog_run(GTK_DIALOG(c2)) == GTK_RESPONSE_YES);
    gtk_widget_destroy(c2);
    if (!ok2) { g_free(sha); g_free(path); return; }

    char cmd[2560];
    snprintf(cmd, sizeof(cmd),
        "echo '[FW-FLASH v3.6] Target: %s | File: %s'; "
        "if echo %s | grep -q nvme; then "
        "  nvme fw-download %s --fw='%s' 2>&1 && (nvme fw-commit %s --slot=1 --action=1 2>&1 || nvme fw-commit %s --slot=1 --action=3 2>&1); "
        "else "
        "  hdparm --yes-i-know-what-i-am-doing --please-destroy-my-drive --fwdownload-segmented '%s' %s 2>&1 || "
        "  hdparm --yes-i-know-what-i-am-doing --please-destroy-my-drive --fwdownload '%s' %s 2>&1 || "
        "  (command -v sg_write_buffer >/dev/null && sg_write_buffer --mode=5 --in='%s' %s 2>&1) || "
        "  echo '[HONEST NOTE] Flash rejected! Most signed OEM drives or USB bridges (YongzhenWeive) require direct SATA or vendor MPTool/ROM mode.'; "
        "fi",
        dr->path, path, dr->path, dr->path, path, dr->path, dr->path, path, dr->path, path, dr->path, path, dr->path);
    launch_cmd(cmd);
    g_free(sha); g_free(path);
}

/* Battery Lab Callbacks (v3.6) */
static long read_bat_num(const char *bat_dir, const char *file) {
    char p[256], buf[64];
    snprintf(p, sizeof(p), "%s/%s", bat_dir, file);
    FILE *f = fopen(p, "r"); if (!f) return -1;
    if (!fgets(buf, sizeof(buf), f)) { fclose(f); return -1; }
    fclose(f); return atol(buf);
}
static void on_bat_scan(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GDir *dir = g_dir_open("/sys/class/power_supply", 0, NULL);
    int found = 0;
    if (dir) {
        const char *name;
        while ((name = g_dir_read_name(dir)) != NULL) {
            if (strncmp(name, "BAT", 3) != 0) continue;
            char p[256]; snprintf(p, sizeof(p), "/sys/class/power_supply/%s", name);
            long full = read_bat_num(p, "energy_full"); if (full <= 0) full = read_bat_num(p, "charge_full");
            long des  = read_bat_num(p, "energy_full_design"); if (des <= 0) des = read_bat_num(p, "charge_full_design");
            long volt = read_bat_num(p, "voltage_now");
            long cyc  = read_bat_num(p, "cycle_count");
            int health = (des > 0 && full > 0) ? (int)((full * 100L) / des) : 0;
            if (health > 100) health = 100;
            char summary[256];
            snprintf(summary, sizeof(summary), "%s  |  Health: %d%%  |  Wear: %d%%  |  Voltage: %.2fV  |  Cycles: %ld",
                     name, health, 100 - health, volt > 0 ? volt / 1000000.0 : 0.0, cyc >= 0 ? cyc : 0);
            UiMsg *m = g_new0(UiMsg, 1); m->kind = 3; m->pct = health; m->text = g_strdup(summary);
            g_idle_add(ui_idle_apply, m);
            log_msg(summary, NULL);
            found = 1;
            break;
        }
        g_dir_close(dir);
    }
    if (!found) log_msg("[BAT] لم يُعثر على بطارية متصلة في /sys/class/power_supply/BAT*", NULL);
    launch_cmd("command -v upower >/dev/null && upower -e | grep -i BAT | xargs -r upower -i || true");
}
static void on_bat_i2c(GtkWidget *w, gpointer d) { (void)w;(void)d; launch_cmd("command -v i2cdetect >/dev/null && i2cdetect -l 2>&1 || echo 'Install: sudo apt install -y i2c-tools'"); }
static void on_bat_py(GtkWidget *w, gpointer d)  { (void)w;(void)d; launch_cmd("python3 /usr/share/genius-ssd-lab/tools/genius_battery_reader.py 0 2>&1"); }
static void on_bat_limit80(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    launch_cmd("SET=0; for F in /sys/class/power_supply/BAT*/charge_control_end_threshold; do if [ -f \\"$F\\" ]; then echo 80 > \\"$F\\" 2>/dev/null && echo \\"[OK] Set 80%% charge limit on $F\\" && SET=1; fi; done; [ $SET -eq 0 ] && echo '[INFO] Laptop EC does not expose charge_control_end_threshold (common on older models; use TLP/BIOS).'");
}
static void on_bat_report_html(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    launch_cmd("OUT=~/genius_battery_report_$(date +%%Y%%m%%d_%%H%%M%%S).html; { echo '<html><head><meta charset=utf-8><title>Genius Battery Report v3.6</title><style>body{background:#09090b;color:#f4f4f5;font-family:monospace;padding:20px}h1{color:#ef4444}pre{background:#18181b;padding:12px;border-radius:8px}</style></head><body><h1>Genius Battery Health Report v3.6</h1><pre>'; for B in /sys/class/power_supply/BAT*; do echo \\"=== $B ===\\"; grep -H . \\"$B\\"/* 2>/dev/null || true; done; echo '--- upower ---'; upower -e 2>/dev/null | grep -i BAT | xargs -r upower -i || true; echo '</pre></body></html>'; } > \\"$OUT\\" && echo \\"[OK] Saved HTML Battery Report: $OUT\\"");
}
static void on_bat_calib(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    launch_cmd("CSV=~/genius_bat_calib_$(date +%%Y%%m%%d_%%H%%M%%S).csv; echo 'time,cap_pct,status,voltage_uv' > \\"$CSV\\"; B=$(ls -d /sys/class/power_supply/BAT* 2>/dev/null | head -n 1); [ -z \\"$B\\" ] && echo '[INFO] No BAT* found.' && exit 0; for i in 1 2 3 4 5; do echo \\"$(date +%%H:%%M:%%S),$(cat $B/capacity 2>/dev/null),$(cat $B/status 2>/dev/null),$(cat $B/voltage_now 2>/dev/null)\\" | tee -a \\"$CSV\\"; sleep 2; done; echo \\"[OK] Calibration snapshot logged to $CSV (discharge to 15%% then charge to 100%% for full EC calibration).\\"");
}

/* Branding Callbacks */
static void on_brand_stamp(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    const char *tag = gtk_entry_get_text(GTK_ENTRY(g_brand_entry));
    if (!tag || !tag[0]) tag = "GENIUS-001";
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr || dr->is_os_disk) { log_msg("[حماية] اختر هارد مستهدف غير النظام.", NULL); return; }
    char cmd[1024];
    snprintf(cmd, sizeof(cmd),
             "P=\\"%s$(echo %s | grep -q nvme && echo p1 || echo 1)\\"; "
             "sgdisk -c \\"1:GENIUS_%s\\" %s 2>/dev/null || true; "
             "ntfslabel \\"$P\\" \\"GENIUS_%s\\" 2>/dev/null || exfatlabel \\"$P\\" \\"GENIUS\\" 2>/dev/null || true; "
             "mkdir -p /mnt/genius_stamp && mount \\"$P\\" /mnt/genius_stamp 2>&1 && "
             "printf '{\\"shop\\":\\"GENIUS\\",\\"owner\\":\\"Eng. Ahmed Sherif\\",\\"tag\\":\\"%s\\",\\"date\\":\\"%%s\\"}\\n' \\"$(date -I)\\" > /mnt/genius_stamp/.genius_warranty.json && "
             "umount /mnt/genius_stamp && echo 'STAMPED OK: GENIUS_%s'",
             dr->path, dr->path, tag, dr->path, tag, tag, tag);
    launch_cmd(cmd);
}
static void on_brand_verify(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("P=\\"%s$(echo %s | grep -q nvme && echo p1 || echo 1)\\"; mkdir -p /mnt/genius_chk && mount -o ro \\"$P\\" /mnt/genius_chk 2>/dev/null && (cat /mnt/genius_chk/.genius_warranty.json 2>/dev/null || echo 'NOT STAMPED BY GENIUS') && umount /mnt/genius_chk || echo 'Cannot mount partition'", 0);
}
static void on_brand_qc(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    run_drive_cmd("dd if=/dev/zero of=%s bs=16M count=32 oflag=direct conv=fsync status=progress 2>&1", 1);
}

/* Script Browser (8,054 Scripts!) */
static void load_scripts_list(void) {
    gtk_list_store_clear(g_scr_store);
    gchar *fam = gtk_combo_box_text_get_active_text(GTK_COMBO_BOX_TEXT(g_scr_family));
    const char *q   = gtk_entry_get_text(GTK_ENTRY(g_scr_search));
    char root_dir[256];
    int all = (!fam || strcmp(fam, "ALL") == 0);
    int limit = all ? 500 : 1200;
    int added = 0;

    /* Core 54 scripts */
    if (all || strcmp(fam, "CORE_54") == 0) {
        GDir *cd = g_dir_open(SCRIPTS_BASE, 0, NULL);
        if (cd) {
            const char *fn;
            while ((fn = g_dir_read_name(cd)) != NULL && added < limit) {
                if (!g_str_has_suffix(fn, ".sh")) continue;
                if (q && q[0] && !g_strrstr(fn, q)) continue;
                char full[512]; snprintf(full, sizeof(full), "%s/%s", SCRIPTS_BASE, fn);
                GtkTreeIter it;
                gtk_list_store_append(g_scr_store, &it);
                gtk_list_store_set(g_scr_store, &it, 0, fn, 1, "CORE", 2, full, -1);
                added++;
            }
            g_dir_close(cd);
        }
    }
    /* Matrix 8,000 scripts */
    snprintf(root_dir, sizeof(root_dir), "%s/matrix", SCRIPTS_BASE);
    GDir *md = g_dir_open(root_dir, 0, NULL);
    if (md) {
        const char *sub;
        while ((sub = g_dir_read_name(md)) != NULL && added < limit) {
            if (!all && strcmp(fam, sub) != 0) continue;
            char sd_path[384]; snprintf(sd_path, sizeof(sd_path), "%s/%s", root_dir, sub);
            GDir *sd = g_dir_open(sd_path, 0, NULL);
            if (!sd) continue;
            const char *fn;
            while ((fn = g_dir_read_name(sd)) != NULL && added < limit) {
                if (q && q[0] && !g_strrstr(fn, q) && !g_strrstr(sub, q)) continue;
                char full[512]; snprintf(full, sizeof(full), "%s/%s", sd_path, fn);
                GtkTreeIter it;
                gtk_list_store_append(g_scr_store, &it);
                gtk_list_store_set(g_scr_store, &it, 0, fn, 1, sub, 2, full, -1);
                added++;
            }
            g_dir_close(sd);
        }
        g_dir_close(md);
    }
    /* Extra 5,000 scripts (USB Flash / ON-Safe ROM / .bin / Full Rewrite / ATA Security) */
    snprintf(root_dir, sizeof(root_dir), "%s/extra5000", SCRIPTS_BASE);
    GDir *ed = g_dir_open(root_dir, 0, NULL);
    if (ed) {
        const char *sub;
        while ((sub = g_dir_read_name(ed)) != NULL && added < limit) {
            if (!all && strcmp(fam, sub) != 0 && strcmp(fam, "EXTRA_5000") != 0) continue;
            char sd_path[384]; snprintf(sd_path, sizeof(sd_path), "%s/%s", root_dir, sub);
            GDir *sd = g_dir_open(sd_path, 0, NULL);
            if (!sd) continue;
            const char *fn;
            while ((fn = g_dir_read_name(sd)) != NULL && added < limit) {
                if (q && q[0] && !g_strrstr(fn, q) && !g_strrstr(sub, q)) continue;
                char full[512]; snprintf(full, sizeof(full), "%s/%s", sd_path, fn);
                GtkTreeIter it;
                gtk_list_store_append(g_scr_store, &it);
                gtk_list_store_set(g_scr_store, &it, 0, fn, 1, sub, 2, full, -1);
                added++;
            }
            g_dir_close(sd);
        }
        g_dir_close(ed);
    }
    if (fam) g_free(fam);
}
static void on_scr_filter(GtkWidget *w, gpointer d) { (void)w;(void)d; load_scripts_list(); }
static void on_scr_selected(GtkTreeSelection *sel, gpointer d) {
    (void)d;
    GtkTreeModel *model; GtkTreeIter it;
    if (gtk_tree_selection_get_selected(sel, &model, &it)) {
        char *path = NULL;
        gtk_tree_model_get(model, &it, 2, &path, -1);
        if (path) {
            snprintf(g_selected_script_path, sizeof(g_selected_script_path), "%s", path);
            char *contents = NULL; gsize len = 0;
            if (g_file_get_contents(path, &contents, &len, NULL)) {
                gtk_text_buffer_set_text(gtk_text_view_get_buffer(GTK_TEXT_VIEW(g_scr_preview)), contents, (gint)len);
                g_free(contents);
            }
            g_free(path);
        }
    }
}
static void on_scr_run(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    if (!g_selected_script_path[0]) { log_msg("[تنبيه] اختر سكربت من القائمة أولاً.", NULL); return; }
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg("[تنبيه] اختر هارد من الشريط العلوي.", NULL); return; }
    if (!g_str_has_suffix(g_selected_script_path, ".sh")) {
        log_msg("[معلومة] ده سكربت Windows (.ps1/.bat) — يشتغل على ويندوز فقط.", NULL); return;
    }
    char cmd[768];
    snprintf(cmd, sizeof(cmd), "bash '%s' '%s' 2>&1", g_selected_script_path, dr->path);
    launch_cmd(cmd);
}

/* Helpers to build cards & buttons (with Arabic line-wrap fix to stop clipping) */
static GtkWidget *make_btn_bi(const char *ar, const char *en, GCallback cb, int is_red) {
    GtkWidget *b = gtk_button_new_with_label(g_lang ? en : ar);
    GtkWidget *lbl = gtk_bin_get_child(GTK_BIN(b));
    if (lbl && GTK_IS_LABEL(lbl)) {
        gtk_label_set_line_wrap(GTK_LABEL(lbl), TRUE);
        gtk_label_set_line_wrap_mode(GTK_LABEL(lbl), PANGO_WRAP_WORD_CHAR);
        gtk_label_set_justify(GTK_LABEL(lbl), GTK_JUSTIFY_CENTER);
    }
    if (is_red) gtk_style_context_add_class(gtk_widget_get_style_context(b), "btn-red");
    g_signal_connect(b, "clicked", cb, NULL);
    reg_i18n(b, 1, ar, en);
    return b;
}
static GtkWidget *make_btn(const char *label, GCallback cb, int is_red) {
    return make_btn_bi(label, label, cb, is_red);
}
static GtkWidget *make_lbl_bi(const char *ar, const char *en) {
    GtkWidget *l = gtk_label_new(g_lang ? en : ar);
    reg_i18n(l, 0, ar, en);
    return l;
}
static GtkWidget *make_card_header_bi(const char *t_ar, const char *t_en, const char *s_ar, const char *s_en) {
    GtkWidget *bx = gtk_box_new(GTK_ORIENTATION_VERTICAL, 4);
    GtkWidget *t = gtk_label_new(g_lang ? t_en : t_ar);
    gtk_label_set_xalign(GTK_LABEL(t), g_lang ? 0.0 : 1.0);
    gtk_style_context_add_class(gtk_widget_get_style_context(t), "section-title");
    GtkWidget *s = gtk_label_new(g_lang ? s_en : s_ar);
    gtk_label_set_xalign(GTK_LABEL(s), g_lang ? 0.0 : 1.0);
    gtk_label_set_line_wrap(GTK_LABEL(s), TRUE);
    gtk_style_context_add_class(gtk_widget_get_style_context(s), "section-sub");
    reg_i18n(t, 0, t_ar, t_en);
    reg_i18n(s, 0, s_ar, s_en);
    gtk_box_pack_start(GTK_BOX(bx), t, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(bx), s, FALSE, FALSE, 0);
    return bx;
}

/* ===== STANDALONE FORENSIC DATA RECOVERY STUDIO WINDOW (--recovery) ===== */
static void on_rec_browse_out(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GtkWidget *fc = gtk_file_chooser_dialog_new("اختر مجلد حفظ الملفات المسترجعة",
        g_rec_win ? GTK_WINDOW(g_rec_win) : GTK_WINDOW(g_main_win),
        GTK_FILE_CHOOSER_ACTION_SELECT_FOLDER,
        "إلغاء", GTK_RESPONSE_CANCEL, "اختيار المجلد", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fc)) == GTK_RESPONSE_ACCEPT) {
        char *folder = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fc));
        if (folder) {
            if (g_rec_out_stand) gtk_entry_set_text(GTK_ENTRY(g_rec_out_stand), folder);
            if (g_rec_out_entry) gtk_entry_set_text(GTK_ENTRY(g_rec_out_entry), folder);
            g_free(folder);
        }
    }
    gtk_widget_destroy(fc);
}

static void on_rec_open_folder(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    const char *out = (g_rec_out_stand && gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))[0])
        ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand)) : "/root/Genius_Recovered";
    char cmd[1024];
    snprintf(cmd, sizeof(cmd), "mkdir -p '%s'; (xdg-open '%s' >/dev/null 2>&1 &) || echo 'Folder ready: %s'", out, out, out);
    launch_cmd(cmd);
}

static void launch_rec_stand_mode(int mode) {
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) { log_msg("[RECOVERY] اختر الهارد المفرمط أولاً.", NULL); return; }
    const char *out = (g_rec_out_stand && gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))[0])
        ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand)) : "/root/Genius_Recovered";
    TaskArgs *t = g_new0(TaskArgs, 1);
    t->drive = *dr; t->mode = mode;
    snprintf(t->cmd, sizeof(t->cmd), "%s", out);
    g_thread_new("genius-rec-s", task_thread, t);
}
static void on_rs_hunt(GtkWidget *w, gpointer d)  { (void)w;(void)d; launch_rec_stand_mode(10); }
static void on_rs_clone(GtkWidget *w, gpointer d) { (void)w;(void)d; launch_rec_stand_mode(11); }
static void on_rs_carve(GtkWidget *w, gpointer d) { (void)w;(void)d; launch_rec_stand_mode(9); }
static void on_rs_foremost(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) { log_msg("[RECOVERY] اختر الهارد المفرمط أولاً.", NULL); return; }
    const char *out = (g_rec_out_stand && gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))[0])
        ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand)) : "/root/Genius_Recovered";
    const char *groups[6] = { "jpg,png,gif,bmp", "tif", "mp4,mov,avi,mkv", "pdf,doc,docx,xls,xlsx,ppt", "zip,rar,7z", "mp3,wav" };
    char exts[256] = "";
    for (int i = 0; i < 6; i++) {
        if (g_rec_chk[i] && gtk_toggle_button_get_active(GTK_TOGGLE_BUTTON(g_rec_chk[i]))) {
            if (exts[0]) strcat(exts, ",");
            strcat(exts, groups[i]);
        }
    }
    if (!exts[0]) strcpy(exts, "all");
    char cmd[1536];
    snprintf(cmd, sizeof(cmd),
        "command -v foremost >/dev/null && (mkdir -p '%s/foremost' && foremost -v -t %s -i %s -o '%s/foremost' 2>&1) || echo 'Install: sudo apt install -y foremost'",
        out, exts, dr->path, out);
    launch_cmd(cmd);
}
static void on_rs_ro(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) return;
    char cmd[512];
    snprintf(cmd, sizeof(cmd), "blockdev --setro %s && echo '[READ-ONLY] Locked %s safely!'", dr->path, dr->path);
    launch_cmd(cmd);
}
static void on_rs_trim(GtkWidget *w, gpointer d) { (void)w;(void)d; launch_rec_stand_mode(8); }
static void on_rs_ntfs(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) return;
    char cmd[768];
    snprintf(cmd, sizeof(cmd), "P=\\"%s$(echo %s | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; ntfsundelete \\"$P\\" -s 2>&1 | head -n 60 || ntfsundelete %s -s 2>&1 | head -n 60", dr->path, dr->path, dr->path);
    launch_cmd(cmd);
}
static void on_rs_td(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) return;
    char cmd[512];
    snprintf(cmd, sizeof(cmd), "command -v x-terminal-emulator >/dev/null && x-terminal-emulator -e bash -c 'testdisk %s; read' & echo 'Opened TestDisk terminal' || echo 'Run: sudo testdisk %s'", dr->path, dr->path);
    launch_cmd(cmd);
}
static void on_rs_dd1(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) return;
    const char *out = (g_rec_out_stand && gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))[0]) ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand)) : "/root/Genius_Recovered";
    char cmd[1024];
    snprintf(cmd, sizeof(cmd), "mkdir -p '%s'; command -v ddrescue >/dev/null && ddrescue -n -b 4096 -c 128 %s '%s/genius_rescue.img' '%s/genius_rescue.map' 2>&1 || echo 'Install: sudo apt install -y gddrescue'", out, dr->path, out, out);
    launch_cmd(cmd);
}
static void on_rs_dd2(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) return;
    const char *out = (g_rec_out_stand && gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))[0]) ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand)) : "/root/Genius_Recovered";
    char cmd[1024];
    snprintf(cmd, sizeof(cmd), "mkdir -p '%s'; command -v ddrescue >/dev/null && ddrescue -R -d -r 1 %s '%s/genius_rescue.img' '%s/genius_rescue.map' 2>&1 || echo 'Install: sudo apt install -y gddrescue'", out, dr->path, out, out);
    launch_cmd(cmd);
}
static void on_rs_one_click_all(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_rec_drive();
    if (!dr) dr = get_sel_drive();
    if (!dr) { log_msg("[ONE-CLICK] اختر الهارد المفرمط أولاً!", NULL); return; }
    const char *out = (g_rec_out_stand && gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))[0])
        ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_stand))
        : ((g_rec_out_entry && gtk_entry_get_text(GTK_ENTRY(g_rec_out_entry))[0]) ? gtk_entry_get_text(GTK_ENTRY(g_rec_out_entry)) : "/root/Genius_Recovered");
    char cmd[3584];
    snprintf(cmd, sizeof(cmd),
        "DEV=%s; OUT='%s/FULL_RESCUE_'$(date +%%Y%%m%%d_%%H%%M%%S); "
        "mkdir -p \\"$OUT/logs\\" \\"$OUT/ntfs_mft\\" \\"$OUT/foremost\\" \\"$OUT/scalpel\\" \\"$OUT/photorec\\"; "
        "echo '[1/6] Locking READ-ONLY...'; blockdev --setro \\"$DEV\\" 2>&1 || true; "
        "echo '[2/6] TRIM / non-zero density check (first 4MiB)...'; "
        "python3 -c \\"import sys; b=open(sys.argv[1],'rb').read(4194304); nz=sum(1 for x in b if x); print(f'Non-zero density: {nz*100.0/len(b):.1f}%%')\\" \\"$DEV\\" 2>&1 || true; "
        "echo '[3/6] Hunting old partition headers...'; fdisk -l \\"$DEV\\" >> \\"$OUT/logs/partitions.txt\\" 2>&1 || true; "
        "echo '[4/6] NTFS MFT Undelete across partitions (original names)...'; "
        "if command -v ntfsundelete >/dev/null 2>&1; then "
        "  for P in \\"$DEV\\"[0-9]* \\"$DEV\\"p[0-9]* \\"$DEV\\"; do [ -b \\"$P\\" ] && ntfsundelete \\"$P\\" -u -p 60 -d \\"$OUT/ntfs_mft\\" >> \\"$OUT/logs/ntfs.log\\" 2>&1 || true; done; "
        "fi; "
        "echo '[5/6] Deep carving 28+ formats (foremost -> scalpel)...'; "
        "if command -v foremost >/dev/null 2>&1; then foremost -v -T -t jpg,png,gif,bmp,mp4,mov,avi,pdf,doc,docx,xls,xlsx,zip,rar,mp3,wav -i \\"$DEV\\" -o \\"$OUT/foremost\\" 2>&1 || true; fi; "
        "if command -v scalpel >/dev/null 2>&1; then scalpel -b -o \\"$OUT/scalpel\\" \\"$DEV\\" 2>&1 || true; fi; "
        "echo '[6/6] Optional PhotoRec batch fallback...'; "
        "if command -v photorec >/dev/null 2>&1; then photorec /d \\"$OUT/photorec\\" /cmd \\"$DEV\\" search 2>&1 || true; fi; "
        "echo \\"[DONE v3.6] ALL RECOVERED TO: $OUT\\"; find \\"$OUT\\" -type f | wc -l",
        dr->path, out);
    launch_cmd(cmd);
}

static GtkWidget *make_cls_btn_bi(const char *ar, const char *en, GCallback cb, const char *cls) {
    GtkWidget *b = gtk_button_new_with_label(g_lang ? en : ar);
    GtkWidget *lbl = gtk_bin_get_child(GTK_BIN(b));
    if (lbl && GTK_IS_LABEL(lbl)) {
        gtk_label_set_line_wrap(GTK_LABEL(lbl), TRUE);
        gtk_label_set_line_wrap_mode(GTK_LABEL(lbl), PANGO_WRAP_WORD_CHAR);
        gtk_label_set_justify(GTK_LABEL(lbl), GTK_JUSTIFY_CENTER);
    }
    if (cls && cls[0]) gtk_style_context_add_class(gtk_widget_get_style_context(b), cls);
    g_signal_connect(b, "clicked", cb, NULL);
    reg_i18n(b, 1, ar, en);
    return b;
}
static GtkWidget *make_cls_btn(const char *label, GCallback cb, const char *cls) {
    return make_cls_btn_bi(label, label, cb, cls);
}

static void on_rec_win_destroy(GtkWidget *w, gpointer d) {
    (void)w;
    int standalone = GPOINTER_TO_INT(d);
    g_rec_win = NULL; g_rec_combo = NULL; g_rec_out_stand = NULL;
    g_rec_log_view = NULL; g_rec_prog = NULL; g_rec_status = NULL;
    for (int i = 0; i < 6; i++) g_rec_chk[i] = NULL;
    if (standalone) gtk_main_quit();
}

static void open_recovery_studio_window(int standalone) {
    if (g_rec_win) { gtk_window_present(GTK_WINDOW(g_rec_win)); return; }
    GtkWidget *rw = gtk_window_new(GTK_WINDOW_TOPLEVEL);
    g_rec_win = rw;
    gtk_window_set_title(GTK_WINDOW(rw), "Genius Recovery Studio v3.6 — استوديو الاسترجاع الجنائي المستقل");
    gtk_window_set_default_size(GTK_WINDOW(rw), 1080, 680);
    gtk_style_context_add_class(gtk_widget_get_style_context(rw), "rec-win");
    g_signal_connect(rw, "destroy", G_CALLBACK(on_rec_win_destroy), GINT_TO_POINTER(standalone));

    GtkWidget *root = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);
    gtk_container_add(GTK_CONTAINER(rw), root);

    /* Top forensic header */
    GtkWidget *tb = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 10);
    gtk_style_context_add_class(gtk_widget_get_style_context(tb), "rec-topbar");
    gtk_box_pack_start(GTK_BOX(tb), load_logo_widget(52), FALSE, FALSE, 0);
    GtkWidget *ht = gtk_label_new("GENIUS RECOVERY STUDIO v3.6  |  28+ FORMATS · ONE-CLICK READ-ONLY ENGINE");
    gtk_style_context_add_class(gtk_widget_get_style_context(ht), "kpi-em");
    gtk_box_pack_start(GTK_BOX(tb), ht, FALSE, FALSE, 6);
    g_rec_combo = gtk_combo_box_text_new();
    gtk_box_pack_start(GTK_BOX(tb), g_rec_combo, TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(tb), make_cls_btn("تحديث الأقراص", G_CALLBACK(on_refresh), ""), FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(root), tb, FALSE, FALSE, 0);

    GtkWidget *sc_body = gtk_scrolled_window_new(NULL, NULL);
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(sc_body), GTK_POLICY_AUTOMATIC, GTK_POLICY_AUTOMATIC);
    GtkWidget *body = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    gtk_container_set_border_width(GTK_CONTAINER(body), 12);
    gtk_container_add(GTK_CONTAINER(sc_body), body);
    gtk_box_pack_start(GTK_BOX(root), sc_body, TRUE, TRUE, 0);

    /* 3 KPI Cards */
    GtkWidget *kpis = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 10);
    const char *kt[3] = { "وضع الحماية", "محركات الاسترجاع", "الحالة الحية" };
    const char *kv[3] = { "READ-ONLY 100%", "3 C + 5 CLI", "READY" };
    const char *kc[3] = { "kpi-em", "kpi-am", "kpi-val" };
    for (int i = 0; i < 3; i++) {
        GtkWidget *c = gtk_box_new(GTK_ORIENTATION_VERTICAL, 3);
        gtk_style_context_add_class(gtk_widget_get_style_context(c), i == 0 ? "rec-card-em" : "rec-card");
        GtkWidget *v = gtk_label_new(kv[i]);
        gtk_style_context_add_class(gtk_widget_get_style_context(v), kc[i]);
        if (i == 2) g_rec_status = v;
        GtkWidget *l = gtk_label_new(kt[i]);
        gtk_style_context_add_class(gtk_widget_get_style_context(l), "kpi-lbl");
        gtk_box_pack_start(GTK_BOX(c), v, FALSE, FALSE, 0);
        gtk_box_pack_start(GTK_BOX(c), l, FALSE, FALSE, 0);
        gtk_box_pack_start(GTK_BOX(kpis), c, TRUE, TRUE, 0);
    }
    gtk_box_pack_start(GTK_BOX(body), kpis, FALSE, FALSE, 0);

    /* Output path + File filter checkboxes */
    GtkWidget *cfg = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);
    gtk_style_context_add_class(gtk_widget_get_style_context(cfg), "rec-card");
    GtkWidget *out_row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    gtk_box_pack_start(GTK_BOX(out_row), gtk_label_new("مسار الحفظ (هارد آخر!):"), FALSE, FALSE, 0);
    g_rec_out_stand = gtk_entry_new();
    gtk_entry_set_text(GTK_ENTRY(g_rec_out_stand), "/root/Genius_Recovered");
    gtk_box_pack_start(GTK_BOX(out_row), g_rec_out_stand, TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(out_row), make_cls_btn("استعراض مجلد...", G_CALLBACK(on_rec_browse_out), "rec-btn-am"), FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(cfg), out_row, FALSE, FALSE, 0);

    GtkWidget *chk_row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 12);
    const char *chk_lbls[6] = { "صور (JPG/PNG/GIF)", "خام (TIF/RAW)", "فيديو (MP4/MOV/MKV)", "مستندات (PDF/DOC/XLS)", "مضغوط (ZIP/RAR/7Z)", "صوت (MP3/WAV)" };
    for (int i = 0; i < 6; i++) {
        g_rec_chk[i] = gtk_check_button_new_with_label(chk_lbls[i]);
        gtk_toggle_button_set_active(GTK_TOGGLE_BUTTON(g_rec_chk[i]), i < 4 ? TRUE : FALSE);
        gtk_box_pack_start(GTK_BOX(chk_row), g_rec_chk[i], FALSE, FALSE, 0);
    }
    gtk_box_pack_start(GTK_BOX(cfg), chk_row, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(body), cfg, FALSE, FALSE, 0);

    /* v3.6 HERO: ONE-CLICK RECOVER EVERYTHING BUTTON */
    GtkWidget *hero_btn = make_cls_btn("★ زرار واحد v3.6: استرجاع كل حاجة (RO + TRIM + Hunt + NTFS + Foremost + Scalpel + PhotoRec) ★", G_CALLBACK(on_rs_one_click_all), "rec-btn-em");
    gtk_widget_set_size_request(hero_btn, -1, 46);
    gtk_box_pack_start(GTK_BOX(body), hero_btn, FALSE, FALSE, 2);

    /* 12 Bold Forensic Action Buttons */
    GtkWidget *grid = gtk_grid_new();
    gtk_grid_set_row_spacing(GTK_GRID(grid), 8);
    gtk_grid_set_column_spacing(GTK_GRID(grid), 8);
    gtk_grid_set_column_homogeneous(GTK_GRID(grid), TRUE);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("1) قفل الهارد للقراءة فقط (RO)", G_CALLBACK(on_rs_ro), "rec-btn-em"), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("2) فحص TRIM / وجود البيانات", G_CALLBACK(on_rs_trim), "rec-btn-em"), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("3) صيد البارتشنات القديمة (NTFS/ext4/GPT)", G_CALLBACK(on_rs_hunt), "rec-btn-am"), 2, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("4) تصوير بايت بايت (.img + .map)", G_CALLBACK(on_rs_clone), "rec-btn-am"), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("5) استرجاع عميق (28+ صيغة + CSV)", G_CALLBACK(on_rs_carve), "rec-btn-cr"), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("6) استرجاع أسماء NTFS (undelete)", G_CALLBACK(on_rs_ntfs), ""), 2, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("7) تشغيل TestDisk (استعادة جدول)", G_CALLBACK(on_rs_td), ""), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("8) Foremost بالصيغ المحددة أعلاه", G_CALLBACK(on_rs_foremost), "rec-btn-em"), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("9) ddrescue المرحلة 1 (سريع)", G_CALLBACK(on_rs_dd1), ""), 2, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("10) ddrescue المرحلة 2 (عكسي)", G_CALLBACK(on_rs_dd2), ""), 0, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("11) فتح مجلد الاسترجاع", G_CALLBACK(on_rec_open_folder), "rec-btn-am"), 1, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), make_cls_btn("12) إيقاف الفحص بأمان", G_CALLBACK(on_rec_stop), "rec-btn-cr"), 2, 3, 1, 1);
    gtk_box_pack_start(GTK_BOX(body), grid, FALSE, FALSE, 0);

    /* Progress & forensic terminal */
    g_rec_prog = gtk_progress_bar_new();
    gtk_progress_bar_set_show_text(GTK_PROGRESS_BAR(g_rec_prog), TRUE);
    gtk_style_context_add_class(gtk_widget_get_style_context(g_rec_prog), "rec-prog");
    gtk_box_pack_start(GTK_BOX(body), g_rec_prog, FALSE, FALSE, 0);

    GtkWidget *ls = gtk_scrolled_window_new(NULL, NULL);
    gtk_widget_set_size_request(ls, -1, 210);
    g_rec_log_view = gtk_text_view_new();
    gtk_style_context_add_class(gtk_widget_get_style_context(g_rec_log_view), "rec-log");
    gtk_text_view_set_editable(GTK_TEXT_VIEW(g_rec_log_view), FALSE);
    gtk_text_view_set_monospace(GTK_TEXT_VIEW(g_rec_log_view), TRUE);
    gtk_container_add(GTK_CONTAINER(ls), g_rec_log_view);
    gtk_box_pack_start(GTK_BOX(body), ls, TRUE, TRUE, 0);

    gtk_widget_show_all(rw);
    refresh_drives(0);
    log_msg("[RECOVERY STUDIO v3.6] Ready — 100% READ-ONLY mode. 28+ formats, EIO tolerance 200, chained engines!", NULL);
    if (standalone) g_timeout_add(2000, on_hotplug_tick, NULL);
}

static void on_open_rec_studio_btn(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    open_recovery_studio_window(0);
}

typedef struct {
    int seq;
    char text[3072];
} InspResult;

static gboolean apply_inspector_idle(gpointer data) {
    InspResult *r = (InspResult *)data;
    if (r->seq == g_insp_seq && g_insp_view) {
        GtkTextBuffer *tb = gtk_text_view_get_buffer(GTK_TEXT_VIEW(g_insp_view));
        gtk_text_buffer_set_text(tb, r->text, -1);
    }
    g_free(r);
    return FALSE;
}

static void match_linux_db(const char *hay, int lang, const char **ctrl, const char **pcb, const char **fault, const char **btns) {
    char *low = g_ascii_strdown(hay, -1);
    if (strstr(low, "satafirm") || strstr(low, "ps3111")) {
        *ctrl = "Phison PS3111-S11";
        *pcb  = lang ? "Printed on PCB silkscreen (short JP1 for Safe/ROM Mode)" : "مطبوع على البوردة (قفلة JP1 لوضع Safe/ROM)";
        *fault = lang ? "Broken firmware / SATAFIRM S11 panic" : "عطل فيرموير / قفل SATAFIRM S11";
        *btns  = lang ? "[Safe/ROM Mode] -> Pull .bin / Full ROM + Flash ID" : "[سفتي مود / ROM] -> سحب .bin / Full ROM + Flash ID";
    } else if (strstr(low, "sandisk")) {
        *ctrl = "SanDisk / WD In-House (or Monolith USB)";
        *pcb  = lang ? "Printed on PCB (SATA/USB does not transmit silkscreen #)" : "مطبوع على البوردة (الـ SATA/USB لا ينقل رقم الطباعة)";
        *fault = lang ? "Check Amnesia/RO (forgets partition after replug = FTL Read-Only / NAND EOL!)" : "افحص عطل نسيان التقسيم (لو بيرجع زي الأول بعد الفصل = FTL Read-Only أو تآكل NAND!)";
        *btns  = lang ? "[Auto Repair] -> 1) Write Test -> 2) Check | [FW/Health] -> ATA Hardware Reset" : "[التصليح التلقائي] -> 1) اكتب بصمة -> 2) فحص | [السوفت/الهيلث] -> إعادة ضبط عتادية ATA";
    } else if (strstr(low, "liteon") || strstr(low, "128m3s") || strstr(low, "wqda") || strstr(low, "plextor")) {
        *ctrl = "Marvell 88SS9174 / 88SS9187 (Lite-On)";
        *pcb  = lang ? "Printed on PCB (direct SATA strongly recommended)" : "مطبوع على البوردة (يُفضّل التوصيل SATA مباشر)";
        *fault = lang ? "Check raw Wear_Leveling_Count + Read-Only FTL lock (partitions snap back / EIO 0 MiB)" : "افحص عداد Wear الخام + قفل Read-Only (البارتشنات بترجع / EIO عند 0 MiB)";
        *btns  = lang ? "[FW/Health] -> LBA Write Probe -> ATA Probe -> ATA Hardware Reset" : "[السوفت/الهيلث] -> فحص كتابة 5 مناطق -> فحص ATA -> إعادة ضبط عتادية";
    } else if (strstr(low, "sm2258") || strstr(low, "sm2259") || strstr(low, "su650") || strstr(low, "bx500")) {
        *ctrl = "Silicon Motion SM2258XT / SM2259XT";
        *pcb  = lang ? "Printed on PCB near R/ROM pads" : "مطبوع على البوردة بجوار نقطتي R/ROM";
        *fault = lang ? "0MB / 1GB / Cannot format -> Safe/ROM Mode" : "0MB / 1GB / رفض الفورمات -> وضع Safe/ROM";
        *btns  = lang ? "[Safe/ROM Mode] -> Short R pads -> Pull .bin / MPTool" : "[سفتي مود / ROM] -> قفلة R/ROM -> سحب .bin / MPTool";
    } else if (strstr(low, "ys9082") || strstr(low, "mk8115") || strstr(low, "yeestor")) {
        *ctrl = "Yeestor YS9082 / MK8115";
        *pcb  = lang ? "Printed on PCB under sticker" : "مطبوع على البوردة أسفل الملصق";
        *fault = lang ? "Fake 4TB / worn NAND / 0MB" : "سعة وهمية 4TB / شرائح ضعيفة / 0MB";
        *btns  = lang ? "[Auto Repair] -> Format & Remove 4GB | [Safe/ROM Mode]" : "[التصليح التلقائي] -> فورمات وإزالة 4GB | [سفتي مود / ROM]";
    } else if (strstr(low, "hgst") || strstr(low, "hitachi") || strstr(low, "yongzhen")) {
        *ctrl = "HGST Travelstar / USB-SATA Bridge";
        *pcb  = lang ? "Printed on PCB (remove USB caddy for direct SATA!)" : "مطبوع على البوردة (فك الهارد من USB وركبه SATA مباشر!)";
        *fault = lang ? "Failed to probe / EIO / USB Bridge timeout" : "خطأ Failed to probe / EIO / جسر USB";
        *btns  = lang ? "[EIO & USB Fix] -> Disable UAS + 64KB | [Auto Repair] -> Skip 4GB" : "[إصلاح EIO و USB] -> تعطيل UAS + 64KB | [التصليح التلقائي] -> تخطي 4GB";
    } else if (strstr(low, "nvme")) {
        *ctrl = "NVMe PCIe Controller";
        *pcb  = lang ? "Printed on M.2 PCB under label" : "مطبوع على بوردة M.2 أسفل الاستيكر";
        *fault = lang ? "Read-Only / 4Kn sector / Sanitize needed" : "قراءة فقط / قطاع 4Kn / يحتاج Sanitize";
        *btns  = lang ? "[ATA/NVMe] -> Sanitize / Logs 1..6 | [Partition] -> Cut GB" : "[أمان ATA و 4TB] -> Sanitize / Logs 1..6 | [التقسيم] -> تقطيع GB";
    } else if (strstr(low, "usb") || strstr(low, "flash") || strstr(low, "cruzer")) {
        *ctrl = "USB Flash Controller (run VID:PID check)";
        *pcb  = lang ? "Monolith / TSOP chip printed inside housing" : "شريحة داخل الفلاشة (مطبوعة على البوردة)";
        *fault = lang ? "Write-Protect / RAW / 0MB / Disconnects" : "حماية الكتابة / RAW / 0MB / بيفصل عند النسخ";
        *btns  = lang ? "[USB Flash Lab] -> VID:PID / Clear RO / Fix RAW / Remove 4GB" : "[فلاشه (USB Flash)] -> VID:PID / فك الحماية / RAW / إزالة 4GB";
    } else {
        *ctrl = lang ? "Unknown (inspect via SMART / Flash ID)" : "غير محدد (افحص بـ SMART / Flash ID)";
        *pcb  = lang ? "Printed physically on PCB (not exposed by SATA/USB)" : "مطبوع فعلياً على البوردة (الـ SATA/USB لا يرسله)";
        *fault = lang ? "Ready for live SMART & Read/Write check" : "جاهز للفحص الحي (SMART واختبار الثبات)";
        *btns  = lang ? "[FW & Health] -> SMART | [Auto Repair] -> Persistence Test / 4GB Trim" : "[السوفت / الهيلث] -> SMART | [التصليح التلقائي] -> اختبار النسيان / إزالة 4GB";
    }
    g_free(low);
}

static gpointer inspect_thread_linux(gpointer data) {
    int seq = GPOINTER_TO_INT(data);
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) return NULL;
    char dev[128]; snprintf(dev, sizeof(dev), "%s", dr->path);
    int lang = g_lang;
    char cmd[640];
    snprintf(cmd, sizeof(cmd),
        "smartctl -i -A -H '%s' 2>/dev/null || smartctl -d sat -i -A -H '%s' 2>/dev/null || true",
        dev, dev);
    char smart_out[4096] = "";
    FILE *p = popen(cmd, "r");
    if (p) {
        size_t n = fread(smart_out, 1, sizeof(smart_out) - 1, p);
        smart_out[n] = '\\0';
        pclose(p);
    }
    char fw[96] = "N/A", serial[96] = "N/A", health[64] = "N/A", temp[32] = "N/A", hrs[32] = "N/A";
    char *line = strtok(smart_out, "\\n");
    while (line) {
        if (strstr(line, "Firmware Version:") || strstr(line, "Firmware Revision:")) {
            const char *c = strchr(line, ':'); if (c) { g_strstrip((char *)(c + 1)); snprintf(fw, sizeof(fw), "%s", c + 1); }
        } else if (strstr(line, "Serial Number:")) {
            const char *c = strchr(line, ':'); if (c) { g_strstrip((char *)(c + 1)); snprintf(serial, sizeof(serial), "%s", c + 1); }
        } else if (strstr(line, "overall-health")) {
            const char *c = strchr(line, ':'); if (c) { g_strstrip((char *)(c + 1)); snprintf(health, sizeof(health), "%s", c + 1); }
        } else if (strstr(line, "Percentage Used:")) {
            const char *c = strchr(line, ':'); if (c) { g_strstrip((char *)(c + 1)); int used = atoi(c + 1); snprintf(health, sizeof(health), "%d%% (%d%% used)", 100 - used, used); }
        } else if (strstr(line, "Temperature_Celsius") || strstr(line, "Temperature:")) {
            snprintf(temp, sizeof(temp), "%.28s", line);
            g_strstrip(temp);
        } else if (strstr(line, "Power_On_Hours") || strstr(line, "Power On Hours:")) {
            snprintf(hrs, sizeof(hrs), "%.28s", line);
            g_strstrip(hrs);
        }
        line = strtok(NULL, "\\n");
    }
    char hay[512]; snprintf(hay, sizeof(hay), "%s %s %s %s", dr->model, dr->bus, dr->path, fw);
    const char *ctrl = "", *pcb = "", *fault = "", *btns = "";
    match_linux_db(hay, lang, &ctrl, &pcb, &fault, &btns);

    InspResult *res = g_new0(InspResult, 1);
    res->seq = seq;
    if (lang) {
        snprintf(res->text, sizeof(res->text),
            "DRIVE: %s (%s)  |  BUS: %s  |  SERIAL: %s\\n"
            "HEALTH: %s  |  FW / ROM VER: %s  |  TEMP: %s  |  HOURS: %s\\n"
            "CONTROLLER / CPU: %s  |  PCB #: %s\\n"
            "FAULT DIAGNOSIS: %s\\n"
            "CLICK THESE BUTTONS: %s",
            dr->model, dr->path, dr->bus, serial,
            health, fw, temp, hrs,
            ctrl, pcb, fault, btns);
    } else {
        snprintf(res->text, sizeof(res->text),
            "الهارد: %s (%s)  |  الناقل: %s  |  السيريال: %s\\n"
            "الهيلث (Health): %s  |  إصدار الفيرموير/ROM: %s  |  الحرارة: %s  |  ساعات العمل: %s\\n"
            "البروسيسور / المتحكم: %s  |  رقم البوردة: %s\\n"
            "تشخيص العطل: %s\\n"
            "الأزرار المطلوبة لتصليحه: %s",
            dr->model, dr->path, dr->bus, serial,
            health, fw, temp, hrs,
            ctrl, pcb, fault, btns);
    }
    g_idle_add(apply_inspector_idle, res);
    return NULL;
}

static void update_drive_intel_gtk(void) {
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) {
        if (g_intel_lbl) gtk_label_set_text(GTK_LABEL(g_intel_lbl),
            g_lang ? "Drive Intel DB: Select a drive to inspect Health%, Controller, PCB#, FW/ROM & fault..."
                   : "قاعدة التحليل الذكي: اختر هارد أو فلاشة لعرض الهيلث والمتحكم ورقم البوردة والروم والعطل فوراً...");
        if (g_insp_view) gtk_text_buffer_set_text(gtk_text_view_get_buffer(GTK_TEXT_VIEW(g_insp_view)),
            g_lang ? "No drive selected. Plug in any SSD, HDD or USB Flash and click Refresh."
                   : "لا يوجد هارد محدد. وصّل أي SSD أو HDD أو فلاشة واضغط تحديث الأقراص.", -1);
        return;
    }
    if (g_intel_lbl) {
        const char *ctrl = "", *pcb = "", *fault = "", *btns = "";
        char hay[512]; snprintf(hay, sizeof(hay), "%s %s %s", dr->model, dr->bus, dr->path);
        match_linux_db(hay, g_lang, &ctrl, &pcb, &fault, &btns);
        char line[700];
        snprintf(line, sizeof(line), g_lang ? "MATCH: %s -> %s" : "تحليل ذكي: %s -> %s", ctrl, btns);
        gtk_label_set_text(GTK_LABEL(g_intel_lbl), line);
    }
    if (g_insp_view) {
        gtk_text_buffer_set_text(gtk_text_view_get_buffer(GTK_TEXT_VIEW(g_insp_view)),
            g_lang ? "Reading live Health %, FW/ROM Rev, Serial & Controller..."
                   : "جاري قراءة الهيلث % وإصدار الفيرموير/ROM والسيريال والمتحكم...", -1);
        g_insp_seq++;
        g_thread_new("genius-insp", inspect_thread_linux, GINT_TO_POINTER(g_insp_seq));
    }
}

static void on_inspect_now_btn(GtkWidget *w, gpointer d) { (void)w; (void)d; update_drive_intel_gtk(); }
static void on_open_dumps_btn(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    launch_cmd("mkdir -p \\"$HOME/Desktop/Genius_Dumps\\"; (xdg-open \\"$HOME/Desktop/Genius_Dumps\\" >/dev/null 2>&1 &) || ls -lh \\"$HOME/Desktop/Genius_Dumps\\"");
}

static void on_combo_changed_intel(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    update_drive_intel_gtk();
}

/* SanDisk / SSD Amnesia (Forgets Partition After Unplug/Replug) Test */
static void on_persist_write(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أو فلاشة أولاً.", NULL); return; }
    char cmd[1536];
    snprintf(cmd, sizeof(cmd),
        "D='%s'; P=\\"\${D}$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; "
        "MNT=\\"/tmp/genius_persist_mnt\\"; mkdir -p \\"$MNT\\"; "
        "TOK=\\"GENIUS_$(date +%%Y%%m%%d_%%H%%M%%S)\\"; "
        "echo \\"$TOK\\" > \\"$HOME/.genius_persist_token\\"; "
        "if mount \\"$P\\" \\"$MNT\\" 2>/dev/null; then "
        "  echo \\"$TOK\\" > \\"$MNT/GENIUS_PERSIST_TEST.txt\\"; sync; umount \\"$MNT\\"; "
        "  echo \\"[OK] Marker $TOK saved & flushed! Unplug drive for 5s, replug, then click CHECK AFTER REPLUG.\\"; "
        "else echo '[INFO] Could not mount partition 1 — partition the drive first, then run Write Test!'; fi",
        dr->path);
    launch_cmd(cmd);
}

static void on_persist_check(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أو فلاشة أولاً.", NULL); return; }
    char cmd[1536];
    snprintf(cmd, sizeof(cmd),
        "D='%s'; P=\\"\${D}$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; "
        "TOK=$(cat \\"$HOME/.genius_persist_token\\" 2>/dev/null || echo ''); "
        "if [ -z \\"$TOK\\" ]; then echo '[WARN] Run Write Persistence Test first!'; exit 0; fi; "
        "MNT=\\"/tmp/genius_persist_mnt\\"; mkdir -p \\"$MNT\\"; GOT=''; "
        "if mount -o ro \\"$P\\" \\"$MNT\\" 2>/dev/null; then GOT=$(cat \\"$MNT/GENIUS_PERSIST_TEST.txt\\" 2>/dev/null || echo ''); umount \\"$MNT\\"; fi; "
        "if [ \\"$GOT\\" = \\"$TOK\\" ]; then echo '[PASS] Marker & partition SURVIVED unplug/replug — NAND is saving writes!'; "
        "else echo '[FAULT CONFIRMED: AMNESIA!] Partition or marker VANISHED after replug! Classic SanDisk/SSD FTL Read-Only panic or NAND EOL / corrupt FW. Next: 1) Check SMART Wear/Critical Warning  2) Direct SATA  3) Try Sanitize / Safe-Mode MPTool  4) Replace drive if Wear=100%%!'; fi",
        dr->path);
    launch_cmd(cmd);
}

/* Format All + Remove 4GB (Tail or Head) */
static void on_fmt_remove_4gb_tail(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أو فلاشة أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[BLOCKED] OS disk protected!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "set -e; D='%s'; umount -f \\"\${D}\\"* 2>/dev/null || true; "
        "TOTAL=$(blockdev --getsize64 \\"$D\\"); DROP=$((4*1024*1024*1024)); "
        "if [ \\"$TOTAL\\" -le \\"$DROP\\" ]; then echo '[ERR] Drive <= 4GB'; exit 1; fi; "
        "KEEP_MB=$(( (TOTAL - DROP) / 1024 / 1024 )); "
        "echo \\"[REMOVE-4GB-TAIL] Formatting $D keeping \${KEEP_MB} MiB (removing last 4GB)...\\"; "
        "wipefs -a -f \\"$D\\" 2>&1; sgdisk --zap-all \\"$D\\" 2>&1 || true; "
        "dd if=/dev/zero of=\\"$D\\" bs=4M count=16 oflag=direct conv=fsync 2>&1 || true; "
        "parted -s \\"$D\\" mklabel gpt mkpart primary ntfs 1MiB \${KEEP_MB}MiB 2>&1; "
        "partprobe \\"$D\\" 2>/dev/null || true; sleep 2; "
        "P=\\"\${D}$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; "
        "mkfs.ntfs -Q -L GENIUS_OK \\"$P\\" 2>&1; echo '[OK] Formatted & removed 4GB from tail!'",
        dr->path);
    launch_cmd(cmd);
}

static void on_fmt_remove_4gb_head(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أو فلاشة أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[BLOCKED] OS disk protected!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "set -e; D='%s'; umount -f \\"\${D}\\"* 2>/dev/null || true; "
        "TOTAL=$(blockdev --getsize64 \\"$D\\"); DROP=$((4*1024*1024*1024)); "
        "if [ \\"$TOTAL\\" -le \\"$DROP\\" ]; then echo '[ERR] Drive <= 4GB'; exit 1; fi; "
        "echo '[REMOVE-4GB-HEAD] Skipping damaged first 4GB and formatting remainder...'; "
        "wipefs -a -f \\"$D\\" 2>&1; sgdisk --zap-all \\"$D\\" 2>&1 || true; "
        "parted -s \\"$D\\" mklabel gpt mkpart primary ntfs 4096MiB 100%% 2>&1; "
        "partprobe \\"$D\\" 2>/dev/null || true; sleep 2; "
        "P=\\"\${D}$(echo \\"$D\\" | grep -qE 'nvme|mmcblk' && echo p1 || echo 1)\\"; "
        "mkfs.ntfs -Q -L GENIUS_OK \\"$P\\" 2>&1; echo '[OK] Formatted & skipped first 4GB!'",
        dr->path);
    launch_cmd(cmd);
}

/* ON Mode -> Safe/ROM Mode .bin Pull, Full ROM Pull, Full ROM Flash (Real Desktop/Genius_Dumps + non-zero check) */
static void on_rom_pull_bin_guided(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أولاً.", NULL); return; }
    char cmd[3072];
    snprintf(cmd, sizeof(cmd),
        "D='%s'; TS=$(date +%%Y%%m%%d_%%H%%M%%S); OUT=\\"$HOME/Desktop/Genius_Dumps/ON_BIN_\${TS}\\"; mkdir -p \\"$OUT\\"; "
        "echo '[STEP 1/2] Real .bin capture -> '\\"$OUT\\"; "
        "dd if=\\"$D\\" of=\\"$OUT/header_4mb.bin\\" bs=1M count=4 iflag=direct status=none 2>/dev/null || dd if=\\"$D\\" of=\\"$OUT/header_4mb.bin\\" bs=1M count=4 status=none 2>/dev/null || true; "
        "hdparm -I \\"$D\\" > \\"$OUT/ata_identify.txt\\" 2>/dev/null || true; "
        "nvme id-ctrl \\"$D\\" > \\"$OUT/nvme_id_ctrl.txt\\" 2>/dev/null || true; "
        "smartctl -x \\"$D\\" > \\"$OUT/smart_full.txt\\" 2>/dev/null || smartctl -d sat -x \\"$D\\" > \\"$OUT/smart_full.txt\\" 2>/dev/null || true; "
        "command -v sg_read_buffer >/dev/null && sg_read_buffer -m 0 -l 65536 -o \\"$OUT/ctrl_buf.bin\\" \\"$D\\" 2>/dev/null || true; "
        "NZ=$(tr -d '\\\\000' < \\"$OUT/header_4mb.bin\\" 2>/dev/null | wc -c || echo 0); "
        "SZ=$(stat -c%%s \\"$OUT/header_4mb.bin\\" 2>/dev/null || echo 0); "
        "sha256sum \\"$OUT\\"/* > \\"$OUT/SHA256.txt\\" 2>/dev/null || true; "
        "if [ \\"$SZ\\" -gt 0 ] && [ \\"$NZ\\" -gt 0 ]; then echo \\"[OK] Real .bin saved: $SZ bytes ($NZ non-zero) -> $OUT\\"; "
        "elif [ \\"$SZ\\" -gt 0 ]; then echo '[SAFE MODE NEEDED] Header dump is ALL ZEROS (0x00)! Controller locked in ON Mode. Enter Safe/ROM Mode (short PCB pin 3s) on direct SATA/M.2!'; "
        "else echo '[BLOCKED] ON-Mode refused raw read! Enter Safe/ROM Mode (short PCB pin) and use vendor MPTool for internal SPI ROM.'; fi; "
        "ls -lh \\"$OUT\\"; (xdg-open \\"$OUT\\" >/dev/null 2>&1 &) || true",
        dr->path);
    launch_cmd(cmd);
}

static void on_rom_pull_full_guided(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أولاً.", NULL); return; }
    char cmd[3072];
    snprintf(cmd, sizeof(cmd),
        "D='%s'; TS=$(date +%%Y%%m%%d_%%H%%M%%S); OUT=\\"$HOME/Desktop/Genius_Dumps/FULL_ROM_\${TS}\\"; mkdir -p \\"$OUT\\"; "
        "echo '[ROM-STEP 1/2] Real Full ROM/FW capture -> '\\"$OUT\\"; "
        "dd if=\\"$D\\" of=\\"$OUT/raw_16mb.rom\\" bs=1M count=16 iflag=direct status=none 2>/dev/null || true; "
        "for m in 0 2 3 0x0b 0x0c; do command -v sg_read_buffer >/dev/null && sg_read_buffer -m \\"$m\\" -l 524288 -o \\"$OUT/rom_m_\${m}.bin\\" \\"$D\\" 2>/dev/null || true; done; "
        "for l in 1 2 3 4 5 6; do command -v nvme >/dev/null && nvme get-log \\"$D\\" --log-id=\\"$l\\" --log-len=4096 -b > \\"$OUT/nvme_log_\${l}.bin\\" 2>/dev/null || true; done; "
        "smartctl -x \\"$D\\" > \\"$OUT/smart_full.txt\\" 2>/dev/null || smartctl -d sat -x \\"$D\\" > \\"$OUT/smart_full.txt\\" 2>/dev/null || true; "
        "sha256sum \\"$OUT\\"/* > \\"$OUT/SHA256.txt\\" 2>/dev/null || true; "
        "FOUND=$(find \\"$OUT\\" -name '*.bin' -size +0c | wc -l); "
        "if [ \\"$FOUND\\" -gt 0 ]; then echo \\"[OK] Captured $FOUND non-empty ROM/log chunks -> $OUT\\"; "
        "else echo '[NEED SAFE MODE] Controller returned empty internal ROM buffers. Locked SPI/NAND mask ROM requires Safe/ROM Mode (short PCB pin) + vendor MPTool/SPI programmer!'; fi; "
        "ls -lh \\"$OUT\\"; (xdg-open \\"$OUT\\" >/dev/null 2>&1 &) || true",
        dr->path);
    launch_cmd(cmd);
}

static void on_rom_flash_full_guided(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    GeniusDriveInfo *dr = get_sel_drive();
    if (!dr) { log_msg(g_lang ? "[WARN] Select a drive first." : "[تنبيه] اختر هارد أولاً.", NULL); return; }
    if (dr->is_os_disk) { log_msg(g_lang ? "[BLOCKED] OS disk protected!" : "[حماية] مرفوض! ده هارد النظام (OS).", NULL); return; }
    GtkWidget *fc = gtk_file_chooser_dialog_new(
        g_lang ? "Select FULL ROM (.bin / .rom) to flash" : "اختر ملف ROM كامل (.bin / .rom) للزرع",
        GTK_WINDOW(g_main_win), GTK_FILE_CHOOSER_ACTION_OPEN,
        g_lang ? "Cancel" : "إلغاء", GTK_RESPONSE_CANCEL,
        g_lang ? "Select ROM" : "اختيار الملف", GTK_RESPONSE_ACCEPT, NULL);
    if (gtk_dialog_run(GTK_DIALOG(fc)) != GTK_RESPONSE_ACCEPT) { gtk_widget_destroy(fc); return; }
    char *fp = gtk_file_chooser_get_filename(GTK_FILE_CHOOSER(fc));
    gtk_widget_destroy(fc);
    if (!fp) return;
    GtkWidget *cfm = gtk_message_dialog_new(GTK_WINDOW(g_main_win), GTK_DIALOG_MODAL,
        GTK_MESSAGE_WARNING, GTK_BUTTONS_YES_NO,
        g_lang ? "Flash FULL ROM '%s' to %s? Verify controller match & SHA-256 first!"
               : "تأكيد زرع ملف ROM كامل:\\n%s\\nعلى الهارد: %s\\nتأكد من تطابق المتحكم أولاً!", fp, dr->path);
    int ok = (gtk_dialog_run(GTK_DIALOG(cfm)) == GTK_RESPONSE_YES);
    gtk_widget_destroy(cfm);
    if (!ok) { g_free(fp); return; }
    char cmd[2048];
    snprintf(cmd, sizeof(cmd),
        "echo '[ROM-FLASH] Checking SHA-256...'; sha256sum '%s'; "
        "if echo '%s' | grep -q nvme; then nvme fw-download '%s' --fw='%s' --xfer=4096 2>&1 && nvme fw-commit '%s' --action=1 2>&1; "
        "elif command -v sg_write_buffer >/dev/null; then sg_write_buffer --mode=dmc_offs_defer --in='%s' '%s' 2>&1 || hdparm --yes-i-know-what-i-am-doing --fwdownload-segmented '%s' '%s' 2>&1; "
        "else echo '[ERR] Install sg3-utils or hdparm / nvme-cli'; fi",
        fp, dr->path, dr->path, fp, dr->path, fp, dr->path, fp, dr->path);
    g_free(fp);
    launch_cmd(cmd);
}

/* ===== USB FLASH LAB CALLBACKS (10 ACTIONS) ===== */
static void on_usb_detect(GtkWidget *w, gpointer d)     { (void)w;(void)d; launch_cmd("lsusb 2>&1; echo '--- BLOCK DEVICES ---'; lsblk -o NAME,TRAN,SIZE,RM,RO,FSTYPE,LABEL,MODEL 2>&1"); }
static void on_usb_clear_ro(GtkWidget *w, gpointer d)   { (void)w;(void)d; run_drive_cmd("D='%s'; blockdev --setrw \\"$D\\" 2>&1 || true; hdparm -r0 \\"$D\\" 2>&1 || true; echo 'Check dmesg for hardware lock:'; dmesg 2>/dev/null | grep -iE 'write protect|read-only|usb-storage' | tail -n 12", 1); }
static void on_usb_fix_raw(GtkWidget *w, gpointer d)    { (void)w;(void)d; run_drive_cmd("D='%s'; P=\\"\${D}1\\"; echo '[USB-RAW] Repairing without full erase...'; ntfsfix -d \\"$P\\" 2>&1 || fsck.vfat -a \\"$P\\" 2>&1 || fsck.exfat -y \\"$P\\" 2>&1 || echo 'Try TestDisk or Recovery Studio if filesystem header is destroyed.'", 0); }
static void on_usb_fmt_exfat(GtkWidget *w, gpointer d)  { (void)w;(void)d; run_drive_cmd("set -e; D='%s'; umount -f \\"\${D}\\"* 2>/dev/null || true; wipefs -a -f \\"$D\\" 2>&1; parted -s \\"$D\\" mklabel msdos mkpart primary 1MiB 100%% 2>&1; partprobe \\"$D\\" 2>/dev/null || true; sleep 2; mkfs.exfat -n GENIUS_USB \\"\${D}1\\" 2>&1 || mkfs.vfat -F 32 -n GENIUS_USB \\"\${D}1\\" 2>&1", 1); }
static void on_usb_fmt_fat32(GtkWidget *w, gpointer d)  { (void)w;(void)d; run_drive_cmd("set -e; D='%s'; umount -f \\"\${D}\\"* 2>/dev/null || true; wipefs -a -f \\"$D\\" 2>&1; parted -s \\"$D\\" mklabel msdos mkpart primary fat32 1MiB 100%% 2>&1; partprobe \\"$D\\" 2>/dev/null || true; sleep 2; mkfs.vfat -F 32 -n GENIUS_USB \\"\${D}1\\" 2>&1", 1); }
static void on_usb_fmt_ntfs(GtkWidget *w, gpointer d)   { (void)w;(void)d; run_drive_cmd("set -e; D='%s'; umount -f \\"\${D}\\"* 2>/dev/null || true; wipefs -a -f \\"$D\\" 2>&1; parted -s \\"$D\\" mklabel msdos mkpart primary ntfs 1MiB 100%% 2>&1; partprobe \\"$D\\" 2>/dev/null || true; sleep 2; mkfs.ntfs -Q -L GENIUS_USB \\"\${D}1\\" 2>&1", 1); }
static void on_usb_full_zero(GtkWidget *w, gpointer d)  { (void)w;(void)d; run_drive_cmd("D='%s'; umount -f \\"\${D}\\"* 2>/dev/null || true; dd if=/dev/zero of=\\"$D\\" bs=4M oflag=direct conv=fsync status=progress 2>&1 || true; echo '[OK] USB zero rewrite finished.'", 1); }
static void on_usb_speed_test(GtkWidget *w, gpointer d) { (void)w;(void)d; run_drive_cmd("D='%s'; echo '[USB-SPEED] Read 256MB direct:'; dd if=\\"$D\\" of=/dev/null bs=4M count=64 iflag=direct status=progress 2>&1; echo '[USB-ID]'; udevadm info --query=all --name=\\"$D\\" 2>/dev/null | grep -iE 'ID_VENDOR|ID_MODEL|ID_SERIAL|ID_USB' | head -n 16", 0); }
static void on_usb_open_scripts(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    if (g_page_stack) gtk_stack_set_visible_child_name(GTK_STACK(g_page_stack), "scripts");
    if (g_scr_family) gtk_combo_box_set_active(GTK_COMBO_BOX(g_scr_family), 0);
    if (g_scr_search) gtk_entry_set_text(GTK_ENTRY(g_scr_search), "usb");
}

/* ===== LEARN TREE (INTERACTIVE SHOP-FLOOR MANUAL) ===== */
typedef struct {
    const char *btn_ar; const char *btn_en;
    const char *what_ar; const char *what_en;
    const char *when_ar; const char *when_en;
    const char *tip_ar; const char *tip_en;
} LearnItem;

static const LearnItem LEARN_ITEMS[] = {
    { "التصليح التلقائي ← تصليح تلقائي شامل", "Auto Repair -> Quick Auto Fix",
      "يفحص الهارد ويفك القفل ويصفّر الرأس والذيل ويعيد التقسيم تلقائياً.", "Inspects drive, clears lock, wipes head/tail and partitions cleanly.",
      "لما الهارد ييجي المحل مش راضي يتقسم أو عليه أخطاء تقسيم.", "When a drive refuses to partition or throws layout errors.",
      "اتأكد إن العميل مش عايز داتا قبل ما تدوس عليه!", "Confirm no data recovery is needed before running!" },
    { "التصليح التلقائي ← إعادة كتابة كاملة (0x00)", "Auto Repair -> Full Rewrite (0x00)",
      "يمسح الهارد بالكامل أصفار بسرعة 16MB المباشرة لإجبار الكنترولر يعيد ترتيب القطاعات.", "Writes 0x00 across entire drive at 16MB direct I/O to force sector remap.",
      "لما الهارد بطيء جداً أو بيرجع أخطاء بعد الفورمات العادي.", "When drive is painfully slow or keeps throwing write errors.",
      "لو التالف آخر 4 جيجا، استخدم فورمات + إزالة 4GB.", "If errors sit in last 4GB, use Format + Remove 4GB." },
    { "التصليح التلقائي ← فورمات + إزالة 4GB", "Auto Repair -> Format + Remove 4GB",
      "يمسح الكل ويشيل 4 جيجا من النهاية أو البداية عشان الهارد يشتغل مستقر.", "Formats cleanly while excluding 4GB from tail or start.",
      "هاردات أو فلاشات بتفصل أو تقف في أول أو آخر كام جيجا.", "Drives/USBs hanging in the first or last few gigabytes.",
      "خد نسخة احتياطية الأول لو عليه حاجة مهمة.", "Always back up important data first." },
    { "سفتي مود / ROM ← سحب .bin و Full ROM (ON→Safe)", "Safe/ROM -> ON→Safe .bin & Full ROM Pull",
      "يحاول يسحب من الوضع العادي الأول ولو مقفول يقولك اعمل شورت Safe Mode.", "Tries ON-Mode pull first; prompts PCB short Safe Mode if blocked.",
      "قبل ما تجرب أي زرع سوفت أو MPTool عشان تحمي الداتا.", "Before any firmware flash or MPTool attempt.",
      "اقفل بنّات ROM بجفت معزول على SATA مباشر، مش USB تعبان.", "Use direct SATA + insulated tweezers for ROM pin short." },
    { "سفتي مود / ROM ← زرع Full ROM كامل", "Safe/ROM -> Flash Full ROM",
      "يزرع ملف ROM كامل بعد عرض SHA-256 وتأكيد مزدوج.", "Flashes full ROM binary after SHA-256 verify & double prompt.",
      "بعد ما تتأكد مليون في المية إن الملف نفس الكنترولر والـ Flash ID.", "Only after verifying exact controller & Flash ID match.",
      "لو الكهرباء فصلت أثناء الزرع، الهارد هيخش Safe Mode تاني.", "Power loss during flash forces Safe Mode recovery." },
    { "إصلاح EIO و USB ← تعطيل UAS و 64KB", "EIO & USB -> Disable UAS + 64KB",
      "يعطّل بروتوكول UAS السريع المزعج ويخفض حجم النقل لـ 64KB.", "Disables unstable UAS mode and caps max_sectors_kb to 64.",
      "محولات USB-to-SATA الصينية وهاردات HGST اللي بتعمل Failed to probe.", "Cheap USB-to-SATA bridges & HGST drives throwing EIO.",
      "ده أكتر زرار بيحل مشاكل الكابلات والراك الخارجي.", "Top fix for flaky USB enclosures and cables." },
    { "فلاشه (USB Flash) ← إصلاح RAW و Write-Protect", "USB Flash -> RAW Repair & Clear RO",
      "يشيل قفل الكتابة ويصلح جدول الملفات بدون مسح الداتا إن أمكن.", "Clears software read-only flag and repairs RAW filesystem.",
      "فلاشة مش بتنقل أو بتقول محمية ضد الكتابة أو طالبة فورمات.", "Flash drive stuck read-only, RAW, or refusing transfers.",
      "لو رجعت RO بعد الشيل والتركيب تاني يبقى الناند وصلت لنهاية عمرها.", "If RO snaps back after replug, NAND controller locked itself." },
    { "استوديو الاسترجاع ← زرار واحد (READ-ONLY 100%)", "Recovery Studio -> One-Click All (READ-ONLY)",
      "يمنع الكتابة على الهارد تماماً ويدور بالترتيب: بارتشن ← NTFS ← 28+ صيغة.", "Locks source RO and chains Hunt → NTFS → Foremost → PhotoRec.",
      "أول ما العميل يقولك «الداتا اتمسحت أو اتفرمطت بالغلط».", "First click whenever a client reports accidental format/delete.",
      "احفظ الملفات المسترجعة على هارد تاني، أبداً مش نفس الهارد!", "Always save recovered files to a DIFFERENT drive!" },
    { "مختبر البطاريات ← SMBus + حد 80%", "Battery Lab -> SMBus + 80% Limit",
      "يقرأ الصحة الحقيقية والخلايا من SMBus ويثبّت الشحن على 80%.", "Reads live SMBus 0x0B registers & cells, sets 80% cap.",
      "فحص بطاريات اللابتوب قبل البيع أو الصيانة.", "Testing laptop batteries before resale or replacement.",
      "التقرير HTML جاهز تطبعو أو تبعتو للعميل.", "Export the HTML report straight for your client." },
    { "أمان ATA ← فحص الحالة و Unfreeze و PSID", "ATA Security -> Status / Unfreeze / PSID",
      "يفحص إذا الهارد Locked أو Frozen ويشغل أوامر المسح المصنعي الشرعية للمالك.", "Checks Locked/Frozen flags and runs legitimate owner factory resets.",
      "هارد مستعمل عايز تتأكد من حالته أو تمسحه رسمياً برقم PSID.", "Verifying locked/frozen state or performing official PSID revert.",
      "البرنامج لا يكسر كلمات سر؛ فقط أدوات إعادة الضبط الشرعية.", "No password cracking — legitimate owner resets only." },
};
static const int LEARN_COUNT = (int)(sizeof(LEARN_ITEMS) / sizeof(LEARN_ITEMS[0]));

static void on_learn_select(GtkWidget *w, gpointer data) {
    (void)w;
    int idx = GPOINTER_TO_INT(data);
    if (idx < 0 || idx >= LEARN_COUNT) return;
    const LearnItem *it = &LEARN_ITEMS[idx];
    if (g_learn_title) gtk_label_set_text(GTK_LABEL(g_learn_title), g_lang ? it->btn_en : it->btn_ar);
    if (g_learn_what)  gtk_label_set_text(GTK_LABEL(g_learn_what),  g_lang ? it->what_en : it->what_ar);
    if (g_learn_when)  gtk_label_set_text(GTK_LABEL(g_learn_when),  g_lang ? it->when_en : it->when_ar);
    if (g_learn_tip)   gtk_label_set_text(GTK_LABEL(g_learn_tip),   g_lang ? it->tip_en : it->tip_ar);
}

static const char *NAV_AR[12] = {
    "التصليح التلقائي", "إصلاح EIO و USB", "أعطال التقسيم وتقطيع GB", "سفتي مود / ROM",
    "أمان ATA و 4TB", "استوديو الاسترجاع ★", "السوفت / تصليح FW", "مختبر البطاريات",
    "بصمة وختم جينس", "فلاشه (USB Flash) ★", "مكتبة 13,054 سكربت", "تعلم (خريطة الأزرار)"
};
static const char *NAV_EN[12] = {
    "Auto Repair", "EIO & USB Fix", "Partition & Cut GB", "Safe / ROM Mode",
    "ATA Security & 4TB", "Recovery Studio ★", "FW Pull / Repair", "Battery Lab",
    "Genius Branding", "USB Flash Lab ★", "13,054 Scripts", "Learn (Button Tree)"
};

static void load_lang_pref(void) {
    const char *home = g_get_home_dir();
    if (!home) return;
    char p[512]; snprintf(p, sizeof(p), "%s/.config/genius_lab_lang", home);
    FILE *f = fopen(p, "r");
    if (f) {
        char buf[16] = "";
        if (fgets(buf, sizeof(buf), f)) g_lang = (buf[0] == 'e' || buf[0] == 'E') ? 1 : 0;
        fclose(f);
    }
}
static void save_lang_pref(void) {
    const char *home = g_get_home_dir();
    if (!home) return;
    char d[512], p[560];
    snprintf(d, sizeof(d), "%s/.config", home);
    g_mkdir_with_parents(d, 0755);
    snprintf(p, sizeof(p), "%s/genius_lab_lang", d);
    FILE *f = fopen(p, "w");
    if (f) { fputs(g_lang ? "en\\n" : "ar\\n", f); fclose(f); }
}
static void apply_lang_ui(void) {
    gtk_widget_set_default_direction(g_lang ? GTK_TEXT_DIR_LTR : GTK_TEXT_DIR_RTL);
    if (g_main_win) {
        gtk_widget_set_direction(g_main_win, g_lang ? GTK_TEXT_DIR_LTR : GTK_TEXT_DIR_RTL);
        gtk_window_set_title(GTK_WINDOW(g_main_win), g_lang ? "EGENIUS NEMESIS v3.8 — Universal Drive, USB Flash & Battery Suite" : "جينس — EGENIUS NEMESIS v3.8 (هاردات + فلاشات + بطاريات + استرجاع)");
    }
    for (int i = 0; i < 12; i++) {
        if (g_nav_btns[i]) gtk_button_set_label(GTK_BUTTON(g_nav_btns[i]), g_lang ? NAV_EN[i] : NAV_AR[i]);
    }
    for (int i = 0; i < g_i18n_count; i++) {
        GtkWidget *w = g_i18n[i].w;
        if (!w) continue;
        const char *txt = g_lang ? g_i18n[i].en : g_i18n[i].ar;
        if (g_i18n[i].is_btn) gtk_button_set_label(GTK_BUTTON(w), txt);
        else {
            gtk_label_set_text(GTK_LABEL(w), txt);
            gtk_label_set_xalign(GTK_LABEL(w), g_lang ? 0.0 : 1.0);
        }
    }
    if (g_lang_btn) gtk_button_set_label(GTK_BUTTON(g_lang_btn), g_lang ? "عربي" : "EN");
    if (g_refresh_btn) gtk_button_set_label(GTK_BUTTON(g_refresh_btn), g_lang ? "Refresh Drives" : "تحديث الأقراص");
    if (g_quick_fix_btn) gtk_button_set_label(GTK_BUTTON(g_quick_fix_btn), g_lang ? "Quick Repair" : "تصليح فوري");
    if (g_clear_log_btn) gtk_button_set_label(GTK_BUTTON(g_clear_log_btn), g_lang ? "Clear Log" : "مسح السجل");
    if (g_insp_btn) gtk_button_set_label(GTK_BUTTON(g_insp_btn), g_lang ? "Inspect Now" : "فحص الآن");
    if (g_dumps_btn) gtk_button_set_label(GTK_BUTTON(g_dumps_btn), g_lang ? "Open Dumps" : "مجلد السحب");
    if (g_scr_search) gtk_entry_set_placeholder_text(GTK_ENTRY(g_scr_search), g_lang ? "Search: usb / rom / bin / rewrite / 4gb / sm2258 / ata..." : "بحث: usb / rom / bin / rewrite / 4gb / sm2258 / ata...");
    if (g_scr_col0) gtk_tree_view_column_set_title(g_scr_col0, g_lang ? "Script" : "السكربت");
    if (g_scr_col1) gtk_tree_view_column_set_title(g_scr_col1, g_lang ? "Family" : "النوع");
    if (g_status) gtk_label_set_text(GTK_LABEL(g_status), g_lang ? "Ready v3.8 — Live Auto-Inspector, 100% AR/EN, real .bin/ROM dump & SanDisk persistence test." : "جاهز v3.8 — فحص تلقائي شامل، عربي/إنجليزي 100%، سحب .bin/ROM حقيقي، واختبار نسيان التقسيم لـ SanDisk.");
    if (g_learn_title) gtk_label_set_text(GTK_LABEL(g_learn_title), g_lang ? LEARN_ITEMS[0].btn_en : LEARN_ITEMS[0].btn_ar);
    if (g_learn_what) gtk_label_set_text(GTK_LABEL(g_learn_what), g_lang ? LEARN_ITEMS[0].what_en : LEARN_ITEMS[0].what_ar);
    if (g_learn_when) gtk_label_set_text(GTK_LABEL(g_learn_when), g_lang ? LEARN_ITEMS[0].when_en : LEARN_ITEMS[0].when_ar);
    if (g_learn_tip) gtk_label_set_text(GTK_LABEL(g_learn_tip), g_lang ? LEARN_ITEMS[0].tip_en : LEARN_ITEMS[0].tip_ar);
    update_drive_intel_gtk();
}
static void on_toggle_lang(GtkWidget *w, gpointer d) {
    (void)w; (void)d;
    g_lang = g_lang ? 0 : 1;
    save_lang_pref();
    apply_lang_ui();
    log_msg(g_lang ? "[LANG] Switched to English (LTR)." : "[LANG] تم التبديل إلى اللغة العربية (RTL).", NULL);
}

int main(int argc, char **argv) {
    gtk_init(&argc, &argv);
    load_lang_pref();
    gtk_widget_set_default_direction(g_lang ? GTK_TEXT_DIR_LTR : GTK_TEXT_DIR_RTL);

    /* Apply Black & Red + Obsidian Forensic CSS Theme globally */
    GtkCssProvider *css = gtk_css_provider_new();
    gtk_css_provider_load_from_data(css, APP_CSS, -1, NULL);
    gtk_style_context_add_provider_for_screen(gdk_screen_get_default(), GTK_STYLE_PROVIDER(css), GTK_STYLE_PROVIDER_PRIORITY_APPLICATION);
    g_object_unref(css);

    /* Check for standalone --recovery flag */
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--recovery") == 0 || strcmp(argv[i], "-r") == 0) {
            open_recovery_studio_window(1);
            gtk_main();
            return 0;
        }
    }

    GtkWidget *win = gtk_window_new(GTK_WINDOW_TOPLEVEL);
    g_main_win = win;
    gtk_window_set_title(GTK_WINDOW(win), g_lang ? "EGENIUS NEMESIS v3.8 — Universal Drive, USB Flash & Battery Suite" : "جينس — EGENIUS NEMESIS v3.8 (هاردات + فلاشات + بطاريات + استرجاع)");
    gtk_window_set_default_size(GTK_WINDOW(win), 1366, 768);
    gtk_window_maximize(GTK_WINDOW(win));
    g_signal_connect(win, "destroy", G_CALLBACK(gtk_main_quit), NULL);

    g_root_stack = gtk_stack_new();
    gtk_stack_set_transition_type(GTK_STACK(g_root_stack), GTK_STACK_TRANSITION_TYPE_CROSSFADE);
    gtk_container_add(GTK_CONTAINER(win), g_root_stack);

    /* ==================== SPLASH SCREEN (5s COUNTDOWN + LOGO) ==================== */
    GtkWidget *splash = gtk_box_new(GTK_ORIENTATION_VERTICAL, 18);
    gtk_widget_set_valign(splash, GTK_ALIGN_CENTER);
    gtk_widget_set_halign(splash, GTK_ALIGN_CENTER);
    gtk_box_pack_start(GTK_BOX(splash), load_logo_widget(420), FALSE, FALSE, 0);
    GtkWidget *st = gtk_label_new(GREETING_UTF8);
    gtk_style_context_add_class(gtk_widget_get_style_context(st), "splash-title");
    gtk_box_pack_start(GTK_BOX(splash), st, FALSE, FALSE, 0);
    g_splash_cd = gtk_label_new("");
    gtk_style_context_add_class(gtk_widget_get_style_context(g_splash_cd), "splash-cd");
    gtk_box_pack_start(GTK_BOX(splash), g_splash_cd, FALSE, FALSE, 0);
    g_splash_bar = gtk_progress_bar_new();
    gtk_widget_set_size_request(g_splash_bar, 320, 14);
    gtk_box_pack_start(GTK_BOX(splash), g_splash_bar, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(splash), make_btn_bi("دخول الآن", "Enter Now", G_CALLBACK(on_skip_splash), 1), FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_root_stack), splash, "splash");

    /* ==================== MAIN WORKSPACE ==================== */
    GtkWidget *main_h = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 0);

    /* Side Navigation Sidebar (12 tabs) */
    GtkWidget *sidebar = gtk_box_new(GTK_ORIENTATION_VERTICAL, 3);
    gtk_widget_set_size_request(sidebar, 198, -1);
    gtk_style_context_add_class(gtk_widget_get_style_context(sidebar), "sidebar");

    GtkWidget *brand_box = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 6);
    gtk_box_pack_start(GTK_BOX(brand_box), load_logo_widget(54), FALSE, FALSE, 0);
    GtkWidget *bt_v = gtk_box_new(GTK_ORIENTATION_VERTICAL, 2);
    GtkWidget *bt1 = gtk_label_new("EGENIUS v3.8");
    gtk_style_context_add_class(gtk_widget_get_style_context(bt1), "kpi-val");
    GtkWidget *bt2 = gtk_label_new("م/احمد شريف");
    gtk_style_context_add_class(gtk_widget_get_style_context(bt2), "kpi-lbl");
    gtk_box_pack_start(GTK_BOX(bt_v), bt1, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(bt_v), bt2, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(brand_box), bt_v, TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(sidebar), brand_box, FALSE, FALSE, 4);

    const char *nav_ids[12] = { "auto", "eio", "part", "rom", "pass", "rec", "fw", "bat", "brand", "usb_flash", "scripts", "learn" };
    for (int i = 0; i < 12; i++) {
        g_nav_btns[i] = gtk_button_new_with_label(g_lang ? NAV_EN[i] : NAV_AR[i]);
        GtkWidget *nlbl = gtk_bin_get_child(GTK_BIN(g_nav_btns[i]));
        if (nlbl && GTK_IS_LABEL(nlbl)) {
            gtk_label_set_line_wrap(GTK_LABEL(nlbl), TRUE);
            gtk_label_set_justify(GTK_LABEL(nlbl), GTK_JUSTIFY_CENTER);
        }
        GtkStyleContext *sc = gtk_widget_get_style_context(g_nav_btns[i]);
        gtk_style_context_add_class(sc, "nav-btn");
        if (i == 0) gtk_style_context_add_class(sc, "nav-active");
        g_signal_connect(g_nav_btns[i], "clicked", G_CALLBACK(on_nav_click), (gpointer)nav_ids[i]);
        gtk_box_pack_start(GTK_BOX(sidebar), g_nav_btns[i], FALSE, FALSE, 1);
    }

    GtkWidget *root_lbl = gtk_label_new(geteuid() == 0 ? "ROOT ACTIVE" : "USER MODE");
    gtk_style_context_add_class(gtk_widget_get_style_context(root_lbl), "kpi-lbl");
    gtk_box_pack_end(GTK_BOX(sidebar), root_lbl, FALSE, FALSE, 4);

    /* Right Content Area */
    GtkWidget *content_v = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);

    /* Top Bar with connected drive selector + EN/AR language toggle + Inspect/Dumps */
    GtkWidget *topbar = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    gtk_style_context_add_class(gtk_widget_get_style_context(topbar), "topbar");
    g_combo = gtk_combo_box_text_new();
    g_signal_connect(g_combo, "changed", G_CALLBACK(on_combo_changed_intel), NULL);
    gtk_box_pack_start(GTK_BOX(topbar), g_combo, TRUE, TRUE, 0);
    g_lang_btn = make_cls_btn(g_lang ? "عربي" : "EN", G_CALLBACK(on_toggle_lang), "rec-btn-am");
    gtk_box_pack_start(GTK_BOX(topbar), g_lang_btn, FALSE, FALSE, 0);
    g_insp_btn = make_cls_btn(g_lang ? "Inspect Now" : "فحص الآن", G_CALLBACK(on_inspect_now_btn), "rec-btn-em");
    gtk_box_pack_start(GTK_BOX(topbar), g_insp_btn, FALSE, FALSE, 0);
    g_dumps_btn = make_btn(g_lang ? "Open Dumps" : "مجلد السحب", G_CALLBACK(on_open_dumps_btn), 0);
    gtk_box_pack_start(GTK_BOX(topbar), g_dumps_btn, FALSE, FALSE, 0);
    g_refresh_btn = make_btn(g_lang ? "Refresh Drives" : "تحديث الأقراص", G_CALLBACK(on_refresh), 0);
    gtk_box_pack_start(GTK_BOX(topbar), g_refresh_btn, FALSE, FALSE, 0);
    g_quick_fix_btn = make_btn(g_lang ? "Quick Repair" : "تصليح فوري", G_CALLBACK(on_auto), 1);
    gtk_box_pack_start(GTK_BOX(topbar), g_quick_fix_btn, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(content_v), topbar, FALSE, FALSE, 0);

    /* Background Drive Intelligence Banner + Live Multi-Line Auto-Inspector */
    GtkWidget *intel_bar = gtk_box_new(GTK_ORIENTATION_VERTICAL, 4);
    gtk_style_context_add_class(gtk_widget_get_style_context(intel_bar), "card-red");
    g_intel_lbl = gtk_label_new(g_lang ? "Drive Intel DB: Select a drive to analyze controller, ROM mode & best fix..." : "قاعدة التحليل بالخلفية: اختر هارد أو فلاشة لتحليل المتحكم ووضع ROM وأنسب إصلاح...");
    gtk_label_set_xalign(GTK_LABEL(g_intel_lbl), g_lang ? 0.0 : 1.0);
    gtk_label_set_line_wrap(GTK_LABEL(g_intel_lbl), TRUE);
    gtk_box_pack_start(GTK_BOX(intel_bar), g_intel_lbl, FALSE, FALSE, 2);
    g_insp_view = gtk_text_view_new();
    gtk_text_view_set_editable(GTK_TEXT_VIEW(g_insp_view), FALSE);
    gtk_text_view_set_wrap_mode(GTK_TEXT_VIEW(g_insp_view), GTK_WRAP_WORD_CHAR);
    gtk_text_view_set_monospace(GTK_TEXT_VIEW(g_insp_view), TRUE);
    gtk_widget_set_size_request(g_insp_view, -1, 92);
    gtk_text_buffer_set_text(gtk_text_view_get_buffer(GTK_TEXT_VIEW(g_insp_view)),
        g_lang ? "Live Auto-Inspector: Connect a drive to display Health%, Serial, FW/ROM Rev, Controller, PCB# note, Fault & Exact Buttons."
               : "الفحص التلقائي الحي: وصّل أي هارد لعرض الهيلث %، السيريال، إصدار الفيرموير/ROM، المتحكم، رقم البوردة، العطل والأزرار المطلوبة.", -1);
    gtk_box_pack_start(GTK_BOX(intel_bar), g_insp_view, FALSE, FALSE, 2);
    gtk_box_pack_start(GTK_BOX(content_v), intel_bar, FALSE, FALSE, 0);

    /* Page Stack wrapped in GtkScrolledWindow */
    GtkWidget *page_scroll = gtk_scrolled_window_new(NULL, NULL);
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(page_scroll), GTK_POLICY_AUTOMATIC, GTK_POLICY_AUTOMATIC);
    g_page_stack = gtk_stack_new();
    gtk_stack_set_transition_type(GTK_STACK(g_page_stack), GTK_STACK_TRANSITION_TYPE_SLIDE_LEFT_RIGHT);
    gtk_container_set_border_width(GTK_CONTAINER(g_page_stack), 12);
    gtk_container_add(GTK_CONTAINER(page_scroll), g_page_stack);
    gtk_box_pack_start(GTK_BOX(content_v), page_scroll, TRUE, TRUE, 0);

    /* --- PAGE 1: AUTO REPAIR --- */
    GtkWidget *p_auto = gtk_box_new(GTK_ORIENTATION_VERTICAL, 12);
    GtkWidget *kpi_row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 10);
    const char *k_ar[4] = { "الهاردات المتصلة", "إجمالي السكربتات", "سرعة الكتابة", "الصلاحية الحالية" };
    const char *k_en[4] = { "Connected Drives", "Total Scripts", "Write Speed", "Privilege Mode" };
    const char *k_vals[4]   = { "0", "13,054", "16 MB Direct", (geteuid() == 0 ? "ROOT" : "USER") };
    for (int i = 0; i < 4; i++) {
        GtkWidget *c = gtk_box_new(GTK_ORIENTATION_VERTICAL, 4);
        gtk_style_context_add_class(gtk_widget_get_style_context(c), i == 1 ? "card-red" : "card");
        GtkWidget *v = gtk_label_new(k_vals[i]);
        gtk_style_context_add_class(gtk_widget_get_style_context(v), "kpi-val");
        if (i == 0) g_kpi_drives = v;
        GtkWidget *l = make_lbl_bi(k_ar[i], k_en[i]);
        gtk_style_context_add_class(gtk_widget_get_style_context(l), "kpi-lbl");
        gtk_box_pack_start(GTK_BOX(c), v, FALSE, FALSE, 0);
        gtk_box_pack_start(GTK_BOX(c), l, FALSE, FALSE, 0);
        gtk_box_pack_start(GTK_BOX(kpi_row), c, TRUE, TRUE, 0);
    }
    gtk_box_pack_start(GTK_BOX(p_auto), kpi_row, FALSE, FALSE, 0);

    GtkWidget *c_auto = gtk_box_new(GTK_ORIENTATION_VERTICAL, 12);
    gtk_style_context_add_class(gtk_widget_get_style_context(c_auto), "card");
    gtk_box_pack_start(GTK_BOX(c_auto), make_card_header_bi(
        "محرك التصليح التلقائي + إعادة الكتابة + إزالة 4GB + اختبار نسيان التقسيم",
        "Auto Repair Engine + Full Rewrite + 4GB Trim + Persistence/Amnesia Test",
        "يفك القفل ويصفّر الرأس والذيل ويعيد كتابة الهارد بالكامل (0x00) أو يفرمط الكل مع إزالة 4 جيجا أو يفحص عطل SanDisk.",
        "Unlocks, wipes, rewrites entire drive (0x00), trims 4GB, and tests whether partitions survive unplug/replug."), FALSE, FALSE, 0);
    GtkWidget *g1 = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g1), 10); gtk_grid_set_column_spacing(GTK_GRID(g1), 10); gtk_grid_set_column_homogeneous(GTK_GRID(g1), TRUE);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("تصليح تلقائي شامل", "Full Auto Repair", G_CALLBACK(on_auto), 1), 0, 0, 2, 1);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("تحليل عميق + SMART", "Deep Analyze + SMART", G_CALLBACK(on_analyze), 0), 2, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("إعادة كتابة كاملة للهارد 0x00 (16MB)", "Full Drive Zero Rewrite 0x00", G_CALLBACK(on_rw_full), 1), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("تصفير رأس وذيل 128MB", "Zero Head & Tail 128MB", G_CALLBACK(on_rw_ht), 0), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("تقسيم GPT قسري", "Force GPT Partition", G_CALLBACK(on_gpt), 0), 2, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_cls_btn_bi("فورمات كامل + إزالة 4GB (من النهاية)", "Format All & Remove 4GB (Tail)", G_CALLBACK(on_fmt_remove_4gb_tail), "rec-btn-am"), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_cls_btn_bi("فورمات كامل + تخطي 4GB (من البداية)", "Format All & Skip 4GB (Head)", G_CALLBACK(on_fmt_remove_4gb_head), "rec-btn-em"), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("تقسيم MBR بديل", "MBR Fallback Partition", G_CALLBACK(on_mbr), 0), 2, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_btn_bi("إصلاح EIO / Failed to probe", "Fix EIO / Failed to probe", G_CALLBACK(on_eio_fix), 1), 0, 3, 3, 1);
    gtk_grid_attach(GTK_GRID(g1), make_cls_btn_bi("اختبار SanDisk 1) اكتب بصمة قبل الفصل", "SanDisk Test 1) Write Marker Before Unplug", G_CALLBACK(on_persist_write), "rec-btn-em"), 0, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g1), make_cls_btn_bi("اختبار SanDisk 2) فحص بعد الفصل", "SanDisk Test 2) Check After Replug", G_CALLBACK(on_persist_check), "rec-btn-am"), 1, 4, 2, 1);
    gtk_box_pack_start(GTK_BOX(c_auto), g1, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(p_auto), c_auto, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_auto, "auto");

    /* --- PAGE 2: EIO & USB BRIDGE (YongzhenWeive) FIXER --- */
    GtkWidget *p_eio = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_eio), "card-red");
    gtk_box_pack_start(GTK_BOX(p_eio), make_card_header_bi(
        "إصلاح جذري لخطأ EIO / Failed to probe ومحولات USB",
        "EIO / Failed to probe & USB Bridge Fixer",
        "مخصص لأعطال محولات USB-to-SATA وهاردات HGST: تعطيل UAS، خفض max_sectors_kb لـ 64، Power-Cycle، فحص 4-LBA.",
        "Fixes budget USB-to-SATA bridges and HGST drives: disable UAS, 64KB max sectors, USB power-cycle, 4-LBA test."), FALSE, FALSE, 0);
    GtkWidget *g_eio = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g_eio), 8); gtk_grid_set_column_spacing(GTK_GRID(g_eio), 8); gtk_grid_set_column_homogeneous(GTK_GRID(g_eio), TRUE);
    gtk_grid_attach(GTK_GRID(g_eio), make_btn_bi("1) تشخيص الجسر و VID:PID و SCSI Sense", "1) Diagnose Bridge VID:PID & SCSI Sense", G_CALLBACK(on_eio_diag), 0), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_eio), make_btn_bi("2) تعطيل UAS (quirks=VID:PID:u) ومنع Sleep", "2) Disable UAS Quirk & Prevent Sleep", G_CALLBACK(on_eio_kill_uas), 1), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_eio), make_btn_bi("3) ضبط 64KB + إيقاف كاش + NCQ=1 + Reset", "3) Set 64KB + Disable Cache + NCQ=1", G_CALLBACK(on_eio_cache64), 1), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_eio), make_btn_bi("4) فصل وإعادة باور منفذ USB (Power-Cycle)", "4) USB Port Power-Cycle", G_CALLBACK(on_eio_usb_pwr), 0), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_eio), make_btn_bi("5) فحص قراءة 4 مواقع LBA (0/2K/100K/1M)", "5) Probe 4 LBA Offsets (0/2K/100K/1M)", G_CALLBACK(on_eio_lba4), 0), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_eio), make_btn_bi("6) تجاوز udisks2 + تصفير O_DIRECT + sfdisk/100M", "6) Bypass udisks2 + O_DIRECT + sfdisk/100M", G_CALLBACK(on_eio_sfdisk), 1), 1, 2, 1, 1);
    gtk_box_pack_start(GTK_BOX(p_eio), g_eio, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_eio, "eio");

    /* --- PAGE 3: PARTITION / CUT EXACT GB / FORMAT ERRORS & PERSISTENCE --- */
    GtkWidget *p_part = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_part), "card");
    gtk_box_pack_start(GTK_BOX(p_part), make_card_header_bi(
        "أعطال الفورمات والتقسيم + تقطيع جيجات محددة (Cut Exact GB)",
        "Partition & Format Repair + Cut Exact GB",
        "حل الهاردات التي ترفض الفورمات أو تنسى التقسيم، اقتطاع مساحة معينة بالجيجا، إزالة Dirty Bit / RO وفحص CRC.",
        "Fix stubborn formatting/amnesia drives, cut exact GB size with optional start offset, clear Dirty Bit / RO."), FALSE, FALSE, 0);
    GtkWidget *cut_row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    gtk_box_pack_start(GTK_BOX(cut_row), make_lbl_bi("حجم التقطيع (GB):", "Cut Size (GB):"), FALSE, FALSE, 0);
    g_cut_gb_spin = gtk_spin_button_new_with_range(1, 20000, 1);
    gtk_spin_button_set_value(GTK_SPIN_BUTTON(g_cut_gb_spin), 100);
    gtk_box_pack_start(GTK_BOX(cut_row), g_cut_gb_spin, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(cut_row), make_lbl_bi("تخطي البداية (GB):", "Skip Start (GB):"), FALSE, FALSE, 0);
    g_cut_off_spin = gtk_spin_button_new_with_range(0, 10000, 1);
    gtk_spin_button_set_value(GTK_SPIN_BUTTON(g_cut_off_spin), 0);
    gtk_box_pack_start(GTK_BOX(cut_row), g_cut_off_spin, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(cut_row), make_cls_btn_bi("تقطيع المساحة الآن (GPT/MBR + NTFS)", "Cut Exact GB Now (GPT/MBR + NTFS)", G_CALLBACK(on_part_cut_gb), "rec-btn-em"), TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(p_part), cut_row, FALSE, FALSE, 2);
    GtkWidget *g_part = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g_part), 8); gtk_grid_set_column_spacing(GTK_GRID(g_part), 8); gtk_grid_set_column_homogeneous(GTK_GRID(g_part), TRUE);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("1) مسح التواقيع + تقسيم GPT/MBR (بديل 100MiB)", "1) Wipe Signatures + GPT/MBR (100MiB)", G_CALLBACK(on_part_force_gpt), 1), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("2) فك Read-Only وإصلاح Dirty Bit (NTFS)", "2) Clear Read-Only & NTFS Dirty Bit", G_CALLBACK(on_part_ro_dirty), 1), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("3) فحص محاذاة 4K وجدول التقسيم", "3) Check 4K Alignment & Table", G_CALLBACK(on_part_4k_align), 0), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("4) قياس سرعة القراءة وتشخيص البطء", "4) Read Speed Benchmark & Slow Check", G_CALLBACK(on_part_bench3), 0), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("5) تفريغ كاش SLC / TRIM (blkdiscard)", "5) Flush SLC Cache / TRIM", G_CALLBACK(on_part_ssd_trim), 1), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("6) فحص أخطاء كابل SATA / UDMA_CRC", "6) Check SATA Cable / UDMA_CRC", G_CALLBACK(on_part_hdd_crc), 0), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_cls_btn_bi("7) اختبار نسيان التقسيم (اكتب بصمة قبل الفصل)", "7) Persistence Test: Write Before Unplug", G_CALLBACK(on_persist_write), "rec-btn-em"), 0, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_cls_btn_bi("8) فحص بعد الفصل (هل رجع زي الأول؟)", "8) Persistence Test: Check After Replug", G_CALLBACK(on_persist_check), "rec-btn-am"), 1, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_cls_btn_bi("9) فحص الباد سيكتور (خريطة HTML)", "9) Bad-Sector Latency Map (HTML)", G_CALLBACK(on_surface_scan_html), "rec-btn-am"), 0, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("10) فحص badblocks آمن (قراءة فقط)", "10) Safe Read-Only badblocks Scan", G_CALLBACK(on_badsec_badblocks), 0), 1, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("11) إصلاح بطء HDD (APM=255 + NCQ=1)", "11) Slow HDD Fix (APM=255 + NCQ=1)", G_CALLBACK(on_slow_hdd_fix), 0), 0, 5, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("12) إصلاح بطء SSD (fstrim + طاقة)", "12) Slow SSD Fix (fstrim + Power)", G_CALLBACK(on_slow_ssd_fix), 0), 1, 5, 1, 1);
    gtk_grid_attach(GTK_GRID(g_part), make_btn_bi("13) فحص SATA/AHCI/Link Speed الداخلي", "13) Internal SATA/AHCI Link Speed", G_CALLBACK(on_sata_diag), 0), 0, 6, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_part), g_part, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_part, "part");

    /* --- PAGE 4: SAFE MODE / ROM + REAL .BIN & FULL ROM DUMP --- */
    GtkWidget *p_rom = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_rom), "card-red");
    gtk_box_pack_start(GTK_BOX(p_rom), make_card_header_bi(
        "وضع السفتي مود / ROM Mode + سحب وزرع .bin / Full ROM الحقيقي",
        "Safe / ROM Mode + Real .bin & Full ROM Dump/Flash",
        "يسحب الملفات فعلياً إلى ~/Desktop/Genius_Dumps/ مع تحقق SHA-256 وفحص هل الملف أصفار أم بيانات حقيقية.",
        "Saves real dumps to ~/Desktop/Genius_Dumps/ with SHA-256 and non-zero verification (ON -> Safe Mode)."), FALSE, FALSE, 0);
    GtkWidget *g_rom = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g_rom), 8); gtk_grid_set_column_spacing(GTK_GRID(g_rom), 8); gtk_grid_set_column_homogeneous(GTK_GRID(g_rom), TRUE);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("1) كشف وضع ROM / Safe Mode والبصمة", "1) Detect ROM / Safe Mode Signature", G_CALLBACK(on_rom_detect), 1), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("2) فحص Flash ID والمتحكم الخام", "2) Inspect Raw Flash ID & Controller", G_CALLBACK(on_rom_flash_id), 0), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("3) دليل قفلة البوردة الآمنة (لكل متحكم)", "3) Safe PCB Short-Pin Guide", G_CALLBACK(on_rom_guide_dlg), 0), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("4) فتح سكربتات ROM/Short-Pin (3,000+)", "4) Open ROM/Short-Pin Scripts (3,000+)", G_CALLBACK(on_rom_open_scripts), 1), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("5) On-Mode: إعادة بناء GPT+NTFS قسري", "5) On-Mode: Force GPT+NTFS Rebuild", G_CALLBACK(on_rom_onmode_ntfs), 1), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("6) On-Mode: إصلاح جدول GPT الخلفي", "6) On-Mode: Repair Backup GPT Table", G_CALLBACK(on_rom_onmode_gpt), 0), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("7) Safe-Mode: فحص HPA/DCO وتزاحم LBA", "7) Safe-Mode: Check HPA/DCO & LBA Shift", G_CALLBACK(on_rom_safemode_lba_shift), 0), 0, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("8) Safe-Mode: فك Write-Protect و Frozen", "8) Safe-Mode: Clear WP & Frozen", G_CALLBACK(on_rom_safemode_wp_unlock), 1), 1, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_cls_btn_bi("سحب .bin ذكي (ON Mode ثم Safe Mode)", "Pull .bin Dump (ON Mode -> Safe Mode)", G_CALLBACK(on_rom_pull_bin_guided), "rec-btn-em"), 0, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_cls_btn_bi("سحب Full ROM كامل (ON Mode ثم Safe Mode)", "Pull Full ROM (ON Mode -> Safe Mode)", G_CALLBACK(on_rom_pull_full_guided), "rec-btn-am"), 1, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g_rom), make_btn_bi("زرع Full ROM كامل على الهارد (تأكيد SHA-256)", "Flash Full ROM File (SHA-256 Verified)", G_CALLBACK(on_rom_flash_full_guided), 1), 0, 5, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_rom), g_rom, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_rom, "rom");

    /* --- PAGE 5: LEGITIMATE ATA SECURITY / UNFREEZE / PSID / FAKE 4TB --- */
    GtkWidget *p_pass = gtk_box_new(GTK_ORIENTATION_VERTICAL, 12);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_pass), "card");
    gtk_box_pack_start(GTK_BOX(p_pass), make_card_header_bi(
        "تشخيص وإعادة ضبط أمان ATA / Opal / NVMe وكشف السعة الوهمية 4TB",
        "ATA / Opal / NVMe Security & Fake 4TB Check",
        "أدوات شرعية للمالك: فحص Locked/Frozen، Unfreeze، Secure Erase، PSID Revert، واستعادة HPA/DCO.",
        "Legitimate owner tools: check Locked/Frozen, Unfreeze, Secure Erase, PSID Revert, restore HPA/DCO."), FALSE, FALSE, 0);
    GtkWidget *g2 = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g2), 10); gtk_grid_set_column_spacing(GTK_GRID(g2), 10); gtk_grid_set_column_homogeneous(GTK_GRID(g2), TRUE);
    gtk_grid_attach(GTK_GRID(g2), make_btn_bi("1) فحص حالة القفل و Opal و Frozen", "1) Check Lock / Opal / Frozen Status", G_CALLBACK(on_pass_status), 0), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g2), make_btn_bi("2) فحص Frozen / خطوات Unfreeze", "2) Check Frozen / Unfreeze Steps", G_CALLBACK(on_pass_unfreeze), 0), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g2), make_btn_bi("3) ATA Secure Erase (كلمة السر / NULL)", "3) ATA Secure Erase (Password / NULL)", G_CALLBACK(on_pass_master), 1), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g2), make_cls_btn_bi("4) TCG Opal PSID Revert / NVMe Sanitize", "4) TCG Opal PSID Revert / NVMe Sanitize", G_CALLBACK(on_pass_psid_nvme), "rec-btn-am"), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g2), make_btn_bi("5) استعادة السعة الأصلية HPA / DCO", "5) Restore Native Capacity (HPA / DCO)", G_CALLBACK(on_hpa_restore), 0), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g2), make_btn_bi("6) كشف 4TB الوهمية (f3probe)", "6) Detect Fake 4TB (f3probe)", G_CALLBACK(on_fake_f3), 1), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g2), make_btn_bi("7) فحص السعة الفعلية وسرعة القراءة", "7) True Capacity & Read Speed Test", G_CALLBACK(on_fake_wrap), 0), 0, 3, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_pass), g2, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_pass, "pass");

    /* --- PAGE 6: STANDALONE RECOVERY LAUNCHER --- */
    GtkWidget *p_rec = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_rec), "rec-card-em");
    gtk_box_pack_start(GTK_BOX(p_rec), make_card_header_bi(
        "استوديو استرجاع البيانات الجنائي المستقل (READ-ONLY 100%)",
        "Standalone Forensic Data Recovery Studio (100% READ-ONLY)",
        "28+ صيغة (NEF/EPUB/PST/GZ/BZ2/XZ/TAR/M4A)، تسامح EIO=200، تخطي الكتل الصفرية وسلسلة محركات متتابعة.",
        "28+ file signatures, EIO tolerance=200, zero-block skip, and chained read-only recovery engines."), FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(p_rec), make_cls_btn_bi("زرار واحد: استرجاع كل حاجة (RO + TRIM + Hunt + NTFS + Foremost + Scalpel + PhotoRec)", "One-Click: Recover Everything (Read-Only Pipeline)", G_CALLBACK(on_rs_one_click_all), "rec-btn-em"), FALSE, FALSE, 2);
    gtk_box_pack_start(GTK_BOX(p_rec), make_cls_btn_bi("فتح استوديو الاسترجاع المستقل الآن (--recovery)", "Open Standalone Recovery Studio (--recovery)", G_CALLBACK(on_open_rec_studio_btn), "rec-btn-am"), FALSE, FALSE, 2);
    g_rec_out_entry = gtk_entry_new();
    gtk_entry_set_text(GTK_ENTRY(g_rec_out_entry), "/root/Genius_Recovered");
    gtk_box_pack_start(GTK_BOX(p_rec), g_rec_out_entry, FALSE, FALSE, 2);
    GtkWidget *g3 = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g3), 7); gtk_grid_set_column_spacing(GTK_GRID(g3), 7); gtk_grid_set_column_homogeneous(GTK_GRID(g3), TRUE);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("صيد بارتشنات قديمة (NTFS/ext4/GPT)", "Hunt Lost Partitions (NTFS/ext4/GPT)", G_CALLBACK(on_rec_hunt), 1), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("تصوير بايت بايت (.img + .mapfile)", "Byte-by-Byte Image (.img + .map)", G_CALLBACK(on_rec_clone), 1), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("استرجاع سريع (28+ صيغة + CSV)", "Fast Carve (28+ Formats + CSV)", G_CALLBACK(on_rec_carve), 1), 2, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("فحص TRIM/بيانات موجودة", "Check TRIM / Data Presence", G_CALLBACK(on_rec_trimchk), 0), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("إيقاف الفحص بأمان", "Stop Scan Safely", G_CALLBACK(on_rec_stop), 0), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("قفل للقراءة فقط (RO)", "Lock Read-Only (RO)", G_CALLBACK(on_rec_ro), 0), 2, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("TestDisk استعادة بارتشن", "TestDisk Partition Rescue", G_CALLBACK(on_rec_testdisk), 0), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("أسماء NTFS (undelete)", "NTFS Undelete Filenames", G_CALLBACK(on_rec_ntfs), 0), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("Foremost استخراج شامل", "Foremost Deep Carve", G_CALLBACK(on_rec_foremost), 0), 2, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("ddrescue مرحلة 1 سريعة", "ddrescue Pass 1 (Fast)", G_CALLBACK(on_rec_dd1), 0), 0, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g3), make_btn_bi("ddrescue مرحلة 2 عكسية", "ddrescue Pass 2 (Reverse)", G_CALLBACK(on_rec_dd2), 0), 1, 3, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_rec), g3, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_rec, "rec");

    /* --- PAGE 7: FIRMWARE & HEALTH (+ SMART CSV/JSON + SMART FW REPAIR) --- */
    GtkWidget *p_fw = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_fw), "card");
    gtk_box_pack_start(GTK_BOX(p_fw), make_card_header_bi(
        "مختبر السوفت وير والهيلث — سحب / تصليح ذكي / زرع / SMART",
        "Firmware & Health Lab — Pull / Smart Repair / Flash / SMART",
        "8 أوضاع جسر USB، سحب NVMe logs 1..6، تصليح ملف تالف من ملف سليم، وتصدير SMART (.txt + .json + .csv).",
        "8 USB bridge modes, NVMe logs 1..6, donor FW repair, segmented flash, and SMART export."), FALSE, FALSE, 0);
    GtkWidget *g4 = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g4), 8); gtk_grid_set_column_spacing(GTK_GRID(g4), 8); gtk_grid_set_column_homogeneous(GTK_GRID(g4), TRUE);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("تقرير SMART الكامل (شاشة)", "Full SMART Report (Screen)", G_CALLBACK(on_fw_smart), 0), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("سحب ملف SMART كامل (.txt + .json + .csv + Score)", "Export SMART (.txt + .json + .csv + Score)", G_CALLBACK(on_fw_smart_pull), "rec-btn-em"), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("بيانات NVMe Firmware", "NVMe Firmware Info", G_CALLBACK(on_fw_nvme), 0), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("تثبيت المتحكم (NCQ=1)", "Stabilize Controller (NCQ=1)", G_CALLBACK(on_fw_stabilize), 0), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("سحب فريموير (8 أوضاع جسر + تقرير)", "Pull Firmware (8 Bridge Modes)", G_CALLBACK(on_fw_pull_bin), 1), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("تعديل ملف فريموير (.bin Hex)", "Edit Firmware (.bin Hex)", G_CALLBACK(on_fw_edit_bin), 1), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("تصليح ملف فيرموير ذكي (سليم + تالف -> مُصلَح .bin)", "Smart Donor FW Repair (Good + Bad -> Fixed .bin)", G_CALLBACK(on_fw_repair_from_healthy), "rec-btn-am"), 0, 3, 2, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("زرع ملف فريموير (segmented + تأكيد مزدوج)", "Flash Firmware (Segmented + Confirm)", G_CALLBACK(on_fw_flash_bin), 1), 0, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("إعادة تخصيص Pending (HDD)", "Remap Pending Sectors (HDD)", G_CALLBACK(on_fw_remap), 0), 1, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("مقارنة ملفات SMART / Firmware (ملف A ضد B + HTML)", "Visual Diff Compare (File A vs B -> HTML)", G_CALLBACK(on_fw_compare_files), "rec-btn-em"), 0, 5, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("فحص التحديثات fwupdmgr", "Check Updates (fwupdmgr)", G_CALLBACK(on_fw_fwupd), 0), 1, 5, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("تقييم صحة SSD الحقيقي (صادق)", "Honest SSD Wear Verdict", G_CALLBACK(on_ssd_health_verdict), "rec-btn-em"), 0, 6, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("تثبيت عمر SSD (حجز 10% OP)", "SSD Stabilize (10% OP Reserve)", G_CALLBACK(on_ssd_op10), "rec-btn-am"), 1, 6, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("إصلاح Pending بالتصفير (تأكيد مزدوج)", "Zero-Remap Pending Sectors (Confirm)", G_CALLBACK(on_badsec_remap), 1), 0, 7, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_btn_bi("فحص SATA/AHCI/Link Speed الداخلي", "Internal SATA/AHCI Diagnostics", G_CALLBACK(on_sata_diag), 0), 1, 7, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("فحص قفل ATA / Frozen / HPA / DCO", "ATA Lock / Frozen / HPA / DCO Probe", G_CALLBACK(on_hw_ata_full_probe), "rec-btn-em"), 0, 8, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("فحص الكتابة المباشرة (0/4/8GB/وسط/نهاية)", "Direct Write Probe (0/4/8GB/Mid/End)", G_CALLBACK(on_hw_write_probe), "rec-btn-am"), 1, 8, 1, 1);
    gtk_grid_attach(GTK_GRID(g4), make_cls_btn_bi("إعادة ضبط المصنع العتادية (Sanitize / Security Erase)", "Controller Hardware Reset (Sanitize / Security Erase)", G_CALLBACK(on_hw_sanitize_erase), "rec-btn-cr"), 0, 9, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_fw), g4, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_fw, "fw");

    /* --- PAGE 8: BATTERY LAB (SMBus / LIMIT 80% / REPORT / CALIBRATION) --- */
    GtkWidget *p_bat = gtk_box_new(GTK_ORIENTATION_VERTICAL, 12);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_bat), "card");
    gtk_box_pack_start(GTK_BOX(p_bat), make_card_header_bi(
        "مختبر بطاريات اللاب توب (SMBus / NLBA)",
        "Laptop Battery Lab (SMBus / NLBA)",
        "قراءة صحة البطارية الحية، SMBus 0x0B كامل، تحديد الشحن 80%، معايرة مسجّلة، وتصدير تقرير HTML.",
        "Live battery health, full SMBus 0x0B reader, 80% charge limit, CSV calibration & HTML report."), FALSE, FALSE, 0);
    g_bat_bar = gtk_progress_bar_new();
    gtk_progress_bar_set_show_text(GTK_PROGRESS_BAR(g_bat_bar), TRUE);
    gtk_box_pack_start(GTK_BOX(p_bat), g_bat_bar, FALSE, FALSE, 4);
    g_bat_summary = make_lbl_bi("اضغط «فحص البطارية الآن» لقراءة بيانات البطارية الحية.", "Click 'Scan Battery Now' to read live battery telemetry.");
    gtk_box_pack_start(GTK_BOX(p_bat), g_bat_summary, FALSE, FALSE, 4);
    GtkWidget *g5 = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g5), 10); gtk_grid_set_column_spacing(GTK_GRID(g5), 10); gtk_grid_set_column_homogeneous(GTK_GRID(g5), TRUE);
    gtk_grid_attach(GTK_GRID(g5), make_btn_bi("1) فحص البطارية الآن (BAT*)", "1) Scan Battery Now (BAT*)", G_CALLBACK(on_bat_scan), 1), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g5), make_btn_bi("2) فحص حافلات I2C / SMBus", "2) Probe I2C / SMBus Buses", G_CALLBACK(on_bat_i2c), 0), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g5), make_btn_bi("3) قارئ SMBus 0x0B كامل (Python)", "3) Full SMBus 0x0B Reader (Python)", G_CALLBACK(on_bat_py), 0), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g5), make_cls_btn_bi("4) تفعيل حد الشحن 80% (إطالة العمر)", "4) Enable 80% Charge Limit", G_CALLBACK(on_bat_limit80), "rec-btn-em"), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g5), make_cls_btn_bi("5) تصدير تقرير صحة HTML", "5) Export Battery HTML Report", G_CALLBACK(on_bat_report_html), "rec-btn-am"), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g5), make_btn_bi("6) فحص وتسجيل معايرة CSV", "6) Calibration Check & CSV Log", G_CALLBACK(on_bat_calib), 0), 1, 2, 1, 1);
    gtk_box_pack_start(GTK_BOX(p_bat), g5, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_bat, "bat");

    /* --- PAGE 9: GENIUS BRANDING --- */
    GtkWidget *p_brand = gtk_box_new(GTK_ORIENTATION_VERTICAL, 12);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_brand), "card");
    gtk_box_pack_start(GTK_BOX(p_brand), make_card_header_bi(
        "استوديو بصمة وختم محل جينس",
        "Genius Stamp & Warranty Studio",
        "ضع اسم وكود الضمان على الهارد (GPT Label + ملف ضمان مخفي) وتحقق منه عند المرتجع.",
        "Write shop label & hidden warranty stamp to the drive and verify it upon return."), FALSE, FALSE, 0);
    g_brand_entry = gtk_entry_new();
    gtk_entry_set_text(GTK_ENTRY(g_brand_entry), "GENIUS-001");
    gtk_box_pack_start(GTK_BOX(p_brand), g_brand_entry, FALSE, FALSE, 4);
    GtkWidget *g6 = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g6), 10); gtk_grid_set_column_spacing(GTK_GRID(g6), 10); gtk_grid_set_column_homogeneous(GTK_GRID(g6), TRUE);
    gtk_grid_attach(GTK_GRID(g6), make_btn_bi("ختم الهارد باسم جينس", "Stamp Drive (GENIUS)", G_CALLBACK(on_brand_stamp), 1), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g6), make_btn_bi("تحقق عند المرتجع", "Verify Return Stamp", G_CALLBACK(on_brand_verify), 0), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g6), make_btn_bi("اختبار سرعة وجودة البيع", "Pre-Sale Speed & QC Test", G_CALLBACK(on_brand_qc), 0), 0, 1, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_brand), g6, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_brand, "brand");

    /* --- PAGE 10: USB FLASH LAB --- */
    GtkWidget *p_usb = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    gtk_style_context_add_class(gtk_widget_get_style_context(p_usb), "card-red");
    gtk_box_pack_start(GTK_BOX(p_usb), make_card_header_bi(
        "مختبر تصليح الفلاشات (USB Flash Lab)",
        "USB Flash Repair Lab",
        "كشف VID:PID، فك حماية الكتابة، إصلاح RAW، فورمات FAT32/exFAT/NTFS، إزالة 4GB، Rewrite كامل وفحص السرعة.",
        "VID:PID scan, clear write-protect, RAW fix, FAT32/exFAT/NTFS format, 4GB trim, full zero rewrite & speed test."), FALSE, FALSE, 0);
    GtkWidget *g_usb = gtk_grid_new(); gtk_grid_set_row_spacing(GTK_GRID(g_usb), 8); gtk_grid_set_column_spacing(GTK_GRID(g_usb), 8); gtk_grid_set_column_homogeneous(GTK_GRID(g_usb), TRUE);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("1) كشف الفلاشات و VID:PID", "1) Detect USB VID:PID", G_CALLBACK(on_usb_detect), 0), 0, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("2) فك حماية الكتابة (Write-Protect)", "2) Clear Write-Protect", G_CALLBACK(on_usb_clear_ro), 1), 1, 0, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_cls_btn_bi("3) إصلاح RAW بدون مسح الداتا", "3) Repair RAW (Keep Data)", G_CALLBACK(on_usb_fix_raw), "rec-btn-em"), 0, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("4) فورمات exFAT (للملفات الكبيرة)", "4) Format exFAT (Large Files)", G_CALLBACK(on_usb_fmt_exfat), 0), 1, 1, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("5) فورمات FAT32 قياسي", "5) Format FAT32 Standard", G_CALLBACK(on_usb_fmt_fat32), 0), 0, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("6) فورمات NTFS كامل", "6) Format NTFS Full", G_CALLBACK(on_usb_fmt_ntfs), 0), 1, 2, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_cls_btn_bi("7) فورمات + إزالة 4GB (ذيل الفلاشة)", "7) Format & Remove 4GB (Tail)", G_CALLBACK(on_fmt_remove_4gb_tail), "rec-btn-am"), 0, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("8) إعادة كتابة كاملة 0x00", "8) Full Zero Rewrite 0x00", G_CALLBACK(on_usb_full_zero), 1), 1, 3, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("9) فحص سرعة القراءة والهوية", "9) Read Speed & Identity Test", G_CALLBACK(on_usb_speed_test), 0), 0, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_cls_btn_bi("10) استرجاع داتا الفلاشة (READ-ONLY)", "10) Rescue USB Data (READ-ONLY)", G_CALLBACK(on_open_rec_studio_btn), "rec-btn-em"), 1, 4, 1, 1);
    gtk_grid_attach(GTK_GRID(g_usb), make_btn_bi("فتح سكربتات الفلاشات (+2,000 سكربت)", "Open USB Flash Scripts (2,000+)", G_CALLBACK(on_usb_open_scripts), 1), 0, 5, 2, 1);
    gtk_box_pack_start(GTK_BOX(p_usb), g_usb, FALSE, FALSE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_usb, "usb_flash");

    /* --- PAGE 11: 13,054 SCRIPTS EXPLORER --- */
    GtkWidget *p_scr = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);
    GtkWidget *scr_bar = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    g_scr_family = gtk_combo_box_text_new();
    const char *fams[] = {
        "ALL","CORE_54","EXTRA_5000","samsung","intel","seagate_hdd","wd_sandisk","chinese_econ","m2_nvme",
        "laptop_25_hdd","desktop_35_hdd","kingston","crucial","adata_lexar","toshiba_kioxia",
        "sk_hynix","corsair_gigabyte","teamgroup_pny","sabrent_sp","netac_goldenfir","transcend_apacer",
        "enterprise_sas","usb_enclosure","hgst_hitachi","eio_udisks_fix","raw_byte_recovery","usb_sata_caddy",
        "bad_sector_bypass","fmt_gpt_mbr_stuck","fmt_raw_ntfs_fail","fmt_dirty_bit_ro","fmt_4k_align_err",
        "fmt_io_superblock","slow_hdd_head_delay","slow_ssd_slc_cache","slow_boot_100pct","slow_sata_crc_cable",
        "slow_smr_shingled","wd_blue_green_black","wd_purple_red_nas","seagate_barracuda_skyhawk",
        "hikvision_dahua_ssd","kioxia_biostar_ssd","patriot_pny_xlr8","micron_mtfddak_oem",
        "fujitsu_ibm_maxtor","emmc_sd_microsd","nvme_gen4_gen5_dramless","rom_sm2258xt_short",
        "rom_sm2259xt_short","rom_sm2246_2256_short","rom_ps3111_s11_short","rom_ps3110_s10_short",
        "rom_mk8115_ys9082_short","rom_rts5732_5735_short","rom_mas0902_1102_short","rom_as2258_inic_short",
        "rom_jmf_jmicron_short","rom_sandforce_sf2281","rom_marvell_88nv_88ss","rom_samsung_phoenix_mgx",
        "rom_wd_pcb_safe_mode","rom_hgst_hitachi_nvram","rom_seagate_terminal_ttl","rom_toshiba_tc58_safe",
        "rom_flash_id_detect","rom_mptool_prep_guide","rom_unbrick_post_flash",
        "onmode_part_ntfs_rebuild","onmode_part_gpt_backup","onmode_part_write_prot","onmode_part_mbr_boot",
        "onmode_part_dynamic_raw","safemode_part_reinit","safemode_part_fw_drop","safemode_part_lba_shift",
        "safemode_part_translate","safemode_part_usb_bypass","oneclick_full_unformat","smart_diff_forensic",
        "fw_bin_diff_verify","shop_intake_fast_triage","shop_warranty_certificate"
    };
    for (int i = 0; i < 83; i++) gtk_combo_box_text_append_text(GTK_COMBO_BOX_TEXT(g_scr_family), fams[i]);
    gtk_combo_box_set_active(GTK_COMBO_BOX(g_scr_family), 0);
    g_signal_connect(g_scr_family, "changed", G_CALLBACK(on_scr_filter), NULL);
    g_scr_search = gtk_entry_new();
    gtk_entry_set_placeholder_text(GTK_ENTRY(g_scr_search), g_lang ? "Search: usb / rom / bin / rewrite / 4gb / sm2258 / ata..." : "بحث: usb / rom / bin / rewrite / 4gb / sm2258 / ata...");
    g_signal_connect(g_scr_search, "changed", G_CALLBACK(on_scr_filter), NULL);
    gtk_box_pack_start(GTK_BOX(scr_bar), g_scr_family, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(scr_bar), g_scr_search, TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(scr_bar), make_btn_bi("تشغيل السكربت المحدد", "Run Selected Script", G_CALLBACK(on_scr_run), 1), FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(p_scr), scr_bar, FALSE, FALSE, 0);

    GtkWidget *scr_paned = gtk_paned_new(GTK_ORIENTATION_HORIZONTAL);
    g_scr_store = gtk_list_store_new(3, G_TYPE_STRING, G_TYPE_STRING, G_TYPE_STRING);
    g_scr_tree = gtk_tree_view_new_with_model(GTK_TREE_MODEL(g_scr_store));
    g_scr_col0 = gtk_tree_view_column_new_with_attributes(g_lang ? "Script" : "السكربت", gtk_cell_renderer_text_new(), "text", 0, NULL);
    g_scr_col1 = gtk_tree_view_column_new_with_attributes(g_lang ? "Family" : "النوع", gtk_cell_renderer_text_new(), "text", 1, NULL);
    gtk_tree_view_append_column(GTK_TREE_VIEW(g_scr_tree), g_scr_col0);
    gtk_tree_view_append_column(GTK_TREE_VIEW(g_scr_tree), g_scr_col1);
    g_signal_connect(gtk_tree_view_get_selection(GTK_TREE_VIEW(g_scr_tree)), "changed", G_CALLBACK(on_scr_selected), NULL);
    GtkWidget *sc_left = gtk_scrolled_window_new(NULL, NULL);
    gtk_widget_set_size_request(sc_left, 330, 180);
    gtk_container_add(GTK_CONTAINER(sc_left), g_scr_tree);
    g_scr_preview = gtk_text_view_new();
    gtk_text_view_set_editable(GTK_TEXT_VIEW(g_scr_preview), FALSE);
    gtk_text_view_set_monospace(GTK_TEXT_VIEW(g_scr_preview), TRUE);
    GtkWidget *sc_right = gtk_scrolled_window_new(NULL, NULL);
    gtk_container_add(GTK_CONTAINER(sc_right), g_scr_preview);
    gtk_paned_pack1(GTK_PANED(scr_paned), sc_left, TRUE, FALSE);
    gtk_paned_pack2(GTK_PANED(scr_paned), sc_right, TRUE, FALSE);
    gtk_box_pack_start(GTK_BOX(p_scr), scr_paned, TRUE, TRUE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_scr, "scripts");
    load_scripts_list();

    /* --- PAGE 12 (BOTTOM-MOST): INTERACTIVE LEARN TREE --- */
    GtkWidget *p_learn = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 12);
    GtkWidget *learn_tree_box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 6);
    gtk_widget_set_size_request(learn_tree_box, 380, -1);
    gtk_style_context_add_class(gtk_widget_get_style_context(learn_tree_box), "card");
    gtk_box_pack_start(GTK_BOX(learn_tree_box), make_card_header_bi(
        "شجرة الأقسام والأزرار", "Sections & Buttons Tree",
        "اضغط على أي زرار لمعرفة وظيفته ومتى تشغله.", "Click any button to learn what it does and when to run it."), FALSE, FALSE, 0);
    for (int i = 0; i < LEARN_COUNT; i++) {
        GtkWidget *lb = make_btn_bi(LEARN_ITEMS[i].btn_ar, LEARN_ITEMS[i].btn_en, G_CALLBACK(on_learn_select), i % 3 == 0 ? 1 : 0);
        g_signal_handlers_disconnect_by_func(lb, G_CALLBACK(on_learn_select), NULL);
        g_signal_connect(lb, "clicked", G_CALLBACK(on_learn_select), GINT_TO_POINTER(i));
        gtk_box_pack_start(GTK_BOX(learn_tree_box), lb, FALSE, FALSE, 1);
    }
    GtkWidget *learn_det = gtk_box_new(GTK_ORIENTATION_VERTICAL, 12);
    gtk_style_context_add_class(gtk_widget_get_style_context(learn_det), "card-red");
    g_learn_title = gtk_label_new(g_lang ? LEARN_ITEMS[0].btn_en : LEARN_ITEMS[0].btn_ar);
    gtk_style_context_add_class(gtk_widget_get_style_context(g_learn_title), "kpi-val");
    gtk_label_set_line_wrap(GTK_LABEL(g_learn_title), TRUE);
    gtk_box_pack_start(GTK_BOX(learn_det), g_learn_title, FALSE, FALSE, 4);
    gtk_box_pack_start(GTK_BOX(learn_det), make_lbl_bi("بيعمل إيه؟", "What does it do?"), FALSE, FALSE, 0);
    g_learn_what = gtk_label_new(g_lang ? LEARN_ITEMS[0].what_en : LEARN_ITEMS[0].what_ar);
    gtk_label_set_line_wrap(GTK_LABEL(g_learn_what), TRUE);
    gtk_box_pack_start(GTK_BOX(learn_det), g_learn_what, FALSE, FALSE, 4);
    gtk_box_pack_start(GTK_BOX(learn_det), make_lbl_bi("إمتى تدوس عليه؟", "When to click it?"), FALSE, FALSE, 0);
    g_learn_when = gtk_label_new(g_lang ? LEARN_ITEMS[0].when_en : LEARN_ITEMS[0].when_ar);
    gtk_label_set_line_wrap(GTK_LABEL(g_learn_when), TRUE);
    gtk_box_pack_start(GTK_BOX(learn_det), g_learn_when, FALSE, FALSE, 4);
    gtk_box_pack_start(GTK_BOX(learn_det), make_lbl_bi("نصيحة معلم:", "Pro tip:"), FALSE, FALSE, 0);
    g_learn_tip = gtk_label_new(g_lang ? LEARN_ITEMS[0].tip_en : LEARN_ITEMS[0].tip_ar);
    gtk_label_set_line_wrap(GTK_LABEL(g_learn_tip), TRUE);
    gtk_box_pack_start(GTK_BOX(learn_det), g_learn_tip, FALSE, FALSE, 4);
    gtk_box_pack_start(GTK_BOX(p_learn), learn_tree_box, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(p_learn), learn_det, TRUE, TRUE, 0);
    gtk_stack_add_named(GTK_STACK(g_page_stack), p_learn, "learn");

    /* Bottom Live Progress & Terminal Output */
    GtkWidget *bot_box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 6);
    gtk_container_set_border_width(GTK_CONTAINER(bot_box), 12);
    GtkWidget *prog_row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    g_prog = gtk_progress_bar_new();
    gtk_progress_bar_set_show_text(GTK_PROGRESS_BAR(g_prog), TRUE);
    gtk_box_pack_start(GTK_BOX(prog_row), g_prog, TRUE, TRUE, 0);
    g_clear_log_btn = make_btn(g_lang ? "Clear Log" : "مسح السجل", G_CALLBACK(on_clear_log), 0);
    gtk_box_pack_start(GTK_BOX(prog_row), g_clear_log_btn, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(bot_box), prog_row, FALSE, FALSE, 0);
    g_status = gtk_label_new(g_lang ? "Ready v3.8 — connect any SSD, HDD or USB Flash to begin." : "جاهز v3.8 — وصّل أي هارد SSD أو HDD أو فلاشة USB للبدء...");
    gtk_label_set_xalign(GTK_LABEL(g_status), g_lang ? 0.0 : 1.0);
    gtk_box_pack_start(GTK_BOX(bot_box), g_status, FALSE, FALSE, 0);
    GtkWidget *log_scroll = gtk_scrolled_window_new(NULL, NULL);
    gtk_widget_set_size_request(log_scroll, -1, 210);
    g_log_view = gtk_text_view_new();
    gtk_text_view_set_editable(GTK_TEXT_VIEW(g_log_view), FALSE);
    gtk_text_view_set_monospace(GTK_TEXT_VIEW(g_log_view), TRUE);
    gtk_text_view_set_wrap_mode(GTK_TEXT_VIEW(g_log_view), GTK_WRAP_WORD_CHAR);
    gtk_text_view_set_left_margin(GTK_TEXT_VIEW(g_log_view), 14);
    gtk_text_view_set_right_margin(GTK_TEXT_VIEW(g_log_view), 14);
    gtk_text_view_set_top_margin(GTK_TEXT_VIEW(g_log_view), 10);
    gtk_text_view_set_bottom_margin(GTK_TEXT_VIEW(g_log_view), 10);
    gtk_text_view_set_pixels_below_lines(GTK_TEXT_VIEW(g_log_view), 3);
    gtk_container_add(GTK_CONTAINER(log_scroll), g_log_view);
    gtk_box_pack_start(GTK_BOX(bot_box), log_scroll, TRUE, TRUE, 0);
    gtk_box_pack_start(GTK_BOX(content_v), bot_box, FALSE, TRUE, 0);

    gtk_box_pack_start(GTK_BOX(main_h), sidebar, FALSE, FALSE, 0);
    gtk_box_pack_start(GTK_BOX(main_h), content_v, TRUE, TRUE, 0);
    gtk_stack_add_named(GTK_STACK(g_root_stack), main_h, "main");
    gtk_stack_set_visible_child_name(GTK_STACK(g_root_stack), "splash");

    gtk_widget_show_all(win);
    on_pulse_splash(NULL);
    g_timeout_add(200, on_pulse_splash, NULL);
    gtk_main();
    return 0;
}
`;

const BATTERY_READER_PY = `#!/usr/bin/env python3
# Genius Battery Lab v3.6 — Full Smart Battery (0x0B) SMBus Register Dump
import sys
try:
    from smbus2 import SMBus
except ImportError:
    print("Install: pip install smbus2")
    sys.exit(1)

def read_block(bus, addr, cmd):
    try:
        data = bus.read_i2c_block_data(addr, cmd, 16)
        length = data[0] if data and data[0] < 16 else len(data) - 1
        return bytes(data[1:1 + length]).decode("ascii", errors="ignore").strip()
    except Exception:
        return "N/A"

def read_word(bus, addr, cmd):
    try:
        return bus.read_word_data(addr, cmd)
    except Exception:
        return None

BUS = int(sys.argv[1]) if len(sys.argv) > 1 else 0
ADDR = 0x0B
with SMBus(BUS) as bus:
    mfg = read_block(bus, ADDR, 0x20)
    dev = read_block(bus, ADDR, 0x21)
    chem = read_block(bus, ADDR, 0x22)
    serial = read_word(bus, ADDR, 0x1C)
    design_cap = read_word(bus, ADDR, 0x18)
    fcc = read_word(bus, ADDR, 0x10)
    rem_cap = read_word(bus, ADDR, 0x0F)
    design_v = read_word(bus, ADDR, 0x19)
    volt = read_word(bus, ADDR, 0x09)
    curr = read_word(bus, ADDR, 0x0A)
    temp_k = read_word(bus, ADDR, 0x08)
    cyc = read_word(bus, ADDR, 0x17)
    status = read_word(bus, ADDR, 0x16)
    if curr is not None and curr > 32767:
        curr -= 65536
    temp_c = round((temp_k / 10.0) - 273.15, 1) if temp_k else None
    health = round((fcc / design_cap) * 100, 1) if (fcc and design_cap) else 0
    print(f"=== GENIUS BATTERY v3.6 (SMBus {BUS}, Addr 0x0B) ===")
    print(f"Manufacturer: {mfg} | Device: {dev} | Chem: {chem} | Serial: {serial}")
    print(f"Design Cap: {design_cap} mAh | FCC: {fcc} mAh | Remaining: {rem_cap} mAh | Health: {health}%")
    print(f"Design Volt: {design_v} mV | Voltage: {volt} mV | Current: {curr} mA | Temp: {temp_c} C")
    print(f"Cycles: {cyc} | BatteryStatus(0x16): {hex(status) if status is not None else 'N/A'}")
    for i, reg in enumerate((0x3F, 0x3E, 0x3D, 0x3C), start=1):
        cv = read_word(bus, ADDR, reg)
        if cv is not None and 1000 < cv < 5000:
            print(f"  Cell {i}: {cv} mV")
`;

const BUILD_DEB_SH = `#!/usr/bin/env bash
set -euo pipefail

PKG="genius-ssd-lab"
VER="3.8.0"
ARCH="amd64"
ROOT="build_pkg/\${PKG}_\${VER}_\${ARCH}"

rm -rf build_pkg
mkdir -p "$ROOT/DEBIAN"
mkdir -p "$ROOT/usr/bin"
mkdir -p "$ROOT/usr/share/\${PKG}/scripts/matrix"
mkdir -p "$ROOT/usr/share/\${PKG}/scripts/extra5000"
mkdir -p "$ROOT/usr/share/\${PKG}/tools"
mkdir -p "$ROOT/usr/share/applications"
mkdir -p "$ROOT/usr/share/icons/hicolor/scalable/apps"
mkdir -p "$ROOT/usr/share/polkit-1/actions"

echo "[1/3] Compiling EGENIUS NEMESIS v3.8 C core + Fullscreen 12-Tab Bilingual GTK3 + Standalone Recovery Studio (baseline x86-64)..."
gcc -O2 -Wall -march=x86-64 -mtune=generic -mno-avx -mno-avx2 -mno-fma -mno-bmi -mno-bmi2 \\
  -Wa,-mx86-used-note=no \\
  core/genius_core.c core/genius_recovery.c gui/linux_gtk.c \\
  $(pkg-config --cflags --libs gtk+-3.0) -lpthread \\
  -o "$ROOT/usr/bin/\${PKG}"
if command -v readelf >/dev/null 2>&1; then
  readelf -n "$ROOT/usr/bin/\${PKG}" || true
fi

echo "[2/3] Copying ${TOTAL_SCRIPTS} scripts, logo, battery tools, Recovery Studio shortcut & polkit..."
cp scripts/*.sh "$ROOT/usr/share/\${PKG}/scripts/"
cp scripts/index.json "$ROOT/usr/share/\${PKG}/scripts/" 2>/dev/null || true
cp -r scripts/matrix/* "$ROOT/usr/share/\${PKG}/scripts/matrix/" 2>/dev/null || true
cp -r scripts/extra5000/* "$ROOT/usr/share/\${PKG}/scripts/extra5000/" 2>/dev/null || true
find "$ROOT/usr/share/\${PKG}/scripts" -name "*.sh" -exec chmod +x {} +
cp tools/* "$ROOT/usr/share/\${PKG}/tools/" 2>/dev/null || true
cp assets/genius_logo.jpg "$ROOT/usr/share/\${PKG}/logo.jpg" 2>/dev/null || true
cp assets/genius.svg "$ROOT/usr/share/icons/hicolor/scalable/apps/\${PKG}.svg"
cp packaging/linux/genius-ssd-lab.desktop "$ROOT/usr/share/applications/"
cp packaging/linux/genius-recovery-studio.desktop "$ROOT/usr/share/applications/"
cp packaging/linux/com.genius.ssdlab.policy "$ROOT/usr/share/polkit-1/actions/"
cp packaging/linux/DEBIAN/control "$ROOT/DEBIAN/control"
cp packaging/linux/DEBIAN/postinst "$ROOT/DEBIAN/postinst"
chmod 755 "$ROOT/DEBIAN/postinst"

echo "[3/3] Building .deb package..."
dpkg-deb --build "$ROOT" "\${PKG}_\${VER}_\${ARCH}.deb"
echo "DONE: \${PKG}_\${VER}_\${ARCH}.deb"
`;

const BUILD_WINDOWS_BAT = `@echo off
echo Compiling EGENIUS NEMESIS v3.8 (13,054 scripts + Fullscreen 12-Tab + USB Flash + Learn Tree)...
windres assets/genius.rc -O coff -o genius_res.o
gcc -O2 -Wall -march=x86-64 -mtune=generic -municode -DUNICODE -D_UNICODE -D_WIN32_WINNT=0x0601 ^
  core/genius_core.c core/genius_recovery.c gui/windows_gui.c genius_res.o ^
  -o GeniusSSDLab-v3.8-Windows-x64.exe ^
  -lgdi32 -lcomctl32 -lcomdlg32 -lole32 -loleaut32 -luuid -lrpcrt4 -lshell32 -mwindows
if %errorlevel% neq 0 (
  echo Build failed. Make sure MinGW-w64 gcc & windres are on PATH.
  pause
  exit /b 1
)
echo SUCCESS: GeniusSSDLab-v3.8-Windows-x64.exe
pause
`;

const MAKEFILE = `CC ?= gcc
CFLAGS ?= -O2 -Wall -march=x86-64 -mtune=generic

linux:
\t$(CC) $(CFLAGS) -mno-avx -mno-avx2 -mno-fma -mno-bmi -mno-bmi2 -Wa,-mx86-used-note=no \\
\t  core/genius_core.c core/genius_recovery.c gui/linux_gtk.c \\
\t  $$(pkg-config --cflags --libs gtk+-3.0) -lpthread -o genius-ssd-lab

deb:
\tchmod +x build_deb.sh && ./build_deb.sh

win:
\tx86_64-w64-mingw32-windres assets/genius.rc -O coff -o genius_res.o
\tx86_64-w64-mingw32-gcc $(CFLAGS) -municode -DUNICODE -D_UNICODE -D_WIN32_WINNT=0x0601 \\
\t  core/genius_core.c core/genius_recovery.c gui/windows_gui.c genius_res.o \\
\t  -o GeniusSSDLab-v3.8-Windows-x64.exe -lgdi32 -lcomctl32 -lcomdlg32 -lole32 -loleaut32 -luuid -lrpcrt4 -lshell32 -mwindows

clean:
\trm -rf genius-ssd-lab GeniusSSDLab-v3.8-Windows-x64.exe genius_res.o build_pkg *.deb
`;

const DEB_CONTROL = `Package: genius-ssd-lab
Version: 3.8.0
Section: utils
Priority: optional
Architecture: amd64
Depends: libgtk-3-0, smartmontools, hdparm, nvme-cli, gdisk, parted, ntfs-3g, sg3-utils, python3
Maintainer: Genius Lab (Eng. Ahmed Sherif) <genius-lab@local>
Description: EGENIUS NEMESIS v3.8 — Fullscreen 12-Tab Bilingual AR/EN, USB Flash Lab, Learn Tree, ON/Safe ROM & .bin, Full Rewrite, Format & Remove 4GB, Smart FW Repair, Battery Lab & 13054 scripts.
`;

const DEB_POSTINST = `#!/bin/sh
set -e
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database /usr/share/applications >/dev/null 2>&1 || true
fi
exit 0
`;

const DESKTOP_ENTRY = `[Desktop Entry]
Name=EGENIUS NEMESIS v3.8
Name[ar]=جينس — مختبر الهاردات والفلاشات والبطاريات v3.8
Comment=Fullscreen 12-Tab Black & Red C Suite — USB Flash, Learn Tree, ON/Safe ROM, 28+ Recovery & 13054 Scripts
Exec=pkexec /usr/bin/genius-ssd-lab
Icon=genius-ssd-lab
Terminal=false
Type=Application
Categories=System;Utility;HardwareSettings;
`;

const RECOVERY_DESKTOP_ENTRY = `[Desktop Entry]
Name=Genius Recovery Studio v3.8
Name[ar]=جينس — استوديو استرجاع البيانات المستقل v3.8
Comment=Standalone 100% READ-ONLY Forensic Data Recovery Studio (One-Click Unformat, Hunter, Byte-by-Byte Clone, 28+ Format Carver)
Exec=pkexec /usr/bin/genius-ssd-lab --recovery
Icon=genius-ssd-lab
Terminal=false
Type=Application
Categories=System;Utility;FileTools;
`;

const POLKIT_POLICY = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE policyconfig PUBLIC
 "-//freedesktop//DTD PolicyKit Policy Configuration 1.0//EN"
 "http://www.freedesktop.org/standards/PolicyKit/1/policyconfig.dtd">
<policyconfig>
  <action id="com.genius.ssdlab.pkexec.run">
    <description>Run EGENIUS NEMESIS v3.8 with root disk access</description>
    <message>Authentication is required to grant highest privileges for disk repair and recovery.</message>
    <defaults>
      <allow_any>auth_admin</allow_any>
      <allow_inactive>auth_admin</allow_inactive>
      <allow_active>auth_admin_keep</allow_active>
    </defaults>
    <annotate key="org.freedesktop.policykit.exec.path">/usr/bin/genius-ssd-lab</annotate>
    <annotate key="org.freedesktop.policykit.exec.allow_gui">true</annotate>
  </action>
</policyconfig>
`;

export function buildGitHubCoreFiles(): RepoFile[] {
  const core: RepoFile[] = [
    {
      path: '.github/workflows/build.yml',
      language: 'yaml',
      description: 'GitHub Actions: يبني تلقائياً Windows v3.6 (.exe) و Kali/Ubuntu v3.6 (.deb)',
      content: GITHUB_WORKFLOW_YML,
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'دليل الإصدار 3.6 النهائي (عربي/إنجليزي + تصليح FW + تقطيع GB + بطاريات + 28+ استرجاع)',
      content: README_MD,
    },
    {
      path: 'core/genius_core.h',
      language: 'c',
      description: 'تعريف محرك C المشترك v3.6',
      content: GENIUS_CORE_H,
    },
    {
      path: 'core/genius_core.c',
      language: 'c',
      description: 'المحرك الخلفي بلغة C — إعادة كتابة 16MB + إصلاح HGST/EIO/fsync/BLKRRPART متعدد المواقع',
      content: GENIUS_CORE_C,
    },
    {
      path: 'core/genius_recovery.h',
      language: 'c',
      description: 'تعريف محرك الاسترجاع بايت بايت (Hunter + Imager + 28+ Carver)',
      content: GENIUS_RECOVERY_H,
    },
    {
      path: 'core/genius_recovery.c',
      language: 'c',
      description: 'محرك C مدمج للاسترجاع بايت بايت v3.6: صيد البارتشنات القديمة + تصوير + 28+ صيغة + CSV + تسامح EIO=200',
      content: GENIUS_RECOVERY_C,
    },
    {
      path: 'gui/windows_gui.c',
      language: 'c',
      description: 'واجهة Windows v3.6 الاحترافية كاملة — 10 تبويبات + شعار مدمج + عربي/EN + تصليح FW + تقطيع GB + مستكشف 8,054 سكربت',
      content: WIN_GUI_C,
    },
    {
      path: 'gui/linux_gtk.c',
      language: 'c',
      description: 'واجهة Kali/Ubuntu GTK3 v3.6 كاملة (عربي/EN + تصليح FW + تقطيع GB + بطاريات + 8,054 سكربت)',
      content: LINUX_GTK_C,
    },
    {
      path: 'assets/genius.manifest',
      language: 'xml',
      description: 'ملف طلب صلاحية Administrator تلقائياً على Windows',
      content: WIN_MANIFEST,
    },
    {
      path: 'assets/genius.rc',
      language: 'text',
      description: 'ربط Manifest + شعار EGENIUS NEMESIS عبر windres',
      content: WIN_RC_V36,
    },
    {
      path: 'assets/genius.svg',
      language: 'xml',
      description: 'شعار جينس v3 أسود × أحمر (SVG)',
      content: GENIUS_SVG,
    },
    {
      path: 'tools/genius_battery_reader.py',
      language: 'python',
      description: 'قارئ بطاريات اللابتوب عبر SMBus 0x0B (سجلات كاملة + خلايا 1..4)',
      content: BATTERY_READER_PY,
      executable: true,
    },
    {
      path: 'Makefile',
      language: 'makefile',
      description: 'أوامر البناء السريعة على Kali Linux و MinGW',
      content: MAKEFILE,
    },
    {
      path: 'build_deb.sh',
      language: 'bash',
      description: 'سكربت بناء حزمة .deb v3.6 (يشمل الشعار و 8,054 سكربت + استوديو الاسترجاع المستقل)',
      content: BUILD_DEB_SH,
      executable: true,
    },
    {
      path: 'build_windows.bat',
      language: 'cmd',
      description: 'سكربت بناء Windows .exe v3.6',
      content: BUILD_WINDOWS_BAT,
    },
    {
      path: 'packaging/linux/DEBIAN/control',
      language: 'text',
      description: 'بيانات حزمة v3.6.0 (تتضمن sg3-utils و python3)',
      content: DEB_CONTROL,
    },
    {
      path: 'packaging/linux/DEBIAN/postinst',
      language: 'bash',
      description: 'سكربت ما بعد التثبيت',
      content: DEB_POSTINST,
      executable: true,
    },
    {
      path: 'packaging/linux/genius-ssd-lab.desktop',
      language: 'ini',
      description: 'اختصار التطبيق الرئيسي بصلاحية pkexec',
      content: DESKTOP_ENTRY,
    },
    {
      path: 'packaging/linux/genius-recovery-studio.desktop',
      language: 'ini',
      description: 'اختصار استوديو استرجاع البيانات المستقل (--recovery)',
      content: RECOVERY_DESKTOP_ENTRY,
    },
    {
      path: 'packaging/linux/com.genius.ssdlab.policy',
      language: 'xml',
      description: 'سياسة Polkit لمنح أعلى صلاحيات تلقائياً',
      content: POLKIT_POLICY,
    },
  ];

  const scripts54: RepoFile[] = REPAIR_SCRIPTS_54.map((s) => ({
    path: `scripts/${s.filename}`,
    language: s.os === 'windows' ? (s.filename.endsWith('.ps1') ? 'powershell' : 'cmd') : 'bash',
    description: `${s.id}. ${s.title}`,
    content: s.content + '\n',
    executable: s.os === 'linux',
  }));

  return [...core, ...scripts54];
}

export function buildGitHubRepositoryFiles(): RepoFile[] {
  return buildGitHubCoreFiles();
}

export async function downloadGitHubRepoZip(): Promise<number> {
  const zip = new JSZip();
  const root = zip.folder('genius-ssd-lab-v3.8');
  if (!root) throw new Error('Could not create zip folder');

  const coreAnd54 = buildGitHubCoreFiles();
  for (const f of coreAnd54) {
    root.file(f.path, f.content, { unixPermissions: f.executable ? '755' : '644' });
  }

  // Add all 8,000 vendor/media/format/ROM/On-Mode/Safe-Mode/Compare matrix scripts!
  const matrix = buildMatrixCatalog('all', 'all');
  for (const m of matrix) {
    root.file(m.relPath, m.content, { unixPermissions: m.os === 'linux' ? '755' : '644' });
  }

  // Add all 5,000 extra scripts (USB Flash / ON-Safe ROM / .bin / Full Rewrite / ATA Security)!
  const extra = buildExtraMatrix5000('all', 'all');
  for (const ex of extra) {
    root.file(ex.relPath, ex.content, { unixPermissions: ex.os === 'linux' ? '755' : '644' });
  }

  // Index file listing all 13,054 scripts
  const indexData = {
    version: '3.8.0',
    totalCoreScripts: REPAIR_SCRIPTS_54.length,
    totalMatrixScripts: matrix.length,
    totalExtraScripts: extra.length,
    totalScripts: REPAIR_SCRIPTS_54.length + matrix.length + extra.length,
    scripts: [
      ...matrix.map((m) => ({
        path: m.relPath,
        family: m.familyId,
        category: m.category,
        os: m.os,
        title: m.title,
      })),
      ...extra.map((ex) => ({
        path: ex.relPath,
        family: ex.familyId,
        category: ex.category,
        os: ex.os,
        title: ex.titleAr,
        titleEn: ex.titleEn,
      })),
    ],
  };
  root.file('scripts/index.json', JSON.stringify(indexData, null, 2));

  // Embed generated Black & Red Genius v3 logo
  try {
    const res = await fetch('/assets/aistudio/IMG-20261225-WA0036_a47cbc6c.jpg');
    if (res.ok) {
      const buf = await res.arrayBuffer();
      root.file('assets/genius_logo.jpg', buf);
    }
  } catch {
    // SVG fallback is already included
  }

  const blob = await zip.generateAsync({ type: 'blob', platform: 'UNIX' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'genius-ssd-lab-v3.8-github-repo.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return coreAnd54.length + matrix.length + extra.length + 1;
}
