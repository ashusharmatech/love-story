# Script to generate photo-manifest.js
$photosDir = "d:\workspace\story\photos"
$outputFile = "d:\workspace\story\photo-manifest.js"

$manifest = @{}

# Get all chapter directories
$chapters = Get-ChildItem -Path $photosDir -Directory

foreach ($chapter in $chapters) {
    $chapterName = $chapter.Name
    # Get all jpg/png files, excluding cover.jpg
    $photos = Get-ChildItem -Path $chapter.FullName -Include *.jpg, *.png, *.jpeg -Recurse | Where-Object { $_.Name -ne "cover.jpg" }
    
    if ($photos) {
        $photoList = @()
        foreach ($photo in $photos) {
            # Create relative path
            $relativePath = "photos/$chapterName/" + $photo.Name
            $photoList += "'$relativePath'"
        }
        
        # Join with commas
        $jsArray = "[ " + ($photoList -join ", ") + " ]"
        $manifest[$chapterName] = $jsArray
    }
}

# Construct the JS file content
$jsContent = "const PHOTO_MANIFEST = {`n"
foreach ($key in $manifest.Keys) {
    $jsContent += "    '$key': " + $manifest[$key] + ",`n"
}
$jsContent += "};`n"

# Write to file
Set-Content -Path $outputFile -Value $jsContent
Write-Host "Manifest generated at $outputFile"
