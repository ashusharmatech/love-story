$htmlPath = "d:\workspace\story\index.html"
$content = Get-Content $htmlPath -Raw

$oldScripts = @"
    <script src="particles.js"></script>
    <script src="script.js"></script>
"@

$newScripts = @"
    <script src="particles.js"></script>
    <script src="script.js"></script>
    <script src="music-player.js"></script>
    <script src="timeline.js"></script>
    <script src="lightbox.js"></script>
    <script src="confetti-effects.js"></script>
    <script src="theme-toggle.js"></script>
    <script src="scroll-counters.js"></script>
    <script src="journey-charts.js"></script>
"@

$content = $content -replace [regex]::Escape($oldScripts), $newScripts
Set-Content $htmlPath -Value $content -NoNewline

Write-Host "✅ HTML updated successfully!"
Write-Host "Added 7 new JavaScript modules"
Write-Host "Please refresh your browser (Ctrl+F5)"
