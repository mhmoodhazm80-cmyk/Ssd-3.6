#ifndef GENIUS_RECOVERY_H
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
