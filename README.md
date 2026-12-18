# PDF Reader

Cross-platform mobile document and PDF reader built with React Native, Expo (SDK 58), and TypeScript.

- **Prebuilt Android APK:** [Download v1.0.0 Release](https://github.com/dippus/PDF-READER/releases/tag/v1.0.0)

## Features

- View PDF, Word (`.docx`), spreadsheet (`.xlsx`, `.csv`, `.tsv`), presentation (`.pptx`), eBook (`.epub`), and text/markdown files locally on device
- Dark/light theme support, bookmarks, jump-to-page, and search/filter across device folders (with a native Kotlin storage scanner on Android)
- Optional biometric and PIN document lock (`expo-local-authentication` and `expo-secure-store`)
- Share and print support (`expo-sharing` and `expo-print`)

## Tech Stack

- React Native `0.88.0`, Expo `~58.0.16`, TypeScript
- `react-native-pdf`, `xlsx`, `fflate`
- `expo-file-system`, `expo-document-picker`, `expo-blur`, `lucide-react-native`

## Project Structure

- `App.tsx` — Entry point and navigation shell
- `src/screens/` — Home, Recents, Favourites, Settings, and Document Viewer screens
- `src/components/` — Library items, frosted UI primitives, and format viewers (PDF, DOCX, XLSX, PPTX, EPUB, Text)
- `src/context/` — Document, security, and theme state providers
- `src/services/` — File discovery, document parsing, storage, and security audit helpers
- `android/` — Native Android configuration and storage scanner module

## Getting Started

```bash
git clone https://github.com/dippus/PDF-READER.git
cd PDF-READER
npm install
npx expo start
```

Run checks:

```bash
npm test
npm run typecheck
npm run lint
```

Build on Android:

```bash
npx expo run:android
```

## License

MIT — see [LICENSE](LICENSE).