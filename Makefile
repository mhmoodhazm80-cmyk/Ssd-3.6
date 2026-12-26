CC ?= gcc
CFLAGS ?= -O2 -Wall -march=x86-64 -mtune=generic

linux:
	$(CC) $(CFLAGS) -mno-avx -mno-avx2 -mno-fma -mno-bmi -mno-bmi2 -Wa,-mx86-used-note=no \
	  core/genius_core.c core/genius_recovery.c gui/linux_gtk.c \
	  $$(pkg-config --cflags --libs gtk+-3.0) -lpthread -o genius-ssd-lab

deb:
	chmod +x build_deb.sh && ./build_deb.sh

win:
	x86_64-w64-mingw32-windres assets/genius.rc -O coff -o genius_res.o
	x86_64-w64-mingw32-gcc $(CFLAGS) -municode -DUNICODE -D_UNICODE -D_WIN32_WINNT=0x0601 \
	  core/genius_core.c core/genius_recovery.c gui/windows_gui.c genius_res.o \
	  -o GeniusSSDLab-v3.7-Windows-x64.exe -lgdi32 -lcomctl32 -lcomdlg32 -lole32 -loleaut32 -luuid -lrpcrt4 -lshell32 -mwindows

clean:
	rm -rf genius-ssd-lab GeniusSSDLab-v3.7-Windows-x64.exe genius_res.o build_pkg *.deb
