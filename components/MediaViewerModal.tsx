import React from "react";
import {
  Dimensions,
  Image,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";

interface Props {
  visible: boolean;
  url: string | null;
  type: "image" | "video" | null;
  onClose: () => void;
}

const { width, height } = Dimensions.get("window");

const VideoPlayer = ({ url }: { url: string }) => {
  const player = useVideoPlayer(url, (p) => {
    p.play();
  });

  return (
    <VideoView
      player={player}
      style={{ width, height: height * 0.6 }}
      fullscreenOptions={{ enable: true }}
      allowsPictureInPicture
    />
  );
};

const MediaViewerModal = ({ visible, url, type, onClose }: Props) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.95)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TouchableOpacity
          onPress={onClose}
          style={{
            position: "absolute",
            top: 48,
            right: 16,
            zIndex: 10,
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: 20,
            width: 36,
            height: 36,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold" }}>
            ✕
          </Text>
        </TouchableOpacity>
        {url && type === "image" && (
          <Image
            source={{ uri: url }}
            style={{ width, height: height * 0.8 }}
            resizeMode="contain"
          />
        )}
        {url && type === "video" && <VideoPlayer url={url} />}
      </View>
    </Modal>
  );
};

export default MediaViewerModal;
