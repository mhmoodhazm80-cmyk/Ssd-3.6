@echo off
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
