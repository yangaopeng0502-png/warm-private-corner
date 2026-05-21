@echo off
cd /d "%~dp0"
"C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" local-preview-server.mjs --port=8096
