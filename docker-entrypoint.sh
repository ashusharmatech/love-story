#!/bin/sh
set -e

PHOTOS_DIR="/usr/share/nginx/html/photos"
MANIFEST_FILE="/usr/share/nginx/html/photo-manifest.js"

echo "Generating photo-manifest.js from $PHOTOS_DIR..."

# Start the JS file
echo "const PHOTO_MANIFEST = {" > "$MANIFEST_FILE"

# Iterate over chapter directories
for chapter_path in "$PHOTOS_DIR"/*; do
    if [ -d "$chapter_path" ]; then
        chapter_name=$(basename "$chapter_path")
        # echo "Processing chapter: $chapter_name"
        
        # Start array for this chapter
        echo "    '$chapter_name': [" >> "$MANIFEST_FILE"
        
        # Find images, sort them
        # We output each formatted line to a temp file to easily handle commas
        find "$chapter_path" -maxdepth 1 -type f \( -name "*.jpg" -o -name "*.png" -o -name "*.jpeg" -o -name "*.JPG" \) ! -name "cover.jpg" | sort | while read -r photo; do
            # Create relative path: "photos/chapter-X/img.jpg"
            # remove prefix /usr/share/nginx/html/
            rel_path=$(echo "$photo" | sed 's|^/usr/share/nginx/html/||')
            echo "        '$rel_path'"
        done > /tmp/chapter_photos

        # Append comma to all lines except the last one, then append to manifest
        sed '$!s/$/,/' /tmp/chapter_photos >> "$MANIFEST_FILE"
        
        # Close array
        echo "    ]," >> "$MANIFEST_FILE"
    fi
done

# End the JS file
echo "};" >> "$MANIFEST_FILE"

echo "Manifest generation complete."

exec "$@"
