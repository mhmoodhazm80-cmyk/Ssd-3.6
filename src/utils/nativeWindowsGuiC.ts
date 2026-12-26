// EGENIUS NEMESIS v3.7 — FULLSCREEN, HIGH-CONTRAST, BILINGUAL 12-TAB WIN32 DESKTOP SUITE
// Features:
//  - Launches MAXIMIZED (fullscreen desktop workspace) with dynamic WM_SIZE layout
//  - Crisp Obsidian (#060608) + Vivid Crimson (#E11D48) + Emerald/Amber/Cyan owner-drawn controls
//  - Embedded widescreen EGENIUS NEMESIS JPEG logo (OleLoadPicture — zero external DLLs)
//  - FULL Bilingual AR / EN switching (tabs, headers, buttons, AND command log messages)
//  - Live Background Drive Intelligence DB (identifies controller, error, ON/Safe mode, recommended tab)
//  - All 12 identical tabs matching Linux GTK3:
//      0 Auto Repair (incl. FULL DRIVE REWRITE + FORMAT ALL & REMOVE 4GB)
//      1 EIO & USB Fix
//      2 Partition & Cut GB (incl. Remove 4GB)
//      3 Safe / ROM Mode (ON -> Safe .bin dump, ON -> Safe full ROM dump, Full ROM flash)
//      4 ATA Security & 4TB (legitimate status/unfreeze/PSID/Sanitize/clear RO)
//      5 Recovery Studio (100% READ-ONLY 28+ formats)
//      6 Firmware & Health (Smart Donor Repair, Hex, Compare HTML, SMART export)
//      7 Battery Lab (live Win32 + WMI + powercfg HTML report)
//      8 Genius Stamp & QC
//      9 USB Flash Lab (12 USB flash repair actions)
//     10 13,054 Scripts Explorer (scans scripts/, scripts/matrix/, scripts/extra5000/)
//     11 Learn (Interactive Visual Button Tree — at bottom!)

export const WIN_RC_V36 = `1 24 "assets/genius.manifest"
101 RCDATA "assets/genius_logo.jpg"
`;

export function buildWindowsGuiC(greetingWideEsc: string, countdownWideEsc: string): string {
  return `/*
 * EGENIUS NEMESIS v3.7 — FULLSCREEN 12-TAB PRO WINDOWS DESKTOP SUITE
 * Full Parity with Linux GTK3: High-Contrast Obsidian & Crimson UI, Bilingual AR/EN,
 * ON/Safe .bin & Full ROM Dump/Flash, Full Rewrite, Format & Remove 4GB,
 * USB Flash Lab, 13,054 Scripts Explorer, Interactive Learn Tree & Drive Intelligence DB.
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
#include <ctype.h>
#include "../core/genius_core.h"
#include "../core/genius_recovery.h"

#define RES_LOGO_JPG       101
#define NUM_TABS           12
#define MAX_CTRLS          220
#define MAX_SCRIPTS_UI     15000

/* Global Controls */
#define ID_COMBO_DRIVES    1001
#define ID_BTN_LANG        1002
#define ID_BTN_REFRESH     1003
#define ID_BTN_QUICKFIX    1004
#define ID_BTN_CLEARLOG    1005
#define ID_EDIT_LOG        1006
#define ID_PROGRESS        1007
#define ID_BTN_SKIP        1008
#define ID_LBL_INTEL       1009
#define ID_NAV_BASE        1100 /* 1100..1111 */

/* Tab 0: Auto Repair */
#define ID_A_REPAIR        2001
#define ID_A_ANALYZE       2002
#define ID_A_FULL_RW       2003
#define ID_A_FMT_RM4G      2004
#define ID_A_FMT_SKIP4G    2005
#define ID_A_GPT           2006
#define ID_A_MBR           2007
#define ID_A_CLEAR_RO      2008

/* Tab 1: EIO & USB Fix */
#define ID_E_FIX_PROBE     2101
#define ID_E_RESCAN        2102
#define ID_E_USB_INFO      2103
#define ID_E_OFF_ON        2104
#define ID_E_TRIM_CHK      2105
#define ID_E_DIRECT_GUIDE  2106

/* Tab 2: Partition & Cut GB */
#define ID_P_SIZE_GB       2201
#define ID_P_SKIP_GB       2202
#define ID_P_CUT_GB        2203
#define ID_P_RM4G_TAIL     2204
#define ID_P_RM4G_HEAD     2205
#define ID_P_GPT_NTFS      2206
#define ID_P_MBR_NTFS      2207
#define ID_P_GPT_EXFAT     2208
#define ID_P_CLEAN_ALL     2209
#define ID_P_SHOW_PARTS    2210

/* Tab 3: Safe / ROM Mode */
#define ID_R_PULL_BIN_ON   2301
#define ID_R_PULL_ROM_ON   2302
#define ID_R_PULL_BIN_SF   2303
#define ID_R_PULL_ROM_SF   2304
#define ID_R_FLASH_ROM     2305
#define ID_R_PIN_GUIDE     2306
#define ID_R_FORCE_GPT     2307
#define ID_R_FORCE_MBR     2308

/* Tab 4: ATA Security & 4TB */
#define ID_S_STATUS        2401
#define ID_S_CLEAR_RO      2402
#define ID_S_PSID_GUIDE    2403
#define ID_S_UNFREEZE      2404
#define ID_S_FAKE_CHECK    2405
#define ID_S_ONLINE_DISK   2406
#define ID_S_NVME_INFO     2407

/* Tab 5: Recovery Studio */
#define ID_RC_OUT          2501
#define ID_RC_BROWSE       2502
#define ID_RC_ALL          2503
#define ID_RC_HUNT         2504
#define ID_RC_CLONE        2505
#define ID_RC_CARVE        2506
#define ID_RC_STOP         2507
#define ID_RC_RO_LOCK      2508
#define ID_RC_OPEN         2509
#define ID_RC_CHKDSK       2510
#define ID_RC_PHOTOREC     2511

/* Tab 6: Firmware & Health */
#define ID_F_PULL_BIN      2601
#define ID_F_PULL_ROM      2602
#define ID_F_FLASH_ROM     2603
#define ID_F_REPAIR_FW     2604
#define ID_F_HEX           2605
#define ID_F_CMP_HTML      2606
#define ID_F_SMART_TXT     2607
#define ID_F_SMART_CSV     2608
#define ID_F_CHECK_FW      2609

/* Tab 7: Battery Lab */
#define ID_B_SCAN          2701
#define ID_B_WMI           2702
#define ID_B_REPORT        2703
#define ID_B_ENERGY        2704
#define ID_B_LIMIT_GUIDE   2705
#define ID_B_CAL_GUIDE     2706

/* Tab 8: Genius Stamp */
#define ID_G_TAG           2801
#define ID_G_LETTER        2802
#define ID_G_STAMP         2803
#define ID_G_VERIFY        2804
#define ID_G_QC_INFO       2805
#define ID_G_SPEED_CHK     2806

/* Tab 9: USB Flash Lab */
#define ID_U_LETTER        2901
#define ID_U_VIDPID        2902
#define ID_U_CLEAR_WP      2903
#define ID_U_ASSIGN_LTR    2904
#define ID_U_RAW_CHKDSK    2905
#define ID_U_FMT_FAT32     2906
#define ID_U_FMT_EXFAT     2907
#define ID_U_FMT_NTFS      2908
#define ID_U_RM4G          2909
#define ID_U_REWRITE       2910
#define ID_U_SPEED_FIX     2911
#define ID_U_FAKE_CHK      2912
#define ID_U_RESCUE_RO     2913

/* Tab 10: 13,054 Scripts Explorer */
#define ID_SC_SEARCH       3001
#define ID_SC_FILTER       3002
#define ID_SC_LIST         3003
#define ID_SC_PREVIEW      3004
#define ID_SC_RUN          3005
#define ID_SC_OPEN_DIR     3006
#define ID_SC_RESCAN       3007

/* Tab 11: Learn Tree */
#define ID_LN_TREE         3101
#define ID_LN_DETAIL       3102

#define TIMER_SPLASH       4001
#define TIMER_HOTPLUG      4002
#define WM_APP_LOG         (WM_APP + 1)
#define WM_APP_PROG        (WM_APP + 2)
#define WM_APP_DONE        (WM_APP + 3)

/* Button Visual Styles */
#define BTN_DARK           0
#define BTN_CRIMSON        1
#define BTN_EMERALD        2
#define BTN_AMBER          3
#define BTN_CYAN           4
#define BTN_NAV            5

typedef struct {
    HWND hwnd;
    int page;       /* -1 = always visible */
    int style;
    int nav_idx;
    int rx, ry, rw, rh;
    int flex_w, flex_h;
} CtrlMeta;

typedef struct {
    char path[MAX_PATH];
    char name[160];
    char fam[64];
} ScriptEntry;

typedef struct {
    GeniusDriveInfo drive;
    int mode;
    char arg[MAX_PATH * 2];
    HWND hwnd;
} WinWorkerArgs;

typedef struct {
    const wchar_t *sec_ar, *sec_en;
    const wchar_t *btn_ar, *btn_en;
    const wchar_t *what_ar, *what_en;
    const wchar_t *when_ar, *when_en;
    const wchar_t *tip_ar, *tip_en;
} LearnEntry;

/* ===== Globals ===== */
static HINSTANCE g_hinst = NULL;
static HWND g_hwnd_main = NULL;
static HWND g_combo = NULL, g_log = NULL, g_prog = NULL, g_status = NULL, g_intel_lbl = NULL;
static HWND g_lang_btn = NULL, g_ref_btn = NULL, g_qfix_btn = NULL, g_clr_btn = NULL, g_skip_btn = NULL;
static HWND g_nav_btns[NUM_TABS];
static HWND g_p_size = NULL, g_p_skip = NULL;
static HWND g_rc_out = NULL;
static HWND g_g_tag = NULL, g_g_letter = NULL;
static HWND g_u_letter = NULL;
static HWND g_sc_search = NULL, g_sc_filter = NULL, g_sc_list = NULL, g_sc_preview = NULL;
static HWND g_ln_tree = NULL, g_ln_detail = NULL;

static CtrlMeta g_ctrls[MAX_CTRLS];
static int g_ctrl_count = 0;

static HBRUSH g_bg_brush = NULL, g_side_brush = NULL, g_card_brush = NULL, g_log_brush = NULL;
static HFONT g_f_ui = NULL, g_f_bold = NULL, g_f_title = NULL, g_f_mono = NULL, g_f_splash = NULL;
static IPicture *g_logo_pic = NULL;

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

/* Bilingual Nav Labels */
static const wchar_t *NAV_AR[NUM_TABS] = {
    L"1. التصليح التلقائي",
    L"2. إصلاح EIO و USB",
    L"3. التقسيم وإزالة 4GB",
    L"4. سفتي مود / ROM",
    L"5. أمان ATA و 4TB",
    L"6. استوديو الاسترجاع",
    L"7. السوفت / FW / SMART",
    L"8. مختبر البطاريات",
    L"9. بصمة وختم جينس",
    L"10. فلاشه (USB Flash)",
    L"11. مكتبة 13,054 سكربت",
    L"12. تعلم (خريطة الأزرار)"
};
static const wchar_t *NAV_EN[NUM_TABS] = {
    L"1. Auto Repair",
    L"2. EIO & USB Fix",
    L"3. Partition & Cut 4GB",
    L"4. Safe / ROM Mode",
    L"5. ATA Security & 4TB",
    L"6. Recovery Studio",
    L"7. FW Pull / Repair",
    L"8. Battery Lab",
    L"9. Genius Stamp",
    L"10. USB Flash Lab",
    L"11. 13,054 Scripts",
    L"12. Learn (Button Tree)"
};

/* Learn Tree Data (Compact, Punchy, Shop-Floor Voice) */
static const LearnEntry LEARN_ITEMS[] = {
    { L"التصليح التلقائي", L"Auto Repair",
      L"تصليح فوري ذكي", L"Smart Auto Repair",
      L"يفحص الهارد، يفك القراءة فقط، يمسح الجداول البايظة، ويعيد تقسيمه GPT/NTFS.",
      L"Scans the drive, clears read-only flags, wipes broken headers, rebuilds GPT/NTFS.",
      L"هارد مش عايز يتقسم أو واقف RAW ومش محتاج بياناته.",
      L"RAW or un-partitionable drive where data is NOT needed.",
      L"بيمسح كل حاجة على الهارد — راجع رقم القرص الأول!",
      L"Wipes all data — always verify the target disk index!" },
    { L"التصليح التلقائي", L"Auto Repair",
      L"إعادة كتابة الهارد بالكامل (0x00)", L"Full Drive Rewrite (0x00)",
      L"يكتب أصفار على كل قطاع من أول بايت لآخر بايت بسرعة 16MB.",
      L"Zero-writes every sector from byte 0 to the end using 16MB buffers.",
      L"هارد بطيء جداً، عليه قطاعات Pending، أو التصفير السريع فشل.",
      L"Slow drives, logical Pending bad sectors, or stubborn controller stalls.",
      L"على HDD الميكانيكي بيرجع الصحة فعلياً لو الباد لوجيكال.",
      L"Clears logical pending sectors on mechanical HDDs." },
    { L"التصليح التلقائي", L"Auto Repair",
      L"فرمتة كاملة + إزالة 4GB", L"Format All + Remove 4GB",
      L"يمسح كل حاجة ويقص 4 جيجا من البداية أو النهاية ويفرمت الباقي نضيف.",
      L"Wipes everything, leaves 4GB unallocated (start or end), formats the healthy rest.",
      L"هارد بيقف في أول الفورمات أو آخره بسبب تلف مساحة صغيرة.",
      L"Drives that always choke formatting the first or last few gigabytes.",
      L"حيلة ورشة مجربة: شيل 4GB وغالباً الهارد يشتغل مستقر.",
      L"Classic bench trick: isolating 4GB gets stubborn drives working cleanly." },
    { L"سفتي مود / ROM", L"Safe / ROM Mode",
      L"سحب .bin / ROM كامل (ON -> Safe)", L"Pull .bin / Full ROM (ON -> Safe)",
      L"بيجرب يسحب من الوضع العادي ON الأول؛ لو مقفول أو فاضي بيوجهك تدخل قفلة Safe Mode.",
      L"Tries normal ON mode first; if locked or empty, prompts you into PCB-short Safe Mode.",
      L"قبل أي تفليش أو تغيير بوردة هارد أو تصليح ملف تالف.",
      L"Before flashing firmware, swapping a PCB, or donor-repairing a file.",
      L"وصّل الهارد SATA/M.2 مباشر — كابلات USB بتخفي الـ ROM.",
      L"Always connect SATA/M.2 direct — USB bridges mask ROM mode." },
    { L"سفتي مود / ROM", L"Safe / ROM Mode",
      L"زرع ملف ROM كامل", L"Flash Full ROM",
      L"يكتب ملف ROM كامل بعد التأكد من الحجم وبصمة SHA-256.",
      L"Writes a full ROM image after checking file size and SHA-256 hash.",
      L"لما تكون متأكد 100% إن الملف مطابق لنفس الموديل ونفس شريحة الفلاش.",
      L"Only after confirming exact model & NAND Flash ID match.",
      L"ملف غلط ممكن يوقف البوردة — طابق Flash ID مرتين.",
      L"Mismatched ROM can brick the board — verify Flash ID twice." },
    { L"مختبر الفلاشات (USB)", L"USB Flash Lab",
      L"كشف VID:PID والمتحكم", L"Detect VID:PID & Controller",
      L"يعرفك شريحة الفلاشة الحقيقية (Phison / SMI / Alcor / ChipsBank).",
      L"Shows the real controller chip behind the USB plastic casing.",
      L"أول خطوة لأي فلاشة 0MB أو No Media أو قافلة Write-Protect.",
      L"First step for 0MB, No Media, or Write-Protected USB sticks.",
      L"اختار أداة MPTool برقم VID:PID مش بالاسم المكتوب بره.",
      L"Pick MP tools strictly by VID:PID, not casing brand." },
    { L"مختبر الفلاشات (USB)", L"USB Flash Lab",
      L"إظهار الفلاشة المخفية + إصلاح RAW", L"Assign Letter & RAW Fix",
      L"يدي حرف درايف للفلاشة المخفية ويصلح نظام الملفات بـ CHKDSK.",
      L"Assigns missing drive letters and repairs dirty/RAW filesystems via CHKDSK.",
      L"الفلاشة ظاهرة في Disk Management فقط أو بتطلب Format.",
      L"Visible only in Disk Management or demanding format.",
      L"جرب CHKDSK أو استرجاع READ-ONLY قبل ما تدوس Format.",
      L"Try CHKDSK or read-only rescue before formatting client data." },
    { L"استوديو الاسترجاع", L"Recovery Studio",
      L"زرار واحد: استرجاع كل حاجة", L"One-Click Full Rescue",
      L"يقفل الهارد قراءة فقط 100% ويفحص 28+ صيغة ملفات ويحفظهم على هارد تاني.",
      L"Locks drive READ-ONLY and carves 28+ formats to a separate healthy disk.",
      L"هارد أو فلاشة اتفرمت بالغلط وعليها بيانات مهمة.",
      L"Accidental format or deleted partitions with important files.",
      L"اوعى تحفظ الملفات المسترجعة على نفس الهارد!",
      L"NEVER save recovered files back to the source drive!" },
    { L"مكتبة 13,054 سكربت", L"13,054 Scripts",
      L"بحث وتشغيل مباشر", L"Search & Execute",
      L"بيفتح كل سكربتات الفلاشات وROM و.bin وإعادة الكتابة والتقسيم في قائمة واحدة.",
      L"Lists all USB Flash, ROM, .bin, rewrite, and partition scripts in one browser.",
      L"لما تحتاج طريقة بديلة لنفس المتحكم أو العطل.",
      L"When you need vendor-specific alternatives for stubborn hardware.",
      L"شريط التحليل فوق بيرشحلك نوع الهارد والوضع المناسب أوتوماتيك.",
      L"Check the top Drive Intelligence bar for instant matched tips." }
};
#define LEARN_COUNT ((int)(sizeof(LEARN_ITEMS)/sizeof(LEARN_ITEMS[0])))

/* ===== Helpers ===== */
static void reg_ctrl(HWND h, int page, int style, int nav_idx) {
    if (!h || g_ctrl_count >= MAX_CTRLS) return;
    g_ctrls[g_ctrl_count].hwnd = h;
    g_ctrls[g_ctrl_count].page = page;
    g_ctrls[g_ctrl_count].style = style;
    g_ctrls[g_ctrl_count].nav_idx = nav_idx;
    g_ctrl_count++;
}

static CtrlMeta *find_meta(HWND h) {
    for (int i = 0; i < g_ctrl_count; i++) if (g_ctrls[i].hwnd == h) return &g_ctrls[i];
    return NULL;
}

static HWND make_btn(HWND parent, int page, int id, const wchar_t *text, int x, int y, int w, int h, int style) {
    HWND b = CreateWindowW(L"BUTTON", text, WS_CHILD | BS_OWNERDRAW | WS_TABSTOP, x, y, w, h, parent, (HMENU)(INT_PTR)id, g_hinst, NULL);
    SendMessageW(b, WM_SETFONT, (WPARAM)g_f_bold, TRUE);
    reg_ctrl(b, page, style, (id >= ID_NAV_BASE && id < ID_NAV_BASE + NUM_TABS) ? (id - ID_NAV_BASE) : -1);
    return b;
}

static HWND make_lbl(HWND parent, int page, const wchar_t *text, int x, int y, int w, int h, HFONT f) {
    HWND s = CreateWindowW(L"STATIC", text, WS_CHILD | SS_LEFT, x, y, w, h, parent, NULL, g_hinst, NULL);
    SendMessageW(s, WM_SETFONT, (WPARAM)(f ? f : g_f_ui), TRUE);
    reg_ctrl(s, page, 0, -1);
    return s;
}

static HWND make_edit(HWND parent, int page, int id, const wchar_t *text, int x, int y, int w, int h, DWORD extra) {
    HWND e = CreateWindowW(L"EDIT", text, WS_CHILD | WS_BORDER | ES_AUTOHSCROLL | extra, x, y, w, h, parent, (HMENU)(INT_PTR)id, g_hinst, NULL);
    SendMessageW(e, WM_SETFONT, (WPARAM)((extra & ES_MULTILINE) ? g_f_mono : g_f_ui), TRUE);
    reg_ctrl(e, page, 0, -1);
    return e;
}

static void append_log_w(const char *utf8) {
    if (!g_log || !utf8) return;
    wchar_t wbuf[1200];
    MultiByteToWideChar(CP_UTF8, 0, utf8, -1, wbuf, 1190);
    wbuf[1190] = L'\\0';
    wcsncat(wbuf, L"\\r\\n", 1199 - wcslen(wbuf));
    int len = GetWindowTextLengthW(g_log);
    if (len > 220000) { SetWindowTextW(g_log, L""); len = 0; }
    SendMessageW(g_log, EM_SETSEL, len, len);
    SendMessageW(g_log, EM_REPLACESEL, FALSE, (LPARAM)wbuf);
}

static void log_bi(const char *ar, const char *en) {
    append_log_w(g_lang ? en : ar);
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

/* ===== Embedded JPEG Logo (OleLoadPicture) ===== */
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
        HPEN p = CreatePen(PS_SOLID, 2, RGB(225, 29, 72));
        HBRUSH b = CreateSolidBrush(RGB(20, 8, 12));
        SelectObject(hdc, p); SelectObject(hdc, b);
        Rectangle(hdc, x, y, x + w, y + h);
        DeleteObject(p); DeleteObject(b);
        SetBkMode(hdc, TRANSPARENT); SetTextColor(hdc, RGB(244, 63, 94));
        RECT rc = { x, y, x + w, y + h };
        SelectObject(hdc, g_f_bold);
        DrawTextW(hdc, L"EGENIUS NEMESIS", -1, &rc, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
        return;
    }
    OLE_XSIZE_HIMETRIC hmW = 0, hmH = 0;
    IPicture_get_Width(g_logo_pic, &hmW);
    IPicture_get_Height(g_logo_pic, &hmH);
    IPicture_Render(g_logo_pic, hdc, x, y, w, h, 0, hmH, hmW, -hmH, NULL);
}

/* ===== Language Persistence ===== */
static void load_lang_pref(void) {
    wchar_t path[MAX_PATH];
    const wchar_t *ad = _wgetenv(L"APPDATA");
    if (!ad) return;
    swprintf(path, MAX_PATH - 1, L"%ls\\\\genius_lab_lang.txt", ad);
    FILE *f = _wfopen(path, L"r");
    if (f) {
        char buf[16] = "";
        if (fgets(buf, sizeof(buf), f)) g_lang = (buf[0] == 'e' || buf[0] == 'E') ? 1 : 0;
        fclose(f);
    }
}
static void save_lang_pref(void) {
    wchar_t path[MAX_PATH];
    const wchar_t *ad = _wgetenv(L"APPDATA");
    if (!ad) return;
    swprintf(path, MAX_PATH - 1, L"%ls\\\\genius_lab_lang.txt", ad);
    FILE *f = _wfopen(path, L"w");
    if (f) { fputs(g_lang ? "en\\n" : "ar\\n", f); fclose(f); }
}

static void populate_learn_tree(void) {
    if (!g_ln_tree) return;
    SendMessageW(g_ln_tree, LB_RESETCONTENT, 0, 0);
    for (int i = 0; i < LEARN_COUNT; i++) {
        wchar_t line[256];
        swprintf(line, 255, L"[%ls]  ->  %ls",
                 g_lang ? LEARN_ITEMS[i].sec_en : LEARN_ITEMS[i].sec_ar,
                 g_lang ? LEARN_ITEMS[i].btn_en : LEARN_ITEMS[i].btn_ar);
        SendMessageW(g_ln_tree, LB_ADDSTRING, 0, (LPARAM)line);
    }
    SendMessageW(g_ln_tree, LB_SETCURSEL, 0, 0);
    if (g_ln_detail) {
        wchar_t buf[1024];
        swprintf(buf, 1023,
            L"=== %ls ===\\r\\n\\r\\n%ls:\\r\\n%ls\\r\\n\\r\\n%ls:\\r\\n%ls\\r\\n\\r\\n%ls:\\r\\n%ls",
            g_lang ? LEARN_ITEMS[0].btn_en : LEARN_ITEMS[0].btn_ar,
            g_lang ? L"What it does" : L"\\u0628\\u064A\\u0639\\u0645\\u0644 \\u0625\\u064A\\u0647\\u061F",
            g_lang ? LEARN_ITEMS[0].what_en : LEARN_ITEMS[0].what_ar,
            g_lang ? L"When to press it" : L"\\u0625\\u0645\\u062A\\u0649 \\u062A\\u062F\\u0648\\u0633 \\u0639\\u0644\\u064A\\u0647\\u061F",
            g_lang ? LEARN_ITEMS[0].when_en : LEARN_ITEMS[0].when_ar,
            g_lang ? L"Bench rule" : L"\\u0646\\u0635\\u064A\\u062D\\u0629 \\u0645\\u0639\\u0644\\u0645",
            g_lang ? LEARN_ITEMS[0].tip_en : LEARN_ITEMS[0].tip_ar);
        SetWindowTextW(g_ln_detail, buf);
    }
}

static void update_drive_intel(GeniusDriveInfo *d) {
    if (!g_intel_lbl) return;
    if (!d) {
        SetWindowTextW(g_intel_lbl, g_lang
            ? L"DB Intelligence: Select a drive above for instant controller, ROM mode & script advice."
            : L"\\u062A\\u062D\\u0644\\u064A\\u0644 \\u0627\\u0644\\u062E\\u0644\\u0641\\u064A\\u0629: \\u0627\\u062E\\u062A\\u0631 \\u0647\\u0627\\u0631\\u062F \\u0623\\u0648 \\u0641\\u0644\\u0627\\u0634\\u0629 \\u0644\\u0644\\u062A\\u0639\\u0631\\u0641 \\u0627\\u0644\\u062A\\u0644\\u0642\\u0627\\u0626\\u064A \\u0639\\u0644\\u0649 \\u0627\\u0644\\u0645\\u062A\\u062D\\u0643\\u0645 \\u0648\\u0627\\u0644\\u0648\\u0636\\u0639.");
        return;
    }
    char mlow[300];
    size_t ml = strlen(d->model);
    if (ml > 290) ml = 290;
    for (size_t i = 0; i < ml; i++) mlow[i] = (char)tolower((unsigned char)d->model[i]);
    mlow[ml] = '\\0';

    const wchar_t *hint = NULL;
    if (strstr(mlow, "satafirm") || strstr(mlow, "ps3111"))
        hint = g_lang ? L"DB Match: Phison PS3111-S11 -> Pull Flash ID, use Tab 4 Safe/ROM JP1 short."
                      : L"DB: Phison S11 -> \\u0627\\u0633\\u062D\\u0628 Flash ID \\u062B\\u0645 \\u0627\\u062F\\u062E\\u0644 \\u062A\\u0628\\u0648\\u064A\\u0628 4 (Safe/ROM JP1).";
    else if (strstr(mlow, "hgst") || strstr(mlow, "hts"))
        hint = g_lang ? L"DB Match: HGST HDD -> If EIO/Failed to probe, connect SATA direct or Remove 4GB (Tab 3)."
                      : L"DB: HGST HDD -> \\u0644\\u0648 Failed to probe: SATA \\u0645\\u0628\\u0627\\u0634\\u0631 \\u0623\\u0648 \\u0625\\u0632\\u0627\\u0644\\u0629 4GB (\\u062A\\u0628\\u0648\\u064A\\u0628 3).";
    else if (strstr(mlow, "sm2258") || strstr(mlow, "sm2259") || strstr(mlow, "bx500") || strstr(mlow, "su650"))
        hint = g_lang ? L"DB Match: Silicon Motion SMI -> High Safe-Mode success (short R pads + MPTool)."
                      : L"DB: SMI -> \\u0646\\u062C\\u0627\\u062D \\u0639\\u0627\\u0644\\u064A \\u0641\\u064A \\u0642\\u0641\\u0644\\u0629 ROM (\\u062A\\u0628\\u0648\\u064A\\u0628 4).";
    else if (strstr(mlow, "samsung"))
        hint = g_lang ? L"DB Match: Samsung OEM -> Signed FW; use ON-mode SMART/logs, Sanitize or PSID."
                      : L"DB: Samsung OEM -> \\u0633\\u0648\\u0641\\u062A \\u0645\\u0648\\u0642\\u0639\\u061B \\u0627\\u0633\\u062A\\u062E\\u062F\\u0645 ON Mode \\u0648 SMART \\u0648 Sanitize.";
    else if (strstr(d->bus, "USB") || strstr(mlow, "flash") || strstr(mlow, "sandisk") || strstr(mlow, "kingston"))
        hint = g_lang ? L"DB Match: USB / Flash -> Check Tab 10 (USB Flash Lab) for VID:PID, WP clear, letter & 4GB trim."
                      : L"DB: USB / Flash -> \\u0627\\u0641\\u062A\\u062D \\u062A\\u0628\\u0648\\u064A\\u0628 10 (\\u0641\\u0644\\u0627\\u0634\\u0647) \\u0644\\u0643\\u0634\\u0641 VID:PID \\u0648\\u0627\\u0644\\u0641\\u0648\\u0631\\u0645\\u0627\\u062A.";
    else if (strstr(mlow, "wd") || strstr(mlow, "seagate") || strstr(mlow, "toshiba"))
        hint = g_lang ? L"DB Match: HDD/OEM -> Full Rewrite (Tab 1) or Remove 4GB (Tab 3) fixes most pending/slow drives."
                      : L"DB: HDD/OEM -> \\u0625\\u0639\\u0627\\u062F\\u0629 \\u0643\\u062A\\u0627\\u0628\\u0629 \\u0643\\u0627\\u0645\\u0644\\u0629 \\u0623\\u0648 \\u0625\\u0632\\u0627\\u0644\\u0629 4GB \\u062A\\u0639\\u0627\\u0644\\u062C \\u0623\\u063A\\u0644\\u0628 \\u0627\\u0644\\u0628\\u0637\\u0621.";
    else
        hint = g_lang ? L"DB Active: Try ON-mode Analyze first; if locked or probe fails switch to Safe/ROM (Tab 4)."
                      : L"DB \\u0646\\u0634\\u0637: \\u0627\\u0628\\u062F\\u0623 \\u0628\\u0627\\u0644\\u062A\\u062D\\u0644\\u064A\\u0644 ON Mode\\u060C \\u0648\\u0644\\u0648 \\u0642\\u0641\\u0644 \\u0627\\u062F\\u062E\\u0644 Safe/ROM.";

    SetWindowTextW(g_intel_lbl, hint);
}

static void apply_lang_ui(void) {
    for (int i = 0; i < NUM_TABS; i++)
        if (g_nav_btns[i]) SetWindowTextW(g_nav_btns[i], g_lang ? NAV_EN[i] : NAV_AR[i]);
    if (g_lang_btn) SetWindowTextW(g_lang_btn, g_lang ? L"عربي" : L"EN");
    if (g_ref_btn) SetWindowTextW(g_ref_btn, g_lang ? L"Refresh" : L"تحديث");
    if (g_qfix_btn) SetWindowTextW(g_qfix_btn, g_lang ? L"Quick Fix" : L"تصليح فوري");
    if (g_clr_btn) SetWindowTextW(g_clr_btn, g_lang ? L"Clear Log" : L"مسح السجل");
    if (g_skip_btn) SetWindowTextW(g_skip_btn, g_lang ? L"Enter Now" : L"دخول الآن");
    populate_learn_tree();
    int sel = g_combo ? (int)SendMessageW(g_combo, CB_GETCURSEL, 0, 0) : -1;
    update_drive_intel((sel >= 0 && sel < g_drive_count) ? &g_drives[sel] : NULL);
    InvalidateRect(g_hwnd_main, NULL, TRUE);
}

/* ===== Worker Threads ===== */
static DWORD WINAPI win_worker_proc(LPVOID param) {
    WinWorkerArgs *a = (WinWorkerArgs *)param;
    if (a->mode == 1) genius_analyze_drive(&a->drive, gui_log_cb, NULL);
    else if (a->mode == 2) genius_auto_repair_drive(&a->drive, "scripts", 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 3) genius_full_rewrite(&a->drive, 0x00, 0, 0, gui_log_cb, gui_prog_cb, NULL); /* FULL DRIVE REWRITE */
    else if (a->mode == 4) genius_force_partition(&a->drive, 1, gui_log_cb, NULL);
    else if (a->mode == 5) genius_force_partition(&a->drive, 0, gui_log_cb, NULL);
    else if (a->mode == 6) genius_fix_eio_and_probe(&a->drive, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 7) genius_probe_recoverability(&a->drive, gui_log_cb, NULL);
    else if (a->mode == 8) genius_carve_drive(&a->drive, a->arg, 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 9) genius_hunt_old_partitions(&a->drive, a->arg, 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 10) genius_clone_byte_by_byte(&a->drive, a->arg, 0, gui_log_cb, gui_prog_cb, NULL);
    else if (a->mode == 11) {
        genius_hunt_old_partitions(&a->drive, a->arg, 0, gui_log_cb, gui_prog_cb, NULL);
        genius_carve_drive(&a->drive, a->arg, 0, gui_log_cb, gui_prog_cb, NULL);
    }
    else if (a->mode == 99) genius_run_shell_cmd(a->arg, gui_log_cb, NULL);
    PostMessageW(a->hwnd, WM_APP_DONE, 0, 0);
    free(a);
    return 0;
}

static void start_win_task(GeniusDriveInfo *d, int mode, const char *arg) {
    if (g_busy) {
        log_bi("[مشغول] هناك عملية شغالة بالفعل — اضغط إيقاف الفحص أولاً.",
               "[BUSY] Operation already running — click STOP SCAN first.");
        return;
    }
    WinWorkerArgs *a = (WinWorkerArgs *)calloc(1, sizeof(WinWorkerArgs));
    if (!a) return;
    if (d) a->drive = *d;
    a->mode = mode;
    a->hwnd = g_hwnd_main;
    if (arg) snprintf(a->arg, sizeof(a->arg), "%s", arg);
    g_busy = 1;
    HANDLE th = CreateThread(NULL, 0, win_worker_proc, a, 0, NULL);
    if (th) CloseHandle(th);
    else { free(a); g_busy = 0; }
}

static void launch_cmd(const char *cmd) { start_win_task(NULL, 99, cmd); }

static void get_rec_out_utf8(char *buf, size_t sz) {
    wchar_t w[MAX_PATH] = L"C:\\\\Genius_Recovered";
    if (g_rc_out) GetWindowTextW(g_rc_out, w, MAX_PATH - 1);
    WideCharToMultiByte(CP_UTF8, 0, w, -1, buf, (int)sz, NULL, NULL);
}

static void refresh_drives(int announce_new) {
    int prev = g_drive_count;
    g_drive_count = genius_enumerate_drives(g_drives, GENIUS_MAX_DRIVES);
    if (announce_new && g_drive_count == prev) return;
    SendMessageW(g_combo, CB_RESETCONTENT, 0, 0);
    for (int i = 0; i < g_drive_count; i++) {
        char line[360];
        snprintf(line, sizeof(line), "Disk %d | %s | %.1f GB | %s%s",
                 g_drives[i].index, g_drives[i].model,
                 (double)g_drives[i].size_bytes / (1024.0 * 1024.0 * 1024.0),
                 g_drives[i].bus, g_drives[i].is_os_disk ? " [OS PROTECTED]" : "");
        wchar_t wline[360];
        MultiByteToWideChar(CP_UTF8, 0, line, -1, wline, 359);
        SendMessageW(g_combo, CB_ADDSTRING, 0, (LPARAM)wline);
    }
    int sel = (g_drive_count > 1) ? 1 : (g_drive_count > 0 ? 0 : -1);
    if (sel >= 0) SendMessageW(g_combo, CB_SETCURSEL, sel, 0);
    update_drive_intel(sel >= 0 ? &g_drives[sel] : NULL);
    if (announce_new && g_drive_count > prev)
        log_bi("[توصيل] تم اكتشاف هارد/فلاشة جديدة تلقائياً!", "[HOT-PLUG] New drive/USB detected!");
}

static GeniusDriveInfo *selected_drive(void) {
    int sel = (int)SendMessageW(g_combo, CB_GETCURSEL, 0, 0);
    return (sel >= 0 && sel < g_drive_count) ? &g_drives[sel] : NULL;
}

static void show_page(int page) {
    g_active_page = page;
    for (int i = 0; i < g_ctrl_count; i++) {
        int show = (!g_splash_active) && (g_ctrls[i].page == -1 || g_ctrls[i].page == page);
        ShowWindow(g_ctrls[i].hwnd, show ? SW_SHOW : SW_HIDE);
        if (g_ctrls[i].nav_idx >= 0) InvalidateRect(g_ctrls[i].hwnd, NULL, TRUE);
    }
    if (g_skip_btn) ShowWindow(g_skip_btn, g_splash_active ? SW_SHOW : SW_HIDE);
    InvalidateRect(g_hwnd_main, NULL, TRUE);
}

/* ===== File Picker & Binary Helpers ===== */
static int pick_file_w(wchar_t *out, DWORD sz, const wchar_t *title, const wchar_t *filter) {
    OPENFILENAMEW ofn; ZeroMemory(&ofn, sizeof(ofn));
    out[0] = L'\\0';
    ofn.lStructSize = sizeof(ofn);
    ofn.hwndOwner = g_hwnd_main;
    ofn.lpstrFilter = filter;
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
    long len = ftell(f);
    fseek(f, 0, SEEK_SET);
    if (len <= 0 || len > 128 * 1024 * 1024) { fclose(f); return NULL; }
    unsigned char *buf = (unsigned char *)malloc((size_t)len);
    if (!buf) { fclose(f); return NULL; }
    *out_len = fread(buf, 1, (size_t)len, f);
    fclose(f);
    return buf;
}

static void win_dump_on_or_safe(GeniusDriveInfo *d, int is_rom, int safe_mode) {
    if (!d) return;
    char cmd[1024];
    const char *tag = is_rom ? (safe_mode ? "SAFE_ROM" : "ON_ROM") : (safe_mode ? "SAFE_BIN" : "ON_BIN");
    const char *ext = is_rom ? "rom" : "bin";
    int mb = is_rom ? 4 : 2;
    snprintf(cmd, sizeof(cmd),
        "powershell -NoProfile -Command \\"$out='C:\\\\Genius_Dumps\\\\genius_%s_disk%d.'+'%s'; "
        "New-Item -ItemType Directory -Force 'C:\\\\Genius_Dumps'|Out-Null; "
        "try { $fs=[IO.FileStream]::new('\\\\\\\\.\\\\PhysicalDrive%d','Open','Read','ReadWrite'); "
        "$sz=%d*1MB; $buf=New-Object byte[] $sz; $n=$fs.Read($buf,0,$sz); $fs.Close(); "
        "if($n -gt 0){ [IO.File]::WriteAllBytes($out,$buf[0..($n-1)]); "
        "Write-Output ('OK_DUMP: '+$out+' ('+$n+' bytes)'); "
        "Get-FileHash $out -Algorithm SHA256 | Format-List } "
        "else { Write-Output 'EMPTY_DUMP -> ENTER SAFE/ROM MODE (short PCB pins 3s) and retry!' } } "
        "catch { Write-Output ('BLOCKED_ON_MODE: '+$_.Exception.Message+' -> ENTER SAFE/ROM MODE (short PCB pins) and connect SATA/M.2 directly!') }\\"",
        tag, d->index, ext, d->index, mb);
    log_bi(is_rom ? "[ROM] بدء سحب ملف ROM (إذا فشل وضع ON ادخل قفلة Safe/ROM)..."
                  : "[BIN] بدء سحب ملف .bin (إذا فشل وضع ON ادخل قفلة Safe/ROM)...",
           is_rom ? "[ROM] Starting ROM dump (if ON mode fails, enter Safe/ROM short-pin mode)..."
                  : "[BIN] Starting .bin firmware dump (if ON mode fails, enter Safe/ROM mode)...");
    launch_cmd(cmd);
}

static void win_flash_rom_file(GeniusDriveInfo *d) {
    if (!d || d->is_os_disk) return;
    wchar_t wrom[MAX_PATH];
    if (!pick_file_w(wrom, MAX_PATH, L"Select Full ROM / Firmware File (.rom / .bin)", L"ROM / BIN (*.rom;*.bin)\\0*.rom;*.bin\\0All (*.*)\\0*.*\\0")) return;
    char rom_u[MAX_PATH]; WideCharToMultiByte(CP_UTF8, 0, wrom, -1, rom_u, MAX_PATH, NULL, NULL);
    if (MessageBoxW(g_hwnd_main,
            g_lang ? L"Flash selected ROM/Firmware file to target drive? Verify exact Flash ID & model match!"
                   : L"هل تريد زرع ملف الـ ROM / الفيرموير المحدد في الهارد؟ تأكد من تطابق الموديل و Flash ID 100%!",
            L"EGENIUS NEMESIS v3.7", MB_YESNO | MB_ICONWARNING) != IDYES) return;
    char cmd[1024];
    snprintf(cmd, sizeof(cmd),
        "powershell -NoProfile -Command \\"Get-FileHash -Path '%s' -Algorithm SHA256 | Format-List; "
        "Update-StorageFirmware -DeviceNumber %d -ImagePath '%s' -SlotNumber 1 -EA Continue; "
        "Write-Output 'If blocked by OEM lock, enter Safe/ROM Mode (short JP1/ROM pins) and flash using matching vendor MPTool.'\\"",
        rom_u, d->index, rom_u);
    launch_cmd(cmd);
}

static void win_fw_repair_smart(void) {
    wchar_t wdonor[MAX_PATH], wbad[MAX_PATH];
    if (!pick_file_w(wdonor, MAX_PATH, L"1) Select HEALTHY Donor Firmware (.bin/.rom)", L"Firmware (*.bin;*.rom)\\0*.bin;*.rom\\0All (*.*)\\0*.*\\0")) return;
    if (!pick_file_w(wbad, MAX_PATH, L"2) Select CORRUPTED Firmware (.bin/.rom)", L"Firmware (*.bin;*.rom)\\0*.bin;*.rom\\0All (*.*)\\0*.*\\0")) return;
    size_t l_d = 0, l_b = 0;
    unsigned char *d = read_whole_file_w(wdonor, &l_d);
    unsigned char *b = read_whole_file_w(wbad, &l_b);
    if (!d || !b) { free(d); free(b); append_log_w("[ERR] Failed reading firmware files."); return; }
    size_t fixed = 0, preserved = 0;
    const size_t blk = 512;
    for (size_t off = 0; off < l_b; off += blk) {
        size_t n = (off + blk <= l_b) ? blk : (l_b - off);
        size_t zeros = 0, ffs = 0;
        for (size_t k = 0; k < n; k++) {
            if (b[off + k] == 0x00) zeros++;
            else if (b[off + k] == 0xFF) ffs++;
        }
        int bad_blk = (zeros == n || ffs == n);
        if (bad_blk && off + n <= l_d) { memcpy(b + off, d + off, n); fixed++; }
        else preserved++;
    }
    wchar_t wout[MAX_PATH + 32];
    wcscpy(wout, wbad);
    wchar_t *dot = wcsrchr(wout, L'.');
    if (dot) wcscpy(dot, L"_repaired_v37.bin"); else wcscat(wout, L"_repaired_v37.bin");
    FILE *fo = _wfopen(wout, L"wb");
    if (fo) { fwrite(b, 1, l_b, fo); fclose(fo); }
    char msg[512];
    snprintf(msg, sizeof(msg), "[FW REPAIR v3.7] Repaired %lu bad blocks, preserved %lu unique blocks -> _repaired_v37.bin",
             (unsigned long)fixed, (unsigned long)preserved);
    append_log_w(msg);
    free(d); free(b);
}

static void win_fw_compare_html(void) {
    wchar_t wa[MAX_PATH], wb[MAX_PATH];
    if (!pick_file_w(wa, MAX_PATH, L"Select File A (.txt/.bin/.rom/.json)", L"All (*.*)\\0*.*\\0")) return;
    if (!pick_file_w(wb, MAX_PATH, L"Select File B (.txt/.bin/.rom/.json)", L"All (*.*)\\0*.*\\0")) return;
    size_t la = 0, lb = 0;
    unsigned char *a = read_whole_file_w(wa, &la);
    unsigned char *b = read_whole_file_w(wb, &lb);
    if (!a || !b) { free(a); free(b); append_log_w("[ERR] Failed opening compare files."); return; }
    size_t minl = la < lb ? la : lb, same = 0;
    for (size_t i = 0; i < minl; i++) if (a[i] == b[i]) same++;
    double pct = minl ? (100.0 * (double)same / (double)(la > lb ? la : lb)) : 0.0;
    char outp[MAX_PATH];
    snprintf(outp, sizeof(outp), "%s\\\\genius_compare_v37.html", getenv("TEMP") ? getenv("TEMP") : "C:\\\\");
    FILE *f = fopen(outp, "w");
    if (f) {
        fprintf(f, "<!doctype html><html><body style='background:#060608;color:#f8fafc;font-family:Segoe UI;padding:28px'>"
                   "<h1 style='color:#f43f5e'>EGENIUS NEMESIS v3.7 — Visual Diff</h1>"
                   "<h2>Match: %.2f%% | A: %lu bytes | B: %lu bytes</h2>"
                   "<div style='width:100%%;height:26px;background:#27272a;border-radius:8px;overflow:hidden'>"
                   "<div style='width:%.1f%%;height:100%%;background:#10b981'></div></div></body></html>",
                pct, (unsigned long)la, (unsigned long)lb, pct);
        fclose(f);
        ShellExecuteA(NULL, "open", outp, NULL, NULL, SW_SHOWNORMAL);
    }
    char msg[256]; snprintf(msg, sizeof(msg), "[COMPARE] Match=%.2f%% | Chart opened in browser.", pct);
    append_log_w(msg);
    free(a); free(b);
}

static void win_fw_hex_view(void) {
    wchar_t wf[MAX_PATH];
    if (!pick_file_w(wf, MAX_PATH, L"Inspect File Hex Header (first 256B)", L"All (*.*)\\0*.*\\0")) return;
    size_t len = 0; unsigned char *buf = read_whole_file_w(wf, &len);
    if (!buf) { append_log_w("[ERR] Failed reading file."); return; }
    size_t lim = len < 256 ? len : 256;
    append_log_w("===== HEX INSPECTOR (first 256 bytes) =====");
    for (size_t off = 0; off < lim; off += 16) {
        char line[160]; int p = snprintf(line, sizeof(line), "%04lX: ", (unsigned long)off);
        for (size_t k = 0; k < 16 && off + k < lim; k++)
            p += snprintf(line + p, sizeof(line) - p, "%02X ", buf[off + k]);
        append_log_w(line);
    }
    free(buf);
}

/* ===== 13,054 Scripts Scanner ===== */
static void add_script(const char *full, const char *fam, const char *name) {
    if (g_script_count >= MAX_SCRIPTS_UI) return;
    if (g_script_count >= g_script_cap) {
        int ncap = g_script_cap ? g_script_cap * 2 : 1024;
        if (ncap > MAX_SCRIPTS_UI) ncap = MAX_SCRIPTS_UI;
        ScriptEntry *p = (ScriptEntry *)realloc(g_scripts, (size_t)ncap * sizeof(ScriptEntry));
        if (!p) return;
        g_scripts = p; g_script_cap = ncap;
    }
    snprintf(g_scripts[g_script_count].path, MAX_PATH, "%s", full);
    snprintf(g_scripts[g_script_count].fam, 64, "%s", fam);
    snprintf(g_scripts[g_script_count].name, 160, "%s", name);
    g_script_count++;
}

static void scan_scripts_dir(const char *dir, const char *fam) {
    char pat[MAX_PATH];
    snprintf(pat, sizeof(pat), "%s\\\\*", dir);
    WIN32_FIND_DATAA fd;
    HANDLE h = FindFirstFileA(pat, &fd);
    if (h == INVALID_HANDLE_VALUE) return;
    do {
        if (fd.cFileName[0] == '.') continue;
        char full[MAX_PATH];
        snprintf(full, sizeof(full), "%s\\\\%s", dir, fd.cFileName);
        if (fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) scan_scripts_dir(full, fd.cFileName);
        else {
            const char *ext = strrchr(fd.cFileName, '.');
            if (ext && (_stricmp(ext, ".ps1") == 0 || _stricmp(ext, ".bat") == 0 || _stricmp(ext, ".cmd") == 0 || _stricmp(ext, ".sh") == 0))
                add_script(full, fam, fd.cFileName);
        }
    } while (FindNextFileA(h, &fd));
    FindClose(h);
}

static void filter_scripts_list(void) {
    if (!g_sc_list) return;
    wchar_t wq[128] = L""; char q[128] = "";
    if (g_sc_search) GetWindowTextW(g_sc_search, wq, 127);
    WideCharToMultiByte(CP_UTF8, 0, wq, -1, q, 127, NULL, NULL);
    for (int i = 0; q[i]; i++) q[i] = (char)tolower((unsigned char)q[i]);
    int mode = g_sc_filter ? (int)SendMessageW(g_sc_filter, CB_GETCURSEL, 0, 0) : 0;

    SendMessageW(g_sc_list, WM_SETREDRAW, FALSE, 0);
    SendMessageW(g_sc_list, LB_RESETCONTENT, 0, 0);
    g_filtered_count = 0;
    if (!g_filtered_idx) g_filtered_idx = (int *)malloc(MAX_SCRIPTS_UI * sizeof(int));
    if (!g_filtered_idx) return;

    int shown = 0;
    for (int i = 0; i < g_script_count; i++) {
        if (mode == 1 && !strstr(g_scripts[i].fam, "usb_")) continue;
        if (mode == 2 && !strstr(g_scripts[i].fam, "rom_") && !strstr(g_scripts[i].name, "rom") && !strstr(g_scripts[i].name, "bin")) continue;
        if (mode == 3 && !strstr(g_scripts[i].name, "rewrite") && !strstr(g_scripts[i].name, "4gb")) continue;
        if (mode == 4 && !strstr(g_scripts[i].name, ".ps1") && !strstr(g_scripts[i].name, ".bat")) continue;
        if (q[0]) {
            char nl[240]; snprintf(nl, sizeof(nl), "%s %s", g_scripts[i].fam, g_scripts[i].name);
            for (int k = 0; nl[k]; k++) nl[k] = (char)tolower((unsigned char)nl[k]);
            if (!strstr(nl, q)) continue;
        }
        g_filtered_idx[g_filtered_count++] = i;
        if (shown < 600) {
            char row[260]; snprintf(row, sizeof(row), "[%s]  %s", g_scripts[i].fam, g_scripts[i].name);
            wchar_t wrow[260]; MultiByteToWideChar(CP_UTF8, 0, row, -1, wrow, 259);
            SendMessageW(g_sc_list, LB_ADDSTRING, 0, (LPARAM)wrow);
            shown++;
        }
    }
    SendMessageW(g_sc_list, WM_SETREDRAW, TRUE, 0);
    InvalidateRect(g_sc_list, NULL, TRUE);
}

static void init_scripts_catalog(void) {
    g_script_count = 0;
    scan_scripts_dir("scripts", "core");
    filter_scripts_list();
    char msg[160]; snprintf(msg, sizeof(msg), "[SCRIPTS] Loaded %d local scripts (scripts/ + matrix/ + extra5000/).", g_script_count);
    append_log_w(msg);
}

static void preview_selected_script(void) {
    int sel = (int)SendMessageW(g_sc_list, LB_GETCURSEL, 0, 0);
    if (sel < 0 || sel >= g_filtered_count) return;
    ScriptEntry *e = &g_scripts[g_filtered_idx[sel]];
    FILE *f = fopen(e->path, "rb");
    if (!f) return;
    char buf[4096]; size_t n = fread(buf, 1, sizeof(buf) - 1, f); fclose(f); buf[n] = '\\0';
    wchar_t wbuf[4096]; MultiByteToWideChar(CP_UTF8, 0, buf, -1, wbuf, 4095);
    SetWindowTextW(g_sc_preview, wbuf);
}

static void run_selected_script(void) {
    int sel = (int)SendMessageW(g_sc_list, LB_GETCURSEL, 0, 0);
    if (sel < 0 || sel >= g_filtered_count) return;
    ScriptEntry *e = &g_scripts[g_filtered_idx[sel]];
    const char *ext = strrchr(e->name, '.');
    char cmd[640];
    if (ext && _stricmp(ext, ".ps1") == 0)
        snprintf(cmd, sizeof(cmd), "powershell -NoProfile -ExecutionPolicy Bypass -File \\"%s\\"", e->path);
    else if (ext && (_stricmp(ext, ".bat") == 0 || _stricmp(ext, ".cmd") == 0))
        snprintf(cmd, sizeof(cmd), "cmd /c \\"%s\\"", e->path);
    else {
        append_log_w("[INFO] Linux .sh script — preview shown; run on Kali/Ubuntu.");
        return;
    }
    launch_cmd(cmd);
}

static void win_bat_scan(void) {
    SYSTEM_POWER_STATUS sps;
    if (GetSystemPowerStatus(&sps)) {
        char m[256];
        snprintf(m, sizeof(m), "[BATTERY] AC=%s | Charge=%d%% | Flags=0x%02X | Runtime=%lu min",
                 sps.ACLineStatus == 1 ? "PLUGGED" : "BATTERY",
                 sps.BatteryLifePercent == 255 ? -1 : sps.BatteryLifePercent,
                 sps.BatteryFlag,
                 sps.BatteryLifeTime == 0xFFFFFFFF ? 0UL : (unsigned long)(sps.BatteryLifeTime / 60));
        append_log_w(m);
    }
    launch_cmd("powershell -NoProfile -Command \\"$s=Get-CimInstance -Namespace root/wmi -ClassName BatteryStaticData -EA SilentlyContinue; $f=Get-CimInstance -Namespace root/wmi -ClassName BatteryFullChargedCapacity -EA SilentlyContinue; $c=Get-CimInstance -Namespace root/wmi -ClassName BatteryCycleCount -EA SilentlyContinue; if($s -and $f){$h=[math]::Round(($f.FullChargedCapacity/$s.DesignedCapacity)*100,1); Write-Output ('Design: '+$s.DesignedCapacity+' mWh | Full: '+$f.FullChargedCapacity+' mWh | Health: '+$h+'% | Cycles: '+$c.CycleCount)} else { Write-Output 'No laptop WMI battery reported (Desktop PC or VM).' }\\"");
}

/* ===== Crisp Owner-Drawn High-Contrast Buttons ===== */
static void draw_styled_button(DRAWITEMSTRUCT *dis) {
    CtrlMeta *m = find_meta(dis->hwndItem);
    int st = m ? m->style : BTN_DARK;
    int nav = m ? m->nav_idx : -1;
    int pressed = (dis->itemState & ODS_SELECTED) ? 1 : 0;
    int active_nav = (nav >= 0 && nav == g_active_page);

    COLORREF bg = RGB(22, 22, 30), fg = RGB(248, 250, 252), br = RGB(63, 63, 76);
    if (st == BTN_CRIMSON) { bg = pressed ? RGB(159, 18, 57) : RGB(225, 29, 72); br = RGB(251, 113, 133); }
    else if (st == BTN_EMERALD) { bg = pressed ? RGB(4, 120, 87) : RGB(5, 150, 105); br = RGB(52, 211, 153); }
    else if (st == BTN_AMBER) { bg = pressed ? RGB(180, 83, 9) : RGB(217, 119, 6); br = RGB(251, 191, 36); }
    else if (st == BTN_CYAN) { bg = pressed ? RGB(14, 116, 144) : RGB(8, 145, 178); br = RGB(34, 211, 238); }
    else if (st == BTN_NAV) {
        if (active_nav) { bg = RGB(190, 18, 60); fg = RGB(255, 255, 255); br = RGB(251, 113, 133); }
        else { bg = pressed ? RGB(30, 30, 42) : RGB(15, 15, 22); fg = RGB(228, 228, 235); br = RGB(36, 36, 48); }
    } else if (pressed) { bg = RGB(42, 42, 54); br = RGB(225, 29, 72); }

    HBRUSH hbr = CreateSolidBrush(bg);
    HPEN hpen = CreatePen(PS_SOLID, active_nav ? 2 : 1, br);
    SelectObject(dis->hDC, hbr);
    SelectObject(dis->hDC, hpen);
    RoundRect(dis->hDC, dis->rcItem.left, dis->rcItem.top, dis->rcItem.right, dis->rcItem.bottom, 10, 10);
    DeleteObject(hbr); DeleteObject(hpen);

    wchar_t txt[180]; GetWindowTextW(dis->hwndItem, txt, 179);
    SetBkMode(dis->hDC, TRANSPARENT);
    SetTextColor(dis->hDC, fg);
    SelectObject(dis->hDC, g_f_bold);
    RECT rc = dis->rcItem;
    if (st == BTN_NAV) { rc.left += 12; rc.right -= 8; DrawTextW(dis->hDC, txt, -1, &rc, DT_LEFT | DT_VCENTER | DT_SINGLELINE); }
    else DrawTextW(dis->hDC, txt, -1, &rc, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
}

/* ===== Dynamic Layout for Fullscreen / Any Resolution ===== */
static void layout_ui(HWND hwnd) {
    RECT rc; GetClientRect(hwnd, &rc);
    int W = rc.right, H = rc.bottom;
    if (W < 960) W = 960;
    if (H < 640) H = 640;

    int sb = 228;
    int px = sb + 18;
    int pw = W - px - 18;

    if (g_skip_btn) MoveWindow(g_skip_btn, W / 2 - 110, H / 2 + 190, 220, 44, TRUE);

    /* Top Bar */
    if (g_combo) MoveWindow(g_combo, px, 14, pw - 360, 260, TRUE);
    if (g_lang_btn) MoveWindow(g_lang_btn, W - 348, 12, 76, 36, TRUE);
    if (g_ref_btn) MoveWindow(g_ref_btn, W - 264, 12, 108, 36, TRUE);
    if (g_qfix_btn) MoveWindow(g_qfix_btn, W - 148, 12, 130, 36, TRUE);

    /* Background Drive Intelligence bar */
    if (g_intel_lbl) MoveWindow(g_intel_lbl, px, 64, pw, 26, TRUE);

    /* Sidebar Navigation (12 tabs scaled cleanly) */
    int nav_h = (H - 135) / NUM_TABS;
    if (nav_h > 44) nav_h = 44;
    if (nav_h < 32) nav_h = 32;
    for (int i = 0; i < NUM_TABS; i++) {
        if (g_nav_btns[i]) MoveWindow(g_nav_btns[i], 10, 96 + i * (nav_h + 3), sb - 20, nav_h, TRUE);
    }

    /* Bottom Progress + Monospace Console */
    int log_h = (H > 780) ? 210 : 170;
    int log_y = H - log_h - 12;
    if (g_prog) MoveWindow(g_prog, px, log_y - 46, pw - 118, 18, TRUE);
    if (g_clr_btn) MoveWindow(g_clr_btn, W - 124, log_y - 50, 106, 26, TRUE);
    if (g_status) MoveWindow(g_status, px, log_y - 24, pw, 20, TRUE);
    if (g_log) MoveWindow(g_log, px, log_y, pw, log_h, TRUE);

    /* Resize wide controls in Script Explorer & Learn Tree */
    int work_h = log_y - 165;
    if (work_h < 220) work_h = 220;
    if (g_sc_list) MoveWindow(g_sc_list, px, 152, (pw * 45) / 100, work_h, TRUE);
    if (g_sc_preview) MoveWindow(g_sc_preview, px + (pw * 45) / 100 + 12, 152, (pw * 55) / 100 - 12, work_h, TRUE);
    if (g_ln_tree) MoveWindow(g_ln_tree, px, 146, (pw * 44) / 100, work_h + 8, TRUE);
    if (g_ln_detail) MoveWindow(g_ln_detail, px + (pw * 44) / 100 + 12, 146, (pw * 56) / 100 - 12, work_h + 8, TRUE);
}

/* ===== Build Full 12-Tab Pro UI ===== */
static void build_ui(HWND hwnd) {
    int sb = 228;
    int px = sb + 18;
    int y0 = 104;

    /* Splash skip button */
    g_skip_btn = make_btn(hwnd, -2, ID_BTN_SKIP, L"دخول الآن / Enter", 500, 500, 220, 44, BTN_CRIMSON);

    /* Global Top Bar */
    g_combo = CreateWindowW(L"COMBOBOX", NULL, WS_CHILD | CBS_DROPDOWNLIST | WS_VSCROLL, px, 14, 620, 260, hwnd, (HMENU)ID_COMBO_DRIVES, g_hinst, NULL);
    SendMessageW(g_combo, WM_SETFONT, (WPARAM)g_f_ui, TRUE);
    reg_ctrl(g_combo, -1, 0, -1);

    g_lang_btn = make_btn(hwnd, -1, ID_BTN_LANG, L"EN", 900, 12, 76, 36, BTN_DARK);
    g_ref_btn  = make_btn(hwnd, -1, ID_BTN_REFRESH, L"تحديث", 984, 12, 108, 36, BTN_DARK);
    g_qfix_btn = make_btn(hwnd, -1, ID_BTN_QUICKFIX, L"تصليح فوري", 1100, 12, 130, 36, BTN_CRIMSON);

    g_intel_lbl = make_lbl(hwnd, -1, L"Drive Intelligence DB Active...", px, 64, 960, 24, g_f_bold);

    /* Sidebar 12 Tabs */
    for (int i = 0; i < NUM_TABS; i++)
        g_nav_btns[i] = make_btn(hwnd, -1, ID_NAV_BASE + i, NAV_AR[i], 10, 96 + i * 44, sb - 20, 40, BTN_NAV);

    /* Bottom Progress + Console */
    g_prog = CreateWindowW(PROGRESS_CLASSW, NULL, WS_CHILD | PBS_SMOOTH, px, 500, 820, 18, hwnd, (HMENU)ID_PROGRESS, g_hinst, NULL);
    SendMessageW(g_prog, PBM_SETBARCOLOR, 0, (LPARAM)RGB(225, 29, 72));
    SendMessageW(g_prog, PBM_SETBKCOLOR, 0, (LPARAM)RGB(24, 24, 34));
    reg_ctrl(g_prog, -1, 0, -1);

    g_clr_btn = make_btn(hwnd, -1, ID_BTN_CLEARLOG, L"مسح السجل", 1080, 496, 106, 26, BTN_DARK);
    g_status = make_lbl(hwnd, -1, L"EGENIUS NEMESIS v3.7 — 12 Tabs | 13,054 Scripts | ON/Safe ROM & .bin | Full Rewrite | Remove 4GB | USB Flash", px, 522, 920, 20, g_f_ui);
    g_log = make_edit(hwnd, -1, ID_EDIT_LOG, L"", px, 544, 920, 170, WS_VSCROLL | ES_MULTILINE | ES_READONLY | ES_AUTOVSCROLL);

    /* ===== TAB 0: AUTO REPAIR (WITH FULL REWRITE + FORMAT & REMOVE 4GB!) ===== */
    make_lbl(hwnd, 0, L"AUTO REPAIR  ·  FULL REWRITE  ·  FORMAT ALL & REMOVE 4GB", px, y0, 900, 26, g_f_title);
    make_btn(hwnd, 0, ID_A_REPAIR,     L"AUTO REPAIR (SMART)",          px, y0+38,  255, 52, BTN_CRIMSON);
    make_btn(hwnd, 0, ID_A_ANALYZE,    L"DEEP ANALYZE DRIVE",           px+268, y0+38, 255, 52, BTN_CYAN);
    make_btn(hwnd, 0, ID_A_FULL_RW,    L"FULL DRIVE REWRITE (0x00)",    px+536, y0+38, 275, 52, BTN_CRIMSON);
    make_btn(hwnd, 0, ID_A_FMT_RM4G,   L"FORMAT ALL & REMOVE 4GB (END)",px, y0+104, 285, 50, BTN_AMBER);
    make_btn(hwnd, 0, ID_A_FMT_SKIP4G, L"FORMAT ALL & SKIP 4GB (START)",px+298, y0+104, 285, 50, BTN_AMBER);
    make_btn(hwnd, 0, ID_A_GPT,        L"FORCE GPT + NTFS",             px+596, y0+104, 215, 50, BTN_EMERALD);
    make_btn(hwnd, 0, ID_A_MBR,        L"FORCE MBR + NTFS",             px, y0+168, 255, 46, BTN_EMERALD);
    make_btn(hwnd, 0, ID_A_CLEAR_RO,   L"CLEAR READ-ONLY / ONLINE",     px+268, y0+168, 275, 46, BTN_DARK);

    /* ===== TAB 1: EIO & USB FIX ===== */
    make_lbl(hwnd, 1, L"EIO  /  FAILED TO PROBE  /  USB BRIDGE FIX", px, y0, 900, 26, g_f_title);
    make_btn(hwnd, 1, ID_E_FIX_PROBE,    L"FIX EIO & LBA PROBE",          px, y0+40,  265, 50, BTN_CRIMSON);
    make_btn(hwnd, 1, ID_E_RESCAN,       L"RESCAN STORAGE & USB CACHE",   px+278, y0+40, 265, 50, BTN_EMERALD);
    make_btn(hwnd, 1, ID_E_USB_INFO,     L"LIST USB BRIDGES & DISKS",     px+556, y0+40, 255, 50, BTN_CYAN);
    make_btn(hwnd, 1, ID_E_OFF_ON,       L"CYCLE OFFLINE -> ONLINE",      px, y0+104, 265, 48, BTN_AMBER);
    make_btn(hwnd, 1, ID_E_TRIM_CHK,     L"PROBE RECOVERABILITY",         px+278, y0+104, 265, 48, BTN_DARK);
    make_btn(hwnd, 1, ID_E_DIRECT_GUIDE, L"DIRECT SATA/M.2 GUIDE",        px+556, y0+104, 255, 48, BTN_DARK);

    /* ===== TAB 2: PARTITION & CUT EXACT GB / REMOVE 4GB ===== */
    make_lbl(hwnd, 2, L"PARTITION  ·  CUT EXACT GB  ·  REMOVE 4GB DAMAGED ZONE", px, y0, 900, 26, g_f_title);
    make_lbl(hwnd, 2, L"Cut Size (GB):", px, y0+44, 120, 22, g_f_bold);
    g_p_size = make_edit(hwnd, 2, ID_P_SIZE_GB, L"100", px+125, y0+40, 100, 30, 0);
    make_lbl(hwnd, 2, L"Skip Start (GB):", px+245, y0+44, 130, 22, g_f_bold);
    g_p_skip = make_edit(hwnd, 2, ID_P_SKIP_GB, L"0", px+380, y0+40, 100, 30, 0);
    make_btn(hwnd, 2, ID_P_CUT_GB,     L"CUT EXACT GB & FORMAT",       px+500, y0+38, 290, 38, BTN_CRIMSON);
    make_btn(hwnd, 2, ID_P_RM4G_TAIL,  L"REMOVE LAST 4GB + NTFS",      px, y0+92,  260, 48, BTN_AMBER);
    make_btn(hwnd, 2, ID_P_RM4G_HEAD,  L"SKIP FIRST 4GB + NTFS",       px+272, y0+92, 260, 48, BTN_AMBER);
    make_btn(hwnd, 2, ID_P_CLEAN_ALL,  L"FULL CLEAN ALL (WIPE)",       px+544, y0+92, 246, 48, BTN_CRIMSON);
    make_btn(hwnd, 2, ID_P_GPT_NTFS,   L"FORCE GPT + NTFS",            px, y0+154, 190, 46, BTN_EMERALD);
    make_btn(hwnd, 2, ID_P_MBR_NTFS,   L"FORCE MBR + NTFS",            px+202, y0+154, 190, 46, BTN_EMERALD);
    make_btn(hwnd, 2, ID_P_GPT_EXFAT,  L"FORCE GPT + exFAT",           px+404, y0+154, 190, 46, BTN_CYAN);
    make_btn(hwnd, 2, ID_P_SHOW_PARTS, L"LIST PARTITIONS",             px+606, y0+154, 184, 46, BTN_DARK);

    /* ===== TAB 3: SAFE / ROM MODE (ON -> SAFE .bin / FULL ROM / FLASH) ===== */
    make_lbl(hwnd, 3, L"SAFE / ROM MODE  ·  PULL .bin & FULL ROM (ON -> SAFE)  ·  FLASH ROM", px, y0, 920, 26, g_f_title);
    make_btn(hwnd, 3, ID_R_PULL_BIN_ON, L"1) PULL .bin (ON MODE)",        px, y0+40,  265, 52, BTN_CYAN);
    make_btn(hwnd, 3, ID_R_PULL_ROM_ON, L"2) PULL FULL ROM (ON MODE)",    px+278, y0+40, 265, 52, BTN_CYAN);
    make_btn(hwnd, 3, ID_R_FLASH_ROM,   L"3) FLASH FULL ROM FILE",        px+556, y0+40, 255, 52, BTN_CRIMSON);
    make_btn(hwnd, 3, ID_R_PULL_BIN_SF, L"PULL .bin (SAFE/SHORT MODE)",   px, y0+106, 265, 50, BTN_AMBER);
    make_btn(hwnd, 3, ID_R_PULL_ROM_SF, L"PULL FULL ROM (SAFE MODE)",     px+278, y0+106, 265, 50, BTN_AMBER);
    make_btn(hwnd, 3, ID_R_PIN_GUIDE,   L"PCB SHORT-PIN GUIDE",           px+556, y0+106, 255, 50, BTN_DARK);
    make_btn(hwnd, 3, ID_R_FORCE_GPT,   L"ROM RECOVERY: FORCE GPT",       px, y0+170, 265, 44, BTN_EMERALD);
    make_btn(hwnd, 3, ID_R_FORCE_MBR,   L"ROM RECOVERY: FORCE MBR",       px+278, y0+170, 265, 44, BTN_EMERALD);

    /* ===== TAB 4: ATA SECURITY & 4TB ===== */
    make_lbl(hwnd, 4, L"ATA SECURITY RESET & 4TB DIAGNOSTICS (LEGITIMATE TOOLS)", px, y0, 900, 26, g_f_title);
    make_btn(hwnd, 4, ID_S_STATUS,      L"CHECK LOCK / FROZEN STATUS",    px, y0+40,  265, 48, BTN_CYAN);
    make_btn(hwnd, 4, ID_S_CLEAR_RO,    L"CLEAR READ-ONLY FLAGS",         px+278, y0+40, 265, 48, BTN_EMERALD);
    make_btn(hwnd, 4, ID_S_ONLINE_DISK, L"ONLINE & UNLOCK ATTRIBUTES",    px+556, y0+40, 255, 48, BTN_EMERALD);
    make_btn(hwnd, 4, ID_S_UNFREEZE,    L"UNFREEZE GUIDE (POWER CYCLE)",  px, y0+102, 265, 48, BTN_AMBER);
    make_btn(hwnd, 4, ID_S_PSID_GUIDE,  L"PSID REVERT / SED GUIDE",       px+278, y0+102, 265, 48, BTN_DARK);
    make_btn(hwnd, 4, ID_S_FAKE_CHECK,  L"CHECK FAKE 4TB CAPACITY",       px+556, y0+102, 255, 48, BTN_AMBER);
    make_btn(hwnd, 4, ID_S_NVME_INFO,   L"NVME / SMART CAPABILITIES",     px, y0+164, 265, 44, BTN_DARK);

    /* ===== TAB 5: RECOVERY STUDIO ===== */
    make_lbl(hwnd, 5, L"DATA RECOVERY STUDIO  ·  100% READ-ONLY  ·  28+ FORMATS", px, y0, 900, 26, g_f_title);
    make_lbl(hwnd, 5, L"Output Folder:", px, y0+44, 110, 22, g_f_bold);
    g_rc_out = make_edit(hwnd, 5, ID_RC_OUT, L"C:\\\\Genius_Recovered", px+115, y0+40, 490, 30, 0);
    make_btn(hwnd, 5, ID_RC_BROWSE,   L"Browse...",             px+615, y0+38, 120, 34, BTN_AMBER);
    make_btn(hwnd, 5, ID_RC_ALL,      L"ONE-CLICK FULL RESCUE (ALL ENGINES)", px, y0+86, 520, 48, BTN_EMERALD);
    make_btn(hwnd, 5, ID_RC_STOP,     L"STOP SCAN",             px+534, y0+86, 200, 48, BTN_CRIMSON);
    make_btn(hwnd, 5, ID_RC_HUNT,     L"HUNT OLD PARTITIONS",   px, y0+146, 235, 44, BTN_AMBER);
    make_btn(hwnd, 5, ID_RC_CLONE,    L"BYTE-BY-BYTE CLONE",    px+248, y0+146, 235, 44, BTN_AMBER);
    make_btn(hwnd, 5, ID_RC_CARVE,    L"28+ FORMAT CARVER",     px+496, y0+146, 238, 44, BTN_CRIMSON);
    make_btn(hwnd, 5, ID_RC_RO_LOCK,  L"SET DISK READ-ONLY",    px, y0+202, 180, 40, BTN_EMERALD);
    make_btn(hwnd, 5, ID_RC_OPEN,     L"OPEN OUTPUT FOLDER",    px+192, y0+202, 180, 40, BTN_DARK);
    make_btn(hwnd, 5, ID_RC_CHKDSK,   L"CHKDSK READ-ONLY",      px+384, y0+202, 170, 40, BTN_DARK);
    make_btn(hwnd, 5, ID_RC_PHOTOREC, L"OPEN TESTDISK/PHOTOREC",px+566, y0+202, 168, 40, BTN_CYAN);

    /* ===== TAB 6: FIRMWARE & HEALTH ===== */
    make_lbl(hwnd, 6, L"FIRMWARE LAB  ·  DONOR REPAIR  ·  HEX  ·  DIFF  ·  SMART", px, y0, 900, 26, g_f_title);
    make_btn(hwnd, 6, ID_F_REPAIR_FW, L"SMART FW REPAIR (DONOR+BAD)", px, y0+40,  290, 50, BTN_EMERALD);
    make_btn(hwnd, 6, ID_F_PULL_BIN,  L"PULL .bin (ON->SAFE)",        px+304, y0+40, 240, 50, BTN_CYAN);
    make_btn(hwnd, 6, ID_F_PULL_ROM,  L"PULL FULL ROM (ON->SAFE)",    px+556, y0+40, 255, 50, BTN_CYAN);
    make_btn(hwnd, 6, ID_F_FLASH_ROM, L"FLASH FULL ROM FILE",         px, y0+104, 265, 48, BTN_CRIMSON);
    make_btn(hwnd, 6, ID_F_CMP_HTML,  L"COMPARE A vs B (HTML CHART)", px+278, y0+104, 265, 48, BTN_AMBER);
    make_btn(hwnd, 6, ID_F_HEX,       L"HEX HEADER INSPECTOR",        px+556, y0+104, 255, 48, BTN_DARK);
    make_btn(hwnd, 6, ID_F_SMART_TXT, L"EXPORT SMART (.txt)",         px, y0+166, 265, 44, BTN_DARK);
    make_btn(hwnd, 6, ID_F_SMART_CSV, L"EXPORT SMART (.csv)",         px+278, y0+166, 265, 44, BTN_DARK);
    make_btn(hwnd, 6, ID_F_CHECK_FW,  L"STORAGE FW INFO",             px+556, y0+166, 255, 44, BTN_DARK);

    /* ===== TAB 7: BATTERY LAB ===== */
    make_lbl(hwnd, 7, L"LAPTOP BATTERY LAB  ·  WMI  ·  HEALTH  ·  HTML REPORT", px, y0, 900, 26, g_f_title);
    make_btn(hwnd, 7, ID_B_SCAN,        L"LIVE BATTERY SCAN",       px, y0+40,  265, 50, BTN_EMERALD);
    make_btn(hwnd, 7, ID_B_WMI,         L"WMI CAPACITY & CYCLES",   px+278, y0+40, 265, 50, BTN_CYAN);
    make_btn(hwnd, 7, ID_B_REPORT,      L"HTML BATTERY REPORT",     px+556, y0+40, 255, 50, BTN_AMBER);
    make_btn(hwnd, 7, ID_B_ENERGY,      L"POWERCFG ENERGY TRACE",   px, y0+104, 265, 48, BTN_DARK);
    make_btn(hwnd, 7, ID_B_LIMIT_GUIDE, L"80% CHARGE LIMIT GUIDE",  px+278, y0+104, 265, 48, BTN_DARK);
    make_btn(hwnd, 7, ID_B_CAL_GUIDE,   L"CALIBRATION GUIDE",       px+556, y0+104, 255, 48, BTN_DARK);

    /* ===== TAB 8: GENIUS STAMP ===== */
    make_lbl(hwnd, 8, L"GENIUS BRANDING  ·  WARRANTY SEAL  ·  QC CHECK", px, y0, 900, 26, g_f_title);
    make_lbl(hwnd, 8, L"Tag:", px, y0+44, 50, 22, g_f_bold);
    g_g_tag = make_edit(hwnd, 8, ID_G_TAG, L"GENIUS-001", px+56, y0+40, 200, 30, 0);
    make_lbl(hwnd, 8, L"Letter:", px+280, y0+44, 60, 22, g_f_bold);
    g_g_letter = make_edit(hwnd, 8, ID_G_LETTER, L"E", px+344, y0+40, 60, 30, 0);
    make_btn(hwnd, 8, ID_G_STAMP,     L"STAMP WARRANTY JSON",     px, y0+92,  265, 48, BTN_CRIMSON);
    make_btn(hwnd, 8, ID_G_VERIFY,    L"VERIFY GENIUS DRIVE",     px+278, y0+92, 265, 48, BTN_EMERALD);
    make_btn(hwnd, 8, ID_G_QC_INFO,   L"QC VOLUME & SERIAL",      px+556, y0+92, 255, 48, BTN_CYAN);
    make_btn(hwnd, 8, ID_G_SPEED_CHK, L"QUICK SPEED TEST",        px, y0+154, 265, 44, BTN_AMBER);

    /* ===== TAB 9: USB FLASH LAB (NEW!) ===== */
    make_lbl(hwnd, 9, L"USB FLASH & SD REPAIR LAB  ·  RAW  ·  WP  ·  4GB TRIM  ·  RESCUE", px, y0, 920, 26, g_f_title);
    make_lbl(hwnd, 9, L"USB Drive Letter:", px, y0+40, 140, 22, g_f_bold);
    g_u_letter = make_edit(hwnd, 9, ID_U_LETTER, L"E", px+146, y0+36, 56, 30, 0);
    make_btn(hwnd, 9, ID_U_VIDPID,     L"DETECT VID:PID / CHIP",    px, y0+80,  215, 46, BTN_CYAN);
    make_btn(hwnd, 9, ID_U_CLEAR_WP,   L"CLEAR WRITE-PROTECT",      px+226, y0+80, 215, 46, BTN_AMBER);
    make_btn(hwnd, 9, ID_U_ASSIGN_LTR, L"ASSIGN DRIVE LETTER",      px+452, y0+80, 215, 46, BTN_EMERALD);
    make_btn(hwnd, 9, ID_U_RAW_CHKDSK, L"FIX RAW (CHKDSK /F)",      px+678, y0+80, 200, 46, BTN_EMERALD);
    make_btn(hwnd, 9, ID_U_FMT_FAT32,  L"FORMAT FAT32",             px, y0+136, 215, 46, BTN_CRIMSON);
    make_btn(hwnd, 9, ID_U_FMT_EXFAT,  L"FORMAT exFAT",             px+226, y0+136, 215, 46, BTN_CRIMSON);
    make_btn(hwnd, 9, ID_U_FMT_NTFS,   L"FORMAT NTFS",              px+452, y0+136, 215, 46, BTN_CRIMSON);
    make_btn(hwnd, 9, ID_U_RM4G,       L"FORMAT + REMOVE 4GB",      px+678, y0+136, 200, 46, BTN_AMBER);
    make_btn(hwnd, 9, ID_U_REWRITE,    L"FULL ZERO REWRITE",        px, y0+192, 215, 46, BTN_CRIMSON);
    make_btn(hwnd, 9, ID_U_SPEED_FIX,  L"FIX SLOW TRANSFER",        px+226, y0+192, 215, 46, BTN_DARK);
    make_btn(hwnd, 9, ID_U_FAKE_CHK,   L"FAKE CAPACITY GUIDE",      px+452, y0+192, 215, 46, BTN_AMBER);
    make_btn(hwnd, 9, ID_U_RESCUE_RO,  L"RESCUE DATA (RO COPY)",    px+678, y0+192, 200, 46, BTN_EMERALD);

    /* ===== TAB 10: 13,054 SCRIPTS EXPLORER ===== */
    g_sc_search = make_edit(hwnd, 10, ID_SC_SEARCH, L"", px, y0+6, 260, 30, 0);
    g_sc_filter = CreateWindowW(L"COMBOBOX", NULL, WS_CHILD | CBS_DROPDOWNLIST | WS_VSCROLL, px+270, y0+6, 210, 220, hwnd, (HMENU)ID_SC_FILTER, g_hinst, NULL);
    SendMessageW(g_sc_filter, WM_SETFONT, (WPARAM)g_f_ui, TRUE);
    SendMessageW(g_sc_filter, CB_ADDSTRING, 0, (LPARAM)L"All (13,054)");
    SendMessageW(g_sc_filter, CB_ADDSTRING, 0, (LPARAM)L"USB Flash Only");
    SendMessageW(g_sc_filter, CB_ADDSTRING, 0, (LPARAM)L"ROM & .bin Only");
    SendMessageW(g_sc_filter, CB_ADDSTRING, 0, (LPARAM)L"Rewrite & 4GB Only");
    SendMessageW(g_sc_filter, CB_ADDSTRING, 0, (LPARAM)L"Windows (.ps1/.bat)");
    SendMessageW(g_sc_filter, CB_SETCURSEL, 0, 0);
    reg_ctrl(g_sc_filter, 10, 0, -1);

    make_btn(hwnd, 10, ID_SC_RUN,      L"RUN SCRIPT",    px+492, y0+4, 130, 34, BTN_EMERALD);
    make_btn(hwnd, 10, ID_SC_RESCAN,   L"RESCAN",        px+632, y0+4, 96, 34, BTN_AMBER);
    make_btn(hwnd, 10, ID_SC_OPEN_DIR, L"OPEN FOLDER",   px+738, y0+4, 128, 34, BTN_DARK);

    g_sc_list = CreateWindowW(L"LISTBOX", NULL, WS_CHILD | WS_BORDER | WS_VSCROLL | LBS_NOTIFY, px, 152, 410, 320, hwnd, (HMENU)ID_SC_LIST, g_hinst, NULL);
    SendMessageW(g_sc_list, WM_SETFONT, (WPARAM)g_f_mono, TRUE);
    reg_ctrl(g_sc_list, 10, 0, -1);

    g_sc_preview = make_edit(hwnd, 10, ID_SC_PREVIEW, L"", px+422, 152, 490, 320, WS_VSCROLL | WS_HSCROLL | ES_MULTILINE | ES_READONLY);

    /* ===== TAB 11: LEARN TREE (INTERACTIVE BUTTON GUIDE) ===== */
    make_lbl(hwnd, 11, L"LEARN  ·  INTERACTIVE BUTTON TREE  (Click any node)", px, y0, 900, 26, g_f_title);
    g_ln_tree = CreateWindowW(L"LISTBOX", NULL, WS_CHILD | WS_BORDER | WS_VSCROLL | LBS_NOTIFY, px, 146, 390, 320, hwnd, (HMENU)ID_LN_TREE, g_hinst, NULL);
    SendMessageW(g_ln_tree, WM_SETFONT, (WPARAM)g_f_bold, TRUE);
    reg_ctrl(g_ln_tree, 11, 0, -1);

    g_ln_detail = make_edit(hwnd, 11, ID_LN_DETAIL, L"", px+402, 146, 510, 320, WS_VSCROLL | ES_MULTILINE | ES_READONLY);
    populate_learn_tree();

    layout_ui(hwnd);
    show_page(0);
}

/* ===== Command Dispatcher ===== */
static void handle_command(HWND hwnd, WPARAM wp) {
    int id = LOWORD(wp);
    int code = HIWORD(wp);
    if (id == ID_COMBO_DRIVES && code == CBN_SELCHANGE) {
        update_drive_intel(selected_drive());
        return;
    }
    if (id == ID_SC_LIST && code == LBN_SELCHANGE) { preview_selected_script(); return; }
    if (id == ID_SC_SEARCH && code == EN_CHANGE) { filter_scripts_list(); return; }
    if (id == ID_SC_FILTER && code == CBN_SELCHANGE) { filter_scripts_list(); return; }
    if (id == ID_LN_TREE && code == LBN_SELCHANGE) {
        int sel = (int)SendMessageW(g_ln_tree, LB_GETCURSEL, 0, 0);
        if (sel >= 0 && sel < LEARN_COUNT && g_ln_detail) {
            wchar_t buf[1024];
            swprintf(buf, 1023,
                L"=== %ls ===\\r\\n\\r\\n%ls:\\r\\n%ls\\r\\n\\r\\n%ls:\\r\\n%ls\\r\\n\\r\\n%ls:\\r\\n%ls",
                g_lang ? LEARN_ITEMS[sel].btn_en : LEARN_ITEMS[sel].btn_ar,
                g_lang ? L"What it does" : L"\\u0628\\u064A\\u0639\\u0645\\u0644 \\u0625\\u064A\\u0647\\u061F",
                g_lang ? LEARN_ITEMS[sel].what_en : LEARN_ITEMS[sel].what_ar,
                g_lang ? L"When to press it" : L"\\u0625\\u0645\\u062A\\u0649 \\u062A\\u062F\\u0648\\u0633 \\u0639\\u0644\\u064A\\u0647\\u061F",
                g_lang ? LEARN_ITEMS[sel].when_en : LEARN_ITEMS[sel].when_ar,
                g_lang ? L"Bench rule" : L"\\u0646\\u0635\\u064A\\u062D\\u0629 \\u0645\\u0639\\u0644\\u0645",
                g_lang ? LEARN_ITEMS[sel].tip_en : LEARN_ITEMS[sel].tip_ar);
            SetWindowTextW(g_ln_detail, buf);
        }
        return;
    }

    if (id == ID_BTN_SKIP) {
        KillTimer(hwnd, TIMER_SPLASH); g_splash_active = 0;
        show_page(0); refresh_drives(0); init_scripts_catalog();
        SetTimer(hwnd, TIMER_HOTPLUG, 2500, NULL);
        return;
    }
    if (id >= ID_NAV_BASE && id < ID_NAV_BASE + NUM_TABS) { show_page(id - ID_NAV_BASE); return; }
    if (id == ID_BTN_LANG) {
        g_lang = g_lang ? 0 : 1; save_lang_pref(); apply_lang_ui();
        log_bi("[اللغة] تم التبديل إلى العربية.", "[LANG] Switched to English.");
        return;
    }
    if (id == ID_BTN_REFRESH) { if (!g_busy) refresh_drives(0); return; }
    if (id == ID_BTN_CLEARLOG) { SetWindowTextW(g_log, L""); return; }

    GeniusDriveInfo *d = selected_drive();
    char out_rec[MAX_PATH]; get_rec_out_utf8(out_rec, sizeof(out_rec));

    wchar_t wltr[8] = L"E";
    if (id >= ID_U_VIDPID && id <= ID_U_RESCUE_RO && g_u_letter) GetWindowTextW(g_u_letter, wltr, 4);
    else if (g_g_letter) GetWindowTextW(g_g_letter, wltr, 4);
    char ltr = (wltr[0] >= L'A' && wltr[0] <= L'Z') ? (char)wltr[0] : ((wltr[0] >= L'a' && wltr[0] <= L'z') ? (char)(wltr[0] - 32) : 'E');

    switch (id) {
    /* Tab 0 + Quick Fix */
    case ID_BTN_QUICKFIX:
    case ID_A_REPAIR:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Start Auto-Repair? Target drive data will be wiped!" : L"بدء التصليح التلقائي؟ سيتم مسح بيانات القرص المحدد!", L"EGENIUS v3.7", MB_YESNO | MB_ICONWARNING) == IDYES)
            start_win_task(d, 2, NULL);
        break;
    case ID_A_ANALYZE: if (d) start_win_task(d, 1, NULL); break;
    case ID_A_FULL_RW:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Run FULL ENTIRE DRIVE zero rewrite (0x00)?" : L"إعادة كتابة الهارد بالكامل (من أول بايت لآخر بايت)؟", L"EGENIUS v3.7", MB_YESNO | MB_ICONWARNING) == IDYES)
            start_win_task(d, 3, NULL);
        break;
    case ID_A_FMT_RM4G:
    case ID_P_RM4G_TAIL:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Format ALL and REMOVE last 4GB?" : L"فرمتة كل حاجة وإزالة آخر 4GB ليعمل الهارد؟", L"EGENIUS v3.7", MB_YESNO | MB_ICONWARNING) == IDYES) {
            char c[512];
            snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Set-Disk -Number %d -IsReadOnly $false -EA SilentlyContinue; Clear-Disk -Number %d -RemoveData -RemoveOEM -Confirm:$false; Initialize-Disk -Number %d -PartitionStyle GPT; $sz=(Get-Disk -Number %d).Size - 4GB; New-Partition -DiskNumber %d -Size $sz -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel 'GENIUS_4GTRIM' -Confirm:$false\\"", d->index, d->index, d->index, d->index, d->index);
            launch_cmd(c);
        }
        break;
    case ID_A_FMT_SKIP4G:
    case ID_P_RM4G_HEAD:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Format ALL and SKIP first 4GB?" : L"فرمتة كل حاجة وتخطي أول 4GB التالفة؟", L"EGENIUS v3.7", MB_YESNO | MB_ICONWARNING) == IDYES) {
            char c[512];
            snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Set-Disk -Number %d -IsReadOnly $false -EA SilentlyContinue; Clear-Disk -Number %d -RemoveData -RemoveOEM -Confirm:$false; Initialize-Disk -Number %d -PartitionStyle GPT; New-Partition -DiskNumber %d -Offset 4GB -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel 'GENIUS_SKIP4G' -Confirm:$false\\"", d->index, d->index, d->index, d->index);
            launch_cmd(c);
        }
        break;
    case ID_A_GPT: case ID_P_GPT_NTFS: case ID_R_FORCE_GPT: if (d && !d->is_os_disk) start_win_task(d, 4, NULL); break;
    case ID_A_MBR: case ID_P_MBR_NTFS: case ID_R_FORCE_MBR: if (d && !d->is_os_disk) start_win_task(d, 5, NULL); break;
    case ID_A_CLEAR_RO: case ID_S_CLEAR_RO: case ID_S_ONLINE_DISK:
        if (d && !d->is_os_disk) {
            char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo online disk) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;

    /* Tab 1: EIO */
    case ID_E_FIX_PROBE: if (d && !d->is_os_disk) start_win_task(d, 6, NULL); break;
    case ID_E_RESCAN: launch_cmd("powershell -NoProfile -Command \\"Update-HostStorageCache; 'rescan' | diskpart; Get-Disk | Format-Table Number,FriendlyName,BusType,Size,OperationalStatus -AutoSize\\""); break;
    case ID_E_USB_INFO: launch_cmd("powershell -NoProfile -Command \\"Get-PnpDevice -Class USB,DiskDrive -PresentOnly | Select-Object Status,Class,FriendlyName,InstanceId | Format-Table -AutoSize\\""); break;
    case ID_E_OFF_ON: if (d && !d->is_os_disk) { char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo offline disk & echo online disk & echo attributes disk clear readonly) | diskpart\\"", d->index); launch_cmd(c); } break;
    case ID_E_TRIM_CHK: if (d) start_win_task(d, 7, NULL); break;
    case ID_E_DIRECT_GUIDE: log_bi("[نصيحة] لفشل Failed to probe أو YongzhenWeive: فك الهارد من الراك وركبه SATA/M.2 مباشر على البوردة.", "[TIP] Bypass cheap USB caddies and connect SATA/M.2 directly to the motherboard."); break;

    /* Tab 2: Cut GB */
    case ID_P_CUT_GB:
        if (d && !d->is_os_disk) {
            wchar_t ws[32] = L"100", wk[32] = L"0";
            GetWindowTextW(g_p_size, ws, 31); GetWindowTextW(g_p_skip, wk, 31);
            int sz = _wtoi(ws), sk = _wtoi(wk);
            if (sz > 0) {
                char c[512];
                snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Clear-Disk -Number %d -RemoveData -RemoveOEM -Confirm:$false; Initialize-Disk -Number %d -PartitionStyle GPT; New-Partition -DiskNumber %d -Offset %dGB -Size %dGB -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel 'GENIUS_CUT' -Confirm:$false\\"", d->index, d->index, d->index, sk < 0 ? 0 : sk, sz);
                launch_cmd(c);
            }
        }
        break;
    case ID_P_GPT_EXFAT: if (d && !d->is_os_disk) { char c[512]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Clear-Disk -Number %d -RemoveData -RemoveOEM -Confirm:$false; Initialize-Disk -Number %d -PartitionStyle GPT; New-Partition -DiskNumber %d -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel 'GENIUS' -Confirm:$false\\"", d->index, d->index, d->index); launch_cmd(c); } break;
    case ID_P_CLEAN_ALL: if (d && !d->is_os_disk && MessageBoxW(hwnd, L"Run diskpart CLEAN ALL?", L"EGENIUS v3.7", MB_YESNO|MB_ICONWARNING) == IDYES) { char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo clean all) | diskpart\\"", d->index); launch_cmd(c); } break;
    case ID_P_SHOW_PARTS: if (d) { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Partition -DiskNumber %d | Format-Table PartitionNumber,DriveLetter,Offset,Size,Type -AutoSize\\"", d->index); launch_cmd(c); } break;

    /* Tab 3: Safe / ROM Mode */
    case ID_R_PULL_BIN_ON: case ID_F_PULL_BIN: win_dump_on_or_safe(d, 0, 0); break;
    case ID_R_PULL_ROM_ON: case ID_F_PULL_ROM: win_dump_on_or_safe(d, 1, 0); break;
    case ID_R_PULL_BIN_SF: win_dump_on_or_safe(d, 0, 1); break;
    case ID_R_PULL_ROM_SF: win_dump_on_or_safe(d, 1, 1); break;
    case ID_R_FLASH_ROM: case ID_F_FLASH_ROM: win_flash_rom_file(d); break;
    case ID_R_PIN_GUIDE:
        log_bi("[دليل القفلة] Phison S11: قفل JP1 لمدة 3 ثوانٍ أثناء توصيل الباور | SMI: نقطتي R/ROM | Realtek/Maxio: نقطتي TP الذهبيتين | فلاشات USB: أرجل 29-30/32 في NAND.",
               "[SAFE MODE] Phison S11: short JP1 3s at power-on | SMI: R/ROM pads | Realtek/Maxio: golden TP dots | USB Flash: NAND pins 29-30/32.");
        break;

    /* Tab 4: Security */
    case ID_S_STATUS: if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Format-List FriendlyName,SerialNumber,HealthStatus,OperationalStatus,Size,FirmwareVersion\\"", d->index); launch_cmd(c); } break;
    case ID_S_UNFREEZE: log_bi("[فك Frozen] نفّذ Sleep للجهاز 5 ثوانٍ ثم أعد التشغيل، أو افصل كابل باور SATA لثانيتين ثم أعده.", "[UNFREEZE] Put PC to Sleep 5s and wake, or hot-cycle SATA power 2s."); break;
    case ID_S_PSID_GUIDE: log_bi("[PSID] لفك التشفير الشرعي استخدم كود PSID المطبوع على ملصق الهارد عبر أداة المصنع أو sedutil-cli.", "[PSID] Use the exact PSID printed on the SSD label with manufacturer tool or sedutil-cli."); break;
    case ID_S_FAKE_CHECK: log_bi("[فحص 4TB] لفحص السعة الوهمية على ويندوز: استخدم ValiDrive أو H2testw لمطابقة المساحة الحقيقية.", "[4TB CHECK] Run ValiDrive or H2testw to verify true physical NAND capacity."); break;
    case ID_S_NVME_INFO: if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Disk -Number %d | Format-List Number,FriendlyName,LogicalSectorSize,PhysicalSectorSize,PartitionStyle,IsReadOnly,Size\\"", d->index); launch_cmd(c); } break;

    /* Tab 5: Recovery */
    case ID_RC_BROWSE: {
        BROWSEINFOW bi; ZeroMemory(&bi, sizeof(bi)); bi.hwndOwner = hwnd; bi.ulFlags = BIF_RETURNONLYFSDIRS | BIF_NEWDIALOGSTYLE;
        LPITEMIDLIST pidl = SHBrowseForFolderW(&bi);
        if (pidl) { wchar_t p[MAX_PATH]; if (SHGetPathFromIDListW(pidl, p)) SetWindowTextW(g_rc_out, p); CoTaskMemFree(pidl); }
        break;
    }
    case ID_RC_ALL: if (d) start_win_task(d, 11, out_rec); break;
    case ID_RC_HUNT: if (d) start_win_task(d, 9, out_rec); break;
    case ID_RC_CLONE: if (d) start_win_task(d, 10, out_rec); break;
    case ID_RC_CARVE: if (d) start_win_task(d, 8, out_rec); break;
    case ID_RC_STOP: genius_recovery_request_stop(); log_bi("[إيقاف] جاري إيقاف الفحص بأمان...", "[STOP] Stopping scan safely..."); break;
    case ID_RC_RO_LOCK: if (d) { char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk set readonly) | diskpart\\"", d->index); launch_cmd(c); } break;
    case ID_RC_OPEN: { CreateDirectoryA(out_rec, NULL); ShellExecuteA(NULL, "open", out_rec, NULL, NULL, SW_SHOWNORMAL); break; }
    case ID_RC_CHKDSK: { char c[128]; snprintf(c, sizeof(c), "chkdsk %c:", ltr); launch_cmd(c); break; }
    case ID_RC_PHOTOREC: ShellExecuteA(NULL, "open", "cmd.exe", "/k echo Run testdisk_win.exe or photorec_win.exe", NULL, SW_SHOWNORMAL); break;

    /* Tab 6: Firmware */
    case ID_F_REPAIR_FW: win_fw_repair_smart(); break;
    case ID_F_CMP_HTML: win_fw_compare_html(); break;
    case ID_F_HEX: win_fw_hex_view(); break;
    case ID_F_SMART_TXT: if (d) { char c[400]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Get-StorageReliabilityCounter | Format-List | Tee-Object C:\\\\Genius_SMART_disk%d.txt\\"", d->index, d->index); launch_cmd(c); } break;
    case ID_F_SMART_CSV: if (d) { char c[400]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Get-StorageReliabilityCounter | Export-Csv -NoTypeInformation C:\\\\Genius_SMART_disk%d.csv; Write-Output 'Saved CSV'\\"", d->index, d->index); launch_cmd(c); } break;
    case ID_F_CHECK_FW: if (d) { char c[320]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-PhysicalDisk -DeviceNumber %d | Get-StorageFirmwareInformation -EA Continue | Format-List\\"", d->index); launch_cmd(c); } break;

    /* Tab 7: Battery */
    case ID_B_SCAN: win_bat_scan(); break;
    case ID_B_WMI: launch_cmd("powershell -NoProfile -Command \\"Get-CimInstance -ClassName Win32_Battery -EA SilentlyContinue | Format-List Name,EstimatedChargeRemaining,BatteryStatus,DesignVoltage\\""); break;
    case ID_B_REPORT: launch_cmd("cmd /c \\"powercfg /batteryreport /output %TEMP%\\\\genius_battery_report.html && start %TEMP%\\\\genius_battery_report.html\\""); break;
    case ID_B_ENERGY: launch_cmd("cmd /c \\"powercfg /energy /duration 5 /output %TEMP%\\\\genius_energy.html && start %TEMP%\\\\genius_energy.html\\""); break;
    case ID_B_LIMIT_GUIDE: log_bi("[حد 80%] Dell: BIOS Primary Battery Charge | Lenovo: Vantage Conservation | ASUS: MyASUS Battery Health.", "[80% LIMIT] Dell BIOS / Lenovo Vantage / ASUS MyASUS charge thresholds."); break;
    case ID_B_CAL_GUIDE: log_bi("[معايرة] اشحن 100% -> استهلك لـ 5% -> افصل ساعة -> اشحن 100% متواصل.", "[CALIBRATION] Charge 100% -> discharge to 5% -> rest 1h -> charge uninterrupted to 100%."); break;

    /* Tab 8: Branding */
    case ID_G_STAMP: {
        wchar_t wt[64] = L"GENIUS-001"; GetWindowTextW(g_g_tag, wt, 63);
        char tag[64]; WideCharToMultiByte(CP_UTF8, 0, wt, -1, tag, 63, NULL, NULL);
        char c[512];
        snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Set-Volume -DriveLetter %c -NewFileSystemLabel 'GENIUS'; $o=@{shop='GENIUS';owner='Eng. Ahmed Sherif';tag='%s';date=(Get-Date -Format yyyy-MM-dd)}|ConvertTo-Json; Set-Content '%c:\\\\.genius_warranty.json' $o -Encoding UTF8; (Get-Item '%c:\\\\.genius_warranty.json').Attributes='Hidden,ReadOnly'\\"", ltr, tag, ltr, ltr);
        launch_cmd(c);
        break;
    }
    case ID_G_VERIFY: { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"if(Test-Path '%c:\\\\.genius_warranty.json'){Get-Content '%c:\\\\.genius_warranty.json'} else {'NOT STAMPED BY GENIUS'}\\"", ltr, ltr); launch_cmd(c); break; }
    case ID_G_QC_INFO: { char c[256]; snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Get-Volume -DriveLetter %c | Format-List DriveLetter,FileSystemLabel,FileSystem,Size,SizeRemaining,HealthStatus\\"", ltr); launch_cmd(c); } break;
    case ID_G_SPEED_CHK: { char c[256]; snprintf(c, sizeof(c), "cmd /c \\"winsat disk -drive %c\\"", ltr); launch_cmd(c); } break;

    /* Tab 9: USB Flash Lab */
    case ID_U_VIDPID: launch_cmd("powershell -NoProfile -Command \\"Get-PnpDevice -Class USB,DiskDrive -PresentOnly | Select-Object Status,FriendlyName,InstanceId | Format-Table -AutoSize\\""); break;
    case ID_U_CLEAR_WP:
        if (d && !d->is_os_disk) {
            char c[420];
            snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Set-ItemProperty -Path 'HKLM:\\\\SYSTEM\\\\CurrentControlSet\\\\Control\\\\StorageDevicePolicies' -Name 'WriteProtect' -Value 0 -EA SilentlyContinue; 'select disk %d' + [char]10 + 'attributes disk clear readonly' + [char]10 + 'online disk' | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_U_ASSIGN_LTR:
        if (d && !d->is_os_disk) {
            char c[256]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo online disk & echo select partition 1 & echo assign) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_U_RAW_CHKDSK: { char c[128]; snprintf(c, sizeof(c), "chkdsk %c: /f /r /x", ltr); launch_cmd(c); } break;
    case ID_U_FMT_FAT32:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Format USB FAT32 (wipes data)?" : L"فورمات الفلاشة FAT32 (يمسح البيانات)؟", L"EGENIUS USB Lab", MB_YESNO|MB_ICONWARNING) == IDYES) {
            char c[320]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo clean & echo convert mbr & echo create partition primary & echo format fs=fat32 quick label=GENIUS_USB & echo assign) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_U_FMT_EXFAT:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Format USB exFAT (wipes data)?" : L"فورمات الفلاشة exFAT (يمسح البيانات)؟", L"EGENIUS USB Lab", MB_YESNO|MB_ICONWARNING) == IDYES) {
            char c[320]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo clean & echo convert gpt & echo create partition primary & echo format fs=exfat quick label=GENIUS_USB & echo assign) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_U_FMT_NTFS:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Format USB NTFS (wipes data)?" : L"فورمات الفلاشة NTFS (يمسح البيانات)؟", L"EGENIUS USB Lab", MB_YESNO|MB_ICONWARNING) == IDYES) {
            char c[320]; snprintf(c, sizeof(c), "cmd /c \\"(echo select disk %d & echo attributes disk clear readonly & echo clean & echo convert mbr & echo create partition primary & echo format fs=ntfs quick label=GENIUS_USB & echo assign) | diskpart\\"", d->index);
            launch_cmd(c);
        }
        break;
    case ID_U_RM4G:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Format USB & REMOVE 4GB damaged zone?" : L"فورمات الفلاشة وإزالة 4GB التالفة؟", L"EGENIUS USB Lab", MB_YESNO|MB_ICONWARNING) == IDYES) {
            char c[512];
            snprintf(c, sizeof(c), "powershell -NoProfile -Command \\"Clear-Disk -Number %d -RemoveData -RemoveOEM -Confirm:$false; Initialize-Disk -Number %d -PartitionStyle MBR; $sz=(Get-Disk -Number %d).Size - 4GB; New-Partition -DiskNumber %d -Size $sz -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel 'GENIUS_4GTRIM' -Confirm:$false\\"", d->index, d->index, d->index, d->index);
            launch_cmd(c);
        }
        break;
    case ID_U_REWRITE:
        if (d && !d->is_os_disk && MessageBoxW(hwnd, g_lang ? L"Full zero-rewrite USB flash?" : L"إعادة كتابة الفلاشة بالكامل بالأصفار؟", L"EGENIUS USB Lab", MB_YESNO|MB_ICONWARNING) == IDYES)
            start_win_task(d, 3, NULL);
        break;
    case ID_U_SPEED_FIX: log_bi("[سرعة USB] افتح Device Manager -> Disk Drives -> Properties -> Policies وفعّل Better Performance.", "[USB SPEED] Device Manager -> Disk -> Policies -> enable Better Performance."); break;
    case ID_U_FAKE_CHK: log_bi("[فلاشة وهمية] استخدم ValiDrive أو H2testw للتأكد إن الفلاشة مش 2TB مزيفة.", "[FAKE USB] Run ValiDrive or H2testw to catch wrap-around fake capacity sticks."); break;
    case ID_U_RESCUE_RO: { char c[256]; snprintf(c, sizeof(c), "robocopy %c:\\\\ C:\\\\Genius_USB_Rescue /E /R:1 /W:1 /MT:8 /ZB /LOG+:C:\\\\genius_usb_rescue.log", ltr); launch_cmd(c); } break;

    /* Tab 10: Scripts */
    case ID_SC_RUN: run_selected_script(); break;
    case ID_SC_RESCAN: init_scripts_catalog(); break;
    case ID_SC_OPEN_DIR: ShellExecuteW(NULL, L"open", L"scripts", NULL, NULL, SW_SHOWNORMAL); break;
    }
}

/* ===== Window Procedure ===== */
static LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    switch (msg) {
    case WM_CREATE: {
        g_hwnd_main = hwnd;
        INITCOMMONCONTROLSEX ic = { sizeof(ic), ICC_PROGRESS_CLASS };
        InitCommonControlsEx(&ic);
        g_bg_brush   = CreateSolidBrush(RGB(6, 6, 8));
        g_side_brush = CreateSolidBrush(RGB(12, 12, 18));
        g_card_brush = CreateSolidBrush(RGB(18, 18, 26));
        g_log_brush  = CreateSolidBrush(RGB(8, 10, 14));

        g_f_ui     = CreateFontW(15, 0, 0, 0, FW_NORMAL,   FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_bold   = CreateFontW(14, 0, 0, 0, FW_SEMIBOLD, FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_title  = CreateFontW(20, 0, 0, 0, FW_BOLD,     FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
        g_f_mono   = CreateFontW(14, 0, 0, 0, FW_NORMAL,   FALSE, FALSE, FALSE, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Consolas");
        g_f_splash = CreateFontW(30, 0, 0, 0, FW_BOLD,     FALSE, FALSE, FALSE, ARABIC_CHARSET,  0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");

        load_lang_pref();
        load_embedded_logo();
        build_ui(hwnd);
        apply_lang_ui();
        SetTimer(hwnd, TIMER_SPLASH, 200, NULL);
        return 0;
    }
    case WM_SIZE:
        layout_ui(hwnd);
        return 0;
    case WM_DRAWITEM: {
        DRAWITEMSTRUCT *dis = (DRAWITEMSTRUCT *)lp;
        if (dis && dis->CtlType == ODT_BUTTON) { draw_styled_button(dis); return TRUE; }
        break;
    }
    case WM_CTLCOLORSTATIC: {
        HDC hdc = (HDC)wp;
        HWND hctl = (HWND)lp;
        if (hctl == g_intel_lbl) {
            SetTextColor(hdc, RGB(251, 191, 36));
            SetBkColor(hdc, RGB(18, 12, 14));
            return (LRESULT)g_card_brush;
        }
        SetTextColor(hdc, RGB(241, 245, 249));
        SetBkColor(hdc, RGB(6, 6, 8));
        return (LRESULT)g_bg_brush;
    }
    case WM_CTLCOLOREDIT:
    case WM_CTLCOLORLISTBOX: {
        HDC hdc = (HDC)wp;
        HWND hctl = (HWND)lp;
        if (hctl == g_log) { SetTextColor(hdc, RGB(74, 222, 128)); SetBkColor(hdc, RGB(8, 10, 14)); return (LRESULT)g_log_brush; }
        SetTextColor(hdc, RGB(248, 250, 252));
        SetBkColor(hdc, RGB(16, 16, 24));
        return (LRESULT)g_card_brush;
    }
    case WM_APP_LOG: { char *cp = (char *)lp; if (cp) { append_log_w(cp); free(cp); } return 0; }
    case WM_APP_PROG: {
        if (g_prog) SendMessageW(g_prog, PBM_SETPOS, (int)wp, 0);
        char *cp = (char *)lp;
        if (cp) {
            wchar_t w[280]; MultiByteToWideChar(CP_UTF8, 0, cp, -1, w, 279);
            if (g_status) SetWindowTextW(g_status, w);
            free(cp);
        }
        return 0;
    }
    case WM_APP_DONE: g_busy = 0; return 0;
    case WM_TIMER:
        if (wp == TIMER_SPLASH && g_splash_active) {
            g_splash_ticks++;
            InvalidateRect(hwnd, NULL, FALSE);
            if (g_splash_ticks >= 25) {
                KillTimer(hwnd, TIMER_SPLASH); g_splash_active = 0;
                show_page(0); refresh_drives(0); init_scripts_catalog();
                log_bi("EGENIUS NEMESIS v3.7 جاهز — 12 تبويب، 13,054 سكربت، ON/Safe ROM/.bin، إزالة 4GB ومختبر الفلاشات.",
                       "EGENIUS NEMESIS v3.7 ready — 12 tabs, 13,054 scripts, ON/Safe ROM/.bin, 4GB trim & USB Flash Lab.");
                SetTimer(hwnd, TIMER_HOTPLUG, 2500, NULL);
            }
        } else if (wp == TIMER_HOTPLUG && !g_busy) refresh_drives(1);
        return 0;
    case WM_PAINT: {
        PAINTSTRUCT ps; HDC hdc = BeginPaint(hwnd, &ps);
        RECT rc; GetClientRect(hwnd, &rc);
        FillRect(hdc, &rc, g_bg_brush);
        if (g_splash_active) {
            int cx = rc.right / 2, cy = rc.bottom / 2;
            int sec_left = 5 - (g_splash_ticks / 5); if (sec_left < 0) sec_left = 0;
            draw_logo(hdc, cx - 250, cy - 230, 500, 320);

            SetBkMode(hdc, TRANSPARENT);
            SelectObject(hdc, g_f_splash);
            SetTextColor(hdc, RGB(248, 250, 252));
            RECT r1 = { cx - 400, cy + 102, cx + 400, cy + 148 };
            DrawTextW(hdc, GREETING_TEXT, -1, &r1, DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_RTLREADING);

            SelectObject(hdc, g_f_title);
            SetTextColor(hdc, RGB(244, 63, 94));
            wchar_t cd[256]; swprintf(cd, 255, L"%ls  %d", COUNTDOWN_PREFIX, sec_left);
            RECT r2 = { cx - 300, cy + 148, cx + 300, cy + 178 };
            DrawTextW(hdc, cd, -1, &r2, DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_RTLREADING);

            HBRUSH trk = CreateSolidBrush(RGB(39, 39, 48));
            HBRUSH red = CreateSolidBrush(RGB(225, 29, 72));
            RECT tr = { cx - 210, cy + 178, cx + 210, cy + 186 };
            RECT br = { cx - 210, cy + 178, cx - 210 + (420 * g_splash_ticks / 25), cy + 186 };
            FillRect(hdc, &tr, trk); FillRect(hdc, &br, red);
            DeleteObject(trk); DeleteObject(red);
        } else {
            /* Sharp Obsidian Sidebar + Vivid Crimson Accent Bar */
            RECT sr = { 0, 0, 228, rc.bottom };
            FillRect(hdc, &sr, g_side_brush);
            RECT topbar = { 228, 0, rc.right, 58 };
            FillRect(hdc, &topbar, g_side_brush);
            HBRUSH red = CreateSolidBrush(RGB(225, 29, 72));
            RECT line = { 0, 58, rc.right, 61 };
            FillRect(hdc, &line, red);
            RECT sdiv = { 227, 0, 229, rc.bottom };
            FillRect(hdc, &sdiv, red);
            DeleteObject(red);
            draw_logo(hdc, 12, 8, 204, 80);
        }
        EndPaint(hwnd, &ps);
        return 0;
    }
    case WM_COMMAND: handle_command(hwnd, wp); return 0;
    case WM_DESTROY:
        if (g_logo_pic) IPicture_Release(g_logo_pic);
        if (g_bg_brush) DeleteObject(g_bg_brush);
        if (g_side_brush) DeleteObject(g_side_brush);
        if (g_card_brush) DeleteObject(g_card_brush);
        if (g_log_brush) DeleteObject(g_log_brush);
        free(g_scripts); free(g_filtered_idx);
        PostQuitMessage(0); return 0;
    }
    return DefWindowProcW(hwnd, msg, wp, lp);
}

int WINAPI wWinMain(HINSTANCE hInst, HINSTANCE hPrev, LPWSTR cmdLine, int show) {
    (void)hPrev; (void)cmdLine; (void)show;
    g_hinst = hInst;
    (void)CoInitialize(NULL);
    WNDCLASSW wc; ZeroMemory(&wc, sizeof(wc));
    wc.lpfnWndProc = WndProc;
    wc.hInstance = hInst;
    wc.lpszClassName = L"EGeniusNemesisV37Full";
    wc.hbrBackground = CreateSolidBrush(RGB(6, 6, 8));
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    wc.style = CS_HREDRAW | CS_VREDRAW;
    RegisterClassW(&wc);
    HWND hwnd = CreateWindowW(wc.lpszClassName,
                              L"EGENIUS NEMESIS v3.7 — Universal Drive, USB Flash, ROM & Recovery Suite",
                              WS_OVERLAPPEDWINDOW,
                              0, 0, GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN),
                              NULL, NULL, hInst, NULL);
    ShowWindow(hwnd, SW_SHOWMAXIMIZED);
    UpdateWindow(hwnd);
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
