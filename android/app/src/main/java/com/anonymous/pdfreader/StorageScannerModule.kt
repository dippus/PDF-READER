package com.anonymous.pdfreader

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.provider.Settings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray
import java.io.File
import java.util.HashSet

class StorageScannerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "StorageScanner"

    private val supportedExtensions = arrayOf(
        // Documents & Text
        ".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt", ".md", ".epub", ".html", ".htm", ".xml", ".json", ".csv",
        // Spreadsheets
        ".xlsx", ".xlsm", ".xls", ".ods", ".tsv",
        // Presentations
        ".pptx", ".ppt", ".ppsx", ".odp", ".key",
        // Business, Government, Communication & Data
        ".p7s", ".sig", ".eml", ".msg", ".pst", ".mbox", ".ics", ".vcf", ".cer", ".crt", ".p12", ".pfx",
        // CAD, Mapping & 3D
        ".shp", ".geojson", ".kml", ".dwg", ".dxf", ".step", ".obj", ".stl", ".fbx", ".gltf",
        // Ebooks
        ".mobi", ".azw",
        // Scientific, Medical & Statistical
        ".h5", ".hdf5", ".fits", ".dcm", ".sav", ".dta", ".rds",
        // Machine Learning & AI
        ".onnx", ".pt", ".pth", ".safetensors",
        // Fonts, System, Disk & Logs
        ".ttf", ".otf", ".woff", ".woff2", ".sys", ".dll", ".dat", ".tmp", ".temp", ".log", ".bak", ".old",
        ".iso", ".img", ".vdi", ".vmdk", ".vhdx", ".ini", ".conf", ".yaml", ".yml"
    )

    @ReactMethod
    fun isStoragePermissionGranted(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                promise.resolve(Environment.isExternalStorageManager())
            } else {
                promise.resolve(true)
            }
        } catch (e: Exception) {
            promise.resolve(false)
        }
    }

    private fun resolveLocalFile(uriString: String): File? {
        if (uriString.startsWith("file://")) {
            val decodedPath = try {
                Uri.parse(uriString).path
            } catch (_: Exception) {
                uriString.substring(7)
            }
            if (!decodedPath.isNullOrEmpty()) {
                val f = File(decodedPath)
                if (f.exists()) return f
            }
            val rawPath = uriString.substring(7)
            val rawFile = File(rawPath)
            if (rawFile.exists()) return rawFile
        } else if (uriString.startsWith("/")) {
            val f = File(uriString)
            if (f.exists()) return f
        }
        return null
    }

    @ReactMethod
    fun requestStoragePermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                if (!Environment.isExternalStorageManager()) {
                    try {
                        val intent = Intent(
                            Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                            Uri.parse("package:" + reactContext.packageName)
                        ).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        }
                        reactContext.startActivity(intent)
                        promise.resolve(false)
                        return
                    } catch (e: Exception) {
                        try {
                            val intent = Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION).apply {
                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            }
                            reactContext.startActivity(intent)
                        } catch (_: Exception) {
                            // Device does not expose all-files settings screen
                        }
                        promise.resolve(false)
                        return
                    }
                }
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("PERM_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun copyToClipboard(text: String, promise: Promise) {
        Handler(Looper.getMainLooper()).post {
            try {
                val clipboard = reactContext.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                val clip = ClipData.newPlainText("Document Text", text)
                clipboard.setPrimaryClip(clip)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("CLIPBOARD_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun readFileBase64(uriString: String, promise: Promise) {
        Thread {
            try {
                val maxBytes = 25L * 1024L * 1024L
                val localFile = resolveLocalFile(uriString)
                val bytes: ByteArray = if (localFile != null) {
                    if (localFile.length() > maxBytes) {
                        promise.reject("FILE_TOO_LARGE", "This file is over 25 MB.")
                        return@Thread
                    }
                    localFile.readBytes()
                } else {
                    val uri = Uri.parse(uriString)
                    try {
                        reactContext.contentResolver.openAssetFileDescriptor(uri, "r")?.use { afd ->
                            if (afd.length > maxBytes) {
                                promise.reject("FILE_TOO_LARGE", "This file is over 25 MB.")
                                return@Thread
                            }
                        }
                    } catch (_: Exception) {
                        // Virtual providers may disallow AFD length lookup; enforce limit while streaming.
                    }
                    reactContext.contentResolver.openInputStream(uri)?.use { input ->
                        val buffer = ByteArray(16384)
                        val out = java.io.ByteArrayOutputStream()
                        var totalRead = 0L
                        while (true) {
                            val read = input.read(buffer)
                            if (read == -1) break
                            totalRead += read
                            if (totalRead > maxBytes) {
                                promise.reject("FILE_TOO_LARGE", "This file is over 25 MB.")
                                return@Thread
                            }
                            out.write(buffer, 0, read)
                        }
                        out.toByteArray()
                    } ?: throw Exception("Could not open input stream for $uriString")
                }
                val base64 = android.util.Base64.encodeToString(bytes, android.util.Base64.NO_WRAP)
                promise.resolve(base64)
            } catch (e: Exception) {
                promise.reject("READ_ERROR", e.message, e)
            }
        }.start()
    }

    @ReactMethod
    fun readFileText(uriString: String, promise: Promise) {
        Thread {
            try {
                val maxBytes = 5L * 1024L * 1024L
                val localFile = resolveLocalFile(uriString)
                val text: String = if (localFile != null) {
                    if (localFile.length() > maxBytes) {
                        promise.reject("FILE_TOO_LARGE", "This text file is over 5 MB.")
                        return@Thread
                    }
                    localFile.readText(Charsets.UTF_8)
                } else {
                    val uri = Uri.parse(uriString)
                    try {
                        reactContext.contentResolver.openAssetFileDescriptor(uri, "r")?.use { afd ->
                            if (afd.length > maxBytes) {
                                promise.reject("FILE_TOO_LARGE", "This text file is over 5 MB.")
                                return@Thread
                            }
                        }
                    } catch (_: Exception) {
                        // Virtual providers may disallow AFD length lookup; enforce limit while streaming.
                    }
                    reactContext.contentResolver.openInputStream(uri)?.use { input ->
                        val buffer = ByteArray(16384)
                        val out = java.io.ByteArrayOutputStream()
                        var totalRead = 0L
                        while (true) {
                            val read = input.read(buffer)
                            if (read == -1) break
                            totalRead += read
                            if (totalRead > maxBytes) {
                                promise.reject("FILE_TOO_LARGE", "This text file is over 5 MB.")
                                return@Thread
                            }
                            out.write(buffer, 0, read)
                        }
                        out.toString(Charsets.UTF_8.name())
                    } ?: throw Exception("Could not open input stream for $uriString")
                }
                promise.resolve(text.removePrefix("\uFEFF"))
            } catch (e: Exception) {
                promise.reject("READ_ERROR", e.message, e)
            }
        }.start()
    }

    @ReactMethod
    fun openWithDefaultApp(uriString: String, mimeType: String, promise: Promise) {
        try {
            val localFile = resolveLocalFile(uriString)
            val targetUri: Uri = if (localFile != null) {
                androidx.core.content.FileProvider.getUriForFile(
                    reactContext,
                    reactContext.packageName + ".fileprovider",
                    localFile
                )
            } else {
                Uri.parse(uriString)
            }

            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(targetUri, if (mimeType.isNotEmpty()) mimeType else "*/*")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            val chooser = Intent.createChooser(intent, "Open with").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(chooser)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("OPEN_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun scanAllDocuments(promise: Promise) {
        Thread {
            try {
                val results: WritableArray = Arguments.createArray()
                val seenPaths = HashSet<String>()

                // 1. Query Android MediaStore database (indexes all device files globally)
                try {
                    val collectionUri: Uri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        MediaStore.Files.getContentUri(MediaStore.VOLUME_EXTERNAL)
                    } else {
                        MediaStore.Files.getContentUri("external")
                    }

                    val projection = arrayOf(
                        MediaStore.Files.FileColumns._ID,
                        MediaStore.Files.FileColumns.DISPLAY_NAME,
                        MediaStore.Files.FileColumns.DATA,
                        MediaStore.Files.FileColumns.SIZE,
                        MediaStore.Files.FileColumns.DATE_MODIFIED
                    )

                    val cursor = reactContext.contentResolver.query(
                        collectionUri,
                        projection,
                        null,
                        null,
                        "${MediaStore.Files.FileColumns.DATE_MODIFIED} DESC"
                    )

                    cursor?.use {
                        val idCol = it.getColumnIndex(MediaStore.Files.FileColumns._ID)
                        val nameCol = it.getColumnIndex(MediaStore.Files.FileColumns.DISPLAY_NAME)
                        val dataCol = it.getColumnIndex(MediaStore.Files.FileColumns.DATA)
                        val sizeCol = it.getColumnIndex(MediaStore.Files.FileColumns.SIZE)
                        val modCol = it.getColumnIndex(MediaStore.Files.FileColumns.DATE_MODIFIED)

                        while (it.moveToNext()) {
                            val path = if (dataCol >= 0) it.getString(dataCol) else null
                            val name = (if (nameCol >= 0) it.getString(nameCol) else null)
                                ?: path?.substringAfterLast('/')
                                ?: continue

                            val lowerName = name.lowercase()
                            if (supportedExtensions.any { ext -> lowerName.endsWith(ext) }) {
                                val effectivePath = if (path != null && path.isNotEmpty()) {
                                    "file://$path"
                                } else if (idCol >= 0) {
                                    val id = it.getLong(idCol)
                                    android.content.ContentUris.withAppendedId(collectionUri, id).toString()
                                } else {
                                    continue
                                }

                                if (seenPaths.add(effectivePath)) {
                                    val parentFolder = path?.substringBeforeLast('/')?.substringAfterLast('/') ?: ""
                                    val map = Arguments.createMap()
                                    map.putString("name", name)
                                    map.putString("path", effectivePath)
                                    map.putString("folder", parentFolder)
                                    map.putDouble("size", if (sizeCol >= 0) it.getLong(sizeCol).toDouble() else 1024.0)
                                    map.putDouble("modifiedAt", if (modCol >= 0) it.getLong(modCol) * 1000.0 else System.currentTimeMillis().toDouble())
                                    results.pushMap(map)
                                }
                            }
                        }
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }

                // 2. Direct deep scan of all external storage folders and subfolders
                val extStorage = Environment.getExternalStorageDirectory()
                if (extStorage != null && extStorage.exists()) {
                    val children = extStorage.listFiles()
                    if (children != null) {
                        for (child in children) {
                            if (child.isDirectory) {
                                val name = child.name
                                if (name.startsWith(".")) continue
                                if (name.equals("Android", ignoreCase = true)) {
                                    val mediaDir = File(child, "media")
                                    if (mediaDir.exists() && mediaDir.isDirectory) {
                                        scanDirectoryDeep(mediaDir, seenPaths, results)
                                    }
                                    continue
                                }
                                scanDirectoryDeep(child, seenPaths, results)
                            } else if (child.isFile) {
                                addFileIfSupported(child, seenPaths, results)
                            }
                        }
                    }
                }

                promise.resolve(results)
            } catch (e: Exception) {
                promise.reject("SCAN_ERROR", e.message, e)
            }
        }.start()
    }

    private fun addFileIfSupported(f: File, seenPaths: HashSet<String>, results: WritableArray) {
        val lower = f.name.lowercase()
        if (supportedExtensions.any { ext -> lower.endsWith(ext) }) {
            val uriPath = "file://${f.absolutePath}"
            if (seenPaths.add(uriPath)) {
                val map = Arguments.createMap()
                map.putString("name", f.name)
                map.putString("path", uriPath)
                map.putString("folder", f.parentFile?.name ?: "")
                map.putDouble("size", f.length().toDouble())
                map.putDouble("modifiedAt", f.lastModified().toDouble())
                results.pushMap(map)
            }
        }
    }

    private fun scanDirectoryDeep(
        rootDir: File,
        seenPaths: HashSet<String>,
        results: WritableArray
    ) {
        if (!rootDir.exists() || !rootDir.isDirectory) return
        val queue = java.util.ArrayDeque<File>()
        queue.add(rootDir)
        var scannedDirs = 0
        val maxDirs = 12000

        while (!queue.isEmpty() && scannedDirs < maxDirs) {
            val currentDir = queue.poll() ?: continue
            scannedDirs++

            val files = currentDir.listFiles() ?: continue
            for (f in files) {
                if (f.isDirectory) {
                    val name = f.name
                    // Skip hidden directories (.thumbnails, .cache, etc.)
                    if (name.startsWith(".")) continue

                    // In Android directory, skip restricted data/obb while scanning media
                    val parentName = currentDir.name
                    if (parentName.equals("Android", ignoreCase = true) && !name.equals("media", ignoreCase = true)) {
                        continue
                    }

                    queue.add(f)
                } else if (f.isFile) {
                    addFileIfSupported(f, seenPaths, results)
                }
            }
        }
    }
}
