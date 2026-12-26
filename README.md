# جينس SSD, USB Flash & Battery Lab v3.7 — 13054 سكربت + شاشة كاملة + خريطة تعلم + عربي/إنجليزي

جينس يرحب بك

إصدار **v3.7.0** بلغة **C** بتطابق كامل **100%** بين **Windows (.exe)** و **Kali/Ubuntu/HorusOS (.deb)** (12 تبويباً + شاشة كاملة + لغة عربية/إنجليزية كاملة + شعار جينس المدمج):
- **13054 سكربت حقيقي** (**80 عائلة × 100 + 50 عائلة إضافية × 100 + 54 أساسي**): تغطي إعادة الكتابة الكاملة، سحب `.bin` و **Full ROM** بوضع ON ثم Safe، إصلاح الفلاشات USB، التقسيم العنيد، وفحص وإعادة ضبط أمان ATA الشرعية.
- **سحب `.bin` و Full ROM (ON Mode → Safe Mode)**: يحاول الوضع العادي أولاً، ولو مقفول أو فاضي يوجّهك لقفلة البوردة (Safe/ROM Mode)، مع **زرع Full ROM** والتحقق بـ `SHA-256`.
- **إعادة كتابة كاملة للهارد (0x00)** + **فورمات كامل مع اقتطاع 4 جيجا** (من النهاية أو البداية) لإحياء الهاردات والفلاشات العنيدة.
- **مختبر الفلاشات (USB Flash Lab)**: كشف `VID:PID`، فك حماية الكتابة، إصلاح `RAW`، فورمات `FAT32/exFAT/NTFS`، إزالة 4GB، فحص السعة الوهمية، واسترجاع آمن `READ-ONLY`.
- **شجرة تعلّم تفاعلية (Learn Tree)** آخر قسم بالأسفل: اضغط على أي زرار لتعرف بيعمل إيه وإمتى تشغّله ونصيحة معلم.
- **قاعدة تحليل ذكية بالخلفية**: تحلل نوع الهارد/الفلاشة والكنترولر وتقترح أنسب وضع وسكربت.
- **استوديو استرجاع البيانات المستقل (`sudo genius-ssd-lab --recovery`)** بوضع READ-ONLY 100%.
- **فحص وإعادة ضبط ATA Security الشرعية** (كشف Locked/Frozen، Unfreeze، Secure Erase بكلمة سر المالك/NULL، PSID Revert، وNVMe Sanitize).
- **توافق المعالجات القديمة** مثل `AMD A4-4300M` (`ubuntu-22.04` + `-march=x86-64 -mno-avx -mno-avx2`).

## البناء السريع على Kali / Ubuntu / HorusOS
```bash
sudo apt update && sudo apt install -y build-essential gcc libgtk-3-dev pkg-config dpkg-dev binutils unzip smartmontools hdparm nvme-cli gdisk parted ntfs-3g gddrescue testdisk foremost sg3-utils i2c-tools upower python3 gcc-mingw-w64-x86-64 make
chmod +x build_deb.sh scripts/*.sh
find scripts/matrix scripts/extra5000 -name "*.sh" -exec chmod +x {} + 2>/dev/null || true
./build_deb.sh && make win
sudo apt install --reinstall -y ./genius-ssd-lab_3.7.0_amd64.deb
sudo genius-ssd-lab
# أو افتح استوديو استرجاع البيانات المستقل مباشرة:
sudo genius-ssd-lab --recovery
```
