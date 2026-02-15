# Deploying to GitHub: https://github.com/Warthog06/ai-task

Since Git is not installed on your system, here are **three easy ways** to upload your code to GitHub:

---

## ✅ Option 1: GitHub Desktop (Recommended - Easiest)

### Step 1: Install GitHub Desktop
1. Download from: https://desktop.github.com/
2. Install and sign in with your GitHub account

### Step 2: Clone Your Repository
1. Open GitHub Desktop
2. Click **File** → **Clone Repository**
3. Enter: `Warthog06/ai-task`
4. Choose a location to clone (e.g., `C:\Users\zacch_8rb6h3n\Documents\ai-task-clone`)
5. Click **Clone**

### Step 3: Copy Your Files
1. Copy all files from `C:\Users\zacch_8rb6h3n\Documents\AntiG\` to the cloned folder
2. Copy these files:
   - `index.html`
   - `README.md`
   - `.gitignore`
   - `.github\workflows\deploy.yml`

### Step 4: Commit and Push
1. GitHub Desktop will show all changes
2. In the bottom left, enter commit message: `Add AI Goal Planner application`
3. Click **Commit to main**
4. Click **Push origin** (top right)

✅ **Done!** Your code is now on GitHub.

---

## Option 2: Upload via GitHub Web Interface

### Step 1: Go to Your Repository
1. Visit: https://github.com/Warthog06/ai-task
2. Click **Add file** → **Upload files**

### Step 2: Upload Files
1. Drag and drop these files from `C:\Users\zacch_8rb6h3n\Documents\AntiG\`:
   - `index.html`
   - `README.md`
   - `.gitignore`

2. For the `.github/workflows/deploy.yml` file:
   - Click **Create new file**
   - Name it: `.github/workflows/deploy.yml`
   - Copy and paste the contents from your local file

### Step 3: Commit
1. Scroll down
2. Enter commit message: `Add AI Goal Planner application`
3. Click **Commit changes**

✅ **Done!** Your code is now on GitHub.

---

## Option 3: Install Git and Use Command Line

### Step 1: Install Git
1. Download from: https://git-scm.com/download/win
2. Run installer (use default settings)
3. Restart your terminal/PowerShell

### Step 2: Configure Git
```powershell
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

### Step 3: Initialize and Push
```powershell
cd C:\Users\zacch_8rb6h3n\Documents\AntiG
git init
git add .
git commit -m "Add AI Goal Planner application"
git remote add origin https://github.com/Warthog06/ai-task.git
git branch -M main
git push -u origin main
```

---

## After Uploading: Enable GitHub Pages

1. Go to: https://github.com/Warthog06/ai-task/settings/pages
2. Under **Build and deployment**:
   - **Source**: Deploy from a branch
   - **Branch**: `main`
   - **Folder**: `/ (root)`
3. Click **Save**
4. Wait 1-2 minutes
5. Your site will be live at: **https://warthog06.github.io/ai-task/**

---

## Files to Upload

Make sure you upload these files from `C:\Users\zacch_8rb6h3n\Documents\AntiG\`:

- ✅ `index.html` - Main application
- ✅ `README.md` - Documentation
- ✅ `.gitignore` - Git configuration
- ✅ `.github/workflows/deploy.yml` - GitHub Actions workflow

**Note**: You can skip uploading `goal-planner-enhanced.jsx` (the original React file) since we converted it to `index.html`.

---

## Troubleshooting

### "Repository already has files"
If the repository already has files, you can either:
- Delete them first, then upload new files
- Or use GitHub Desktop to merge changes

### "Can't see .gitignore or .github folder"
These are hidden files/folders. In File Explorer:
1. Click **View** tab
2. Check **Hidden items**

### "GitHub Pages not working"
- Wait 2-3 minutes after enabling Pages
- Check the **Actions** tab for deployment status
- Verify `index.html` is in the root directory

---

## Quick Start (Recommended)

**I recommend Option 1 (GitHub Desktop)** - it's the easiest and most reliable method for future updates.

1. Download GitHub Desktop: https://desktop.github.com/
2. Clone `Warthog06/ai-task`
3. Copy your 4 files to the cloned folder
4. Commit and push

That's it! 🚀
