export const GENIUS_RECOVERY_H = `#ifndef GENIUS_RECOVERY_H
#define GENIUS_RECOVERY_H

#include "genius_core.h"
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* Request graceful stop for an active recovery/carving/cloning scan */
void genius_recovery_request_stop(void);

/*
 * Fast read-only probe: checks non-zero block density across head, middle, and tail
 * of a formatted SSD or HDD to tell honestly whether data is recoverable or TRIM/zeroed.
 * Returns non-zero percentage (0..100), or negative on open/read error.
 */
int genius_probe_recoverability(
    const GeniusDriveInfo *drive,
    GeniusLogCallback log_cb,
    void *userdata
);

/*
 * Byte-by-Byte Old Partition & Filesystem Hunter (READ-ONLY).
 * Scans the entire physical drive ignoring the current partition table to find
 * previous wiped/re-partitioned NTFS, exFAT, FAT32, ext2/3/4 superblocks, and backup GPT.
 * Logs exact byte offsets, sector numbers, sizes, and writes genius_old_partitions.txt.
 * Returns number of candidate old filesystems found, or negative on fatal open error.
 */
int genius_hunt_old_partitions(
    const GeniusDriveInfo *drive,
    const char *out_dir,
    uint64_t max_scan_gb,
    GeniusLogCallback log_cb,
    GeniusProgressCallback prog_cb,
    void *userdata
);

/*
 * Byte-by-Byte Raw Disk Imager / Cloner (READ-ONLY on source).
 * Reads every byte from offset 0 to end using 16 MiB high-speed reads with automatic
 * fallback to 4 KiB -> 512 B sector-by-sector reads on bad sectors (EIO).
 * Writes raw .img + .mapfile so you recover 100% of readable bytes safely.
 */
int genius_clone_byte_by_byte(
    const GeniusDriveInfo *drive,
    const char *out_dir,
    uint64_t max_clone_gb,
    GeniusLogCallback log_cb,
    GeniusProgressCallback prog_cb,
    void *userdata
);

/*
 * Blazing-fast 16 MiB Sliding-Overlap Read-Only Byte-by-Byte Unformat File Carver (v3.6).
 * Recovers 28+ formats into organized subfolders inside out_dir AND writes
 * genius_recovery_map.csv (exact byte offset + size of every recovered file):
 *   JPG, PNG, GIF, BMP, TIFF, CR2, NEF, PSD, WEBP, HEIC, PDF, DOC/XLS/PPT (OLE2),
 *   DOCX, XLSX, PPTX, EPUB, APK, ZIP, RAR, 7z, GZ, BZ2, XZ, TAR, MP4/MOV/M4A,
 *   MKV/WebM, AVI, WAV, MP3, FLAC, OGG, PST, SQLite (+ counts NTFS MFT FILE0 records!).
 * NEVER writes a byte to the source drive.
 * Returns total recovered files, or negative on fatal open error.
 */
int genius_carve_drive(
    const GeniusDriveInfo *drive,
    const char *out_dir,
    uint64_t max_scan_gb,
    GeniusLogCallback log_cb,
    GeniusProgressCallback prog_cb,
    void *userdata
);

#ifdef __cplusplus
}
#endif

#endif /* GENIUS_RECOVERY_H */
`;

export const GENIUS_RECOVERY_C = `#ifndef _WIN32
  #define _GNU_SOURCE
  #define _FILE_OFFSET_BITS 64
#endif
#include "genius_recovery.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>
#include <sys/stat.h>

#ifdef _WIN32
  #define _WIN32_WINNT 0x0601
  #include <windows.h>
  #include <direct.h>
  #define MKDIR_ONE(p) _mkdir(p)
#else
  #include <fcntl.h>
  #include <unistd.h>
  #include <sys/time.h>
  #define MKDIR_ONE(p) mkdir(p, 0755)
#endif

#define CARVE_READ_SIZE    (16ULL * 1024ULL * 1024ULL)
#define CARVE_OVERLAP_SIZE (4ULL * 1024ULL * 1024ULL)
#define CARVE_BUF_TOTAL    (CARVE_READ_SIZE + CARVE_OVERLAP_SIZE)
#define SCAN_STEP_4K       4096ULL
#define SCAN_STEP_512      512ULL

static volatile int g_stop_scan = 0;

void genius_recovery_request_stop(void) {
    g_stop_scan = 1;
}

static double rec_now_sec(void) {
#ifdef _WIN32
    return (double)GetTickCount64() / 1000.0;
#else
    struct timeval tv;
    gettimeofday(&tv, NULL);
    return (double)tv.tv_sec + (double)tv.tv_usec / 1000000.0;
#endif
}

static void rec_log(GeniusLogCallback cb, void *ud, const char *msg) {
    if (cb && msg) cb(msg, ud);
}

static void rec_prog(GeniusProgressCallback cb, void *ud, int pct, const char *msg) {
    if (cb) cb(pct < 0 ? 0 : (pct > 100 ? 100 : pct), msg ? msg : "", ud);
}

static void ensure_dir_tree(const char *path) {
    char tmp[512];
    snprintf(tmp, sizeof(tmp), "%s", path);
    size_t len = strlen(tmp);
    while (len > 1 && (tmp[len - 1] == '/' || tmp[len - 1] == '\\\\')) tmp[--len] = '\\0';
    for (char *p = tmp + 1; *p; p++) {
        if (*p == '/' || *p == '\\\\') {
            char c = *p; *p = '\\0';
            if (tmp[0] && !(strlen(tmp) == 2 && tmp[1] == ':')) MKDIR_ONE(tmp);
            *p = c;
        }
    }
    MKDIR_ONE(tmp);
}

/* Platform-agnostic read-only raw device wrapper */
typedef struct {
#ifdef _WIN32
    HANDLE h;
#else
    int fd;
#endif
    int valid;
} RawReader;

static RawReader raw_open_ro(const char *path) {
    RawReader r;
    r.valid = 0;
#ifdef _WIN32
    r.h = CreateFileA(path, GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE,
                      NULL, OPEN_EXISTING, FILE_FLAG_SEQUENTIAL_SCAN, NULL);
    if (r.h != INVALID_HANDLE_VALUE) r.valid = 1;
#else
    r.fd = open(path, O_RDONLY);
    if (r.fd >= 0) r.valid = 1;
#endif
    return r;
}

static int raw_seek_ro(RawReader *r, uint64_t offset) {
#ifdef _WIN32
    LARGE_INTEGER li;
    li.QuadPart = (LONGLONG)offset;
    return SetFilePointerEx(r->h, li, NULL, FILE_BEGIN) ? 0 : -1;
#else
    return (lseek(r->fd, (off_t)offset, SEEK_SET) == (off_t)-1) ? -1 : 0;
#endif
}

static int64_t raw_read_ro(RawReader *r, uint8_t *buf, size_t len) {
#ifdef _WIN32
    DWORD rd = 0;
    if (!ReadFile(r->h, buf, (DWORD)len, &rd, NULL)) return -1;
    return (int64_t)rd;
#else
    ssize_t rd = read(r->fd, buf, len);
    return (int64_t)rd;
#endif
}

static void raw_close_ro(RawReader *r) {
    if (!r->valid) return;
#ifdef _WIN32
    CloseHandle(r->h);
#else
    close(r->fd);
#endif
    r->valid = 0;
}

static uint16_t read_le16(const uint8_t *p) {
    return (uint16_t)p[0] | ((uint16_t)p[1] << 8);
}

static uint32_t read_be32(const uint8_t *p) {
    return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) | ((uint32_t)p[2] << 8) | (uint32_t)p[3];
}

static uint32_t read_le32(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8) | ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static uint64_t read_le64(const uint8_t *p) {
    return (uint64_t)read_le32(p) | ((uint64_t)read_le32(p + 4) << 32);
}

static uint32_t read_synchsafe(const uint8_t *p) {
    return ((uint32_t)(p[0] & 0x7F) << 21) | ((uint32_t)(p[1] & 0x7F) << 14) |
           ((uint32_t)(p[2] & 0x7F) << 7)  |  (uint32_t)(p[3] & 0x7F);
}

int genius_probe_recoverability(const GeniusDriveInfo *drive, GeniusLogCallback log_cb, void *userdata) {
    if (!drive) return -1;
    RawReader r = raw_open_ro(drive->path);
    if (!r.valid) {
        rec_log(log_cb, userdata, "[ERROR] Cannot open drive READ-ONLY (Run as Administrator / Root).");
        return -2;
    }

    uint64_t sample_sz = 1024ULL * 1024ULL;
    uint8_t *buf = (uint8_t *)malloc((size_t)sample_sz);
    if (!buf) { raw_close_ro(&r); return -3; }

    uint64_t sz = drive->size_bytes > sample_sz ? drive->size_bytes - sample_sz : 0;
    uint64_t offsets[6] = { 0, sz / 10, sz / 4, sz / 2, (sz * 3) / 4, (sz * 9) / 10 };

    uint64_t total_bytes = 0, nonzero_bytes = 0;
    int read_errors = 0;
    for (int i = 0; i < 6; i++) {
        uint64_t off = (offsets[i] / 4096ULL) * 4096ULL;
        if (raw_seek_ro(&r, off) != 0) { read_errors++; continue; }
        int64_t n = raw_read_ro(&r, buf, (size_t)sample_sz);
        if (n <= 0) { read_errors++; continue; }
        total_bytes += (uint64_t)n;
        for (int64_t j = 0; j < n; j += 16) {
            if (buf[j] != 0x00 && buf[j] != 0xFF) nonzero_bytes += 16;
        }
    }

    free(buf);
    raw_close_ro(&r);

    if (total_bytes == 0) {
        rec_log(log_cb, userdata, "[EIO] فشل القراءة من جميع المناطق — غالباً كابل/USB أدابتور/DVD Caddy تالف أو باور ضعيف!");
        return -4;
    }
    int pct = (int)((nonzero_bytes * 100ULL) / total_bytes);
    if (pct > 100) pct = 100;

    char msg[400];
    if (pct <= 1) {
        snprintf(msg, sizeof(msg),
                 "[TRIM / ZERO] نسبة البيانات غير الفارغة: %d%% (أخطاء قراءة: %d) — غالباً الهارد متصفّر أو اتعمل له TRIM.",
                 pct, read_errors);
    } else {
        snprintf(msg, sizeof(msg),
                 "[RECOVERABLE!] نسبة البيانات الحقيقية: %d%% (أخطاء قراءة: %d) — جاهز لصيد البارتشنات القديمة + الاسترجاع بايت بايت!",
                 pct, read_errors);
    }
    rec_log(log_cb, userdata, msg);
    return pct;
}

/* ===== 1) OLD PARTITION & FILESYSTEM HUNTER (BYTE-BY-BYTE) ===== */
int genius_hunt_old_partitions(const GeniusDriveInfo *drive, const char *out_dir, uint64_t max_scan_gb,
                               GeniusLogCallback log_cb, GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || !out_dir || !out_dir[0]) return -1;
    g_stop_scan = 0;
    ensure_dir_tree(out_dir);

    RawReader r = raw_open_ro(drive->path);
    if (!r.valid) {
        rec_log(log_cb, userdata, "[ERROR] Cannot open drive READ-ONLY for partition hunt (Run as Admin/Root).");
        return -2;
    }

    uint8_t *buf = (uint8_t *)malloc((size_t)CARVE_READ_SIZE);
    if (!buf) { raw_close_ro(&r); return -3; }

    char rep_path[640];
    snprintf(rep_path, sizeof(rep_path), "%s/genius_old_partitions.txt", out_dir);
    FILE *rep = fopen(rep_path, "w");
    if (rep) {
        fprintf(rep, "GENIUS LAB v3.6 — OLD PARTITION & FILESYSTEM HUNTER\\nDrive: %s (%s)\\nSize: %llu bytes\\n\\n",
                drive->path, drive->model, (unsigned long long)drive->size_bytes);
    }

    uint64_t limit = drive->size_bytes;
    if (max_scan_gb > 0) {
        uint64_t cap = max_scan_gb * 1024ULL * 1024ULL * 1024ULL;
        if (limit == 0 || cap < limit) limit = cap;
    }
    if (limit == 0) limit = 64ULL * 1024ULL * 1024ULL * 1024ULL;

    char m0[512];
    snprintf(m0, sizeof(m0), "[HUNTER v3.6] Scanning %s byte-by-byte for wiped NTFS/exFAT/FAT32/ext4/GPT signatures...", drive->path);
    rec_log(log_cb, userdata, m0);

    uint64_t scanned = 0;
    int found = 0, eio_cnt = 0;
    double t0 = rec_now_sec();

    while (scanned < limit && !g_stop_scan) {
        size_t to_read = (size_t)((limit - scanned < CARVE_READ_SIZE) ? (limit - scanned) : CARVE_READ_SIZE);
        int64_t got = raw_read_ro(&r, buf, to_read);
        if (got < 0) {
            eio_cnt++;
            if (eio_cnt >= 200) { rec_log(log_cb, userdata, "[ABORT] Too many I/O errors during hunt — clone with Byte-by-Byte Imager first!"); break; }
            uint64_t sk = (eio_cnt < 10) ? (256ULL * 1024ULL) : (1024ULL * 1024ULL);
            scanned += sk;
            raw_seek_ro(&r, scanned);
            continue;
        }
        if (got == 0) break;
        eio_cnt = 0;

        for (size_t off = 0; off + 2048 <= (size_t)got && !g_stop_scan; off += 512) {
            const uint8_t *p = buf + off;
            uint64_t abs_off = scanned + off;
            uint64_t lba = abs_off / 512ULL;

            /* NTFS Boot Sector */
            if (p[0] == 0xEB && p[1] == 0x52 && p[2] == 0x90 && memcmp(p + 3, "NTFS    ", 8) == 0 &&
                p[510] == 0x55 && p[511] == 0xAA) {
                uint64_t secs = read_le64(p + 40);
                double gb = (double)secs * 512.0 / (1024.0 * 1024.0 * 1024.0);
                if (gb > 0.05 && gb < 20000.0) {
                    found++;
                    char hit[800];
                    snprintf(hit, sizeof(hit), "[FOUND NTFS] byte=%llu LBA=%llu (~%.2f GB) | mount -o ro,offset=%llu %s /mnt/old_ntfs",
                             (unsigned long long)abs_off, (unsigned long long)lba, gb, (unsigned long long)abs_off, drive->path);
                    rec_log(log_cb, userdata, hit);
                    if (rep) fprintf(rep, "%s\\n", hit);
                }
            }
            /* exFAT Boot Sector */
            else if (p[0] == 0xEB && p[1] == 0x76 && p[2] == 0x90 && memcmp(p + 3, "EXFAT   ", 8) == 0 &&
                     p[510] == 0x55 && p[511] == 0xAA) {
                uint64_t secs = read_le64(p + 72);
                double gb = (double)secs * 512.0 / (1024.0 * 1024.0 * 1024.0);
                if (gb > 0.05 && gb < 20000.0) {
                    found++;
                    char hit[800];
                    snprintf(hit, sizeof(hit), "[FOUND exFAT] byte=%llu LBA=%llu (~%.2f GB) | mount -o ro,offset=%llu %s /mnt/old_exfat",
                             (unsigned long long)abs_off, (unsigned long long)lba, gb, (unsigned long long)abs_off, drive->path);
                    rec_log(log_cb, userdata, hit);
                    if (rep) fprintf(rep, "%s\\n", hit);
                }
            }
            /* FAT32 Boot Sector */
            else if (p[0] == 0xEB && p[2] == 0x90 && memcmp(p + 82, "FAT32   ", 8) == 0 &&
                     p[510] == 0x55 && p[511] == 0xAA) {
                uint32_t secs32 = read_le32(p + 32);
                double gb = (double)secs32 * 512.0 / (1024.0 * 1024.0 * 1024.0);
                if (gb > 0.05 && gb < 4096.0) {
                    found++;
                    char hit[512];
                    snprintf(hit, sizeof(hit), "[FOUND FAT32] byte=%llu LBA=%llu (~%.2f GB)",
                             (unsigned long long)abs_off, (unsigned long long)lba, gb);
                    rec_log(log_cb, userdata, hit);
                    if (rep) fprintf(rep, "%s\\n", hit);
                }
            }
            /* ext2/ext3/ext4 Superblock (+1024 bytes, magic 0xEF53 at +1080) */
            else if (p[1080] == 0x53 && p[1081] == 0xEF) {
                uint32_t blk_cnt = read_le32(p + 1028);
                uint32_t log_bsz = read_le32(p + 1048);
                if (log_bsz <= 4 && blk_cnt > 1024) {
                    double gb = (double)blk_cnt * (double)(1024ULL << log_bsz) / (1024.0 * 1024.0 * 1024.0);
                    if (gb > 0.1 && gb < 20000.0) {
                        found++;
                        char hit[800];
                        snprintf(hit, sizeof(hit), "[FOUND ext2/3/4] byte=%llu LBA=%llu (~%.2f GB) | mount -o ro,noload,offset=%llu %s /mnt/old_ext",
                                 (unsigned long long)abs_off, (unsigned long long)lba, gb, (unsigned long long)abs_off, drive->path);
                        rec_log(log_cb, userdata, hit);
                        if (rep) fprintf(rep, "%s\\n", hit);
                    }
                }
            }
            /* GPT Header (Primary or Backup) */
            else if (memcmp(p, "EFI PART", 8) == 0 && read_le16(p + 10) == 1) {
                found++;
                char hit[300];
                snprintf(hit, sizeof(hit), "[FOUND GPT HDR] byte=%llu LBA=%llu (old partition table trace!)",
                         (unsigned long long)abs_off, (unsigned long long)lba);
                rec_log(log_cb, userdata, hit);
                if (rep) fprintf(rep, "%s\\n", hit);
            }
        }

        scanned += (uint64_t)got;
        double dt = rec_now_sec() - t0;
        double mbs = dt > 0.05 ? ((double)scanned / (1024.0 * 1024.0)) / dt : 0.0;
        int pct = (int)((scanned * 100ULL) / (limit ? limit : 1ULL));
        char st[220];
        snprintf(st, sizeof(st), "Hunting old partitions: %d found | %.0f MB/s | %llu MiB",
                 found, mbs, (unsigned long long)(scanned / (1024ULL * 1024ULL)));
        rec_prog(prog_cb, userdata, pct, st);
    }

    if (rep) fclose(rep);
    free(buf);
    raw_close_ro(&r);

    char done[800];
    snprintf(done, sizeof(done), "[HUNTER %s] Found %d old filesystem/partition signatures -> %s",
             g_stop_scan ? "STOPPED" : "DONE", found, rep_path);
    rec_log(log_cb, userdata, done);
    rec_prog(prog_cb, userdata, 100, done);
    return found;
}

/* ===== 2) BYTE-BY-BYTE RAW DISK IMAGER (16MB -> 4KB -> 512B FALLBACK ON EIO) ===== */
int genius_clone_byte_by_byte(const GeniusDriveInfo *drive, const char *out_dir, uint64_t max_clone_gb,
                              GeniusLogCallback log_cb, GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || !out_dir || !out_dir[0]) return -1;
    g_stop_scan = 0;
    ensure_dir_tree(out_dir);

    RawReader r = raw_open_ro(drive->path);
    if (!r.valid) {
        rec_log(log_cb, userdata, "[ERROR] Cannot open drive READ-ONLY for byte-by-byte imaging.");
        return -2;
    }

    char img_path[640], map_path[640];
    snprintf(img_path, sizeof(img_path), "%s/genius_raw_clone.img", out_dir);
    snprintf(map_path, sizeof(map_path), "%s/genius_raw_clone.mapfile", out_dir);

    FILE *out = fopen(img_path, "wb");
    if (!out) {
        raw_close_ro(&r);
        rec_log(log_cb, userdata, "[ERROR] Cannot create output .img file (check destination free space!).");
        return -3;
    }
    FILE *mapf = fopen(map_path, "w");
    if (mapf) fprintf(mapf, "offset_byte,length_byte,status\\n");

    uint8_t *buf = (uint8_t *)malloc((size_t)CARVE_READ_SIZE);
    uint8_t *zero512 = (uint8_t *)calloc(1, 4096);
    if (!buf || !zero512) {
        free(buf); free(zero512); fclose(out); if (mapf) fclose(mapf); raw_close_ro(&r); return -4;
    }

    uint64_t limit = drive->size_bytes;
    if (max_clone_gb > 0) {
        uint64_t cap = max_clone_gb * 1024ULL * 1024ULL * 1024ULL;
        if (limit == 0 || cap < limit) limit = cap;
    }
    if (limit == 0) limit = 64ULL * 1024ULL * 1024ULL * 1024ULL;

    char start_m[1400];
    snprintf(start_m, sizeof(start_m),
             "[BYTE-CLONE v3.6] READ-ONLY 16MB -> 4KB -> 512B clone %s -> %s (%.2f GB)",
             drive->path, img_path, (double)limit / (1024.0 * 1024.0 * 1024.0));
    rec_log(log_cb, userdata, start_m);

    uint64_t pos = 0, good_bytes = 0, bad_bytes = 0, bad_sectors = 0;
    double t0 = rec_now_sec();

    while (pos < limit && !g_stop_scan) {
        size_t chunk = (size_t)((limit - pos < CARVE_READ_SIZE) ? (limit - pos) : CARVE_READ_SIZE);
        raw_seek_ro(&r, pos);
        int64_t got = raw_read_ro(&r, buf, chunk);
        if (got > 0) {
            fwrite(buf, 1, (size_t)got, out);
            good_bytes += (uint64_t)got;
            pos += (uint64_t)got;
        } else {
            /* Bad region: drop down to 4 KiB then 512 B sector-by-sector! */
            uint64_t sub_end = pos + (chunk < 262144ULL ? chunk : 262144ULL);
            while (pos < sub_end && pos < limit && !g_stop_scan) {
                size_t s4 = (size_t)((limit - pos < SCAN_STEP_4K) ? (limit - pos) : SCAN_STEP_4K);
                raw_seek_ro(&r, pos);
                int64_t g4 = raw_read_ro(&r, buf, s4);
                if (g4 > 0) {
                    fwrite(buf, 1, (size_t)g4, out);
                    good_bytes += (uint64_t)g4;
                    pos += (uint64_t)g4;
                } else {
                    uint64_t s_end = pos + s4;
                    while (pos < s_end && !g_stop_scan) {
                        size_t s5 = (size_t)((s_end - pos < SCAN_STEP_512) ? (s_end - pos) : SCAN_STEP_512);
                        raw_seek_ro(&r, pos);
                        int64_t g5 = raw_read_ro(&r, buf, s5);
                        if (g5 > 0) {
                            fwrite(buf, 1, (size_t)g5, out);
                            good_bytes += (uint64_t)g5;
                            pos += (uint64_t)g5;
                        } else {
                            fwrite(zero512, 1, s5, out);
                            bad_bytes += s5;
                            bad_sectors++;
                            if (mapf) fprintf(mapf, "%llu,%zu,BAD_EIO\\n", (unsigned long long)pos, s5);
                            pos += s5;
                        }
                    }
                }
            }
        }

        double dt = rec_now_sec() - t0;
        double mbs = dt > 0.05 ? ((double)pos / (1024.0 * 1024.0)) / dt : 0.0;
        int pct = (int)((pos * 100ULL) / (limit ? limit : 1ULL));
        char st[220];
        snprintf(st, sizeof(st), "Cloning byte-by-byte: %.1f%% | %.0f MB/s | bad sectors: %llu",
                 (double)pos * 100.0 / (double)(limit ? limit : 1ULL), mbs, (unsigned long long)bad_sectors);
        rec_prog(prog_cb, userdata, pct, st);
    }

    fflush(out); fclose(out);
    if (mapf) fclose(mapf);
    free(buf); free(zero512);
    raw_close_ro(&r);

    char done[1400];
    snprintf(done, sizeof(done),
             "[BYTE-CLONE %s] Good: %.2f MB | Bad: %.2f KB (%llu sectors) -> %s",
             g_stop_scan ? "STOPPED" : "DONE",
             (double)good_bytes / (1024.0 * 1024.0),
             (double)bad_bytes / 1024.0,
             (unsigned long long)bad_sectors,
             img_path);
    rec_log(log_cb, userdata, done);
    rec_prog(prog_cb, userdata, 100, done);
    return (int)(bad_sectors == 0 ? 0 : 1);
}

/* ===== 3) 28+ FORMAT BYTE-BY-BYTE UNFORMAT CARVER + OFFSET MAP CSV ===== */
static size_t find_bytes(const uint8_t *buf, size_t start, size_t limit, const uint8_t *pat, size_t plen) {
    if (plen == 0 || limit < plen || start >= limit) return (size_t)-1;
    size_t max_i = limit - plen;
    for (size_t i = start; i <= max_i; i++) {
        if (buf[i] == pat[0] && memcmp(buf + i, pat, plen) == 0) return i;
    }
    return (size_t)-1;
}

static int is_mp4_box_type(const uint8_t *b) {
    static const char *boxes[] = {
        "ftyp", "moov", "mdat", "free", "skip", "wide", "uuid", "meta", "udta", "pnot", "pdin"
    };
    for (size_t i = 0; i < sizeof(boxes) / sizeof(boxes[0]); i++) {
        if (memcmp(b, boxes[i], 4) == 0) return 1;
    }
    return 0;
}

static size_t measure_mp4_size(const uint8_t *p, size_t avail) {
    size_t pos = 0;
    int seen_media = 0;
    while (pos + 8 <= avail && pos < (16ULL * 1024ULL * 1024ULL)) {
        uint32_t bsz = read_be32(p + pos);
        if (!is_mp4_box_type(p + pos + 4)) break;
        if (memcmp(p + pos + 4, "mdat", 4) == 0 || memcmp(p + pos + 4, "moov", 4) == 0) seen_media = 1;
        if (bsz == 1) {
            if (pos + 16 > avail) break;
            uint64_t ext = ((uint64_t)read_be32(p + pos + 8) << 32) | (uint64_t)read_be32(p + pos + 12);
            if (ext < 16 || ext > (16ULL * 1024ULL * 1024ULL) || pos + ext > avail) break;
            pos += (size_t)ext;
        } else if (bsz == 0) {
            break;
        } else {
            if (bsz < 8 || pos + bsz > avail) break;
            pos += bsz;
        }
    }
    return (seen_media && pos >= 4096) ? pos : 0;
}

static const char *classify_zip_ext(const uint8_t *p, size_t flen) {
    size_t probe = flen < 16384 ? flen : 16384;
    if (find_bytes(p, 0, probe, (const uint8_t *)"word/", 5) != (size_t)-1) return "docx";
    if (find_bytes(p, 0, probe, (const uint8_t *)"xl/", 3) != (size_t)-1) return "xlsx";
    if (find_bytes(p, 0, probe, (const uint8_t *)"ppt/", 4) != (size_t)-1) return "pptx";
    if (find_bytes(p, 0, probe, (const uint8_t *)"AndroidManifest", 15) != (size_t)-1) return "apk";
    if (find_bytes(p, 0, probe, (const uint8_t *)"application/epub+zip", 20) != (size_t)-1) return "epub";
    return "zip";
}

static void save_carved_file(const char *base_dir, const char *folder, const char *ext,
                             int id, uint64_t abs_byte_off, const uint8_t *data, size_t len, FILE *csv) {
    char dirp[512], filep[640];
    snprintf(dirp, sizeof(dirp), "%s/%s", base_dir, folder);
    ensure_dir_tree(dirp);
    snprintf(filep, sizeof(filep), "%s/genius_%05d.%s", dirp, id, ext);
    FILE *f = fopen(filep, "wb");
    if (f) {
        fwrite(data, 1, len, f);
        fclose(f);
    }
    if (csv) {
        fprintf(csv, "genius_%05d.%s,%s,%s,%llu,%zu\\n",
                id, ext, folder, ext, (unsigned long long)abs_byte_off, len);
    }
}

int genius_carve_drive(const GeniusDriveInfo *drive, const char *out_dir, uint64_t max_scan_gb,
                       GeniusLogCallback log_cb, GeniusProgressCallback prog_cb, void *userdata) {
    if (!drive || !out_dir || !out_dir[0]) return -1;
    g_stop_scan = 0;

    ensure_dir_tree(out_dir);
    RawReader r = raw_open_ro(drive->path);
    if (!r.valid) {
        rec_log(log_cb, userdata, "[ERROR] Cannot open drive READ-ONLY for carving (Run as Admin/Root).");
        return -2;
    }

    uint8_t *buf = (uint8_t *)malloc((size_t)CARVE_BUF_TOTAL);
    if (!buf) { raw_close_ro(&r); return -3; }

    char csv_path[640];
    snprintf(csv_path, sizeof(csv_path), "%s/genius_recovery_map.csv", out_dir);
    FILE *csv = fopen(csv_path, "w");
    if (csv) fprintf(csv, "filename,folder,ext,start_byte,size_bytes\\n");

    uint64_t limit_bytes = drive->size_bytes;
    if (max_scan_gb > 0) {
        uint64_t cap = max_scan_gb * 1024ULL * 1024ULL * 1024ULL;
        if (limit_bytes == 0 || cap < limit_bytes) limit_bytes = cap;
    }
    if (limit_bytes == 0) limit_bytes = 64ULL * 1024ULL * 1024ULL * 1024ULL;

    char start_msg[420];
    snprintf(start_msg, sizeof(start_msg),
             "[CARVER v3.6] Byte-by-byte READ-ONLY 16MB+4MB overlap scan on %s -> %s (28+ formats + CSV map)",
             drive->path, out_dir);
    rec_log(log_cb, userdata, start_msg);

    const uint8_t PNG_HDR[8]  = { 0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A };
    const uint8_t PNG_END[8]  = { 0x49,0x45,0x4E,0x44,0xAE,0x42,0x60,0x82 };
    const uint8_t PDF_HDR[5]  = { '%','P','D','F','-' };
    const uint8_t PDF_END[5]  = { '%','%','E','O','F' };
    const uint8_t ZIP_HDR[4]  = { 0x50,0x4B,0x03,0x04 };
    const uint8_t ZIP_END[4]  = { 0x50,0x4B,0x05,0x06 };
    const uint8_t OLE_HDR[8]  = { 0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1 };
    const uint8_t MKV_HDR[4]  = { 0x1A,0x45,0xDF,0xA3 };
    const uint8_t RAR_HDR[6]  = { 0x52,0x61,0x72,0x21,0x1A,0x07 };
    const uint8_t SZ_HDR[6]   = { 0x37,0x7A,0xBC,0xAF,0x27,0x1C };
    const uint8_t XZ_HDR[6]   = { 0xFD,0x37,0x7A,0x58,0x5A,0x00 };
    const uint8_t JPG_END[2]  = { 0xFF,0xD9 };

    uint64_t scanned = 0, zero_blocks = 0;
    size_t carry = 0;
    int recovered = 0;
    int c_jpg = 0, c_png = 0, c_pdf = 0, c_office = 0, c_video = 0, c_audio = 0, c_other = 0;
    uint64_t mft_records = 0;
    double t0 = rec_now_sec();
    int consecutive_eio = 0;

    while (scanned < limit_bytes && !g_stop_scan) {
        size_t to_read = (size_t)((limit_bytes - scanned < CARVE_READ_SIZE) ? (limit_bytes - scanned) : CARVE_READ_SIZE);
        int64_t got = raw_read_ro(&r, buf + carry, to_read);
        if (got < 0) {
            consecutive_eio++;
            uint64_t skip_step = (consecutive_eio < 8) ? (64ULL * 1024ULL) : (consecutive_eio < 32 ? 256ULL * 1024ULL : 1024ULL * 1024ULL);
            if (consecutive_eio == 1 || consecutive_eio % 16 == 0) {
                char em[180];
                snprintf(em, sizeof(em), "[READ WARN] EIO at %llu MiB — skipping %llu KiB (retry %d/200)...",
                         (unsigned long long)(scanned / (1024ULL * 1024ULL)),
                         (unsigned long long)(skip_step / 1024ULL), consecutive_eio);
                rec_log(log_cb, userdata, em);
            }
            if (consecutive_eio >= 200) {
                rec_log(log_cb, userdata, "[ABORT] Repeated EIO (200x) — run Byte-by-Byte Clone or replace USB/Caddy cable first!");
                break;
            }
            carry = 0;
            scanned += skip_step;
            raw_seek_ro(&r, scanned);
            continue;
        }
        if (got == 0 && carry == 0) break;
        consecutive_eio = 0;

        size_t total_in_buf = carry + (size_t)got;
        uint64_t buf_base_byte = scanned - (uint64_t)carry;
        int is_last = ((uint64_t)got < to_read) || (scanned + (uint64_t)got >= limit_bytes);
        size_t scan_end = is_last ? total_in_buf : (total_in_buf > CARVE_OVERLAP_SIZE ? total_in_buf - CARVE_OVERLAP_SIZE : 0);

        /* Fast skip if entire newly-read buffer is zero-filled (empty / TRIM space) */
        if (carry == 0 && got >= 4096) {
            int any_nz = 0;
            for (size_t zi = 0; zi < (size_t)got; zi += 64) {
                if (buf[zi] != 0) { any_nz = 1; break; }
            }
            if (!any_nz) {
                zero_blocks++;
                scanned += (uint64_t)got;
                double dt = rec_now_sec() - t0;
                double mbs = dt > 0.05 ? ((double)scanned / (1024.0 * 1024.0)) / dt : 0.0;
                int pct = (int)((scanned * 100ULL) / (limit_bytes ? limit_bytes : 1ULL));
                char stz[240];
                snprintf(stz, sizeof(stz), "Carving v3.6: %d files | Zeros:%llu | %.0f MB/s",
                         recovered, (unsigned long long)zero_blocks, mbs);
                rec_prog(prog_cb, userdata, pct, stz);
                continue;
            }
        }

        for (size_t off = 0; off + 32 < scan_end && !g_stop_scan; off += 512) {
            const uint8_t *p = buf + off;
            size_t avail = total_in_buf - off;
            uint64_t abs_off = buf_base_byte + (uint64_t)off;
            size_t saved_len = 0;

            /* Count NTFS MFT FILE0 records as diagnostic proof of old Windows files */
            if (p[0] == 'F' && p[1] == 'I' && p[2] == 'L' && p[3] == 'E' && p[4] == '0' && p[5] == 0x00) {
                mft_records++;
                continue;
            }

            /* JPEG */
            if (p[0] == 0xFF && p[1] == 0xD8 && p[2] == 0xFF &&
                (p[3] == 0xE0 || p[3] == 0xE1 || p[3] == 0xE2 || p[3] == 0xDB || p[3] == 0xEE)) {
                size_t end_lim = avail > (10ULL * 1024ULL * 1024ULL) ? (10ULL * 1024ULL * 1024ULL) : avail;
                size_t end_pos = find_bytes(buf, off + 256, off + end_lim, JPG_END, 2);
                if (end_pos != (size_t)-1) {
                    size_t flen = (end_pos + 2) - off;
                    if (flen >= 4096) {
                        recovered++; c_jpg++; saved_len = flen;
                        save_carved_file(out_dir, "JPG", "jpg", recovered, abs_off, p, flen, csv);
                    }
                }
            }
            /* PNG */
            else if (memcmp(p, PNG_HDR, 8) == 0) {
                size_t end_lim = avail > (12ULL * 1024ULL * 1024ULL) ? (12ULL * 1024ULL * 1024ULL) : avail;
                size_t end_pos = find_bytes(buf, off + 64, off + end_lim, PNG_END, 8);
                if (end_pos != (size_t)-1) {
                    size_t flen = (end_pos + 8) - off;
                    if (flen >= 512) {
                        recovered++; c_png++; saved_len = flen;
                        save_carved_file(out_dir, "PNG", "png", recovered, abs_off, p, flen, csv);
                    }
                }
            }
            /* PDF */
            else if (memcmp(p, PDF_HDR, 5) == 0) {
                size_t end_lim = avail > (16ULL * 1024ULL * 1024ULL) ? (16ULL * 1024ULL * 1024ULL) : avail;
                size_t end_pos = find_bytes(buf, off + 64, off + end_lim, PDF_END, 5);
                if (end_pos != (size_t)-1) {
                    size_t flen = (end_pos + 5) - off;
                    if (flen >= 256) {
                        recovered++; c_pdf++; saved_len = flen;
                        save_carved_file(out_dir, "PDF", "pdf", recovered, abs_off, p, flen, csv);
                    }
                }
            }
            /* ZIP / DOCX / XLSX / PPTX / APK */
            else if (memcmp(p, ZIP_HDR, 4) == 0) {
                size_t end_lim = avail > (16ULL * 1024ULL * 1024ULL) ? (16ULL * 1024ULL * 1024ULL) : avail;
                size_t end_pos = find_bytes(buf, off + 64, off + end_lim, ZIP_END, 4);
                if (end_pos != (size_t)-1 && end_pos + 22 <= total_in_buf) {
                    uint16_t cmt_len = (uint16_t)buf[end_pos + 20] | ((uint16_t)buf[end_pos + 21] << 8);
                    size_t flen = (end_pos + 22 + cmt_len) - off;
                    if (flen >= 128 && off + flen <= total_in_buf) {
                        const char *ext = classify_zip_ext(p, flen);
                        const char *dir = (strcmp(ext, "zip") == 0) ? "ARCHIVES" : (strcmp(ext, "apk") == 0 ? "APK" : "OFFICE_DOCS");
                        recovered++; c_office++; saved_len = flen;
                        save_carved_file(out_dir, dir, ext, recovered, abs_off, p, flen, csv);
                    }
                }
            }
            /* Legacy MS Office DOC/XLS/PPT (OLE2 Compound File) */
            else if (memcmp(p, OLE_HDR, 8) == 0) {
                size_t est = avail > (4ULL * 1024ULL * 1024ULL) ? (4ULL * 1024ULL * 1024ULL) : avail;
                if (est >= 4096) {
                    recovered++; c_office++; saved_len = 8192;
                    save_carved_file(out_dir, "OFFICE_LEGACY", "doc", recovered, abs_off, p, est, csv);
                }
            }
            /* MP4 / MOV / HEIC / M4A — ISO BMFF box walker */
            else if (p[4] == 'f' && p[5] == 't' && p[6] == 'y' && p[7] == 'p') {
                int is_heic = (memcmp(p + 8, "heic", 4) == 0 || memcmp(p + 8, "mif1", 4) == 0);
                int is_m4a  = (memcmp(p + 8, "M4A ", 4) == 0 || memcmp(p + 8, "M4B ", 4) == 0);
                size_t mp4_len = measure_mp4_size(p, avail);
                if (mp4_len == 0 && avail >= 65536) {
                    mp4_len = avail > (8ULL * 1024ULL * 1024ULL) ? (8ULL * 1024ULL * 1024ULL) : avail;
                }
                if (mp4_len >= 16384) {
                    recovered++; saved_len = mp4_len;
                    if (is_heic)     { c_other++; save_carved_file(out_dir, "IMAGES_OTHER", "heic", recovered, abs_off, p, mp4_len, csv); }
                    else if (is_m4a) { c_audio++; save_carved_file(out_dir, "AUDIO", "m4a", recovered, abs_off, p, mp4_len, csv); }
                    else             { c_video++; save_carved_file(out_dir, "VIDEO_MP4", "mp4", recovered, abs_off, p, mp4_len, csv); }
                }
            }
            /* MKV / WebM (EBML) */
            else if (memcmp(p, MKV_HDR, 4) == 0 &&
                     (find_bytes(p, 4, 64, (const uint8_t *)"matroska", 8) != (size_t)-1 ||
                      find_bytes(p, 4, 64, (const uint8_t *)"webm", 4) != (size_t)-1)) {
                size_t est = avail > (12ULL * 1024ULL * 1024ULL) ? (12ULL * 1024ULL * 1024ULL) : avail;
                if (est >= 65536) { recovered++; c_video++; saved_len = 65536; save_carved_file(out_dir, "VIDEO_MP4", "mkv", recovered, abs_off, p, est, csv); }
            }
            /* PSD (Adobe Photoshop) */
            else if (memcmp(p, "8BPS", 4) == 0 && p[4] == 0 && p[5] == 1) {
                size_t est = avail > (8ULL * 1024ULL * 1024ULL) ? (8ULL * 1024ULL * 1024ULL) : avail;
                if (est >= 8192) { recovered++; c_other++; saved_len = 8192; save_carved_file(out_dir, "IMAGES_OTHER", "psd", recovered, abs_off, p, est, csv); }
            }
            /* BMP */
            else if (p[0] == 'B' && p[1] == 'M' && p[6] == 0 && p[7] == 0 && p[8] == 0 && p[9] == 0) {
                uint32_t bsz = read_le32(p + 2);
                if (bsz >= 1024 && bsz <= (12ULL * 1024ULL * 1024ULL) && bsz <= avail) {
                    recovered++; c_other++; saved_len = bsz;
                    save_carved_file(out_dir, "IMAGES_OTHER", "bmp", recovered, abs_off, p, bsz, csv);
                }
            }
            /* GIF87a / GIF89a */
            else if (memcmp(p, "GIF89a", 6) == 0 || memcmp(p, "GIF87a", 6) == 0) {
                const uint8_t trailer = 0x3B;
                size_t end_lim = avail > (3ULL * 1024ULL * 1024ULL) ? (3ULL * 1024ULL * 1024ULL) : avail;
                size_t end_pos = find_bytes(buf, off + 64, off + end_lim, &trailer, 1);
                if (end_pos != (size_t)-1) {
                    size_t flen = (end_pos + 1) - off;
                    if (flen >= 512) { recovered++; c_other++; saved_len = flen; save_carved_file(out_dir, "IMAGES_OTHER", "gif", recovered, abs_off, p, flen, csv); }
                }
            }
            /* TIFF / Canon CR2 / Nikon NEF RAW */
            else if ((p[0] == 'I' && p[1] == 'I' && p[2] == 0x2A && p[3] == 0x00) ||
                     (p[0] == 'M' && p[1] == 'M' && p[2] == 0x00 && p[3] == 0x2A)) {
                int is_cr2 = (p[8] == 'C' && p[9] == 'R' && p[10] == 0x02);
                int is_nef = (find_bytes(p, 0, 256, (const uint8_t *)"NIKON", 5) != (size_t)-1);
                size_t flen = avail > (4ULL * 1024ULL * 1024ULL) ? (4ULL * 1024ULL * 1024ULL) : avail;
                if (flen >= 4096) {
                    recovered++; c_other++; saved_len = 4096;
                    save_carved_file(out_dir, "IMAGES_OTHER", is_cr2 ? "cr2" : (is_nef ? "nef" : "tif"), recovered, abs_off, p, flen, csv);
                }
            }
            /* RIFF (AVI / WAV / WEBP) */
            else if (memcmp(p, "RIFF", 4) == 0 &&
                     (memcmp(p + 8, "AVI ", 4) == 0 || memcmp(p + 8, "WAVE", 4) == 0 || memcmp(p + 8, "WEBP", 4) == 0)) {
                uint32_t rsize = read_le32(p + 4);
                size_t flen = (size_t)rsize + 8;
                if (flen >= 512 && flen <= (16ULL * 1024ULL * 1024ULL) && flen <= avail) {
                    const char *ext = (p[8] == 'A') ? "avi" : (p[8] == 'W' && p[9] == 'A') ? "wav" : "webp";
                    const char *dir = (p[8] == 'A') ? "VIDEO_MP4" : (p[8] == 'W' && p[9] == 'A') ? "AUDIO" : "IMAGES_OTHER";
                    recovered++; saved_len = flen;
                    if (p[8] == 'A') c_video++; else if (p[8] == 'W' && p[9] == 'A') c_audio++; else c_other++;
                    save_carved_file(out_dir, dir, ext, recovered, abs_off, p, flen, csv);
                }
            }
            /* MP3 (ID3v2) */
            else if (memcmp(p, "ID3", 3) == 0 && (p[3] == 2 || p[3] == 3 || p[3] == 4) && p[4] == 0) {
                uint32_t tag_sz = read_synchsafe(p + 6);
                size_t est = (size_t)tag_sz + (4ULL * 1024ULL * 1024ULL);
                if (est > avail) est = avail;
                if (est >= 16384 && tag_sz < (1024ULL * 1024ULL)) {
                    recovered++; c_audio++; saved_len = 16384;
                    save_carved_file(out_dir, "AUDIO", "mp3", recovered, abs_off, p, est, csv);
                }
            }
            /* FLAC / OGG */
            else if (memcmp(p, "fLaC", 4) == 0) {
                size_t est = avail > (8ULL * 1024ULL * 1024ULL) ? (8ULL * 1024ULL * 1024ULL) : avail;
                if (est >= 16384) { recovered++; c_audio++; saved_len = 16384; save_carved_file(out_dir, "AUDIO", "flac", recovered, abs_off, p, est, csv); }
            }
            else if (memcmp(p, "OggS", 4) == 0) {
                size_t est = avail > (4ULL * 1024ULL * 1024ULL) ? (4ULL * 1024ULL * 1024ULL) : avail;
                if (est >= 8192) { recovered++; c_audio++; saved_len = 8192; save_carved_file(out_dir, "AUDIO", "ogg", recovered, abs_off, p, est, csv); }
            }
            /* RAR / 7z / GZ / BZ2 / XZ / TAR / PST */
            else if (memcmp(p, RAR_HDR, 6) == 0) {
                size_t flen = avail > (8ULL * 1024ULL * 1024ULL) ? (8ULL * 1024ULL * 1024ULL) : avail;
                if (flen >= 1024) { recovered++; c_other++; saved_len = flen; save_carved_file(out_dir, "ARCHIVES", "rar", recovered, abs_off, p, flen, csv); }
            }
            else if (memcmp(p, SZ_HDR, 6) == 0) {
                size_t flen = avail > (8ULL * 1024ULL * 1024ULL) ? (8ULL * 1024ULL * 1024ULL) : avail;
                if (flen >= 1024) { recovered++; c_other++; saved_len = flen; save_carved_file(out_dir, "ARCHIVES", "7z", recovered, abs_off, p, flen, csv); }
            }
            else if (p[0] == 0x1F && p[1] == 0x8B && p[2] == 0x08 && (p[3] & 0xE0) == 0) {
                size_t flen = avail > (4ULL * 1024ULL * 1024ULL) ? (4ULL * 1024ULL * 1024ULL) : avail;
                if (flen >= 512) { recovered++; c_other++; saved_len = 4096; save_carved_file(out_dir, "ARCHIVES", "gz", recovered, abs_off, p, flen, csv); }
            }
            else if (p[0] == 'B' && p[1] == 'Z' && p[2] == 'h' && p[3] >= '1' && p[3] <= '9' && p[4] == 0x31 && p[5] == 0x41) {
                size_t flen = avail > (4ULL * 1024ULL * 1024ULL) ? (4ULL * 1024ULL * 1024ULL) : avail;
                if (flen >= 512) { recovered++; c_other++; saved_len = 4096; save_carved_file(out_dir, "ARCHIVES", "bz2", recovered, abs_off, p, flen, csv); }
            }
            else if (memcmp(p, XZ_HDR, 6) == 0) {
                size_t flen = avail > (4ULL * 1024ULL * 1024ULL) ? (4ULL * 1024ULL * 1024ULL) : avail;
                if (flen >= 512) { recovered++; c_other++; saved_len = 4096; save_carved_file(out_dir, "ARCHIVES", "xz", recovered, abs_off, p, flen, csv); }
            }
            else if (avail >= 512 && memcmp(p + 257, "ustar", 5) == 0) {
                size_t flen = avail > (8ULL * 1024ULL * 1024ULL) ? (8ULL * 1024ULL * 1024ULL) : avail;
                recovered++; c_other++; saved_len = 8192; save_carved_file(out_dir, "ARCHIVES", "tar", recovered, abs_off, p, flen, csv);
            }
            else if (p[0] == '!' && p[1] == 'B' && p[2] == 'D' && p[3] == 'N' && p[8] == 'S' && p[9] == 'M') {
                size_t flen = avail > (12ULL * 1024ULL * 1024ULL) ? (12ULL * 1024ULL * 1024ULL) : avail;
                recovered++; c_other++; saved_len = 16384; save_carved_file(out_dir, "OUTLOOK_PST", "pst", recovered, abs_off, p, flen, csv);
            }
            /* SQLite DB */
            else if (memcmp(p, "SQLite format 3\\0", 16) == 0) {
                uint32_t pg_sz = ((uint32_t)p[16] << 8) | (uint32_t)p[17];
                uint32_t pg_cnt = read_be32(p + 28);
                if (pg_sz == 1) pg_sz = 65536;
                uint64_t db_sz = (uint64_t)pg_sz * (uint64_t)pg_cnt;
                if (pg_sz >= 512 && db_sz >= 4096 && db_sz <= (12ULL * 1024ULL * 1024ULL) && db_sz <= avail) {
                    recovered++; c_other++; saved_len = (size_t)db_sz;
                    save_carved_file(out_dir, "DATABASES", "sqlite", recovered, abs_off, p, (size_t)db_sz, csv);
                }
            }

            if (saved_len > 512) {
                size_t advance = ((saved_len - 1) / 512) * 512;
                if (off + advance < scan_end) off += advance;
            }
        }

        scanned += (uint64_t)got;
        if (is_last) break;

        if (total_in_buf > CARVE_OVERLAP_SIZE) {
            carry = CARVE_OVERLAP_SIZE;
            memmove(buf, buf + (total_in_buf - carry), carry);
        } else {
            carry = total_in_buf;
        }

        double dt = rec_now_sec() - t0;
        double mbs = dt > 0.05 ? ((double)scanned / (1024.0 * 1024.0)) / dt : 0.0;
        int pct = (int)((scanned * 100ULL) / (limit_bytes ? limit_bytes : 1ULL));
        char st[240];
        snprintf(st, sizeof(st), "Carving: %d files | MFT:%llu | %.0f MB/s | %llu MiB",
                 recovered, (unsigned long long)mft_records, mbs, (unsigned long long)(scanned / (1024ULL * 1024ULL)));
        rec_prog(prog_cb, userdata, pct, st);
    }

    if (csv) fclose(csv);
    free(buf);
    raw_close_ro(&r);

    char done_msg[480];
    snprintf(done_msg, sizeof(done_msg),
             "[CARVER v3.6 %s] %d files (JPG:%d PNG:%d PDF:%d DOC/ZIP:%d VID:%d AUD:%d Other:%d | MFT:%llu | Zeros:%llu) -> %s",
             g_stop_scan ? "STOPPED" : "DONE",
             recovered, c_jpg, c_png, c_pdf, c_office, c_video, c_audio, c_other,
             (unsigned long long)mft_records, (unsigned long long)zero_blocks, out_dir);
    rec_log(log_cb, userdata, done_msg);
    rec_prog(prog_cb, userdata, 100, done_msg);
    return recovered;
}
`;
