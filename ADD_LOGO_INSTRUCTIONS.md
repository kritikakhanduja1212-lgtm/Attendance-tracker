# 🎨 How to Add Banasthali Logo to Home Page

## ✅ What I Did:

1. ✅ Created `assets/` folder in your project
2. ✅ Updated `home.html` to display the logo
3. ✅ Added styling for the logo (circular, floating animation)
4. ✅ Made it responsive for mobile devices

---

## 📁 Where to Place the Logo:

### Step 1: Save Your Logo Image
1. Right-click on the Banasthali logo image you have
2. Click **"Save Image As..."**
3. Save it with the name: **`banasthali-logo.png`**

### Step 2: Place in Assets Folder
1. Open your project folder: `C:\Users\kriti\OneDrive\Desktop\Attendance-tracker\`
2. Open the **`assets`** folder
3. **Paste** or **Move** the logo file here
4. Make sure the file name is exactly: **`banasthali-logo.png`**

---

## 📂 File Structure:

```
Attendance-tracker/
├── assets/
│   └── banasthali-logo.png  ← Place your logo here
├── home.html
├── index.html
└── ...
```

---

## 🎨 How It Will Look:

```
┌─────────────────────────────────────────┐
│                                         │
│    [Logo]    Banasthali Attendance     │
│              Banasthali Vidyapith      │
│                                         │
│   Modern Student Management System     │
│                                         │
└─────────────────────────────────────────┘
```

The logo will:
- ✅ Appear in a **circular frame** with white background
- ✅ Have a **floating animation** (moves up and down)
- ✅ Be positioned **next to** the title "Banasthali Attendance"
- ✅ Have a **shadow effect** for depth
- ✅ Be **responsive** on mobile devices

---

## 🖼️ Logo Specifications:

### Recommended:
- **Format**: PNG (with transparent background) or JPG
- **Size**: 500x500 pixels or larger
- **Name**: `banasthali-logo.png`
- **Location**: `assets/` folder

### Supported Formats:
- PNG (best - supports transparency)
- JPG/JPEG (good)
- SVG (excellent - scalable)

---

## 🚀 Quick Steps:

### Option 1: Using File Explorer
1. Open File Explorer
2. Navigate to: `C:\Users\kriti\OneDrive\Desktop\Attendance-tracker\assets\`
3. Copy your logo image here
4. Rename to: `banasthali-logo.png`
5. Refresh browser

### Option 2: Using VS Code
1. In VS Code, find the `assets` folder in the file explorer
2. Right-click on `assets` folder
3. Click "Reveal in File Explorer"
4. Paste your logo image
5. Rename to: `banasthali-logo.png`
6. Refresh browser

---

## 🔄 If Logo Doesn't Show:

### Check 1: File Name
Make sure the file is named exactly: `banasthali-logo.png`
- ✅ Correct: `banasthali-logo.png`
- ❌ Wrong: `banasthali logo.png` (space)
- ❌ Wrong: `Banasthali-Logo.png` (capital letters)
- ❌ Wrong: `logo.png` (wrong name)

### Check 2: File Location
File should be in: `assets/banasthali-logo.png`
```
Attendance-tracker/
└── assets/
    └── banasthali-logo.png  ← Here!
```

### Check 3: File Format
- PNG or JPG format
- Not a Word document or PDF
- Actual image file

### Check 4: Browser Cache
- Press `Ctrl + F5` to hard refresh
- Or clear browser cache

---

## 🎨 Logo Styling Details:

The logo has these CSS styles:
```css
- Size: 120px × 120px
- Shape: Circular (border-radius: 50%)
- Background: White
- Padding: 10px
- Shadow: 0 10px 40px rgba(0, 0, 0, 0.3)
- Animation: Floating effect (moves up/down)
```

---

## 📱 Mobile Responsive:

On mobile devices:
- Logo size: 100px × 100px
- Stacks vertically above title
- Maintains circular shape
- Animation continues

---

## 🔧 Alternative: Use Different Image Name

If you want to use a different file name, edit `home.html`:

Find this line (around line 200):
```html
<img src="assets/banasthali-logo.png" alt="Banasthali Vidyapith Logo" class="banasthali-logo">
```

Change `banasthali-logo.png` to your file name:
```html
<img src="assets/your-logo-name.png" alt="Banasthali Vidyapith Logo" class="banasthali-logo">
```

---

## ✨ What Changed in home.html:

### Before:
```html
<h1 class="home-title">📚 Attendance Tracker</h1>
<p class="home-subtitle">Modern Student Management System</p>
```

### After:
```html
<div class="logo-container">
    <img src="assets/banasthali-logo.png" alt="Banasthali Vidyapith Logo" class="banasthali-logo">
    <div class="title-section">
        <h1 class="home-title">Banasthali Attendance</h1>
        <p class="home-subtitle">Banasthali Vidyapith</p>
    </div>
</div>
```

---

## 🎯 Summary:

1. ✅ Save logo as `banasthali-logo.png`
2. ✅ Place in `assets/` folder
3. ✅ Refresh browser
4. ✅ Logo appears with floating animation!

---

## 📞 Need Help?

If logo doesn't appear:
1. Check file name is exactly: `banasthali-logo.png`
2. Check file is in `assets/` folder
3. Check file is an image (PNG/JPG)
4. Press `Ctrl + F5` to refresh browser
5. Check browser console (F12) for errors

---

**Your home page is ready! Just add the logo image and refresh! 🎉**
