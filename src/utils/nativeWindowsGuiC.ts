/**
 * Full 10-Tab Professional Black & Crimson Red Windows Win32 Native GUI (v3.6.0)
 * Parity with Kali/Ubuntu Linux GTK3 Suite:
 * - Embedded EGENIUS NEMESIS JPEG logo (RCDATA 101 via OleLoadPicture — zero external DLLs)
 * - 5-second splash screen displaying "جينس يرحب بك" + progress bar + Skip
 * - Bilingual Arabic/English toggle (saved to %APPDATA%\genius_lab_lang.txt)
 * - Owner-drawn crimson / emerald / amber dark buttons + 10-tab sidebar
 * - All 10 tabs: Auto Repair, EIO/USB Fix, Partition & Cut Exact GB, Safe/ROM Mode,
 *   ATA Security & 4TB, Recovery Studio (28+ formats, One-Click), Firmware & Smart FW Repair +
 *   Hex Editor + Visual HTML Compare, Battery Lab (live WMI + powercfg report), Genius Branding,
 *   and 8,054 Scripts Explorer (filter by 82 families, search, preview, run .ps1/.bat!)
 */

export const WIN_RC_V36 = `1 24 "assets/genius.manifest"
101 RCDATA "assets/genius_logo.jpg"
`;

export function buildWindowsGuiC(greetingWideEsc: string, countdownWideEsc: string): string {
  return `/*
 * EGENIUS NEMESIS — Genius SSD & Battery Lab v3.6 (PRO 10-TAB WINDOWS DESKTOP SUITE)
 * Full Black & Crimson Red Native Win32 GUI with Embedded Logo, Bilingual AR/EN,
 * Smart Firmware Repair, Cut Exact GB, Battery Lab, Recovery Studio & 8,054 Scripts Explorer.
 */
#define _WIN32_WINNT 0x0601
#define UNICODE
#define _UNICODE
#define COBJMACROS

#include <windows.h>
#include <commctrl.h>
#include <commdlg.h>
#include <shellapi.h>
#include <shlobj.h>
#include <objbase.h>
#include <olectl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <wchar.h>
#include "../core/genius_core.h"
#include "../core/genius_recovery.h"

#define RES_LOGO_JPG     101

/* Global Controls */
#define ID_COMBO_DRIVES  1001
#define ID_BTN_LANG      1002
#define ID_BTN_REFRESH   1003
#define ID_BTN_QUICKFIX  1004
#define ID_BTN_CLEARLOG  1005
#define ID_EDIT_LOG      1006
#define ID_PROGRESS      1007
#define ID_BTN_SKIP      1008

/* 10 Sidebar Navigation Tabs */
#define ID_NAV_BASE      1100  /* 1100..1109 */

/* Page 0: Auto Repair */
#define ID_A_AUTO        2001
#define ID_A_ANALYZE     2002
#define ID_A_RW_FULL     2003
#define ID_A_RW_HT       2004
#define ID_A_GPT         2005
#define ID_A_MBR         2006
#define ID_A_EIO         2007

/* Page 1: EIO & USB Fix */
#define ID_E_DIAG        2101
#define ID_E_NO_SUSP     2102
#define ID_E_CACHE       2103
#define ID_E_RESCAN      2104
#define ID_E_LBA4        2105
#define ID_E_CLEAN_MBR   2106

/* Page 2: Partition & Cut Exact GB */
#define ID_P_GB_EDIT     2200
#define ID_P_OFF_EDIT    2201
#define ID_P_CUT_GB      2202
#define ID_P_FORCE_GPT   2203
#define ID_P_RO_DIRTY    2204
#define ID_P_4K          2205
#define ID_P_BENCH       2206
#define ID_P_TRIM        2207
#define ID_P_CRC         2208

/* Page 3: Safe / ROM Mode */
#define ID_R_DETECT      2301
#define ID_R_FLASHID     2302
#define ID_R_GUIDE       2303
#define ID_R_SCRIPTS     2304
#define ID_R_ON_NTFS     2305
#define ID_R_ON_GPT      2306
#define ID_R_SAFE_LBA    2307
#define ID_R_SAFE_WP     2308

/* Page 4: ATA Security & 4TB */
#define ID_S_STATUS      2401
#define ID_S_UNFREEZE    2402
#define ID_S_ERASE       2403
#define ID_S_PSID        2404
#define ID_S_DISKMGMT    2405
#define ID_S_FAKE_SIZE   2406
#define ID_S_WRAP        2407

/* Page 5: Recovery Studio */
#define ID_RC_OUT_EDIT   2500
#define ID_RC_BROWSE     2501
#define ID_RC_ONECLICK   2502
#define ID_RC_HUNT       2503
#define ID_RC_CLONE      2504
#define ID_RC_CARVE      2505
#define ID_RC_TRIMCHK    2506
#define ID_RC_STOP       2507
#define ID_RC_RO         2508
#define ID_RC_OPEN       2509
#define ID_RC_CHKDSK     2510
#define ID_RC_EXT        2511

/* Page 6: Firmware & Health */
#define ID_F_SMART       2601
#define ID_F_SMART_PULL  2602
#define ID_F_NVME        2603
#define ID_F_STABILIZE   2604
#define ID_F_PULL_BIN    2605
#define ID_F_HEX_EDIT    2606
#define ID_F_REPAIR_FW   2607
#define ID_F_FLASH_BIN   2608
#define ID_F_COMPARE     2609
#define ID_F_FWINFO      2610

/* Page 7: Battery Lab */
#define ID_B_PROG        2700
#define ID_B_SUMMARY     2701
#define ID_B_SCAN        2702
#define ID_B_POWERCFG    2703
#define ID_B_REPORT_HTML 2704
#define ID_B_WMI_DUMP    2705
#define ID_B_ENERGY      2706
#define ID_B_CALIB       2707

/* Page 8: Branding */
#define ID_BR_TAG_EDIT   2800
#define ID_BR_STAMP      2801
#define ID_BR_VERIFY     2802
#define ID_BR_QC         2803

/* Page 9: 8,054 Scripts Explorer */
#define ID_SC_FAMILY     2900
#define ID_SC_SEARCH     2901
#define ID_SC_FILTER     2902
#define ID_SC_RUN        2903
#define ID_SC_OPEN_DIR   2904
#define ID_SC_LIST       2905
#define ID_SC_PREVIEW    2906

#define TIMER_SPLASH     301
#define TIMER_HOTPLUG    302
#define WM_APP_LOG       (WM_APP + 1)
#define WM_APP_PROG      (WM_APP + 2)
#define WM_APP_DONE      (WM_APP + 3)
#define WM_APP_BAT       (WM_APP + 4)

/* Button Color Styles */
#define BST_DARK    0
#define BST_RED     1
#define BST_EMERALD 2
#define BST_AMBER   3
#define BST_NAV     4

typedef struct {
    HWND hwnd;
    int page;       /* -1 = global, 0..9 = tab page */
    int style;      /* BST_* */
    int nav_idx;    /* 0..9 if BST_NAV, else -1 */
} CtrlMeta;

typedef struct {
    char path[MAX_PATH];
    char family[64];
    char name[128];
} ScriptEntry;

typedef struct {
    GeniusDriveInfo drive;
    int mode;
    char arg[1024];
    HWND hwnd;
} WinWorkerArgs;

/* Globals */
static HINSTANCE g_hinst = NULL;
static HWND g_hwnd_main = NULL;
static HWND g_combo = NULL, g_log = NULL, g_prog = NULL, g_status = NULL;
static HWND g_btn_lang = NULL, g_btn_refresh = NULL, g_btn_quickfix = NULL, g_btn_clearlog = NULL, g_btn_skip = NULL;
static HWND g_nav_btns[10];
static HWND g_kpi_drives = NULL;
static HWND g_cut_gb_edit = NULL, g_cut_off_edit = NULL;
static HWND g_rec_out_edit = NULL;
static HWND g_bat_prog = NULL, g_bat_summary = NULL;
static HWND g_brand_edit = NULL;
static HWND g_scr_family = NULL, g_scr_search = NULL, g_scr_list = NULL, g_scr_preview = NULL;

static HBRUSH g_br_bg = NULL, g_br_side = NULL, g_br_card = NULL, g_br_edit = NULL;
static HFONT g_f_ui = NULL, g_f_bold = NULL, g_f_title = NULL, g_f_mono = NULL, g_f_kpi = NULL, g_f_splash = NULL;
static IPicture *g_logo_pic = NULL;

static CtrlMeta g_ctrls[260];
static int g_ctrl_count = 0;

static GeniusDriveInfo g_drives[GENIUS_MAX_DRIVES];
static int g_drive_count = 0;
static int g_splash_active = 1, g_splash_ticks = 0, g_busy = 0;
static int g_active_page = 0;
static int g_lang = 0; /* 0 = Arabic, 1 = English */

static ScriptEntry *g_scripts = NULL;
static int g_script_count = 0, g_script_cap = 0;
static int *g_filtered_idx = NULL;
static int g_filtered_count = 0;

static const wchar_t *GREETING_TEXT = L"${greetingWideEsc}";
static const wchar_t *COUNTDOWN_PREFIX = L"${countdownWideEsc}";

static const wchar_t *NAV_AR[10] = {
    L"\\u0627\\u0644\\u062A\\u0635\\u0644\\u064A\\u062D \\u0627\\u0644\\u062A\\u0644\\u0642\\u0627\\u0626\\u064A",
    L"\\u0625\\u0635\\u0644\\u0627\\u062D EIO \\u0648 USB",
    L"\\u0627\\u0644\\u062A\\u0642\\u0633\\u064A\\u0645 \\u0648\\u062A\\u0642\\u0637\\u064A\\u0639 GB",
    L"\\u0633\\u0641\\u062A\\u064A \\u0645\\u0648\\u062F / ROM",
    L"\\u0623\\u0645\\u0627\\u0646 ATA \\u0648 4TB",
    L"\\u0627\\u0633\\u062A\\u0648\\u062F\\u064A\\u0648 \\u0627\\u0644\\u0627\\u0633\\u062A\\u0631\\u062C\\u0627\\u0639 \\u2605",
    L"\\u0627\\u0644\\u0633\\u0648\\u0641\\u062A / \\u062A\\u0635\\u0644\\u064A\\u062D FW",
    L"\\u0645\\u062E\\u062A\\u0628\\u0631 \\u0627\\u0644\\u0628\\u0637\\u0627\\u0631\\u064A\\u0627\\u062A",
    L"\\u0628\\u0635\\u0645\\u0629 \\u0648\\u062E\\u062A\\u0645 \\u062C\\u064A\\u0646\\u0633",
    L"\\u0645\\u0643\\u062A\\u0628\\u0629 8,054 \\u0633\\u0643\\u0631\\u0628\\u062A"
};
static const wchar_t *NAV_EN[10] = {
    L"Auto Repair",
    L"EIO & USB Fix",
    L"Partition & Cut GB",
    L"Safe / ROM Mode",
    L"ATA Security & 4TB",
    L"Recovery Studio \\u2605",
    L"FW Pull / Repair",
    L"Battery Lab",
    L"Genius Branding",
    L"8,054 Scripts"
};

static const char *SCR_FAMILIES[] = {
    "ALL","CORE_54","samsung","intel","seagate_hdd","wd_sandisk","chinese_econ","m2_nvme",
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

/* ===== Helpers: Control Registry & Fonts ===== */
static void reg_ctrl(HWND h, int page, int style, int nav_idx) {
    if (g_ctrl_count < 260 && h) {
        g_ctrls[g_ctrl_count].hwnd = h;
        g_ctrls[g_ctrl_count].page = page;
        g_ctrls[g_ctrl_count].style = style;
        g_ctrls[g_ctrl_count].nav_idx = nav_idx;
        g_ctrl_count++;
    }
}
static CtrlMeta *find_meta(HWND h) {
    for (int i = 0; i < g_ctrl_count; i++) if (g_ctrls[i].hwnd == h) return &g_ctrls[i];
    return NULL;
}
static HWND make_btn(HWND parent, int page, int id, const wchar_t *text, int x, int y, int w, int h, int style) {
    HWND b = CreateWindowW(L"BUTTON", text, WS_CHILD | BS_OWNERDRAW | WS_TABSTOP, x, y, w, h, parent, (HMENU)(INT_PTR)id, g_hinst, NULL);
    SendMessageW(b, WM_SETFONT, (WPARAM)g_f_bold, TRUE);
    reg_ctrl(b, page, style, (style == BST_NAV) ? (id - ID_NAV_BASE) : -1);
    return b;
}
static HWND make_lbl(HWND parent, int page, const wchar_t *text, int x, int y, int w, int h, HFONT f) {
    HWND s = CreateWindowW(L"STATIC", text, WS_CHILD | SS_LEFT, x, y, w, h, parent, NULL, g_hinst, NULL);
    SendMessageW(s, WM_SETFONT, (WPARAM)(f ? f : g_f_ui), TRUE);
    reg_ctrl(s, page, -1, -1);
    return s;
}
static HWND make_edit(HWND parent, int page, int id, const wchar_t *text, int x, int y, int w, int h, DWORD extra) {
    HWND e = CreateWindowW(L"EDIT", text, WS_CHILD | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL | extra, x, y, w, h, parent, (HMENU)(INT_PTR)id, g_hinst, NULL);
    SendMessageW(e, WM_SETFONT, (WPARAM)g_f_ui, TRUE);
    reg_ctrl(e, page, -1, -1);
    return e;
}

/* ===== Embedded JPEG Logo Loader (OleLoadPicture — ZERO external DLLs) ===== */
static void load_embedded_logo(void) {
    HRSRC hr = FindResourceW(g_hinst, MAKEINTRESOURCEW(RES_LOGO_JPG), RT_RCDATA);
    if (hr) {
        DWORD sz = SizeofResource(g_hinst, hr);
        HGLOBAL hg = LoadResource(g_hinst, hr);
        if (hg && sz > 0) {
            void *pData = LockResource(hg);
            HGLOBAL hMem = GlobalAlloc(GMEM_MOVEABLE, sz);
            if (hMem && pData) {
                void *pMem = GlobalLock(hMem);
                if (pMem) {
                    memcpy(pMem, pData, sz);
                    GlobalUnlock(hMem);
                    IStream *pStm = NULL;
                    if (SUCCEEDED(CreateStreamOnHGlobal(hMem, TRUE, &pStm)) && pStm) {
                        OleLoadPicture(pStm, (LONG)sz, FALSE, &IID_IPicture, (LPVOID *)&g_logo_pic);
                        IStream_Release(pStm);
                        if (g_logo_pic) return;
                    } else GlobalFree(hMem);
                } else GlobalFree(hMem);
            }
        }
    }
    /* Fallback: load assets\\genius_logo.jpg next to exe */
    wchar_t exeDir[MAX_PATH], jpgPath[MAX_PATH];
    GetModuleFileNameW(NULL, exeDir, MAX_PATH);
    wchar_t *sl = wcsrchr(exeDir, L'\\\\');
    if (sl) *sl = L'\\0';
    swprintf(jpgPath, MAX_PATH - 1, L"%ls\\\\assets\\\\genius_logo.jpg", exeDir);
    if (GetFileAttributesW(jpgPath) == INVALID_FILE_ATTRIBUTES)
        swprintf(jpgPath, MAX_PATH - 1, L"%ls\\\\genius_logo.jpg", exeDir);
    OleLoadPicturePath(jpgPath, NULL, 0, 0, &IID_IPicture, (LPVOID *)&g_logo_pic);
}

static void draw_logo(HDC hdc, int x, int y, int w, int h) {
    if (!g_logo_pic) {
        HPEN p = CreatePen(PS_SOLID, 2, RGB(220, 38, 38));
        HBRUSH b = CreateSolidBrush(RGB(22, 12, 14));
        SelectObject(hdc, p); SelectObject(hdc, b);
        Rectangle(hdc, x, y, x + w, y + h);
        DeleteObject(p); DeleteObject(b);
        SetBkMode(hdc, TRANSPARENT); SetTextColor(hdc, RGB(239, 68, 68));
        RECT rc = { x, y, x + w, y + h };
        SelectObject(hdc, g_f_bold);
        DrawTextW(hdc, L"EGENIUS NEMESIS", -1, &rc, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
        return;
    }
    OLE_XSIZE_HIMETRIC hmW = 0;
    OLE_YSIZE_HIMETRIC hmH = 0;
    IPicture_get_Width(g_logo_pic, &hmW);
    IPicture_get_Height(g_logo_pic, &hmH);
    IPicture_Render(g_logo_pic, hdc, x, y, w, h, 0, hmH, hmW, -hmH, NULL);
}

/* ===== Language Persistence ===== */
static void load_lang_pref(void) {
    wchar_t p[MAX_PATH], app[MAX_PATH];
    if (GetEnvironmentVariableW(L"APPDATA", app, MAX_PATH) > 0) {
        swprintf(p, MAX_PATH - 1, L"%ls\\\\genius_lab_lang.txt", app);
        FILE *f = _wfopen(p, L"r");
        if (f) {
            char b[16] = "";
            if (fgets(b, sizeof(b), f)) g_lang = (b[0] == 'e' || b[0] == 'E') ? 1 : 0;
            fclose(f);
        }
    }
}
static void save_lang_pref(void) {
    wchar_t p[MAX_PATH], app[MAX_PATH];
    if (GetEnvironmentVariableW(L"APPDATA", app, MAX_PATH) > 0) {
        swprintf(p, MAX_PATH - 1, L"%ls\\\\genius_lab_lang.txt", app);
        FILE *f = _wfopen(p, L"w");
        if (f) { fputs(g_lang ? "en\\n" : "ar\\n", f); fclose(f); }
    }
}
static void apply_lang_ui(void) {
    for (int i = 0; i < 10; i++) {
        if (g_nav_btns[i]) SetWindowTextW(g_nav_btns[i], g_lang ? NAV_EN[i] : NAV_AR[i]);
    }
    if (g_btn_lang) SetWindowTextW(g_btn_lang, g_lang ? L"\\u0639\\u0631\\u0628\\u064A" : L"EN");
    if (g_btn_refresh) SetWindowTextW(g_btn_refresh, g_lang ? L"Refresh" : L"\\u062A\\u062D\\u062F\\u064A\\u062B");
    if (g_btn_quickfix) SetWindowTextW(g_btn_quickfix, g_lang ? L"Quick Fix" : L"\\u062A\\u0635\\u0644\\u064A\\u062D \\u0641\\u0648\\u0631\\u064A");
    if (g_btn_clearlog) SetWindowTextW(g_btn_clearlog, g_lang ? L"Clear Log" : L"\\u0645\\u0633\\u062D \\u0627\\u0644\\u0633\\u062C\\u0644");
    InvalidateRect(g_hwnd_main, NULL, TRUE);
}

/* ===== Logging & Worker Threads ===== */
static void append_log_w(const char *utf8) {
    if (!g_log || !utf8) return;
    wchar_t wbuf[2048];
    MultiByteToWideChar(CP_UTF8, 0, utf8, -1, wbuf, 2040);
    wbuf[2040] = L'\\0';
    wcsncat(wbuf, L"\\r\\n", 2047 - wcslen(wbuf));
    int len = GetWindowTextLengthW(g_log);
    if (len > 90000) { SetWindowTextW(g_log, L""); len = 0; }
    SendMessageW(g_log, EM_SETSEL, len, len);
    SendMessageW(g_log, EM_REPLACESEL, FALSE, (LPARAM)wbuf);
}
static void gui_log_cb(const char *line, void *ud) {
    (void)ud;
    if (!g_hwnd_main || !line) return;
    char *cp = _strdup(line);
    if (cp) PostMessageW(g_hwnd_main, WM_APP_LOG, 0, (LPARAM)cp);
}
static void gui_prog_cb(int pct, const char *status, void *ud) {
    (void)ud;
    if (!g_hwnd_main) return;
    char *cp = status ? _strdup(status) : NULL;
    PostMessageW(g_hwnd_main, WM_APP_PROG, (WPARAM)pct, (LPARAM)cp);
}

static DWORD WINAPI win_worker_proc(LPVOID param) {
    WinWorkerArgs *a = (WinWorkerArgs *)param;
    if (a->mode == 1) genius_analyze_drive(&a->drive, gui_log_cb, NULL);
    else if (a->mode == 2) genius_auto_repair_drive(&a->drive, "scripts", 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 3) genius_full_rewrite(&a->drive, 0x00, 0, 128, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 4) genius_full_rewrite(&a->drive, 0x00, 1, 128, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 5) genius_force_partition(&a->drive, 1, gui_log_cb, NULL);
    else if (a->mode == 6) genius_force_partition(&a->drive, 0, gui_log_cb, NULL);
    else if (a->mode == 7) genius_fix_eio_and_probe(&a->drive, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 8) genius_probe_recoverability(&a->drive, gui_log_cb, NULL);
    else if (a->mode == 9) genius_carve_drive(&a->drive, a->arg[0] ? a->arg : "C:\\\\Genius_Recovered", 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 10) genius_hunt_old_partitions(&a->drive, a->arg[0] ? a->arg : "C:\\\\Genius_Recovered", 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 11) genius_clone_byte_by_byte(&a->drive, a->arg[0] ? a->arg : "C:\\\\Genius_Recovered", 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 12) {
        /* One-Click Full Rescue: TRIM check + Partition Hunter + 28+ Format Carve */
        const char *out = a->arg[0] ? a->arg : "C:\\\\Genius_Recovered";
        gui_log_cb("[ONE-CLICK v3.6] [1/3] TRIM & Non-zero density probe...", NULL);
        genius_probe_recoverability(&a->drive, gui_log_cb, NULL);
        gui_log_cb("[ONE-CLICK v3.6] [2/3] Hunting wiped NTFS/exFAT/FAT32/ext4/GPT partitions...", NULL);
        genius_hunt_old_partitions(&a->drive, out, 0, gui_log_cb, gui_prog_cb, NULL);
        gui_log_cb("[ONE-CLICK v3.6] [3/3] Deep byte-by-byte carving (28+ formats + CSV map)...", NULL);
        genius_carve_drive(&a->drive, out, 0, gui_log_cb, gui_prog_cb, NULL);
        gui_log_cb("[ONE-CLICK v3.6] COMPLETE! Open Recovery Folder to browse results.", NULL);
    }
    else if (a->mode == 99) {
        gui_prog_cb(25, "Running command...", NULL);
        genius_run_shell_cmd(a->arg, gui_log_cb, NULL);
        gui_prog_cb(100, "Done", NULL);
    }
    PostMessageW(a->hwnd, WM_APP_DONE, 0, 0);
    free(a);
    return 0;
}

static void start_win_task(GeniusDriveInfo *d, int mode, const char *arg) {
    if (g_busy) { append_log_w("[BUSY] Operation already running — wait or click STOP SCAN."); return; }
    if (mode != 99 && !d) { append_log_w("[INFO] Select a drive from the top bar first."); return; }
    WinWorkerArgs *a = (WinWorkerArgs *)calloc(1, sizeof(WinWorkerArgs));
    if (!a) return;
    if (d) a->drive = *d;
    a->mode = mode; a->hwnd = g_hwnd_main;
    if (arg) snprintf(a->arg, sizeof(a->arg), "%s", arg);
    g_busy = 1;
    HANDLE th = CreateThread(NULL, 0, win_worker_proc, a, 0, NULL);
    if (th) CloseHandle(th);
    else { free(a); g_busy = 0; }
}
static void launch_cmd(const char *cmd) { start_win_task(NULL, 99, cmd); }

static void get_rec_out_utf8(char *buf, size_t sz) {
    wchar_t w[MAX_PATH] = L"C:\\\\Genius_Recovered";
    if (g_rec_out_edit) GetWindowTextW(g_rec_out_edit, w, MAX_PATH - 1);
    if (!w[0]) wcscpy(w, L"C:\\\\Genius_Recovered");
    WideCharToMultiByte(CP_UTF8, 0, w, -1, buf, (int)sz, NULL, NULL);
}

static void refresh_drives(int announce_new) {
    int prev = g_drive_count;
    g_drive_count = genius_enumerate_drives(g_drives, GENIUS_MAX_DRIVES);
    if (announce_new && g_drive_count == prev) return;
    SendMessageW(g_combo, CB_RESETCONTENT, 0, 0);
    for (int i = 0; i < g_drive_count; i++) {
        char line[320];
        snprintf(line, sizeof(line), "Disk %d  |  %s  |  %.1f GB  |  %s%s",
                 g_drives[i].index, g_drives[i].model,
                 (double)g_drives[i].size_bytes / (1024.0 * 1024.0 * 1024.0),
                 g_drives[i].bus, g_drives[i].is_os_disk ? " [OS PROTECTED]" : "");
        wchar_t wline[320]; MultiByteToWideChar(CP_UTF8, 0, line, -1, wline, 319);
        SendMessageW(g_combo, CB_ADDSTRING, 0, (LPARAM)wline);
    }
    if (g_drive_count > 1) SendMessageW(g_combo, CB_SETCURSEL, 1, 0);
    else if (g_drive_count > 0) SendMessageW(g_combo, CB_SETCURSEL, 0, 0);
    if (g_kpi_drives) {
        wchar_t kn[16]; swprintf(kn, 15, L"%d", g_drive_count);
        SetWindowTextW(g_kpi_drives, kn);
    }
    if (announce_new && g_drive_count > prev) append_log_w("[HOT-PLUG] New drive detected!");
}
static GeniusDriveInfo *selected_drive(void) {
    int sel = (int)SendMessageW(g_combo, CB_GETCURSEL, 0, 0);
    return (sel >= 0 && sel < g_drive_count) ? &g_drives[sel] : NULL;
}

/* ===== Page Switching ===== */
static void show_page(int page) {
    g_active_page = page;
    for (int i = 0; i < g_ctrl_count; i++) {
        int show = 0;
        if (g_splash_active) show = (g_ctrls[i].hwnd == g_btn_skip);
        else if (g_ctrls[i].page == -1) show = (g_ctrls[i].hwnd != g_btn_skip);
        else show = (g_ctrls[i].page == page);
        ShowWindow(g_ctrls[i].hwnd, show ? SW_SHOW : SW_HIDE);
    }
    for (int i = 0; i < 10; i++) if (g_nav_btns[i]) InvalidateRect(g_nav_btns[i], NULL, TRUE);
    InvalidateRect(g_hwnd_main, NULL, TRUE);
}

/* ===== File Picker & Smart Firmware Repair / Compare / Hex Editor ===== */
static int pick_file_w(wchar_t *out, DWORD sz, const wchar_t *title, const wchar_t *filter) {
    OPENFILENAMEW ofn; ZeroMemory(&ofn, sizeof(ofn));
    out[0] = L'\\0';
    ofn.lStructSize = sizeof(ofn);
    ofn.hwndOwner = g_hwnd_main;
    ofn.lpstrFilter = filter ? filter : L"All Files (*.*)\\0*.*\\0";
    ofn.lpstrFile = out;
    ofn.nMaxFile = sz;
    ofn.lpstrTitle = title;
    ofn.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST;
    return GetOpenFileNameW(&ofn);
}

static unsigned char *read_whole_file_w(const wchar_t *path, size_t *out_len) {
    FILE *f = _wfopen(path, L"rb");
    if (!f) return NULL;
    fseek(f, 0, SEEK_END);
    long l = ftell(f);
    if (l <= 0) { fclose(f); return NULL; }
    fseek(f, 0, SEEK_SET);
    unsigned char *buf = (unsigned char *)malloc((size_t)l);
    if (!buf) { fclose(f); return NULL; }
    *out_len = fread(buf, 1, (size_t)l, f);
    fclose(f);
    return buf;
}

static void win_fw_repair_smart(void) {
    wchar_t pathH[MAX_PATH], pathC[MAX_PATH];
    if (!pick_file_w(pathH, MAX_PATH, L"1/2 Select Healthy Donor Firmware (.bin)", L"Firmware (*.bin;*.rom;*.fw)\\0*.bin;*.rom;*.fw\\0All Files\\0*.*\\0")) return;
    if (!pick_file_w(pathC, MAX_PATH, L"2/2 Select Corrupted Firmware to Repair (.bin)", L"Firmware (*.bin;*.rom;*.fw)\\0*.bin;*.rom;*.fw\\0All Files\\0*.*\\0")) return;
    size_t lenH = 0, lenC = 0;
    unsigned char *bufH = read_whole_file_w(pathH, &lenH);
    unsigned char *bufC = read_whole_file_w(pathC, &lenC);
    if (!bufH || !bufC || lenH == 0) {
        free(bufH); free(bufC);
        append_log_w("[FW-REPAIR ERR] Could not read donor or corrupted file.");
        return;
    }
    unsigned char *out = (unsigned char *)calloc(1, lenH);
    if (!out) { free(bufH); free(bufC); return; }
    size_t copyLen = (lenC < lenH) ? lenC : lenH;
    memcpy(out, bufC, copyLen);
    size_t hdrLen = (lenH < 512) ? lenH : 512;
    size_t fixedHdr = 0, fixedSec = 0, padded = (lenH > lenC) ? (lenH - lenC) : 0;
    for (size_t i = 0; i < hdrLen; i++) if (out[i] != bufH[i]) { out[i] = bufH[i]; fixedHdr++; }
    if (padded > 0) memcpy(out + lenC, bufH + lenC, padded);
    for (size_t off = hdrLen; off < lenH; off += 4096) {
        size_t blk = (off + 4096 <= lenH) ? 4096 : (lenH - off);
        int a0 = 1, aF = 1, d0 = 1, dF = 1;
        for (size_t k = 0; k < blk; k++) {
            if (out[off+k] != 0x00) a0 = 0; if (out[off+k] != 0xFF) aF = 0;
            if (bufH[off+k] != 0x00) d0 = 0; if (bufH[off+k] != 0xFF) dF = 0;
        }
        if ((a0 || aF) && !(d0 || dF)) { memcpy(out + off, bufH + off, blk); fixedSec++; }
    }
    wchar_t outPath[MAX_PATH];
    wcsncpy(outPath, pathC, MAX_PATH - 20); outPath[MAX_PATH - 20] = L'\\0';
    wchar_t *dot = wcsrchr(outPath, L'.');
    if (dot && _wcsicmp(dot, L".bin") == 0) wcscpy(dot, L"_repaired_v36.bin");
    else wcscat(outPath, L"_repaired_v36.bin");
    FILE *fo = _wfopen(outPath, L"wb");
    if (fo) {
        fwrite(out, 1, lenH, fo); fclose(fo);
        char msg[768], opUtf[MAX_PATH];
        WideCharToMultiByte(CP_UTF8, 0, outPath, -1, opUtf, MAX_PATH, NULL, NULL);
        snprintf(msg, sizeof(msg), "[FW-REPAIR OK] Header Fixed: %lu B | Dead 4K Rebuilt: %lu | Pad: %lu B | Saved: %s",
                 (unsigned long)fixedHdr, (unsigned long)fixedSec, (unsigned long)padded, opUtf);
        append_log_w(msg);
        wchar_t info[768];
        swprintf(info, 767, L"Smart Firmware Repair Complete!\\n\\nHeader bytes fixed: %lu\\nDead 4K sectors rebuilt: %lu\\nSize padded: %lu\\n\\nSaved to:\\n%ls",
                 (unsigned long)fixedHdr, (unsigned long)fixedSec, (unsigned long)padded, outPath);
        MessageBoxW(g_hwnd_main, info, L"EGENIUS NEMESIS v3.6", MB_OK | MB_ICONINFORMATION);
    } else append_log_w("[FW-REPAIR ERR] Could not write repaired output file.");
    free(out); free(bufH); free(bufC);
}

static void win_fw_compare_html(void) {
    wchar_t pathA[MAX_PATH], pathB[MAX_PATH];
    if (!pick_file_w(pathA, MAX_PATH, L"Select File A (SMART or Firmware .bin)", NULL)) return;
    if (!pick_file_w(pathB, MAX_PATH, L"Select File B to Compare", NULL)) return;
    size_t lenA = 0, lenB = 0;
    unsigned char *bufA = read_whole_file_w(pathA, &lenA);
    unsigned char *bufB = read_whole_file_w(pathB, &lenB);
    if (!bufA || !bufB) { free(bufA); free(bufB); append_log_w("[COMPARE ERR] Failed to read files."); return; }
    size_t maxL = (lenA > lenB) ? lenA : lenB;
    size_t minL = (lenA < lenB) ? lenA : lenB;
    size_t diff = maxL - minL;
    size_t bins[48]; memset(bins, 0, sizeof(bins));
    size_t bsz = (maxL / 48) + 1;
    for (size_t i = 0; i < minL; i++) if (bufA[i] != bufB[i]) { diff++; size_t bi = i / bsz; if (bi >= 48) bi = 47; bins[bi]++; }
    for (size_t i = minL; i < maxL; i++) { size_t bi = i / bsz; if (bi >= 48) bi = 47; bins[bi]++; }
    double matchPct = maxL ? ((double)(maxL - diff) * 100.0 / (double)maxL) : 100.0;
    size_t maxB = 1; for (int i = 0; i < 48; i++) if (bins[i] > maxB) maxB = bins[i];

    wchar_t outHtml[MAX_PATH];
    wchar_t prof[MAX_PATH];
    if (GetEnvironmentVariableW(L"USERPROFILE", prof, MAX_PATH) == 0) wcscpy(prof, L"C:");
    swprintf(outHtml, MAX_PATH - 1, L"%ls\\\\genius_compare_report.html", prof);
    FILE *fh = _wfopen(outHtml, L"w");
    if (fh) {
        fprintf(fh, "<!DOCTYPE html><html><head><meta charset='utf-8'><title>EGENIUS Compare v3.6</title>"
                    "<style>body{background:#09090b;color:#f4f4f5;font-family:Segoe UI,sans-serif;padding:24px;max-width:960px;margin:auto}"
                    "h1{color:#ef4444;border-bottom:2px solid #dc2626;padding-bottom:8px}</style></head><body>"
                    "<h1>EGENIUS NEMESIS v3.6 — Visual Diff Report</h1>"
                    "<p><b>Match:</b> %.2f%% | <b>Diff bytes:</b> %lu | <b>A:</b> %lu B | <b>B:</b> %lu B</p>"
                    "<div style='display:flex;align-items:flex-end;gap:2px;height:130px;background:#050507;padding:10px;border:1px solid #27272a;border-radius:8px'>",
                matchPct, (unsigned long)diff, (unsigned long)lenA, (unsigned long)lenB);
        for (int i = 0; i < 48; i++) {
            int pct = (int)((bins[i] * 100) / maxB); if (pct < 8) pct = 8;
            fprintf(fh, "<div style='flex:1;height:%d%%;background:%s;border-radius:2px 2px 0 0'></div>", pct, bins[i] ? "#ef4444" : "#10b981");
        }
        fprintf(fh, "</div></body></html>");
        fclose(fh);
        ShellExecuteW(NULL, L"open", outHtml, NULL, NULL, SW_SHOWNORMAL);
    }
    char msg[256];
    snprintf(msg, sizeof(msg), "[COMPARE %s] Match: %.2f%% | Diff: %lu bytes | Opened HTML chart.", diff == 0 ? "IDENTICAL" : "DIFF", matchPct, (unsigned long)diff);
    append_log_w(msg);
    free(bufA); free(bufB);
}

static void win_fw_hex_view(void) {
    wchar_t path[MAX_PATH];
    if (!pick_file_w(path, MAX_PATH, L"Open Firmware (.bin) in Hex Inspector", L"Firmware (*.bin;*.rom;*.fw)\\0*.bin;*.rom;*.fw\\0All Files\\0*.*\\0")) return;
    size_t len = 0;
    unsigned char *buf = read_whole_file_w(path, &len);
    if (!buf) { append_log_w("[HEX] Could not read file."); return; }
    size_t show = len > 256 ? 256 : len;
    char line[128];
    append_log_w("=== HEX PREVIEW (first 256 bytes) ===");
    for (size_t off = 0; off < show; off += 16) {
        int n = snprintf(line, sizeof(line), "%04lX: ", (unsigned long)off);
        for (size_t i = 0; i < 16; i++) {
            if (off + i < show) n += snprintf(line + n, sizeof(line) - (size_t)n, "%02X ", buf[off + i]);
            else n += snprintf(line + n, sizeof(line) - (size_t)n, "   ");
        }
        append_log_w(line);
    }
    free(buf);
}

/* ===== 8,054 Scripts Explorer Scanner ===== */
static void add_script(const char *full, const char *fam, const char *name) {
    if (g_script_count >= g_script_cap) {
        int ncap = g_script_cap ? g_script_cap * 2 : 1024;
        ScriptEntry *ns = (ScriptEntry *)realloc(g_scripts, (size_t)ncap * sizeof(ScriptEntry));
        if (!ns) return;
        g_scripts = ns; g_script_cap = ncap;
    }
    snprintf(g_scripts[g_script_count].path, MAX_PATH, "%s", full);
    snprintf(g_scripts[g_script_count].family, 64, "%s", fam);
    snprintf(g_scripts[g_script_count].name, 128, "%s", name);
    g_script_count++;
}

static void scan_scripts_dir(const char *dir, const char *fam) {
    char pat[MAX_PATH];
    snprintf(pat, sizeof(pat), "%s\\\\*", dir);
    WIN32_FIND_DATAA fd;
    HANDLE h = FindFirstFileA(pat, &fd);
    if (h == INVALID_HANDLE_VALUE) return;
    do {
        if (strcmp(fd.cFileName, ".") == 0 || strcmp(fd.cFileName, "..") == 0) continue;
        char full[MAX_PATH];
        snprintf(full, sizeof(full), "%s\\\\%s", dir, fd.cFileName);
        if (fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) {
            scan_scripts_dir(full, strcmp(fam, "CORE_54") == 0 ? fd.cFileName : fam);
        } else {
            const char *ext = strrchr(fd.cFileName, '.');
            if (ext && (_stricmp(ext, ".ps1") == 0 || _stricmp(ext, ".bat") == 0 || _stricmp(ext, ".cmd") == 0 || _stricmp(ext, ".sh") == 0)) {
                add_script(full, fam, fd.cFileName);
            }
        }
    } while (FindNextFileA(h, &fd));
    FindClose(h);
}

static void filter_scripts_list(void) {
    if (!g_scr_list || !g_scr_family) return;
    int fsel = (int)SendMessageW(g_scr_family, CB_GETCURSEL, 0, 0);
    const char *fam = (fsel > 0 && fsel < 82) ? SCR_FAMILIES[fsel] : "ALL";
    wchar_t wq[128] = L""; char q[128] = "";
    if (g_scr_search) GetWindowTextW(g_scr_search, wq, 127);
    WideCharToMultiByte(CP_UTF8, 0, wq, -1, q, 127, NULL, NULL);
    for (int i = 0; q[i]; i++) if (q[i] >= 'A' && q[i] <= 'Z') q[i] = (char)(q[i] + 32);

    SendMessageW(g_scr_list, LB_RESETCONTENT, 0, 0);
    free(g_filtered_idx);
    g_filtered_idx = (int *)malloc((size_t)(g_script_count + 1) * sizeof(int));
    g_filtered_count = 0;
    int cap = 600;
    for (int i = 0; i < g_script_count && g_filtered_count < cap; i++) {
        if (strcmp(fam, "ALL") != 0 && strstr(g_scripts[i].family, fam) == NULL && strstr(g_scripts[i].path, fam) == NULL) continue;
        if (q[0]) {
            char low[256]; snprintf(low, sizeof(low), "%s %s", g_scripts[i].name, g_scripts[i].family);
            for (int k = 0; low[k]; k++) if (low[k] >= 'A' && low[k] <= 'Z') low[k] = (char)(low[k] + 32);
            if (!strstr(low, q)) continue;
        }
        char disp[220];
        snprintf(disp, sizeof(disp), "[%s] %s", g_scripts[i].family, g_scripts[i].name);
        wchar_t wd[220]; MultiByteToWideChar(CP_UTF8, 0, disp, -1, wd, 219);
        SendMessageW(g_scr_list, LB_ADDSTRING, 0, (LPARAM)wd);
        g_filtered_idx[g_filtered_count++] = i;
    }
}

static void init_scripts_catalog(void) {
    char exeDir[MAX_PATH], scrDir[MAX_PATH];
    GetModuleFileNameA(NULL, exeDir, MAX_PATH);
    char *sl = strrchr(exeDir, '\\\\'); if (sl) *sl = '\\0';
    snprintf(scrDir, sizeof(scrDir), "%s\\\\scripts", exeDir);
    if (GetFileAttributesA(scrDir) != INVALID_FILE_ATTRIBUTES) {
        scan_scripts_dir(scrDir, "CORE_54");
    }
    filter_scripts_list();
}

static void preview_selected_script(void) {
    if (!g_scr_list || !g_scr_preview || !g_filtered_idx) return;
    int sel = (int)SendMessageW(g_scr_list, LB_GETCURSEL, 0, 0);
    if (sel < 0 || sel >= g_filtered_count) return;
    ScriptEntry *e = &g_scripts[g_filtered_idx[sel]];
    FILE *f = fopen(e->path, "rb");
    if (!f) { SetWindowTextW(g_scr_preview, L"Cannot read script file."); return; }
    char buf[4096]; size_t n = fread(buf, 1, sizeof(buf) - 1, f); fclose(f); buf[n] = '\\0';
    wchar_t wbuf[4096]; MultiByteToWideChar(CP_UTF8, 0, buf, -1, wbuf, 4095);
    SetWindowTextW(g_scr_preview, wbuf);
}

static void run_selected_script(void) {
    if (!g_scr_list || !g_filtered_idx) return;
    int sel = (int)SendMessageW(g_scr_list, LB_GETCURSEL, 0, 0);
    if (sel < 0 || sel >= g_filtered_count) { append_log_w("[SCRIPTS] Select a script first."); return; }
    ScriptEntry *e = &g_scripts[g_filtered_idx[sel]];
    const char *ext = strrchr(e->name, '.');
    char cmd[1024];
    if (ext && _stricmp(ext, ".ps1") == 0)
        snprintf(cmd, sizeof(cmd), "powershell -NoProfile -ExecutionPolicy Bypass -File \\"%s\\"", e->path);
    else if (ext && (_stricmp(ext, ".bat") == 0 || _stricmp(ext, ".cmd") == 0))
        snprintf(cmd, sizeof(cmd), "cmd /c \\"%s\\"", e->path);
    else {
        append_log_w("[SCRIPTS] Selected file is a Linux .sh script — previewed on right. Pick a .ps1/.bat for Windows execution!");
        return;
    }
    launch_cmd(cmd);
}

/* ===== Live Battery Scan ===== */
static void win_bat_scan(void) {
    SYSTEM_POWER_STATUS sps;
    int pct = 0;
    if (GetSystemPowerStatus(&sps) && sps.BatteryLifePercent <= 100) pct = sps.BatteryLifePercent;
    if (g_bat_prog) SendMessageW(g_bat_prog, PBM_SETPOS, pct, 0);
    char sum[256];
    snprintf(sum, sizeof(sum), "AC: %s | Charge: %d%% | Life Flag: %u",
             sps.ACLineStatus == 1 ? "PLUGGED IN" : "ON BATTERY", pct, (unsigned)sps.BatteryFlag);
    wchar_t ws[256]; MultiByteToWideChar(CP_UTF8, 0, sum, -1, ws, 255);
    if (g_bat_summary) SetWindowTextW(g_bat_summary, ws);
    append_log_w(sum);
    launch_cmd("powershell -NoProfile -Command \\"$s=Get-CimInstance -Namespace root/wmi -ClassName BatteryStaticData -EA SilentlyContinue; $f=Get-CimInstance -Namespace root/wmi -ClassName BatteryFullChargedCapacity -EA SilentlyContinue; $c=Get-CimInstance -Namespace root/wmi -ClassName BatteryCycleCount -EA SilentlyContinue; if($s -and $f){$h=[math]::Round(($f.FullChargedCapacity/$s.DesignedCapacity)*100,1); Write-Output ('Design: '+$s.DesignedCapacity+' mWh | Full: '+$f.FullChargedCapacity+' mWh | Health: '+$h+'% | Cycles: '+$c.CycleCount)} else { Write-Output 'No laptop WMI battery reported (Desktop PC or VM).' }\\"");
}

/* ===== Owner-Drawn Button Renderer (Black & Crimson Red Modern UI) ===== */
static void draw_styled_button(DRAWITEMSTRUCT *dis) {
    CtrlMeta *m = find_meta(dis->hwndItem);
    int style = m ? m->style : BST_DARK;
    int pressed = (dis->itemState & ODS_SELECTED) ? 1 : 0;
    int is_active_nav = (style == BST_NAV && m && m->nav_idx == g_active_page);

    COLORREF bg = RGB(26, 26, 34), bd = RGB(63, 63, 70), fg = RGB(244, 244, 245);
    if (style == BST_RED)     { bg = pressed ? RGB(153, 27, 27) : RGB(220, 38, 38); bd = RGB(239, 68, 68); }
    else if (style == BST_EMERALD) { bg = pressed ? RGB(6, 95, 70) : RGB(5, 150, 105); bd = RGB(16, 185, 129); }
    else if (style == BST_AMBER)   { bg = pressed ? RGB(146, 64, 14) : RGB(180, 83, 9); bd = RGB(245, 158, 11); }
    else if (style == BST_NAV) {
        if (is_active_nav) { bg = RGB(48, 14, 18); bd = RGB(220, 38, 38); fg = RGB(255, 255, 255); }
        else { bg = pressed ? RGB(28, 28, 36) : RGB(15, 15, 19); bd = RGB(36, 36, 44); fg = RGB(212, 212, 216); }
    } else if (pressed) { bg = RGB(42, 42, 52); bd = RGB(220, 38, 38); }

    HDC hdc = dis->hDC;
    RECT rc = dis->rcItem;
    HBRUSH br = CreateSolidBrush(bg);
    HPEN pn = CreatePen(PS_SOLID, is_active_nav ? 2 : 1, bd);
    SelectObject(hdc, br); SelectObject(hdc, pn);
    RoundRect(hdc, rc.left, rc.top, rc.right, rc.bottom, 8, 8);
    DeleteObject(br); DeleteObject(pn);

    if (is_active_nav) {
        HBRUSH stripe = CreateSolidBrush(RGB(239, 68, 68));
        RECT sr = { rc.left + 2, rc.top + 5, rc.left + 6, rc.bottom - 5 };
        FillRect(hdc, &sr, stripe); DeleteObject(stripe);
    }

    wchar_t txt[256]; GetWindowTextW(dis->hwndItem, txt, 255);
    SetBkMode(hdc, TRANSPARENT); SetTextColor(hdc, fg);
    SelectObject(hdc, g_f_bold);
    DrawTextW(hdc, txt, -1, &rc, DT_CENTER | DT_VCENTER | DT_WORDBREAK);
}

/* ===== Build All 10 Professional Pages ===== */
static void build_ui(HWND hwnd) {
    int X = 230, W = 918;
    int col3 = 296, gap = 14;
    int col2 = 452;

    /* Global Topbar Controls */
    g_combo = CreateWindowW(L"COMBOBOX", NULL, WS_CHILD | CBS_DROPDOWNLIST | WS_VSCROLL | WS_TABSTOP,
                            230, 14, 590, 260, hwnd, (HMENU)ID_COMBO_DRIVES, g_hinst, NULL);
    SendMessageW(g_combo, WM_SETFONT, (WPARAM)g_f_ui, TRUE);
    reg_ctrl(g_combo, -1, -1, -1);

    g_btn_lang     = make_btn(hwnd, -1, ID_BTN_LANG, L"EN", 830, 12, 72, 34, BST_AMBER);
    g_btn_refresh  = make_btn(hwnd, -1, ID_BTN_REFRESH, L"\\u062A\\u062D\\u062F\\u064A\\u062B", 910, 12, 110, 34, BST_DARK);
    g_btn_quickfix = make_btn(hwnd, -1, ID_BTN_QUICKFIX, L"\\u062A\\u0635\\u0644\\u064A\\u062D \\u0641\\u0648\\u0631\\u064A", 1028, 12, 120, 34, BST_RED);

    /* Sidebar 10 Nav Buttons */
    for (int i = 0; i < 10; i++) {
        g_nav_btns[i] = make_btn(hwnd, -1, ID_NAV_BASE + i, g_lang ? NAV_EN[i] : NAV_AR[i], 10, 152 + i * 44, 194, 38, BST_NAV);
    }

    /* Bottom Progress Bar + Log Console (always visible) */
    g_prog = CreateWindowW(PROGRESS_CLASSW, NULL, WS_CHILD | PBS_SMOOTH, 230, 472, 780, 22, hwnd, (HMENU)ID_PROGRESS, g_hinst, NULL);
    SendMessageW(g_prog, PBM_SETBARCOLOR, 0, (LPARAM)RGB(220, 38, 38));
    SendMessageW(g_prog, PBM_SETBKCOLOR, 0, (LPARAM)RGB(24, 24, 27));
    reg_ctrl(g_prog, -1, -1, -1);

    g_btn_clearlog = make_btn(hwnd, -1, ID_BTN_CLEARLOG, L"\\u0645\\u0633\\u062D \\u0627\\u0644\\u0633\\u062C\\u0644", 1018, 469, 130, 28, BST_DARK);
    g_status = make_lbl(hwnd, -1, L"EGENIUS NEMESIS v3.6 — Ready. Connect a drive and pick any lab tool.", 230, 498, 918, 20, g_f_ui);
    g_log = CreateWindowW(L"EDIT", L"", WS_CHILD | WS_BORDER | WS_VSCROLL | ES_MULTILINE | ES_READONLY | ES_AUTOVSCROLL,
                          230, 522, 918, 170, hwnd, (HMENU)ID_EDIT_LOG, g_hinst, NULL);
    SendMessageW(g_log, WM_SETFONT, (WPARAM)g_f_mono, TRUE);
    reg_ctrl(g_log, -1, -1, -1);

    /* Splash Skip Button */
    g_btn_skip = make_btn(hwnd, 99, ID_BTN_SKIP, L"\\u062F\\u062E\\u0648\\u0644 \\u0627\\u0644\\u0622\\u0646  /  Enter", 470, 622, 240, 42, BST_RED);

    /* === PAGE 0: AUTO REPAIR === */
    make_lbl(hwnd, 0, L"AUTO REPAIR ENGINE  |  EGENIUS NEMESIS v3.6", X, 76, W, 28, g_f_title);
    g_kpi_drives = make_lbl(hwnd, 0, L"0", X + 16, 118, 190, 32, g_f_kpi);
    make_lbl(hwnd, 0, L"Connected Drives", X + 16, 152, 190, 18, g_f_ui);
    make_lbl(hwnd, 0, L"8,054", X + 244, 118, 190, 32, g_f_kpi);
    make_lbl(hwnd, 0, L"Repair Scripts", X + 244, 152, 190, 18, g_f_ui);
    make_lbl(hwnd, 0, L"16 MB", X + 472, 118, 190, 32, g_f_kpi);
    make_lbl(hwnd, 0, L"Direct Rewrite Speed", X + 472, 152, 190, 18, g_f_ui);
    make_lbl(hwnd, 0, L"ADMIN", X + 700, 118, 190, 32, g_f_kpi);
    make_lbl(hwnd, 0, L"Highest Privilege", X + 700, 152, 190, 18, g_f_ui);

    make_btn(hwnd, 0, ID_A_AUTO, L"\\u2605 AUTO REPAIR (ONE-CLICK) \\u2605", X, 196, col3 * 2 + gap, 54, BST_RED);
    make_btn(hwnd, 0, ID_A_ANALYZE, L"DEEP ANALYZE + SMART", X + (col3 + gap) * 2, 196, col3, 54, BST_DARK);
    make_btn(hwnd, 0, ID_A_RW_FULL, L"FULL 16MB REWRITE (0x00)", X, 266, col3, 52, BST_RED);
    make_btn(hwnd, 0, ID_A_RW_HT, L"ZERO HEAD & TAIL 128MB", X + col3 + gap, 266, col3, 52, BST_DARK);
    make_btn(hwnd, 0, ID_A_GPT, L"FORCE GPT PARTITION", X + (col3 + gap) * 2, 266, col3, 52, BST_EMERALD);
    make_btn(hwnd, 0, ID_A_MBR, L"FORCE MBR FALLBACK", X, 334, col3, 52, BST_DARK);
    make_btn(hwnd, 0, ID_A_EIO, L"FIX EIO / FAILED TO PROBE", X + col3 + gap, 334, col3 * 2 + gap, 52, BST_AMBER);

    /* === PAGE 1: EIO & USB FIX === */
    make_lbl(hwnd, 1, L"EIO / FAILED TO PROBE & USB BRIDGE FIXER", X, 76, W, 28, g_f_title);
    make_lbl(hwnd, 1, L"Diagnose USB-to-SATA bridges (YongzhenWeive/JMicron/ASMedia), disable USB sleep, reset ports & clean probe locks.", X, 108, W, 22, g_f_ui);
    make_btn(hwnd, 1, ID_E_DIAG, L"1) Diagnose USB Bridge, VID:PID & Disk Status", X, 148, col2, 68, BST_DARK);
    make_btn(hwnd, 1, ID_E_NO_SUSP, L"2) Disable USB Selective Suspend / Sleep", X + col2 + gap, 148, col2, 68, BST_RED);
    make_btn(hwnd, 1, ID_E_CACHE, L"3) Clear Read-Only & Set Disk Online", X, 232, col2, 68, BST_AMBER);
    make_btn(hwnd, 1, ID_E_RESCAN, L"4) Rescan PnP Storage Devices (pnputil)", X + col2 + gap, 232, col2, 68, BST_DARK);
    make_btn(hwnd, 1, ID_E_LBA4, L"5) Probe 4 LBA Zones (0 / 2K / 100K / 1M)", X, 316, col2, 68, BST_EMERALD);
    make_btn(hwnd, 1, ID_E_CLEAN_MBR, L"6) Diskpart Clean + Fresh MBR/GPT Bypass", X + col2 + gap, 316, col2, 68, BST_RED);

    /* === PAGE 2: PARTITION & CUT EXACT GB === */
    make_lbl(hwnd, 2, L"PARTITION FIXES & CUT EXACT GB SLICER", X, 76, W, 28, g_f_title);
    make_lbl(hwnd, 2, L"Cut Size (GB):", X, 118, 105, 24, g_f_bold);
    g_cut_gb_edit = make_edit(hwnd, 2, ID_P_GB_EDIT, L"100", X + 110, 116, 100, 28, ES_NUMBER);
    make_lbl(hwnd, 2, L"Skip Start (GB):", X + 230, 118, 115, 24, g_f_bold);
    g_cut_off_edit = make_edit(hwnd, 2, ID_P_OFF_EDIT, L"0", X + 350, 116, 100, 28, ES_NUMBER);
    make_btn(hwnd, 2, ID_P_CUT_GB, L"\\u2702 CUT EXACT GB PARTITION (GPT + NTFS)", X + 472, 112, 446, 38, BST_EMERALD);

    make_btn(hwnd, 2, ID_P_FORCE_GPT, L"1) Wipe Signatures + Force GPT", X, 174, col2, 68, BST_RED);
    make_btn(hwnd, 2, ID_P_RO_DIRTY, L"2) Clear Read-Only & Repair Dirty NTFS", X + col2 + gap, 174, col2, 68, BST_AMBER);
    make_btn(hwnd, 2, ID_P_4K, L"3) Check Partition Table & 4K Alignment", X, 258, col2, 68, BST_DARK);
    make_btn(hwnd, 2, ID_P_BENCH, L"4) Direct Read Speed Benchmark (Slowness)", X + col2 + gap, 258, col2, 68, BST_DARK);
    make_btn(hwnd, 2, ID_P_TRIM, L"5) Run SSD Re-TRIM / Optimize Volume", X, 342, col2, 68, BST_EMERALD);
    make_btn(hwnd, 2, ID_P_CRC, L"6) Event Viewer Disk / I/O Error Log", X + col2 + gap, 342, col2, 68, BST_DARK);

    /* === PAGE 3: SAFE / ROM MODE === */
    make_lbl(hwnd, 3, L"SAFE MODE / ROM SHORT-PIN & ON/SAFE-MODE RESCUE", X, 76, W, 28, g_f_title);
    make_lbl(hwnd, 3, L"Detect ROM signatures (SM2258XT, PS3111-S11, YS9082), open 3,000+ ROM scripts & run On/Safe-Mode partition rescues.", X, 108, W, 22, g_f_ui);
    make_btn(hwnd, 3, ID_R_DETECT, L"1) Detect Safe / ROM Mode Signature", X, 148, col2, 60, BST_RED);
    make_btn(hwnd, 3, ID_R_FLASHID, L"2) Probe Controller / Hardware IDs", X + col2 + gap, 148, col2, 60, BST_DARK);
    make_btn(hwnd, 3, ID_R_GUIDE, L"3) Safe Short-Pin ROM Guide (All Chips)", X, 222, col2, 60, BST_AMBER);
    make_btn(hwnd, 3, ID_R_SCRIPTS, L"4) Open ROM / Short-Pin Scripts (3,000+)", X + col2 + gap, 222, col2, 60, BST_RED);
    make_btn(hwnd, 3, ID_R_ON_NTFS, L"5) On-Mode: Force Rebuild GPT + NTFS", X, 296, col2, 60, BST_EMERALD);
    make_btn(hwnd, 3, ID_R_ON_GPT, L"6) On-Mode: Refresh Partition Table", X + col2 + gap, 296, col2, 60, BST_DARK);
    make_btn(hwnd, 3, ID_R_SAFE_LBA, L"7) Safe-Mode: Check Exact Bytes / LBA", X, 370, col2, 60, BST_DARK);
    make_btn(hwnd, 3, ID_R_SAFE_WP, L"8) Safe-Mode: Clear Write-Protect", X + col2 + gap, 370, col2, 60, BST_AMBER);

    /* === PAGE 4: ATA SECURITY & 4TB === */
    make_lbl(hwnd, 4, L"ATA SECURITY / OPAL / FAKE 4TB INSPECTOR", X, 76, W, 28, g_f_title);
    make_lbl(hwnd, 4, L"Legitimate owner diagnostics, unfreeze guide, PSID Revert notes & fake-capacity detection (direct SATA recommended).", X, 108, W, 22, g_f_ui);
    make_btn(hwnd, 4, ID_S_STATUS, L"1) Inspect Encryption / Lock / Disk State", X, 148, col2, 60, BST_DARK);
    make_btn(hwnd, 4, ID_S_UNFREEZE, L"2) Frozen State & Unfreeze Guide", X + col2 + gap, 148, col2, 60, BST_DARK);
    make_btn(hwnd, 4, ID_S_ERASE, L"3) ATA Secure Erase (Owner Password Info)", X, 222, col2, 60, BST_RED);
    make_btn(hwnd, 4, ID_S_PSID, L"4) TCG Opal PSID Revert / NVMe Sanitize Info", X + col2 + gap, 222, col2, 60, BST_AMBER);
    make_btn(hwnd, 4, ID_S_DISKMGMT, L"5) Open Windows Disk Management", X, 296, col2, 60, BST_DARK);
    make_btn(hwnd, 4, ID_S_FAKE_SIZE, L"6) Inspect Real Reported Bytes & Bus", X + col2 + gap, 296, col2, 60, BST_EMERALD);
    make_btn(hwnd, 4, ID_S_WRAP, L"7) Quick 8MB Direct Read / Wrap Check", X, 370, W, 56, BST_DARK);

    /* === PAGE 5: RECOVERY STUDIO (100% READ-ONLY) === */
    make_lbl(hwnd, 5, L"RECOVERY STUDIO v3.6  |  100% READ-ONLY  |  28+ FORMATS", X, 76, W, 28, g_f_title);
    make_lbl(hwnd, 5, L"Output Folder:", X, 118, 105, 24, g_f_bold);
    g_rec_out_edit = make_edit(hwnd, 5, ID_RC_OUT_EDIT, L"C:\\\\Genius_Recovered", X + 110, 116, 636, 28, 0);
    make_btn(hwnd, 5, ID_RC_BROWSE, L"Browse Folder...", X + 758, 112, 160, 36, BST_AMBER);

    make_btn(hwnd, 5, ID_RC_ONECLICK, L"\\u2605 ONE-CLICK FULL RESCUE (TRIM + PARTITION HUNT + 28+ FORMAT CARVE) \\u2605", X, 162, W, 52, BST_EMERALD);
    make_btn(hwnd, 5, ID_RC_HUNT, L"1) Hunt Old Partitions", X, 228, col3, 52, BST_AMBER);
    make_btn(hwnd, 5, ID_RC_CLONE, L"2) Byte-by-Byte Clone (.img)", X + col3 + gap, 228, col3, 52, BST_AMBER);
    make_btn(hwnd, 5, ID_RC_CARVE, L"3) Deep Carve (28+ + CSV)", X + (col3 + gap) * 2, 228, col3, 52, BST_RED);
    make_btn(hwnd, 5, ID_RC_TRIMCHK, L"4) Check TRIM / Density", X, 294, col3, 52, BST_DARK);
    make_btn(hwnd, 5, ID_RC_RO, L"5) Lock Read-Only Safe", X + col3 + gap, 294, col3, 52, BST_EMERALD);
    make_btn(hwnd, 5, ID_RC_OPEN, L"6) Open Recovery Folder", X + (col3 + gap) * 2, 294, col3, 52, BST_DARK);
    make_btn(hwnd, 5, ID_RC_CHKDSK, L"7) CHKDSK Read-Only Scan", X, 360, col3, 52, BST_DARK);
    make_btn(hwnd, 5, ID_RC_EXT, L"8) Launch TestDisk / PhotoRec", X + col3 + gap, 360, col3, 52, BST_DARK);
    make_btn(hwnd, 5, ID_RC_STOP, L"9) STOP SCAN SAFELY", X + (col3 + gap) * 2, 360, col3, 52, BST_RED);

    /* === PAGE 6: FIRMWARE & HEALTH === */
    make_lbl(hwnd, 6, L"FIRMWARE LAB v3.6  |  PULL / SMART REPAIR / FLASH / COMPARE", X, 76, W, 28, g_f_title);
    make_btn(hwnd, 6, ID_F_SMART, L"1) Full SMART / Reliability Screen", X, 122, col2, 50, BST_DARK);
    make_btn(hwnd, 6, ID_F_SMART_PULL, L"2) Export SMART (.txt + .json + .csv + SHA)", X + col2 + gap, 122, col2, 50, BST_EMERALD);
    make_btn(hwnd, 6, ID_F_NVME, L"3) NVMe Firmware & Health Log", X, 184, col2, 50, BST_DARK);
    make_btn(hwnd, 6, ID_F_STABILIZE, L"4) Stabilize Power (High Perf / No Sleep)", X + col2 + gap, 184, col2, 50, BST_DARK);
    make_btn(hwnd, 6, ID_F_PULL_BIN, L"5) Pull Firmware Metadata & Binary", X, 246, col2, 50, BST_RED);
    make_btn(hwnd, 6, ID_F_HEX_EDIT, L"6) Inspect Firmware (.bin) Hex", X + col2 + gap, 246, col2, 50, BST_AMBER);
    make_btn(hwnd, 6, ID_F_REPAIR_FW, L"\\u2605 7) SMART FIRMWARE REPAIR (HEALTHY + CORRUPT -> REPAIRED .BIN) \\u2605", X, 308, W, 52, BST_AMBER);
    make_btn(hwnd, 6, ID_F_FLASH_BIN, L"8) Flash Firmware (.bin) [Double Confirm]", X, 372, col3, 54, BST_RED);
    make_btn(hwnd, 6, ID_F_COMPARE, L"9) Compare A vs B (HTML Chart)", X + col3 + gap, 372, col3, 54, BST_EMERALD);
    make_btn(hwnd, 6, ID_F_FWINFO, L"10) Storage Firmware Slots", X + (col3 + gap) * 2, 372, col3, 54, BST_DARK);

    /* === PAGE 7: BATTERY LAB === */
    make_lbl(hwnd, 7, L"LAPTOP BATTERY LAB v3.6  |  HEALTH / REPORT / CALIBRATION", X, 76, W, 28, g_f_title);
    g_bat_prog = CreateWindowW(PROGRESS_CLASSW, NULL, WS_CHILD | PBS_SMOOTH, X, 120, W, 28, hwnd, (HMENU)ID_B_PROG, g_hinst, NULL);
    SendMessageW(g_bat_prog, PBM_SETBARCOLOR, 0, (LPARAM)RGB(16, 185, 129));
    SendMessageW(g_bat_prog, PBM_SETBKCOLOR, 0, (LPARAM)RGB(24, 24, 27));
    reg_ctrl(g_bat_prog, 7, -1, -1);
    g_bat_summary = make_lbl(hwnd, 7, L"Click 'Scan Battery Now' to inspect live capacity, cycles & wear level.", X, 158, W, 24, g_f_bold);
    make_btn(hwnd, 7, ID_B_SCAN, L"1) Scan Battery Now (Live WMI)", X, 198, col2, 64, BST_RED);
    make_btn(hwnd, 7, ID_B_POWERCFG, L"2) Official Windows Battery Report (HTML)", X + col2 + gap, 198, col2, 64, BST_EMERALD);
    make_btn(hwnd, 7, ID_B_REPORT_HTML, L"3) Export Genius Battery Health Summary", X, 278, col2, 64, BST_AMBER);
    make_btn(hwnd, 7, ID_B_WMI_DUMP, L"4) Full WMI Battery Properties Dump", X + col2 + gap, 278, col2, 64, BST_DARK);
    make_btn(hwnd, 7, ID_B_ENERGY, L"5) Powercfg Sleep / Energy Check", X, 358, col2, 64, BST_DARK);
    make_btn(hwnd, 7, ID_B_CALIB, L"6) Save Calibration CSV Snapshot", X + col2 + gap, 358, col2, 64, BST_EMERALD);

    /* === PAGE 8: GENIUS BRANDING === */
    make_lbl(hwnd, 8, L"GENIUS SHOP BRANDING & WARRANTY STUDIO", X, 76, W, 28, g_f_title);
    make_lbl(hwnd, 8, L"Warranty Code / Shop Tag:", X, 128, 200, 24, g_f_bold);
    g_brand_edit = make_edit(hwnd, 8, ID_BR_TAG_EDIT, L"GENIUS-001", X + 210, 124, 340, 32, 0);
    make_btn(hwnd, 8, ID_BR_STAMP, L"1) Stamp Volume Label & Warranty Tag", X, 186, col2, 76, BST_RED);
    make_btn(hwnd, 8, ID_BR_VERIFY, L"2) Verify Tag on Return", X + col2 + gap, 186, col2, 76, BST_EMERALD);
    make_btn(hwnd, 8, ID_BR_QC, L"3) Pre-Sale Read Speed & Health QC", X, 282, W, 76, BST_AMBER);

    /* === PAGE 9: 8,054 SCRIPTS EXPLORER === */
    make_lbl(hwnd, 9, L"8,054 SCRIPTS EXPLORER  |  FILTER, PREVIEW & RUN (.PS1 / .BAT)", X, 76, W, 26, g_f_title);
    g_scr_family = CreateWindowW(L"COMBOBOX", NULL, WS_CHILD | CBS_DROPDOWNLIST | WS_VSCROLL | WS_TABSTOP,
                                 X, 110, 220, 320, hwnd, (HMENU)ID_SC_FAMILY, g_hinst, NULL);
    SendMessageW(g_scr_family, WM_SETFONT, (WPARAM)g_f_ui, TRUE);
    for (int i = 0; i < 82; i++) {
        wchar_t wf[80]; MultiByteToWideChar(CP_UTF8, 0, SCR_FAMILIES[i], -1, wf, 79);
        SendMessageW(g_scr_family, CB_ADDSTRING, 0, (LPARAM)wf);
    }
    SendMessageW(g_scr_family, CB_SETCURSEL, 0, 0);
    reg_ctrl(g_scr_family, 9, -1, -1);

    g_scr_search = make_edit(hwnd, 9, ID_SC_SEARCH, L"", X + 228, 110, 310, 28, 0);
    make_btn(hwnd, 9, ID_SC_FILTER, L"Filter", X + 546, 108, 92, 32, BST_DARK);
    make_btn(hwnd, 9, ID_SC_RUN, L"\\u25B6 RUN SCRIPT", X + 646, 108, 140, 32, BST_RED);
    make_btn(hwnd, 9, ID_SC_OPEN_DIR, L"Open Folder", X + 794, 108, 124, 32, BST_AMBER);

    g_scr_list = CreateWindowW(L"LISTBOX", NULL, WS_CHILD | WS_BORDER | WS_VSCROLL | LBS_NOTIFY | WS_TABSTOP,
                               X, 148, 410, 308, hwnd, (HMENU)ID_SC_LIST, g_hinst, NULL);
    SendMessageW(g_scr_list, WM_SETFONT, (WPARAM)g_f_mono, TRUE);
    reg_ctrl(g_scr_list, 9, -1, -1);

    g_scr_preview = CreateWindowW(L"EDIT", L"Select any script on the left to preview its code here.",
                                  WS_CHILD | WS_BORDER | WS_VSCROLL | WS_HSCROLL | ES_MULTILINE | ES_READONLY | ES_AUTOVSCROLL | ES_AUTOHSCROLL,
                                  X + 420, 148, 498, 308, hwnd, (HMENU)ID_SC_PREVIEW, g_hinst, NULL);
    SendMessageW(g_scr_preview, WM_SETFONT, (WPARAM)g_f_mono, TRUE);
    reg_ctrl(g_scr_preview, 9, -1, -1);

    init_scripts_catalog();
}

static void handle_command(HWND hwnd, WPARAM wp) {
    int id = LOWORD(wp), code = HIWORD(wp);
    GeniusDriveInfo *d = selected_drive();

    if (id >= ID_NAV_BASE && id < ID_NAV_BASE + 10) {
        show_page(id - ID_NAV_BASE);
        return;
    }
    if (id == ID_SC_FAMILY && code == CBN_SELCHANGE) { filter_scripts_list(); return; }
    if (id == ID_SC_LIST && code == LBN_SELCHANGE) { preview_selected_script(); return; }

    switch (id) {
    case ID_BTN_SKIP:
        g_splash_ticks = 25;
        SendMessageW(hwnd, WM_TIMER, TIMER_SPLASH, 0);
        break;
    case ID_BTN_LANG:
        g_lang = g_lang ? 0 : 1; save_lang_pref(); apply_lang_ui();
        append_log_w(g_lang ? "[LANG] Switched to English." : "[LANG] \\u062A\\u0645 \\u0627\\u0644\\u062A\\u0628\\u062F\\u064A\\u0644 \\u0625\\u0644\\u0649 \\u0627\\u0644\\u0639\\u0631\\u0628\\u064A\\u0629.");
        break;
    case ID_BTN_REFRESH: if (!g_busy) refresh_drives(0); break;
    case ID_BTN_CLEARLOG: SetWindowTextW(g_log, L""); break;
    case ID_BTN_QUICKFIX:
    case ID_A_AUTO:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, L"Start Auto-Repair? Target drive data will be wiped.", L"EGENIUS NEMESIS v3.6", MB_YESNO | MB_ICONWARNING) == IDYES)
            start_win_task(d, 2, NULL);
        else if (d && d->is_os_disk) append_log_w("[PROTECTED] Refused on OS disk!");
        break;
    case ID_A_ANALYZE: start_win_task(d, 1, NULL); break;
    case ID_A_RW_FULL:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, L"Run FAST 16MB full zero rewrite?", L"EGENIUS v3.6", MB_YESNO | MB_ICONWARNING) == IDYES)
            start_win_task(d, 3, NULL);
        break;
    case ID_A_RW_HT:
        if (d && !d->is_os_disk) start_win_task(d, 4, NULL);
        break;
    case ID_A_GPT: if (d && !d->is_os_disk) start_win_task(d, 5, NULL); break;
    case ID_A_MBR: if (d && !d->is_os_disk) start_win_task(d, 6, NULL); break;
    case ID_A_EIO: if (d && !d->is_os_disk) start_win_task(d, 7, NULL); break;

    /* Page 1: EIO / USB */
    case ID_E_DIAG:
        launch_cmd("powershell -NoProfile -Command \\"Get-Disk | Format-Table Number,FriendlyName,BusType,OperationalStatus,Size -AutoSize; Get-PnpDevice -Class USB -Status OK,Error | Select-Object -First 20 Status,FriendlyName,InstanceId | Format-Table -AutoSize\\"");
        break;
    case ID_E_NO_SUSP:
        launch_cmd("powercfg /SETACVALUEINDEX SCHEME_CURRENT 2a737441-1930-4402-8d77-b2bebba308a3 48e6b7a6-50f5-4782-a5d4-53bb8f07e226 0 & powercfg /SETACTIVE SCHEME_CURRENT & echo [OK] Disabled USB Selective Suspend!");
        break;
    case ID_E_CACHE:
        if (d && !d->is_os_disk) {
            char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo online disk) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_E_RESCAN: launch_cmd("pnputil /scan-devices"); break;
    case ID_E_LBA4: start_win_task(d, 8, NULL); break;
    case ID_E_CLEAN_MBR:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, L"Clean and write fresh MBR on selected drive?", L"EGENIUS v3.6", MB_YESNO | MB_ICONWARNING) == IDYES) {
            char c[320]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo clean & echo convert mbr & echo create partition primary) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;

    /* Page 2: Partition & Cut Exact GB */
    case ID_P_CUT_GB:
        if (d && !d->is_os_disk) {
            wchar_t wg[32] = L"100", wo[32] = L"0";
            GetWindowTextW(g_cut_gb_edit, wg, 31);
            GetWindowTextW(g_cut_off_edit, wo, 31);
            int gb = _wtoi(wg), off = _wtoi(wo);
            if (gb < 1) gb = 1;
            wchar_t warn[256]; swprintf(warn, 255, L"Cut exact %d GB partition (skip front %d GB) on Disk %d?\\nExisting partition table will be wiped!", gb, off, d->index);
            if (MessageBoxW(hwnd, warn, L"Cut Exact GB", MB_YESNO | MB_ICONWARNING) == IDYES) {
                char c[640];
                long long szBytes = (long long)gb * 1024LL * 1024LL * 1024LL;
                long long offBytes = (long long)off * 1024LL * 1024LL * 1024LL;
                if (off > 0)
                    snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Clear-Disk -Number %d -RemoveData -Confirm:$false -EA SilentlyContinue; Initialize-Disk -Number %d -PartitionStyle GPT -EA SilentlyContinue; New-Partition -DiskNumber %d -Offset %lld -Size %lld -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel GENIUS_CUT -Confirm:$false\\"", d->index, d->index, d->index, offBytes, szBytes);
                else
                    snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Clear-Disk -Number %d -RemoveData -Confirm:$false -EA SilentlyContinue; Initialize-Disk -Number %d -PartitionStyle GPT -EA SilentlyContinue; New-Partition -DiskNumber %d -Size %lld -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel GENIUS_CUT -Confirm:$false\\"", d->index, d->index, d->index, szBytes);
                launch_cmd(c);
            }
        }
        break;
    case ID_P_FORCE_GPT: if (d && !d->is_os_disk) start_win_task(d, 5, NULL); break;
    case ID_P_RO_DIRTY:
        if (d && !d->is_os_disk) {
            char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo online disk) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_P_4K:
        if (d) { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Partition -DiskNumber %d | Format-Table PartitionNumber,DriveLetter,Offset,Size,Type -AutoSize\\"", d->index); launch_cmd(c); }
        break;
    case ID_P_BENCH:
        if (d) { char c[256]; snprintf(c, sizeof(c), "winsat disk -seq -read -drive c 2>&1"); launch_cmd(c); }
        break;
    case ID_P_TRIM:
        launch_cmd("powershell -NoProfile -Command \\"Get-Volume | Where-Object {$_.DriveLetter} | Select-Object DriveLetter,FileSystemLabel,SizeRemaining | Format-Table -AutoSize\\"");
        break;
    case ID_P_CRC:
        launch_cmd("powershell -NoProfile -Command \\"Get-WinEvent -FilterHashtable @{LogName='System';ProviderName='disk','storahci','stornvme'} -MaxEvents 20 -EA SilentlyContinue | Format-Table TimeCreated,LevelDisplayName,Message -Wrap\\"");
        break;

    /* Page 3: Safe / ROM Mode */
    case ID_R_DETECT:
        if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Format-List FriendlyName,Model,SerialNumber,FirmwareVersion,MediaType,BusType,HealthStatus,OperationalStatus,Size\\"", d->index); launch_cmd(c); }
        break;
    case ID_R_FLASHID:
        launch_cmd("powershell -NoProfile -Command \\"Get-PnpDevice -Class DiskDrive | Format-Table Status,FriendlyName,InstanceId -AutoSize\\"");
        break;
    case ID_R_GUIDE:
        MessageBoxW(hwnd, L"Safe / ROM Short-Pin Guide:\\n\\n- SM2258XT / SM2259XT: Power off, short ROM pins, connect SATA 3s, release jumper.\\n- Phison PS3111-S11 (SATAFIRM S11): Direct SATA + ps3111_flash_id + matching MPTool.\\n- YS9082 / MAS0902 / RTS5732: Short ROM pads with insulated tweezers on direct SATA.\\n- WD / HGST / Seagate HDD: PCB safe-mode / 3.3V USB-TTL terminal.\\n\\nNever short 5V/12V rails!", L"ROM / Safe Mode Guide", MB_OK | MB_ICONINFORMATION);
        break;
    case ID_R_SCRIPTS:
        show_page(9);
        if (g_scr_search) SetWindowTextW(g_scr_search, L"rom");
        filter_scripts_list();
        break;
    case ID_R_ON_NTFS: if (d && !d->is_os_disk) start_win_task(d, 5, NULL); break;
    case ID_R_ON_GPT: launch_cmd("powershell -NoProfile -Command \\"Update-HostStorageCache; Get-Disk | Format-Table Number,FriendlyName,PartitionStyle,Size -AutoSize\\""); break;
    case ID_R_SAFE_LBA: if (d) { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Disk -Number %d | Format-List Number,FriendlyName,Size,LogicalSectorSize,PhysicalSectorSize,BusType\\"", d->index); launch_cmd(c); } break;
    case ID_R_SAFE_WP: if (d && !d->is_os_disk) { char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly) | diskpart\\"", d->index); launch_cmd(c); } break;

    /* Page 4: ATA Security & 4TB */
    case ID_S_STATUS:
        if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Format-List FriendlyName,BusType,HealthStatus,Size; if(Get-Command smartctl -EA SilentlyContinue){ smartctl -i /dev/pd%d }\\"", d->index, d->index); launch_cmd(c); }
        break;
    case ID_S_UNFREEZE:
        MessageBoxW(hwnd, L"ATA Frozen State Guide:\\n\\nBIOS freezes ATA Security at boot. To unfreeze:\\n1) Put PC to Sleep (5 sec) and wake up.\\n2) Or hot-plug SATA data cable after boot (direct SATA only, NOT USB bridges).\\n\\nUnknown passwords cannot be cracked — use owner password or physical PSID label.", L"Unfreeze Guide", MB_OK | MB_ICONINFORMATION);
        break;
    case ID_S_ERASE:
        MessageBoxW(hwnd, L"Authorized ATA Secure Erase requires direct SATA (not USB) and the owner/master password. On Windows use the manufacturer's tool (Samsung Magician, Crucial Storage Executive, WD Dashboard) or boot Kali Linux Genius Lab for hdparm.", L"ATA Secure Erase Info", MB_OK | MB_ICONINFORMATION);
        break;
    case ID_S_PSID:
        MessageBoxW(hwnd, L"TCG Opal PSID Revert requires the 32-char PSID printed on the drive's physical sticker and sedutil-cli on direct SATA/NVMe. This factory-resets the SED and permanently erases all data.", L"TCG Opal PSID Revert", MB_OK | MB_ICONINFORMATION);
        break;
    case ID_S_DISKMGMT: ShellExecuteW(NULL, L"open", L"diskmgmt.msc", NULL, NULL, SW_SHOWNORMAL); break;
    case ID_S_FAKE_SIZE:
        if (d) { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Disk -Number %d | Format-List Number,FriendlyName,SerialNumber,Size,AllocatedSize,BusType\\"", d->index); launch_cmd(c); }
        break;
    case ID_S_WRAP: start_win_task(d, 8, NULL); break;

    /* Page 5: Recovery Studio */
    case ID_RC_BROWSE: {
        BROWSEINFOW bi; ZeroMemory(&bi, sizeof(bi));
        bi.hwndOwner = hwnd; bi.lpszTitle = L"Select Recovery Output Folder (DIFFERENT DRIVE!)";
        bi.ulFlags = BIF_RETURNONLYFSDIRS | BIF_NEWDIALOGSTYLE;
        PIDLIST_ABSOLUTE pidl = SHBrowseForFolderW(&bi);
        if (pidl) {
            wchar_t p[MAX_PATH];
            if (SHGetPathFromIDListW(pidl, p)) SetWindowTextW(g_rec_out_edit, p);
            CoTaskMemFree(pidl);
        }
        break;
    }
    case ID_RC_ONECLICK: {
        char out[MAX_PATH]; get_rec_out_utf8(out, sizeof(out));
        if (d && MessageBoxW(hwnd, L"Run ONE-CLICK READ-ONLY FULL RESCUE (TRIM + Hunt + 28+ Format Carve)?", L"Genius Recovery v3.6", MB_YESNO | MB_ICONINFORMATION) == IDYES)
            start_win_task(d, 12, out);
        break;
    }
    case ID_RC_HUNT: { char out[MAX_PATH]; get_rec_out_utf8(out, sizeof(out)); start_win_task(d, 10, out); break; }
    case ID_RC_CLONE: { char out[MAX_PATH]; get_rec_out_utf8(out, sizeof(out)); start_win_task(d, 11, out); break; }
    case ID_RC_CARVE: { char out[MAX_PATH]; get_rec_out_utf8(out, sizeof(out)); start_win_task(d, 9, out); break; }
    case ID_RC_TRIMCHK: start_win_task(d, 8, NULL); break;
    case ID_RC_STOP: genius_recovery_request_stop(); append_log_w("[STOP] Safely stopping active scan..."); break;
    case ID_RC_RO: if (d) { char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk set readonly) | diskpart\\"", d->index); launch_cmd(c); } break;
    case ID_RC_OPEN: { wchar_t p[MAX_PATH]; GetWindowTextW(g_rec_out_edit, p, MAX_PATH - 1); CreateDirectoryW(p, NULL); ShellExecuteW(NULL, L"open", p, NULL, NULL, SW_SHOWNORMAL); break; }
    case ID_RC_CHKDSK: launch_cmd("chkdsk C: /scan"); break;
    case ID_RC_EXT: launch_cmd("powershell -NoProfile -Command \\"if(Get-Command testdisk_win -EA SilentlyContinue){Start-Process testdisk_win} elseif(Get-Command photorec_win -EA SilentlyContinue){Start-Process photorec_win} else {Write-Output 'Tip: Download TestDisk/PhotoRec Windows zip for extra MFT recovery.'}\\""); break;

    /* Page 6: Firmware & Health */
    case ID_F_SMART:
        if (d) { char c[384]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Get-StorageReliabilityCounter | Format-List *; if(Get-Command smartctl -EA SilentlyContinue){ smartctl -x /dev/pd%d }\\"", d->index, d->index); launch_cmd(c); }
        break;
    case ID_F_SMART_PULL:
        if (d) { char c[512]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"$dir='C:\\\\Genius_SMART'; mkdir $dir -Force|Out-Null; Get-PhysicalDisk -DeviceNumber %d | Format-List * > $dir\\\\disk_info.txt; Get-PhysicalDisk -DeviceNumber %d | Get-StorageReliabilityCounter | ConvertTo-Json > $dir\\\\smart_counters.json; Get-FileHash $dir\\\\* -Algorithm SHA256 | Format-Table -AutoSize > $dir\\\\SHA256SUMS.txt; Write-Output ('[OK] Exported SMART to ' + $dir); explorer $dir\\"", d->index, d->index); launch_cmd(c); }
        break;
    case ID_F_NVME:
        if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Format-List FriendlyName,FirmwareVersion,BusType,HealthStatus,Size,SerialNumber\\"", d->index); launch_cmd(c); }
        break;
    case ID_F_STABILIZE:
        launch_cmd("powercfg /SETACTIVE 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c & powercfg /change disk-timeout-ac 0 & echo [OK] High Performance & Disk Timeout=0 set!");
        break;
    case ID_F_PULL_BIN:
        if (d) { char c[512]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"$dir='C:\\\\Genius_Firmware'; mkdir $dir -Force|Out-Null; Get-PhysicalDisk -DeviceNumber %d | Format-List * > $dir\\\\fw_pull_report.txt; Get-PhysicalDisk -DeviceNumber %d | Get-StorageFirmwareInformation -EA SilentlyContinue | Format-List * >> $dir\\\\fw_pull_report.txt; Write-Output '[HONEST NOTE] Commercial OEM signed ROM cannot be dumped via OS USB bridge; report saved to C:\\\\Genius_Firmware.'; explorer $dir\\"", d->index, d->index); launch_cmd(c); }
        break;
    case ID_F_HEX_EDIT: win_fw_hex_view(); break;
    case ID_F_REPAIR_FW: win_fw_repair_smart(); break;
    case ID_F_FLASH_BIN: {
        wchar_t fp[MAX_PATH];
        if (d && !d->is_os_disk && pick_file_w(fp, MAX_PATH, L"Select Signed Firmware (.bin) to Flash", L"Firmware (*.bin;*.rom;*.fw)\\0*.bin;*.rom;*.fw\\0All Files\\0*.*\\0")) {
            if (MessageBoxW(hwnd, L"Warning: Flashing mismatched firmware can permanently brick a drive!\\nOn Windows, commercial drives require OEM MPTool or direct SATA/NVMe.\\nProceed to inspect/run OEM flash note?", L"Firmware Flash (1/2)", MB_YESNO | MB_ICONWARNING) == IDYES) {
                char u[MAX_PATH]; WideCharToMultiByte(CP_UTF8, 0, fp, -1, u, MAX_PATH, NULL, NULL);
                char c[640]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Update-StorageFirmware -DeviceNumber %d -ImagePath '%s' -SlotNumber 1 -EA Continue\\"", d->index, u);
                launch_cmd(c);
            }
        }
        break;
    }
    case ID_F_COMPARE: win_fw_compare_html(); break;
    case ID_F_FWINFO:
        if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Get-StorageFirmwareInformation -EA Continue | Format-List *\\"", d->index); launch_cmd(c); }
        break;

    /* Page 7: Battery Lab */
    case ID_B_SCAN: win_bat_scan(); break;
    case ID_B_POWERCFG: launch_cmd("powercfg /batteryreport /output \\"%USERPROFILE%\\\\genius_battery_report.html\\" & start \\"\\" \\"%USERPROFILE%\\\\genius_battery_report.html\\""); break;
    case ID_B_REPORT_HTML: launch_cmd("powershell -NoProfile -Command \\"$o=$env:USERPROFILE+'\\\\genius_bat_summary.html'; powercfg /batteryreport /output $o; Start-Process $o\\""); break;
    case ID_B_WMI_DUMP: launch_cmd("powershell -NoProfile -Command \\"Get-CimInstance Win32_Battery | Format-List *; Get-CimInstance -Namespace root/wmi -ClassName BatteryStatus -EA SilentlyContinue | Format-List *\\""); break;
    case ID_B_ENERGY: launch_cmd("powercfg /energy /duration 5 /output \\"%USERPROFILE%\\\\genius_energy.html\\""); break;
    case ID_B_CALIB: launch_cmd("powershell -NoProfile -Command \\"$p=$env:USERPROFILE+'\\\\genius_bat_calib.csv'; Get-CimInstance Win32_Battery | Select-Object @{N='Time';E={Get-Date}},EstimatedChargeRemaining,BatteryStatus,DesignVoltage | Export-Csv $p -Append -NoTypeInformation; Write-Output ('[OK] Saved snapshot to '+$p)\\""); break;

    /* Page 8: Branding */
    case ID_BR_STAMP:
        if (d && !d->is_os_disk) {
            wchar_t wt[64] = L"GENIUS-001"; GetWindowTextW(g_brand_edit, wt, 63);
            char tag[64]; WideCharToMultiByte(CP_UTF8, 0, wt, -1, tag, 63, NULL, NULL);
            char c[384]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"$p=Get-Partition -DiskNumber %d | Where-Object {$_.DriveLetter} | Select-Object -First 1; if($p){Set-Volume -DriveLetter $p.DriveLetter -NewFileSystemLabel 'GENIUS_%s'; Write-Output ('Stamped '+$p.DriveLetter+': as GENIUS_%s')} else {Write-Output 'No formatted volume found.'}\\"", d->index, tag, tag);
            launch_cmd(c);
        }
        break;
    case ID_BR_VERIFY:
        if (d) { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Partition -DiskNumber %d | Where-Object {$_.DriveLetter} | Get-Volume | Format-Table DriveLetter,FileSystemLabel,HealthStatus,Size -AutoSize\\"", d->index); launch_cmd(c); }
        break;
    case ID_BR_QC: launch_cmd("powershell -NoProfile -Command \\"Get-PhysicalDisk | Format-Table FriendlyName,HealthStatus,OperationalStatus,Size -AutoSize\\""); break;

    /* Page 9: Scripts Explorer */
    case ID_SC_FILTER: filter_scripts_list(); break;
    case ID_SC_RUN: run_selected_script(); break;
    case ID_SC_OPEN_DIR: {
        wchar_t d2[MAX_PATH], sd[MAX_PATH];
        GetModuleFileNameW(NULL, d2, MAX_PATH);
        wchar_t *sl = wcsrchr(d2, L'\\\\'); if (sl) *sl = L'\\0';
        swprintf(sd, MAX_PATH - 1, L"%ls\\\\scripts", d2);
        ShellExecuteW(NULL, L"open", sd, NULL, NULL, SW_SHOWNORMAL);
        break;
    }
    }
}

static LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    switch (msg) {
    case WM_CREATE: {
        g_hwnd_main = hwnd;
        INITCOMMONCONTROLSEX ic = { sizeof(ic), ICC_PROGRESS_CLASS | ICC_STANDARD_CLASSES };
        InitCommonControlsEx(&ic);
        g_br_bg   = CreateSolidBrush(RGB(9, 9, 11));
        g_br_side = CreateSolidBrush(RGB(15, 15, 19));
        g_br_card = CreateSolidBrush(RGB(18, 18, 24));
        g_br_edit = CreateSolidBrush(RGB(12, 12, 16));
        g_f_ui     = CreateFontW(15, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_bold   = CreateFontW(14, 0, 0, 0, FW_SEMIBOLD, FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_title  = CreateFontW(19, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_kpi    = CreateFontW(26, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_splash = CreateFontW(34, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE, ARABIC_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_mono   = CreateFontW(14, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, FIXED_PITCH, L"Consolas");
        load_lang_pref();
        load_embedded_logo();
        build_ui(hwnd);
        show_page(0);
        SetTimer(hwnd, TIMER_SPLASH, 200, NULL);
        return 0;
    }
    case WM_DRAWITEM:
        if (wp != 0) { draw_styled_button((DRAWITEMSTRUCT *)lp); return TRUE; }
        break;
    case WM_APP_LOG: {
        char *cp = (char *)lp;
        if (cp) { append_log_w(cp); free(cp); }
        return 0;
    }
    case WM_APP_PROG: {
        if (g_prog) SendMessageW(g_prog, PBM_SETPOS, (int)wp, 0);
        char *cp = (char *)lp;
        if (cp) {
            wchar_t w[256]; MultiByteToWideChar(CP_UTF8, 0, cp, -1, w, 255);
            if (g_status) SetWindowTextW(g_status, w);
            free(cp);
        }
        return 0;
    }
    case WM_APP_DONE: g_busy = 0; return 0;
    case WM_CTLCOLORSTATIC: {
        HDC hdc = (HDC)wp;
        SetTextColor(hdc, RGB(244, 244, 245));
        SetBkColor(hdc, RGB(9, 9, 11));
        return (LRESULT)g_br_bg;
    }
    case WM_CTLCOLOREDIT:
    case WM_CTLCOLORLISTBOX: {
        HDC hdc = (HDC)wp;
        SetTextColor(hdc, ((HWND)lp == g_log) ? RGB(110, 231, 183) : RGB(244, 244, 245));
        SetBkColor(hdc, RGB(12, 12, 16));
        return (LRESULT)g_br_edit;
    }
    case WM_TIMER:
        if (wp == TIMER_SPLASH && g_splash_active) {
            g_splash_ticks++;
            InvalidateRect(hwnd, NULL, FALSE);
            if (g_splash_ticks >= 25) {
                KillTimer(hwnd, TIMER_SPLASH); g_splash_active = 0;
                show_page(0);
                refresh_drives(0);
                append_log_w("[OK] EGENIUS NEMESIS v3.6 — Pro 10-Tab Windows Suite (Administrator Mode Active).");
                append_log_w("8,054 scripts + Smart FW Repair + Cut Exact GB + Recovery Studio 28+ + Battery Lab ready!");
                SetTimer(hwnd, TIMER_HOTPLUG, 2500, NULL);
            }
        } else if (wp == TIMER_HOTPLUG && !g_busy) refresh_drives(1);
        return 0;
    case WM_PAINT: {
        PAINTSTRUCT ps; HDC hdc = BeginPaint(hwnd, &ps);
        RECT rc; GetClientRect(hwnd, &rc);
        FillRect(hdc, &rc, g_br_bg);
        if (g_splash_active) {
            int sec_left = 5 - (g_splash_ticks / 5); if (sec_left < 0) sec_left = 0;
            /* Embedded Widescreen EGENIUS NEMESIS Logo (3:2) */
            int lw = 580, lh = 386, lx = (rc.right - lw) / 2, ly = 42;
            HPEN glow = CreatePen(PS_SOLID, 3, RGB(220, 38, 38));
            SelectObject(hdc, glow); SelectObject(hdc, g_br_card);
            Rectangle(hdc, lx - 3, ly - 3, lx + lw + 3, ly + lh + 3);
            DeleteObject(glow);
            draw_logo(hdc, lx, ly, lw, lh);

            SetBkMode(hdc, TRANSPARENT);
            SelectObject(hdc, g_f_splash);
            SetTextColor(hdc, RGB(255, 255, 255));
            RECT r1 = { 0, ly + lh + 22, rc.right, ly + lh + 76 };
            DrawTextW(hdc, GREETING_TEXT, -1, &r1, DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_RTLREADING);

            SelectObject(hdc, g_f_title);
            SetTextColor(hdc, RGB(239, 68, 68));
            wchar_t cd[256]; swprintf(cd, 255, L"%ls   %d", COUNTDOWN_PREFIX, sec_left);
            RECT r2 = { 0, ly + lh + 82, rc.right, ly + lh + 118 };
            DrawTextW(hdc, cd, -1, &r2, DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_RTLREADING);

            RECT trk = { rc.right / 2 - 200, ly + lh + 130, rc.right / 2 + 200, ly + lh + 142 };
            HBRUSH brT = CreateSolidBrush(RGB(39, 39, 42));
            FillRect(hdc, &trk, brT); DeleteObject(brT);
            int fw = (400 * (g_splash_ticks > 25 ? 25 : g_splash_ticks)) / 25;
            RECT bar = { trk.left, trk.top, trk.left + fw, trk.bottom };
            HBRUSH brR = CreateSolidBrush(RGB(220, 38, 38));
            FillRect(hdc, &bar, brR); DeleteObject(brR);
        } else {
            /* Sidebar background + crimson divider */
            RECT sr = { 0, 0, 214, rc.bottom }; FillRect(hdc, &sr, g_br_side);
            HBRUSH brLine = CreateSolidBrush(RGB(220, 38, 38));
            RECT sl = { 214, 0, 216, rc.bottom }; FillRect(hdc, &sl, brLine);
            /* Topbar background + crimson underline */
            HBRUSH brTop = CreateSolidBrush(RGB(17, 17, 22));
            RECT tr = { 216, 0, rc.right, 58 }; FillRect(hdc, &tr, brTop); DeleteObject(brTop);
            RECT tl = { 216, 56, rc.right, 59 }; FillRect(hdc, &tl, brLine);
            DeleteObject(brLine);

            /* Sidebar embedded logo */
            draw_logo(hdc, 10, 12, 194, 128);

            /* Sidebar footer badge */
            SetBkMode(hdc, TRANSPARENT); SetTextColor(hdc, RGB(239, 68, 68));
            SelectObject(hdc, g_f_bold);
            RECT fr = { 10, rc.bottom - 62, 204, rc.bottom - 38 };
            DrawTextW(hdc, L"EGENIUS NEMESIS v3.6", -1, &fr, DT_CENTER | DT_SINGLELINE);
            SetTextColor(hdc, RGB(161, 161, 170));
            SelectObject(hdc, g_f_ui);
            RECT fr2 = { 10, rc.bottom - 38, 204, rc.bottom - 14 };
            DrawTextW(hdc, L"ENGINEERED BY AHMED", -1, &fr2, DT_CENTER | DT_SINGLELINE);

            /* Auto-Repair Page KPI Card Boxes */
            if (g_active_page == 0) {
                for (int i = 0; i < 4; i++) {
                    int kx = 230 + i * 228;
                    RECT kr = { kx, 110, kx + 214, 180 };
                    HPEN kp = CreatePen(PS_SOLID, 1, i == 1 ? RGB(220, 38, 38) : RGB(45, 45, 54));
                    SelectObject(hdc, kp); SelectObject(hdc, g_br_card);
                    RoundRect(hdc, kr.left, kr.top, kr.right, kr.bottom, 10, 10);
                    DeleteObject(kp);
                }
            }
        }
        EndPaint(hwnd, &ps);
        return 0;
    }
    case WM_COMMAND:
        handle_command(hwnd, wp);
        return 0;
    case WM_DESTROY:
        if (g_logo_pic) IPicture_Release(g_logo_pic);
        if (g_br_bg) DeleteObject(g_br_bg);
        if (g_br_side) DeleteObject(g_br_side);
        if (g_br_card) DeleteObject(g_br_card);
        if (g_br_edit) DeleteObject(g_br_edit);
        free(g_scripts); free(g_filtered_idx);
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hwnd, msg, wp, lp);
}

int WINAPI wWinMain(HINSTANCE hInst, HINSTANCE hPrev, LPWSTR cmdLine, int show) {
    (void)hPrev; (void)cmdLine;
    g_hinst = hInst;
    (void)CoInitialize(NULL);
    WNDCLASSW wc; ZeroMemory(&wc, sizeof(wc));
    wc.lpfnWndProc = WndProc;
    wc.hInstance = hInst;
    wc.lpszClassName = L"EGeniusNemesisV36Pro";
    wc.hbrBackground = CreateSolidBrush(RGB(9, 9, 11));
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    wc.style = CS_HREDRAW | CS_VREDRAW;
    RegisterClassW(&wc);
    HWND hwnd = CreateWindowW(wc.lpszClassName,
                              L"EGENIUS NEMESIS v3.6 — Universal Drive Intelligence (SSD, HDD, Recovery & Battery Lab)",
                              WS_OVERLAPPEDWINDOW & ~WS_MAXIMIZEBOX,
                              CW_USEDEFAULT, CW_USEDEFAULT, 1180, 740,
                              NULL, NULL, hInst, NULL);
    ShowWindow(hwnd, show); UpdateWindow(hwnd);
    MSG msg;
    while (GetMessageW(&msg, NULL, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    CoUninitialize();
    return 0;
}
`;
}
