@echo off
echo Compiling Genius SSD & Battery Lab v3.6 (8,054 scripts + FW Repair + Cut GB + 28+ Recovery)...
windres assets/genius.rc -O coff -o genius_res.o
gcc -O2 -Wall -march=x86-64 -mtune=generic -municode -DUNICODE -D_UNICODE -D_WIN32_WINNT=0x0601 ^
  core/genius_core.c core/genius_recovery.c gui/windows_gui.c genius_res.o ^
  -o GeniusSSDLab-v3.6-Windows-x64.exe ^
  -lgdi32 -lcomctl32 -lcomdlg32 -lole32 -loleaut32 -luuid -lrpcrt4 -lshell32 -mwindows
if %errorlevel% neq 0 (
  echo Build failed. Make sure MinGW-w64 gcc & windres are on PATH.
  pause
  exit /b 1
)
echo SUCCESS: GeniusSSDLab-v3.6-Windows-x64.exe
pause
