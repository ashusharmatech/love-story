# Use nginx alpine for a lightweight web server
FROM nginx:alpine

# Copy all website files to nginx html directory
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY advanced-features.css /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY particles.js /usr/share/nginx/html/
COPY music-player.js /usr/share/nginx/html/
COPY confetti-effects.js /usr/share/nginx/html/
COPY journey-charts.js /usr/share/nginx/html/
COPY lightbox.js /usr/share/nginx/html/
COPY scroll-counters.js /usr/share/nginx/html/
COPY theme-toggle.js /usr/share/nginx/html/
COPY timeline.js /usr/share/nginx/html/
COPY photo-gallery.js /usr/share/nginx/html/
COPY photo-manifest.js /usr/share/nginx/html/
COPY photos/. /usr/share/nginx/html/photos/

# Expose port 80
EXPOSE 80

# Copy entrypoint script and make executable
COPY docker-entrypoint.sh /
RUN chmod +x /docker-entrypoint.sh

# Set entrypoint
ENTRYPOINT ["/docker-entrypoint.sh"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
