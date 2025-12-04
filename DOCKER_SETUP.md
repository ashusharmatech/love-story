# Docker & GitHub Actions Setup Guide

## Quick Start

Your love story website is now containerized and ready for deployment! 🚀

## What's Been Created

1. **Dockerfile** - Uses nginx:alpine for lightweight deployment
2. **.dockerignore** - Excludes unnecessary files from the image
3. **GitHub Actions Workflow** - Automatically builds and pushes to Docker Hub
4. **README.md** - Complete documentation

## Local Docker Testing

### Build the Image
```bash
docker build -t love-story .
```
✅ **Status**: Successfully built!

### Run the Container
```bash
docker run -d -p 8080:80 --name love-story-app love-story
```

### Access the Website
Open your browser to: **http://localhost:8080**

### Stop the Container
```bash
docker stop love-story-app
docker rm love-story-app
```

## GitHub Actions Setup

### Step 1: Create Docker Hub Account
If you don't have one, sign up at https://hub.docker.com

### Step 2: Create Access Token
1. Go to https://hub.docker.com/settings/security
2. Click **New Access Token**
3. Name it: `github-actions`
4. Copy the token (you won't see it again!)

### Step 3: Configure GitHub Secrets
1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add these two secrets:

   **Secret 1:**
   - Name: `DOCKERHUB_USERNAME`
   - Value: Your Docker Hub username

   **Secret 2:**
   - Name: `DOCKERHUB_TOKEN`
   - Value: The access token you created

### Step 4: Push to GitHub
```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Add love story website with Docker support"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push to main branch
git push -u origin main
```

### Step 5: Watch the Magic! ✨
- GitHub Actions will automatically trigger
- Your Docker image will be built
- It will be pushed to Docker Hub
- You can see the progress in the **Actions** tab of your repository

## Deployment Options

### Option 1: Docker Hub
Once pushed, anyone can run your website:
```bash
docker pull YOUR_DOCKERHUB_USERNAME/love-story:latest
docker run -d -p 8080:80 YOUR_DOCKERHUB_USERNAME/love-story:latest
```

### Option 2: Cloud Platforms

#### Google Cloud Run
```bash
gcloud run deploy love-story \
  --image YOUR_DOCKERHUB_USERNAME/love-story:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

#### AWS ECS/Fargate
Use the Docker image: `YOUR_DOCKERHUB_USERNAME/love-story:latest`

#### Azure Container Instances
```bash
az container create \
  --resource-group myResourceGroup \
  --name love-story \
  --image YOUR_DOCKERHUB_USERNAME/love-story:latest \
  --dns-name-label love-story \
  --ports 80
```

#### DigitalOcean App Platform
1. Create new app
2. Select Docker Hub
3. Enter image: `YOUR_DOCKERHUB_USERNAME/love-story:latest`
4. Deploy!

## Workflow Triggers

The GitHub Action runs on:
- ✅ Push to `main` or `master` branch
- ✅ Pull requests to `main` or `master`
- ✅ Manual trigger (workflow_dispatch)

## Docker Image Tags

The workflow creates multiple tags:
- `latest` - Always the latest from main branch
- `main` - Latest from main branch
- `sha-<commit>` - Specific commit
- Version tags (if you use semantic versioning)

## Troubleshooting

### Build Fails
- Check that all files (index.html, style.css, script.js, particles.js) exist
- Verify Dockerfile syntax

### GitHub Action Fails
- Verify Docker Hub secrets are set correctly
- Check the Actions tab for detailed error logs
- Ensure your Docker Hub username is correct

### Container Won't Start
```bash
# Check logs
docker logs love-story-app

# Check if port 8080 is already in use
# Try a different port:
docker run -d -p 9000:80 love-story
```

## File Structure

```
d:/workspace/story/
├── index.html              # Website HTML
├── style.css               # Styles
├── script.js               # JavaScript
├── particles.js            # Particle animations
├── Dockerfile              # Docker configuration
├── .dockerignore           # Docker ignore rules
├── README.md               # Documentation
└── .github/
    └── workflows/
        └── docker-build.yml  # CI/CD pipeline
```

## Next Steps

1. ✅ Docker image built successfully
2. ⏳ Push code to GitHub
3. ⏳ Configure Docker Hub secrets
4. ⏳ Watch automatic deployment
5. ⏳ Share your love story with the world! 💕

## Support

If you encounter any issues:
1. Check the GitHub Actions logs
2. Verify Docker is running locally
3. Ensure all secrets are configured correctly

Happy deploying! 🎉
