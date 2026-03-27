import { View, Modal, TouchableOpacity, Pressable } from 'react-native';
import React from 'react';
import useTouchOutside from '../hooks/useTouchOutSide';
import Close from '../icons/Close';

const CenteredModal = ({
  open,
  children,
  onClose,
}: {
  open: boolean;
  children: React.ReactNode;
  onClose: () => void;
}) => {
  const { ref, handleTouch: handleOutsideTouch } = useTouchOutside(() => {
    onClose(); // Close the modal
  });

  return (
    <Modal visible={open} transparent animationType="fade">
      <View className="items-stretch justify-center flex-1 bg-black/50 relative">
        <Pressable
          className="items-center justify-center absolute top-0 left-0 right-0 bottom-0 w-full h-full"
          onPress={handleOutsideTouch}
        />
        <View
          className="bg-white relative mx-2 items-center justify-center flex-row p-4 rounded-md shadow-md max-h-[70%]"
          ref={ref}
        >
          <TouchableOpacity
            onPress={onClose}
            className="absolute top-3 right-2 z-[1100]"
          >
            <Close />
          </TouchableOpacity>
          <View className="relative z-50">{children}</View>
        </View>
      </View>
    </Modal>
  );
};

export default CenteredModal;
