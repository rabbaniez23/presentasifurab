@echo off
cd /d "D:\KULIAH\SEMESTER 4\CLOUD\presentasibackup"
echo [1/3] Menambahkan perubahan ke Git...
git add .
echo [2/3] Melakukan commit...
git commit -m "feat: make active users count dynamic and fix kafka memory limit"
echo [3/3] Mengunggah (push) ke branch ninis-cantik...
git push origin ninis-cantik
echo ===================================================
echo [SUKSES] Perubahan berhasil di-push ke GitHub!
echo ===================================================
pause
