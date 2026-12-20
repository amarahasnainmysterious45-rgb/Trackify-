# 🔍 TRACKIFY – Intelligent Lost & Found System

A modern, responsive, AI-powered lost & found platform for universities.
Built with **pure HTML, CSS and JavaScript** — no server required.

## 🚀 How to run in Visual Studio Community

1. Open Visual Studio → **File → Open → Folder…** → select the `trackify` folder.
2. In **Solution Explorer**, right-click `index.html` → **View in Browser** (or press `Ctrl+Shift+W`).
3. The app opens in your default browser — **no build, no install**.

> Alternative: just double-click `index.html` in Windows Explorer.

## ✨ Features

- Student registration + secure login (SHA-256 hashed passwords via Web Crypto API)
- Report Lost / Found items with image, category, colour, location, date
- **AI matching engine** using TF-IDF cosine similarity + weighted rules
- Confidence score + match reasons (e.g. "Same colour (Black)")
- Filter/search matches, location-based comparison
- Notifications for high-confidence matches (≥60%)
- Secure claim verification flow (admin approves/rejects)
- Full **admin dashboard** with stats, all items, and claim moderation
- Responsive blue-and-white UI

## 🗄 Data storage

All data is stored in the browser's **LocalStorage** under these keys:
`trackify_users`, `trackify_items`, `trackify_matches`, `trackify_claims`, `trackify_session`.

## 🧪 Quick Test

1. Register the **first account** → it becomes **admin automatically**.
2. Register a second account (in a different browser or after logging out).
3. As user 1: report a **Lost** item — e.g. "Black iPhone 14", Electronics, Black, "Library".
4. As user 2: report a **Found** item — "iPhone", Electronics, Black, "Library 2nd floor".
5. Open **Matches** — you'll see a high-confidence match with reasons.
6. Claim a found item → log in as admin → approve/reject the claim.

## 📁 File Structure
