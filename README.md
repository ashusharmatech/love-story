# Love Story Website 💕

A beautiful, animated website celebrating our 16-year journey together - from strangers to forever.

## Features

- ✨ Smooth scroll animations
- 🎨 Soft pastel color palette
- 📸 Photo containers for each chapter
- 📱 Fully responsive design
- 🎭 Glassmorphism effects
- 💫 Floating particle animations
- 🎯 Interactive navigation

## Running Locally

### Using npm/npx
```bash
npx -y serve . -p 5000
```

Then open http://localhost:5000

### Using Docker

Build the image:
```bash
docker build -t love-story .
```

Run the container:
```bash
docker run -d -p 8080:80 love-story
```

Then open http://localhost:8080

## Deployment

### Docker Hub

The website is automatically built and pushed to Docker Hub on every commit to main/master branch.

Pull and run the latest image:
```bash
docker pull <your-dockerhub-username>/love-story:latest
docker run -d -p 8080:80 <your-dockerhub-username>/love-story:latest
```

### GitHub Actions Setup

To enable automatic Docker builds:

1. Go to your GitHub repository settings
2. Navigate to **Secrets and variables** → **Actions**
3. Add the following secrets:
   - `DOCKERHUB_USERNAME`: Your Docker Hub username
   - `DOCKERHUB_TOKEN`: Your Docker Hub access token (create one at https://hub.docker.com/settings/security)

## Adding Photos

Replace the photo placeholders in `index.html`:

```html
<!-- Replace: -->
<div class="chapter-photo">
    <div class="chapter-photo-placeholder">Add your photo here</div>
</div>

<!-- With: -->
<div class="chapter-photo">
    <img src="your-photo.jpg" alt="Chapter description">
</div>
```

## Project Structure

```
.
├── index.html          # Main HTML structure
├── style.css           # Styles with soft colors
├── script.js           # Interactive functionality
├── particles.js        # Particle animation system
├── Dockerfile          # Docker configuration
└── .github/
    └── workflows/
        └── docker-build.yml  # CI/CD pipeline
```

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Fonts**: Google Fonts (Playfair Display, Poppins)
- **Deployment**: Docker + Nginx
- **CI/CD**: GitHub Actions

## License

This is a personal project celebrating our love story. Feel free to use it as inspiration for your own! ❤️
