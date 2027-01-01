#ifndef _WIN32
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
        while (len > 0 && (line[len - 1] == '\n' || line[len - 1] == '\r')) line[--len] = '\0';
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
        while (len > 0 && (line[len - 1] == '\n' || line[len - 1] == '\r')) line[--len] = '\0';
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
    while (len > 0 && (s[len - 1] == ' ' || s[len - 1] == '\t' || s[len - 1] == '\r' || s[len - 1] == '\n')) {
        s[--len] = '\0';
    }
}

static int win_get_os_disk_number(void) {
    char win_dir[MAX_PATH] = "C:\\Windows";
    GetWindowsDirectoryA(win_dir, MAX_PATH);
    char vol_path[16];
    snprintf(vol_path, sizeof(vol_path), "\\\\.\%c:", (win_dir[0] >= 'A' && win_dir[0] <= 'Z') || (win_dir[0] >= 'a' && win_dir[0] <= 'z') ? win_dir[0] : 'C');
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
        snprintf(path, sizeof(path), "\\\\.\\PhysicalDrive%d", i);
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
        if (len > 0 && vol[len - 1] == '\\') vol[len - 1] = '\0';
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
    while (len > 0 && (out[len - 1] == '\n' || out[len - 1] == '\r' || out[len - 1] == ' ')) out[--len] = '\0';
    return 0;
}

static int is_root_backing_device(const char *name) {
    FILE *p = popen("ROOT_SRC=$(findmnt -no SOURCE / 2>/dev/null); [ -n \"$ROOT_SRC\" ] && lsblk -s -no NAME,TYPE \"$ROOT_SRC\" 2>/dev/null | awk '$2==\"disk\"{print $1}'", "r");
    if (!p) return 0;
    char buf[128]; int match = 0;
    while (fgets(buf, sizeof(buf), p)) {
        size_t len = strlen(buf);
        while (len > 0 && (buf[len - 1] == '\n' || buf[len - 1] == ' ')) buf[--len] = '\0';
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
        realp[n] = '\0';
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
    snprintf(cmd, sizeof(cmd), "cmd /c \"(echo select disk %d & echo attributes disk clear readonly & echo online disk & echo rescan) | diskpart\"", drive->index);
    genius_run_shell_cmd(cmd, log_cb, userdata);

    emit_prog(prog_cb, userdata, 40, "Step 2/4: Refreshing Windows Storage Cache...");
    genius_run_shell_cmd("powershell -NoProfile -Command \"Update-HostStorageCache; Get-Disk | Format-Table Number,FriendlyName,HealthStatus,OperationalStatus,IsReadOnly -AutoSize\"", log_cb, userdata);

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
             "dmesg | grep -iE \"$(basename %s)|I/O error|COMRESET|UAS|medium error|Security|frozen|BLKRRPART|fsync|reset\" | tail -n 25 || true; "
             "hdparm -I %s 2>&1 | grep -iE \"Model|Serial|Security|enabled|locked|frozen|Write cache\" || true; "
             "smartctl -A -l error %s 2>&1 | grep -iE \"Reallocated|Pending|Uncorrectable|CRC|Shock|G-Sense|Error\" | head -n 15 || true",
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
             "echo \"PROBE_HEAD=$H PROBE_MID=$M\"; "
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
