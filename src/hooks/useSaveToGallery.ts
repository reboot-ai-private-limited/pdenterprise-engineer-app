// useDownload.ts
import { useState, useCallback } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import RNFS from 'react-native-fs';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import Share from 'react-native-share';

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

// Define RNFS download result type
interface DownloadResult {
  jobId: number;
  statusCode: number;
  bytesWritten: number;
}

interface DownloadResultWithContentLength extends DownloadResult {
  contentLength?: number;
  headers?: Record<string, string>;
}

// Define CameraRoll save result type
type CameraRollSaveResult = string | null | undefined;

// Clean filename - remove path components and sanitize
const sanitizeFileName = (fileName: string): string => {
  const parts = fileName.split('/');
  const lastPart = parts[parts.length - 1];
  const withoutQuery = lastPart.split('?')[0];
  const sanitized = withoutQuery.replace(/[^a-zA-Z0-9._-]/g, '_');
  return sanitized.length > 100 ? sanitized.substring(0, 100) : sanitized;
};

const generateFileName = (url: string, customName?: string): string => {
  if (customName) {
    const sanitizedCustom = sanitizeFileName(customName);
    const hasExtension = sanitizedCustom.includes('.');

    if (!hasExtension) {
      const urlParts = url.split('/');
      const lastUrlPart = urlParts[urlParts.length - 1];
      const urlFileName = lastUrlPart.split('?')[0];
      const extension = urlFileName.includes('.')
        ? (urlFileName.split('.').pop() ?? 'jpg')
        : 'jpg';

      return `${sanitizedCustom}.${extension}`;
    }
    return sanitizedCustom;
  }

  const urlParts = url.split('/');
  const lastUrlPart = urlParts[urlParts.length - 1];
  const urlFileName = lastUrlPart.split('?')[0];

  if (urlFileName && urlFileName.includes('.')) {
    return sanitizeFileName(urlFileName);
  }

  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 10000);
  const extension = urlFileName.includes('.')
    ? (urlFileName.split('.').pop() ?? 'jpg')
    : 'jpg';

  return `download_${timestamp}_${random}.${extension}`;
};

const constructFullUrl = (url: string, baseUrl?: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  if (baseUrl) {
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
    return `${cleanBaseUrl}/${cleanUrl}`;
  }

  throw new Error(
    'Invalid URL: URL must be absolute or baseUrl must be provided',
  );
};

const getMimeTypeFromUrl = (url: string): string => {
  const urlParts = url.split('/');
  const lastPart = urlParts[urlParts.length - 1];
  const fileName = lastPart.split('?')[0];
  const extension = fileName.includes('.')
    ? fileName.split('.').pop()?.toLowerCase()
    : '';

  const mimeTypes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    bmp: 'image/bmp',
    webp: 'image/webp',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    mkv: 'video/x-matroska',
    webm: 'video/webm',
  };

  return extension && mimeTypes[extension]
    ? mimeTypes[extension]
    : 'application/octet-stream';
};

const getMimeTypeFromHeaders = (headers?: Record<string, string>): string => {
  if (headers && headers['Content-Type']) {
    return headers['Content-Type'];
  }
  return 'application/octet-stream';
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
      if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          const imageStatus = await check(
            PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
          );
          const videoStatus = await check(PERMISSIONS.ANDROID.READ_MEDIA_VIDEO);

          if (imageStatus === RESULTS.DENIED) {
            await request(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
          }
          if (videoStatus === RESULTS.DENIED) {
            await request(PERMISSIONS.ANDROID.READ_MEDIA_VIDEO);
          }

          const finalImage = await check(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
          const finalVideo = await check(PERMISSIONS.ANDROID.READ_MEDIA_VIDEO);

          return (
            finalImage === RESULTS.GRANTED || finalVideo === RESULTS.GRANTED
          );
        } else {
          const status = await check(
            PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE,
          );
          if (status === RESULTS.DENIED) {
            const result = await request(
              PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE,
            );
            return result === RESULTS.GRANTED;
          }
          return status === RESULTS.GRANTED;
        }
      } else {
        const status = await check(PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY);
        if (status === RESULTS.DENIED) {
          const result = await request(PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY);
          return result === RESULTS.GRANTED;
        }
        return status === RESULTS.GRANTED;
      }
    } catch (err) {
      console.error('Permission error:', err);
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
      type: 'photo' | 'video';
      headers?: Record<string, string>;
    } | null> => {
      console.log('[downloadFile] Starting download from:', url);

      if (!isValidUrl(url)) {
        throw new Error(`Invalid URL: ${url}`);
      }

      const hasPermission = await checkAndRequestPermissions();
      if (!hasPermission) {
        throw new Error('Storage permission denied');
      }

      const downloadDir = Platform.select({
        ios: RNFS.DocumentDirectoryPath,
        android: RNFS.DownloadDirectoryPath,
      });

      console.log('[downloadFile] Download directory:', downloadDir);

      const safeFileName = sanitizeFileName(fileName);
      const downloadPath = `${downloadDir}/${safeFileName}`;

      console.log('[downloadFile] Full download path:', downloadPath);

      try {
        const dirExists = await RNFS.exists(downloadDir as string);
        if (!dirExists) {
          console.log('[downloadFile] Creating download directory');
          await RNFS.mkdir(downloadDir as string);
        }
      } catch (dirError) {
        console.warn('[downloadFile] Directory error:', dirError);
      }

      try {
        const downloadOptions = {
          fromUrl: url,
          toFile: downloadPath,
          background: false,
          discretionary: false,
          begin: (res: any) => {
            console.log('[downloadFile] Begin response:', res);
          },
          progress: (res: any) => {
            if (res.contentLength && res.contentLength > 0) {
              const progressData = {
                percentage: Math.floor(
                  (res.bytesWritten / res.contentLength) * 100,
                ),
                downloadedBytes: res.bytesWritten,
                totalBytes: res.contentLength,
              };

              console.log(
                `[downloadFile] Progress: ${progressData.percentage}%`,
              );
              setProgress(progressData);
              if (onProgress) onProgress(progressData);
            }
          },
        };

        console.log('[downloadFile] Starting download...');
        const downloadJob = RNFS.downloadFile(downloadOptions);
        const result =
          (await downloadJob.promise) as DownloadResultWithContentLength;

        console.log('[downloadFile] Download completed:', {
          statusCode: result.statusCode,
          contentLength: result.contentLength,
        });

        if (result.statusCode === 200) {
          const fileExists = await RNFS.exists(downloadPath);
          console.log('[downloadFile] File exists after download?', fileExists);

          if (!fileExists) {
            throw new Error('Downloaded file was not created');
          }

          const fileInfo = await RNFS.stat(downloadPath);
          console.log('[downloadFile] File info:', {
            size: fileInfo.size,
            path: fileInfo.path,
          });

          if (fileInfo.size === 0) {
            throw new Error('Downloaded file is empty');
          }

          const mimeFromHeaders = getMimeTypeFromHeaders(result.headers);
          const mimeFromUrl = getMimeTypeFromUrl(url);
          const mime =
            mimeFromHeaders !== 'application/octet-stream'
              ? mimeFromHeaders
              : mimeFromUrl;

          const type = mime.startsWith('image/') ? 'photo' : 'video';

          console.log('[downloadFile] File details:', {
            path: downloadPath,
            mime,
            type,
            size: fileInfo.size,
          });

          return {
            path: downloadPath,
            mime,
            type,
            headers: result.headers,
          };
        } else {
          throw new Error(`Server returned status: ${result.statusCode}`);
        }
      } catch (err) {
        console.error('[downloadFile] Error:', err);

        try {
          if (await RNFS.exists(downloadPath)) {
            await RNFS.unlink(downloadPath);
          }
        } catch (cleanupError) {
          console.warn('[downloadFile] Cleanup error:', cleanupError);
        }

        throw err;
      }
    },
    [checkAndRequestPermissions],
  );

  const saveToGallery = useCallback(
    async (
      filePath: string,
      mimeType: string,
      albumName: string = 'My App Downloads',
    ): Promise<boolean> => {
      console.log('[saveToGallery] Starting with:', { filePath, mimeType });

      try {
        const fileExists = await RNFS.exists(filePath);
        console.log('[saveToGallery] File exists?', fileExists);

        if (!fileExists) {
          throw new Error('File does not exist');
        }

        const fileInfo = await RNFS.stat(filePath);
        console.log('[saveToGallery] File size:', fileInfo.size);

        if (Platform.OS === 'ios') {
          try {
            const result = (await CameraRoll.save(filePath, {
              type: mimeType.startsWith('image/') ? 'photo' : 'video',
              album: albumName,
            })) as CameraRollSaveResult;

            console.log('[saveToGallery] iOS CameraRoll result:', result);
            return !!result;
          } catch (iosError) {
            console.error('[saveToGallery] iOS CameraRoll error:', iosError);

            const shareResult = await Share.open({
              url: `file://${filePath}`,
              type: mimeType,
              saveToFiles: true,
            });
            return shareResult.success;
          }
        } else {
          try {
            const fileType = mimeType.startsWith('image/') ? 'photo' : 'video';
            console.log('[saveToGallery] Trying CameraRoll.saveToCameraRoll');

            const result = await CameraRoll.saveToCameraRoll(
              filePath,
              fileType,
            );
            console.log('[saveToGallery] CameraRoll result:', result);

            if (result) {
              return true;
            }
          } catch (cameraRollError) {
            console.warn('[saveToGallery] CameraRoll failed:', cameraRollError);
          }

          try {
            console.log('[saveToGallery] Trying Share method');
            const shareResult = await Share.open({
              url: `file://${filePath}`,
              type: mimeType,
              showAppsToView: true,
            });
            console.log('[saveToGallery] Share result:', shareResult.success);
            return shareResult.success;
          } catch (shareError) {
            console.error('[saveToGallery] Share failed:', shareError);
            return false;
          }
        }
      } catch (err) {
        console.error('[saveToGallery] Error:', err);
        return false;
      }
    },
    [],
  );

  const downloadAndSave = useCallback(
    async (
      url: string,
      options: DownloadOptions = {},
    ): Promise<string | null> => {
      console.log('[downloadAndSave] Starting with:', { url, options });

      setDownloading(true);
      setError(null);
      setProgress(null);

      try {
        let fullUrl = url;
        if (options.baseUrl) {
          fullUrl = constructFullUrl(url, options.baseUrl);
        } else if (!isValidUrl(url)) {
          throw new Error('Invalid URL');
        }

        console.log('[downloadAndSave] Full URL:', fullUrl);

        const safeFileName = generateFileName(fullUrl, options.fileName);
        console.log('[downloadAndSave] Safe filename:', safeFileName);

        const fileData = await downloadFile(fullUrl, safeFileName);

        if (!fileData) {
          throw new Error('Download failed');
        }

        console.log('[downloadAndSave] File downloaded to:', fileData.path);

        let savedToGallery = false;
        if (options.saveToGallery !== false) {
          console.log('[downloadAndSave] Saving to gallery...');
          savedToGallery = await saveToGallery(
            fileData.path,
            fileData.mime,
            options.albumName || 'My App Downloads',
          );
          console.log('[downloadAndSave] Gallery save result:', savedToGallery);
        }

        if (options.showAlerts !== false) {
          if (options.saveToGallery !== false && savedToGallery) {
            Alert.alert('Success', 'File saved to gallery!');
          } else if (options.saveToGallery !== false && !savedToGallery) {
            Alert.alert(
              'Download Complete',
              'File downloaded. Check your Downloads folder.',
            );
          } else {
            Alert.alert('Success', 'File downloaded successfully!');
          }
        }

        return fileData.path;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error';
        console.error('[downloadAndSave] Error:', errorMessage);

        setError(errorMessage);

        if (options.showAlerts !== false) {
          Alert.alert('Download Failed', errorMessage, [{ text: 'OK' }]);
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
