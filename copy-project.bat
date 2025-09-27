@echo off
echo 正在将"bs cloud"项目文件复制到"miniprogram-8"项目...

:: 复制页面文件
xcopy /E /I /Y "C:\Users\12963\Desktop\bs cloud\pages" "C:\Users\12963\WeChatProjects\miniprogram-8\miniprogram\pages"

:: 复制组件文件
xcopy /E /I /Y "C:\Users\12963\Desktop\bs cloud\components" "C:\Users\12963\WeChatProjects\miniprogram-8\miniprogram\components"

:: 复制工具类文件
xcopy /E /I /Y "C:\Users\12963\Desktop\bs cloud\utils" "C:\Users\12963\WeChatProjects\miniprogram-8\miniprogram\utils"

:: 复制图片文件
xcopy /E /I /Y "C:\Users\12963\Desktop\bs cloud\images" "C:\Users\12963\WeChatProjects\miniprogram-8\miniprogram\images"

:: 复制云函数
xcopy /E /I /Y "C:\Users\12963\Desktop\bs cloud\cloudfunctions" "C:\Users\12963\WeChatProjects\miniprogram-8\cloudfunctions"

:: 复制站点地图文件
xcopy /Y "C:\Users\12963\Desktop\bs cloud\sitemap.json" "C:\Users\12963\WeChatProjects\miniprogram-8\miniprogram\"

echo 复制完成！请检查文件是否已正确复制。
pause 