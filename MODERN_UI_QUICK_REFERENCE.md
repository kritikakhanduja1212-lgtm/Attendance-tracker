# Modern UI/UX Quick Reference Guide

## Overview
The Attendance Tracker system now features a modern, professional design system applied across all dashboards. This guide provides quick reference for using and extending the modern UI.

---

## Design System Files

### Core Files
- **`modern-design-system.css`** - Complete design system with all components and utilities
- **`index-modern.html`** - Modern landing page template
- **`dashboard-student.html`** - Student dashboard (modernized)
- **`dashboard-teacher.html`** - Teacher dashboard (modernized)
- **`dashboard-admin.html`** - Admin dashboard (modernized)
- **`dashboard-parent.html`** - Parent dashboard (modernized)

---

## Color Palette

### Primary Colors
```css
--primary: #667eea;           /* Main brand color */
--primary-dark: #5568d3;      /* Darker shade for hover */
--primary-light: #8b9ef5;     /* Lighter shade */
```

### Status Colors
```css
--success: #10b981;           /* Success/positive */
--warning: #f59e0b;           /* Warning/caution */
--danger: #ef4444;            /* Error/danger */
--info: #3b82f6;              /* Information */
```

### Neutral Colors
```css
--bg-primary: #ffffff;        /* Main background */
--bg-secondary: #f8fafc;      /* Secondary background */
--bg-tertiary: #f1f5f9;       /* Tertiary background */
--text-primary: #0f172a;      /* Main text */
--text-secondary: #475569;    /* Secondary text */
--text-tertiary: #64748b;     /* Tertiary text */
--border-color: #e2e8f0;      /* Border color */
```

---

## Typography

### Font Sizes
```css
--font-size-xs: 0.75rem;      /* 12px */
--font-size-sm: 0.875rem;     /* 14px */
--font-size-base: 1rem;       /* 16px */
--font-size-lg: 1.125rem;     /* 18px */
--font-size-xl: 1.25rem;      /* 20px */
--font-size-2xl: 1.5rem;      /* 24px */
--font-size-3xl: 1.875rem;    /* 30px */
--font-size-4xl: 2.25rem;     /* 36px */
```

### Font Weights
```css
--font-weight-light: 300;
--font-weight-normal: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;
```

---

## Spacing System

```css
--spacing-xs: 0.25rem;        /* 4px */
--spacing-sm: 0.5rem;         /* 8px */
--spacing-md: 1rem;           /* 16px */
--spacing-lg: 1.5rem;         /* 24px */
--spacing-xl: 2rem;           /* 32px */
--spacing-2xl: 3rem;          /* 48px */
```

---

## Components

### Buttons

#### Primary Button
```html
<button class="btn btn-primary">Click Me</button>
```

#### Secondary Button
```html
<button class="btn btn-secondary">Click Me</button>
```

#### Success Button
```html
<button class="btn btn-success">Click Me</button>
```

#### Danger Button
```html
<button class="btn btn-danger">Click Me</button>
```

#### Button Sizes
```html
<button class="btn btn-primary btn-sm">Small</button>
<button class="btn btn-primary">Normal</button>
<button class="btn btn-primary btn-lg">Large</button>
<button class="btn btn-primary btn-block">Full Width</button>
```

### Cards

```html
<div class="card">
    <div class="card-header">
        <h2 class="card-title">Card Title</h2>
    </div>
    <div class="card-body">
        Card content goes here
    </div>
    <div class="card-footer">
        <button class="btn btn-primary">Action</button>
    </div>
</div>
```

### Forms

```html
<div class="form-group">
    <label for="email">Email Address</label>
    <input type="email" id="email" placeholder="your@email.com" required>
</div>

<div class="form-group">
    <label for="role">Select Role</label>
    <select id="role" required>
        <option value="">Choose...</option>
        <option value="student">Student</option>
        <option value="teacher">Teacher</option>
    </select>
</div>

<div class="form-group">
    <label for="message">Message</label>
    <textarea id="message" placeholder="Enter message..." rows="4"></textarea>
</div>
```

### Tables

```html
<table class="table">
    <thead>
        <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>John Doe</td>
            <td>john@example.com</td>
            <td><span class="badge badge-success">Active</span></td>
        </tr>
    </tbody>
</table>
```

### Badges

```html
<span class="badge badge-primary">Primary</span>
<span class="badge badge-success">Success</span>
<span class="badge badge-warning">Warning</span>
<span class="badge badge-danger">Danger</span>
<span class="badge badge-info">Info</span>
```

### Alerts

```html
<div class="alert alert-success">
    <p>Success message here</p>
</div>

<div class="alert alert-warning">
    <p>Warning message here</p>
</div>

<div class="alert alert-danger">
    <p>Error message here</p>
</div>

<div class="alert alert-info">
    <p>Info message here</p>
</div>
```

### Modals

```html
<div class="modal-overlay">
    <div class="modal-content">
        <div class="modal-header">
            <h2 class="modal-title">Modal Title</h2>
        </div>
        <div class="modal-body">
            Modal content goes here
        </div>
        <div class="modal-footer">
            <button class="btn btn-primary">Close</button>
        </div>
    </div>
</div>
```

### Toasts

```html
<div class="toast-container">
    <div class="toast toast-success">
        <p>Success message</p>
    </div>
    <div class="toast toast-error">
        <p>Error message</p>
    </div>
</div>
```

---

## Utility Classes

### Text Alignment
```html
<p class="text-center">Centered text</p>
<p class="text-right">Right aligned text</p>
<p class="text-left">Left aligned text</p>
```

### Text Colors
```html
<p class="text-primary">Primary color text</p>
<p class="text-success">Success color text</p>
<p class="text-danger">Danger color text</p>
<p class="text-muted">Muted text</p>
```

### Margins
```html
<div class="mt-sm">Margin top small</div>
<div class="mt-md">Margin top medium</div>
<div class="mt-lg">Margin top large</div>
<div class="mb-sm">Margin bottom small</div>
```

### Padding
```html
<div class="p-sm">Padding small</div>
<div class="p-md">Padding medium</div>
<div class="p-lg">Padding large</div>
```

### Border Radius
```html
<div class="rounded">Rounded corners</div>
<div class="rounded-lg">Large rounded corners</div>
<div class="rounded-full">Fully rounded</div>
```

### Shadows
```html
<div class="shadow-sm">Small shadow</div>
<div class="shadow-md">Medium shadow</div>
<div class="shadow-lg">Large shadow</div>
```

### Display
```html
<div class="hidden">Hidden element</div>
<div class="visible">Visible element</div>
```

---

## Grid System

### Basic Grid
```html
<div class="grid grid-2">
    <div>Column 1</div>
    <div>Column 2</div>
</div>

<div class="grid grid-3">
    <div>Column 1</div>
    <div>Column 2</div>
    <div>Column 3</div>
</div>

<div class="grid grid-4">
    <div>Column 1</div>
    <div>Column 2</div>
    <div>Column 3</div>
    <div>Column 4</div>
</div>
```

### Flexbox
```html
<div class="flex">
    <div>Item 1</div>
    <div>Item 2</div>
</div>

<div class="flex-center">
    Centered content
</div>

<div class="flex-between">
    <div>Left</div>
    <div>Right</div>
</div>

<div class="flex-col">
    <div>Item 1</div>
    <div>Item 2</div>
</div>
```

### Gaps
```html
<div class="flex gap-sm">Small gap</div>
<div class="flex gap-md">Medium gap</div>
<div class="flex gap-lg">Large gap</div>
```

---

## Animations

### Available Animations
```css
@keyframes fadeIn { /* Fade in animation */ }
@keyframes slideUp { /* Slide up animation */ }
@keyframes slideInRight { /* Slide in from right */ }
@keyframes loading { /* Loading skeleton animation */ }
@keyframes spin { /* Rotation animation */ }
```

### Using Animations
```css
.element {
    animation: fadeIn var(--transition-fast);
}

.element {
    animation: slideUp var(--transition-base);
}

.element {
    animation: spin 0.8s linear infinite;
}
```

---

## Transitions

```css
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
```

---

## Responsive Design

### Breakpoints
```css
/* Mobile: < 480px */
/* Tablet: 480px - 768px */
/* Desktop: > 768px */
```

### Media Queries
```css
@media (max-width: 768px) {
    /* Tablet and mobile styles */
}

@media (max-width: 480px) {
    /* Mobile only styles */
}
```

---

## Best Practices

### 1. Use CSS Variables
```css
/* Good */
color: var(--primary);
padding: var(--spacing-lg);

/* Avoid */
color: #667eea;
padding: 24px;
```

### 2. Use Semantic Classes
```html
<!-- Good -->
<button class="btn btn-primary">Submit</button>

<!-- Avoid -->
<button style="background: #667eea; color: white;">Submit</button>
```

### 3. Maintain Consistency
```html
<!-- Good - consistent spacing -->
<div class="card">
    <div class="card-header">
        <h2 class="card-title">Title</h2>
    </div>
    <div class="card-body">Content</div>
</div>

<!-- Avoid - inconsistent structure -->
<div style="padding: 20px;">
    <h2>Title</h2>
    <p>Content</p>
</div>
```

### 4. Use Responsive Classes
```html
<!-- Good -->
<div class="grid grid-3">
    <div>Item 1</div>
    <div>Item 2</div>
    <div>Item 3</div>
</div>

<!-- Avoid -->
<div style="display: grid; grid-template-columns: repeat(3, 1fr);">
    <div>Item 1</div>
    <div>Item 2</div>
    <div>Item 3</div>
</div>
```

---

## Common Patterns

### Dashboard Header
```html
<div class="dashboard-header">
    <h1 class="dashboard-title">Dashboard Title</h1>
    <div class="user-info">
        <span class="user-name">User Name</span>
        <button class="logout-btn">Logout</button>
    </div>
</div>
```

### Stat Card
```html
<div class="stat-card">
    <h3>Total Students</h3>
    <div class="number">150</div>
</div>
```

### Modal Dialog
```html
<div class="modal-overlay">
    <div class="modal-content">
        <div class="modal-header">
            <h2 class="modal-title">Confirm Action</h2>
        </div>
        <div class="modal-body">
            <p>Are you sure?</p>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary">Cancel</button>
            <button class="btn btn-primary">Confirm</button>
        </div>
    </div>
</div>
```

### Form Section
```html
<div class="form-container">
    <div class="form-group">
        <label>Email</label>
        <input type="email" placeholder="your@email.com">
    </div>
    <div class="form-group">
        <label>Password</label>
        <input type="password" placeholder="••••••••">
    </div>
    <button class="btn btn-primary btn-block">Submit</button>
</div>
```

---

## Troubleshooting

### Styles Not Applying
1. Ensure `modern-design-system.css` is linked before other stylesheets
2. Check for CSS specificity conflicts
3. Verify class names are spelled correctly
4. Clear browser cache

### Responsive Issues
1. Check viewport meta tag is present
2. Verify media queries are correct
3. Test on actual devices, not just browser zoom
4. Check for conflicting CSS rules

### Animation Issues
1. Verify animation names match keyframe definitions
2. Check animation duration and timing
3. Ensure browser supports CSS animations
4. Check for JavaScript conflicts

---

## Support & Resources

### Documentation
- `modern-design-system.css` - Complete design system
- `index-modern.html` - Landing page example
- Dashboard files - Implementation examples

### Quick Links
- Color palette reference
- Typography scale
- Spacing system
- Component library

---

## Version Information

- **Design System Version**: 1.0
- **Last Updated**: March 22, 2026
- **Status**: Production Ready
- **Browser Support**: All modern browsers (Chrome, Firefox, Safari, Edge)

---

**Happy designing! 🎨**

