// useSaveToGallery.ts
import { useState, useCallback } from "react";
import { Alert } from "react-native";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

interface DownloadOptions {
  fileName?: string;
  saveToGallery?: boolean;
  showAlerts?: boolean;
  albumName?: string;
  baseUrl?: string;
}

interface DownloadProgress {
  percentage: number;
  downloadedBytes: number;
  totalBytes: number;
}

interface UseDownloadReturn {
  downloadAndSave: (
    url: string,
    options?: DownloadOptions,
  ) => Promise<string | null>;
  downloading: boolean;
  progress: DownloadProgress | null;
  error: string | null;
  reset: () => void;
}

// Clean filename - remove path components and sanitize
const sanitizeFileName = (fileName: string): string => {
  const parts = fileName.split("/");
  const lastPart = parts[parts.length - 1];
  const withoutQuery = lastPart.split("?")[0];
  const sanitized = withoutQuery.replace(/[^a-zA-Z0-9._-]/g, "_");
  return sanitized.length > 100 ? sanitized.substring(0, 100) : sanitized;
};

const generateFileName = (url: string, customName?: string): string => {
  if (customName) {
    const sanitizedCustom = sanitizeFileName(customName);
    const hasExtension = sanitizedCustom.includes(".");

    if (!hasExtension) {
      const urlParts = url.split("/");
      const lastUrlPart = urlParts[urlParts.length - 1];
      const urlFileName = lastUrlPart.split("?")[0];
      const extension = urlFileName.includes(".")
        ? (urlFileName.split(".").pop() ?? "jpg")
        : "jpg";

      return `${sanitizedCustom}.${extension}`;
    }
    return sanitizedCustom;
  }

  const urlParts = url.split("/");
  const lastUrlPart = urlParts[urlParts.length - 1];
  const urlFileName = lastUrlPart.split("?")[0];

  if (urlFileName && urlFileName.includes(".")) {
    return sanitizeFileName(urlFileName);
  }

  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 10000);
  const extension = urlFileName.includes(".")
    ? (urlFileName.split(".").pop() ?? "jpg")
    : "jpg";

  return `download_${timestamp}_${random}.${extension}`;
};

const constructFullUrl = (url: string, baseUrl?: string): string => {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  if (baseUrl) {
    const cleanBaseUrl = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
    const cleanUrl = url.startsWith("/") ? url.slice(1) : url;
    return `${cleanBaseUrl}/${cleanUrl}`;
  }

  throw new Error(
    "Invalid URL: URL must be absolute or baseUrl must be provided",
  );
};

const getMimeTypeFromUrl = (url: string): string => {
  const urlParts = url.split("/");
  const lastPart = urlParts[urlParts.length - 1];
  const fileName = lastPart.split("?")[0];
  const extension = fileName.includes(".")
    ? fileName.split(".").pop()?.toLowerCase()
    : "";

  const mimeTypes: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    bmp: "image/bmp",
    webp: "image/webp",
    mp4: "video/mp4",
    mov: "video/quicktime",
    avi: "video/x-msvideo",
    mkv: "video/x-matroska",
    webm: "video/webm",
  };

  return extension && mimeTypes[extension]
    ? mimeTypes[extension]
    : "application/octet-stream";
};

const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const useSaveToGallery = (): UseDownloadReturn => {
  const [downloading, setDownloading] = useState<boolean>(false);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkAndRequestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync();

      if (status === "granted") return true;

      if (canAskAgain) {
        const { status: newStatus } =
          await MediaLibrary.requestPermissionsAsync();
        return newStatus === "granted";
      }

      return false;
    } catch (err) {
      console.error("Permission error:", err);
      return false;
    }
  }, []);

  const downloadFile = useCallback(
    async (
      url: string,
      fileName: string,
      onProgress?: (progress: DownloadProgress) => void,
    ): Promise<{
      path: string;
      mime: string;
      type: "photo" | "video";
    } | null> => {
      console.log("[downloadFile] Starting download from:", url);

      if (!isValidUrl(url)) {
        throw new Error(`Invalid URL: ${url}`);
      }

      // Permissions for downloading to app storage aren't strictly needed on modern OS,
      // but MediaLibrary permissions ARE needed for the next step.
      const hasPermission = await checkAndRequestPermissions();
      if (!hasPermission) {
        throw new Error("Media library permission denied");
      }

      const safeFileName = sanitizeFileName(fileName);
      const downloadPath = `${(FileSystem as any).documentDirectory || ""}${safeFileName}`;

      console.log("[downloadFile] Full download path:", downloadPath);

      try {
        const downloadResumable = FileSystem.createDownloadResumable(
          url,
          downloadPath,
          {},
          (downloadProgress) => {
            const progressData = {
              percentage: Math.floor(
                (downloadProgress.totalBytesWritten /
                  downloadProgress.totalBytesExpectedToWrite) *
                  100,
              ),
              downloadedBytes: downloadProgress.totalBytesWritten,
              totalBytes: downloadProgress.totalBytesExpectedToWrite,
            };

            console.log(`[downloadFile] Progress: ${progressData.percentage}%`);
            setProgress(progressData);
            if (onProgress) onProgress(progressData);
          },
        );

        console.log("[downloadFile] Starting download...");
        const result = await downloadResumable.downloadAsync();

        if (!result || result.status !== 200) {
          throw new Error(`Server returned status: ${result?.status}`);
        }

        console.log("[downloadFile] Download completed:", result.uri);

        const fileInfo = await FileSystem.getInfoAsync(result.uri);
        if (!fileInfo.exists) {
          throw new Error("Downloaded file was not created");
        }

        const mime = getMimeTypeFromUrl(url);
        const type = mime.startsWith("image/") ? "photo" : "video";

        return {
          path: result.uri,
          mime,
          type,
        };
      } catch (err) {
        console.error("[downloadFile] Error:", err);
        throw err;
      }
    },
    [checkAndRequestPermissions],
  );

  const saveToGallery = useCallback(
    async (
      filePath: string,
      mimeType: string,
      albumName: string = "My App Downloads",
    ): Promise<boolean> => {
      console.log("[saveToGallery] Starting with:", { filePath, mimeType });

      try {
        const asset = await MediaLibrary.createAssetAsync(filePath);

        if (albumName) {
          const album = await MediaLibrary.getAlbumAsync(albumName);
          if (album === null) {
            await MediaLibrary.createAlbumAsync(albumName, asset, false);
          } else {
            await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
          }
        }

        console.log("[saveToGallery] Asset created and added to album");
        return true;
      } catch (err) {
        console.error("[saveToGallery] Error:", err);

        // Fallback to Sharing API if MediaLibrary fails
        try {
          console.log("[saveToGallery] Trying Sharing method as fallback");
          const isAvailable = await Sharing.isAvailableAsync();
          if (isAvailable) {
            await Sharing.shareAsync(filePath, {
              mimeType,
              dialogTitle: "Save or Share File",
            });
            return true;
          }
          console.warn("[saveToGallery] Sharing is not available");
          return false;
        } catch (shareError) {
          console.error("[saveToGallery] Sharing fallback failed:", shareError);
          return false;
        }
      }
    },
    [],
  );

  const downloadAndSave = useCallback(
    async (
      url: string,
      options: DownloadOptions = {},
    ): Promise<string | null> => {
      console.log("[downloadAndSave] Starting with:", { url, options });

      setDownloading(true);
      setError(null);
      setProgress(null);

      try {
        let fullUrl = url;
        if (options.baseUrl) {
          fullUrl = constructFullUrl(url, options.baseUrl);
        } else if (!isValidUrl(url)) {
          throw new Error("Invalid URL");
        }

        const safeFileName = generateFileName(fullUrl, options.fileName);
        const fileData = await downloadFile(fullUrl, safeFileName);

        if (!fileData) {
          throw new Error("Download failed");
        }

        let savedToGallery = false;
        if (options.saveToGallery !== false) {
          savedToGallery = await saveToGallery(
            fileData.path,
            fileData.mime,
            options.albumName || "My App Downloads",
          );
        }

        if (options.showAlerts !== false) {
          if (options.saveToGallery !== false && savedToGallery) {
            Alert.alert("Success", "File saved to gallery!");
          } else if (options.saveToGallery !== false && !savedToGallery) {
            Alert.alert("Download Complete", "File downloaded successfully.");
          } else {
            Alert.alert("Success", "File downloaded successfully!");
          }
        }

        return fileData.path;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        console.error("[downloadAndSave] Error:", errorMessage);

        setError(errorMessage);

        if (options.showAlerts !== false) {
          Alert.alert("Download Failed", errorMessage, [{ text: "OK" }]);
        }

        return null;
      } finally {
        setDownloading(false);
      }
    },
    [downloadFile, saveToGallery],
  );

  const reset = useCallback(() => {
    setError(null);
    setProgress(null);
  }, []);

  return {
    downloadAndSave,
    downloading,
    progress,
    error,
    reset,
  };
};

export default useSaveToGallery;
