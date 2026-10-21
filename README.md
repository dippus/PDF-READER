# Offline Document & PDF Reader

A modern, high-performance offline mobile document reader built with React Native and Expo SDK 52+, featuring a premium **Apple-grade Glassmorphism UI**, **Universal Format Support**, and **Deep Recursive Storage Scanning**.

Designed exclusively for **Android 9.0+ (API 28+)** on 64-bit architectures (`arm64-v8a`) for maximum performance, minimal battery consumption, and zero cloud tracking.

[![Download APK](https://img.shields.io/badge/Download%20APK-v1.0.0%20(ARM64)-brightgreen?style=for-the-badge&logo=android)](https://github.com/dippus/PDF-READER/releases/download/v1.0.0/PDF-Reader-v1.0.0.apk)
[![GitHub Release](https://img.shields.io/github/v/release/dippus/PDF-READER?style=for-the-badge)](https://github.com/dippus/PDF-READER/releases/tag/v1.0.0)

---

## ✨ Features

- **Apple VisionOS / iOS Frosted Glassmorphism**:
  - Dynamic GPU-accelerated ambient glow mesh background (Azure, Violet, Mint, and Amber).
  - Multi-layer frosted glass surfaces with physically accurate diagonal specular reflection and polished chamfered bevels.
  - Floating frosted pill tab bar with illuminated active capsules.

- **Universal Offline Document Viewer**:
  - **Documents**: PDF, Word (`.doc`, `.docx`), RTF, OpenDocument Text (`.odt`), Markdown (`.md`), Plain Text (`.txt`).
  - **Spreadsheets**: Excel (`.xlsx`, `.xls`, `.xlsm`), CSV, TSV, OpenDocument Spreadsheets (`.ods`).
  - **Presentations**: PowerPoint (`.pptx`, `.ppt`, `.ppsx`), Keynote, OpenDocument Presentations (`.odp`).
  - **E-Books & Media**: EPUB, MOBI, Comic Books (`.cbr`, `.cbz`).
  - **Code & Data**: JSON, XML, HTML, YAML, SQL, Python, Java, C++, TypeScript, and more.
  - **Zero "Format Not Supported" Errors**: Dedicated offline decoders + universal text extractor and one-tap Android intent launcher for all formats.

- **1-Click Deep Storage Scanning**:
  - High-performance recursive BFS scanner capable of indexing 10,000+ deeply nested subfolders without depth cutoffs.
  - Global `MediaStore.VOLUME_EXTERNAL` integration for instant file discovery across Downloads, Documents, WhatsApp, and custom directories.
  - Visual folder badge (`📁 FolderName`) and folder path search filters.

- **Gesture & Hardware Back Handling**:
  - Pressing the hardware back button or gesture smoothly returns to the previous folder/screen instead of exiting the application.

- **Privacy & Security**:
  - 100% offline-first architecture with zero network tracking, analytics, or remote calls.
  - In-app biometric & PIN lock protection.

---

## 🛠️ Architecture & Tech Stack

- **Framework**: React Native 0.76+ with Expo SDK 52+
- **Styling**: Vanilla React Native Stylesheets + `expo-blur` + `expo-linear-gradient`
- **Native Modules**: Kotlin Storage Scanner (`StorageScannerModule.kt`) with Android `StorageAccessFramework` and `MediaStore` APIs
- **Icons**: `lucide-react-native`
- **Target OS**: Android 9.0+ (API 28 to 35)
- **Target ABI**: `arm64-v8a` (Exclusively modern 64-bit devices)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Android Studio with Android SDK (API 28+) and JBR (Java 17/21)
- Expo CLI (`npx expo`)

### Installation

```bash
git clone https://github.com/sajankuma7000-art/PDF-READER.git
cd PDF-READER
npm install
```

### Running Locally

```bash
# Start development server
npx expo start

# Run on connected Android device
npx expo run:android
```

### Verification & Linting

```bash
# TypeScript typecheck
npx tsc --noEmit

# Code linting
npx expo lint
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
