import { View, Text, TouchableOpacity, Modal, FlatList, Pressable } from 'react-native';
import React, { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import Close from '../icons/Close';

const CustomSelectpicker = ({
  onValueChange,
  selectedValue,
  placeholder = 'Select an option',
  style,
  wrapperClassName,
  wrapperTextClassName = 'text-sm text-custom-black',
  data = [],
}: {
  onValueChange: (value: string) => void;
  selectedValue?: string;
  placeholder?: string;
  style?: any;
  wrapperClassName?: string;
  wrapperTextClassName?: string;
  data?: { label: string; value: string }[];
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  /**
   * Opens the native document picker if no data is provided.
   */
  const openPicker = async () => {
    if (data && data.length > 0) {
      setModalVisible(true);
      return;
    }

    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const selectedFile = res.assets[0];
        setFileName(selectedFile.name);
        onValueChange(selectedFile.uri);
      }
    } catch (error) {
      console.error('Error picking document:', error);
    }
  };

  const handleSelect = (value: string) => {
    onValueChange(value);
    setModalVisible(false);
  };

  const selectedLabel = data?.find(item => item.value === selectedValue)?.label;

  return (
    <View className="items-stretch" style={{ ...style }}>
      <TouchableOpacity
        onPress={openPicker}
        className={wrapperClassName}
      >
        <Text className={wrapperTextClassName} numberOfLines={1}>
          {fileName || selectedLabel || selectedValue || placeholder}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          className="flex-1 bg-black/50 justify-end" 
          onPress={() => setModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl min-h-[40%] max-h-[80%] pb-8">
            <View className="p-4 border-b border-gray-100 flex-row justify-between items-center">
              <Text className="text-lg font-bold text-custom-black">{placeholder}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Close width={24} height={24} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={data}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className={`p-4 border-b border-gray-50 ${item.value === selectedValue ? 'bg-blue-50' : ''}`}
                  onPress={() => handleSelect(item.value)}
                >
                  <Text className={`text-base ${item.value === selectedValue ? 'text-blue-600 font-bold' : 'text-custom-black'}`}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default CustomSelectpicker;

