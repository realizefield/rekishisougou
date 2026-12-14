@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === 音声づくり（VOICEVOX 四国めたん）===
echo 先にVOICEVOXを起動しておいてください。
where node >nul 2>nul || (echo Node.js が見つかりません。 winget install OpenJS.NodeJS.LTS を実行してください。 & pause & exit /b)
where ffmpeg >nul 2>nul || (echo ffmpeg が見つかりません。 winget install Gyan.FFmpeg を実行し、このウィンドウを閉じて開き直してください。 & pause & exit /b)
node tools\gen-audio.js
node build.js
echo 完了しました。audio フォルダと h-rekishi-sougou.html を公開してください。
pause
