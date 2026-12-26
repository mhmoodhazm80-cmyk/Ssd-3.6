# جينس SSD & Battery Lab v3.6 — 8054 سكربت + لغة عربي/إنجليزي + تصليح الفيرموير الذكي + تقطيع جيجات + بطاريات + استرجاع 28+

جينس يرحب بك

إصدار **v3.6.0** بلغة **C** مع واجهة أصلية **أسود × أحمر** وشعار جينس المدمج، يضم:
- **تبديل اللغة (عربي / English)** في الويب وواجهة GTK3 الأصلية (RTL ↔ LTR) مع حفظ التفضيل تلقائياً.
- **8054 سكربت حقيقي** (**80 عائلة × 100 سكربت + 54 أساسي**): تشمل أعطال الفورمات والبطء، وضع السفتي مود/ROM وقفلة البوردة، ومقارنة SMART/FW.
- **تصليح ملفات الفيرموير الذكي** (ملف سليم + ملف تالف → ملف `.bin` مُصلَح مع SHA-256 وخريطة قطاعات).
- **سحب وزرع فيرموير أقوى** (8 أوضاع جسر USB، NVMe logs `1..6`، `--fwdownload-segmented`، تأكيد مزدوج).
- **سحب SMART كامل (`.txt` + `.json` + `.csv` + تقييم صحة تلقائي)**.
- **تقطيع عدد جيجات محدد (Cut Exact GB)** مع إمكانية ترحيل بداية البارتشن (Skip Front Bad Sectors).
- **مختبر بطاريات مطوّر**: قارئ SMBus `0x0B` كامل، حد شحن 80%، معايرة، وتقرير HTML.
- **محرك استرجاع 28+ صيغة** (تسامح `EIO` أعلى حتى 200، تخطي الكتل الصفرية، وسلسلة `ntfsundelete → foremost → scalpel → photorec`).
- **استوديو استرجاع بيانات مستقل كلياً (`sudo genius-ssd-lab --recovery`)** بوضع READ-ONLY 100%.
- **فحص وإعادة ضبط ATA Security الشرعية** (كشف Locked/Frozen، Unfreeze عبر `rtcwake`، Secure Erase بكلمة سر المالك/NULL، PSID Revert، وNVMe Sanitize).
- **توافق المعالجات القديمة** مثل `AMD A4-4300M` (`ubuntu-22.04` + `-march=x86-64 -mno-avx -mno-avx2`).

## البناء السريع على Kali / Ubuntu / HorusOS
```bash
sudo apt update && sudo apt install -y build-essential gcc libgtk-3-dev pkg-config dpkg-dev binutils unzip smartmontools hdparm nvme-cli gdisk parted ntfs-3g gddrescue testdisk foremost sg3-utils i2c-tools upower python3 gcc-mingw-w64-x86-64 make
chmod +x build_deb.sh scripts/*.sh
find scripts/matrix -name "*.sh" -exec chmod +x {} + 2>/dev/null || true
./build_deb.sh && make win
sudo apt install --reinstall -y ./genius-ssd-lab_3.6.0_amd64.deb
sudo genius-ssd-lab
# أو افتح استوديو استرجاع البيانات المستقل مباشرة:
sudo genius-ssd-lab --recovery
```
