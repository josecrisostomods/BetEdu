set PATH=C:\Program Files\nodejs;%PATH%
call "C:\Program Files\nodejs\npm.cmd" create vite@latest frontend -- --template react
cd frontend
call "C:\Program Files\nodejs\npm.cmd" install
call "C:\Program Files\nodejs\npm.cmd" install bootstrap
