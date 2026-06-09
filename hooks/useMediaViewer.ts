import { useState, useCallback } from "react";

type MediaType = "image" | "video";

interface MediaItem {
  url: string;
  type: MediaType;
}

interface UseMediaViewerReturn {
  visible: boolean;
  media: MediaItem | null;
  openMedia: (url: string) => void;
  closeMedia: () => void;
}

const getMediaType = (url: string): MediaType => {
  const cleanUrl = url.split("?")[0];
  const ext = cleanUrl.split(".").pop()?.toLowerCase() ?? "";
  const videoExts = ["mp4", "mov", "avi", "mkv", "webm"];
  return videoExts.includes(ext) ? "video" : "image";
};

const useMediaViewer = (): UseMediaViewerReturn => {
  const [visible, setVisible] = useState(false);
  const [media, setMedia] = useState<MediaItem | null>(null);

  const openMedia = useCallback((url: string) => {
    setMedia({ url, type: getMediaType(url) });
    setVisible(true);
  }, []);

  const closeMedia = useCallback(() => {
    setVisible(false);
    setMedia(null);
  }, []);

  return { visible, media, openMedia, closeMedia };
};

export default useMediaViewer;
