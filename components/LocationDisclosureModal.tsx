import React from 'react';
import { Modal, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import Location from '../icons/Location';

interface LocationDisclosureModalProps {
  visible: boolean;
  onAccept: () => void;
  onDeny: () => void;
}

const LocationDisclosureModal = ({
  visible,
  onAccept,
  onDeny,
}: LocationDisclosureModalProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDeny}
    >
      <View className="flex-1 justify-center items-center bg-black/60 px-6">
        <View className="bg-white w-full rounded-2xl p-6 shadow-lg max-h-[85%]">
          <View className="items-center mb-4">
            <View className="bg-blue-100 p-3 rounded-full mb-2">
              <Location width={32} height={32} />
            </View>
            <Text className="text-xl font-bold text-custom-black text-center">
              Location Access Required
            </Text>
          </View>
          
          <ScrollView className="mb-6" showsVerticalScrollIndicator={false}>
            <Text className="text-gray-700 text-sm leading-relaxed mb-4">
              PD Enterprise collects and accesses your device's location data to enable the following features:
            </Text>
            
            <View className="flex-row items-start mb-3">
              <Text className="text-blue-500 mr-2 text-base">•</Text>
              <Text className="text-gray-700 text-sm flex-1 font-medium">
                Record Check-in Location:
                <Text className="font-normal text-gray-600"> When you visit a customer site for a service call, your exact location is saved to verify your presence on-site.</Text>
              </Text>
            </View>

            <View className="flex-row items-start mb-4">
              <Text className="text-blue-500 mr-2 text-base">•</Text>
              <Text className="text-gray-700 text-sm flex-1 font-medium">
                Service Verification:
                <Text className="font-normal text-gray-600"> Helps supervisors and administrators confirm service assignments are resolved at the actual client address.</Text>
              </Text>
            </View>
            
            <Text className="text-gray-600 text-xs italic bg-gray-50 p-3 rounded-lg border border-gray-100">
              Note: Location data is only collected in the foreground when you actively tap the check-in button, and is securely sent to PD Enterprise servers to update the specific call record. This data is not shared with any third parties or advertisers.
            </Text>
          </ScrollView>

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onDeny}
              className="flex-1 border border-gray-300 py-3 rounded-xl items-center justify-center bg-gray-50"
            >
              <Text className="text-gray-600 font-bold text-sm">Deny</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={onAccept}
              className="flex-1 bg-[rgb(14,135,233)] py-3 rounded-xl items-center justify-center"
            >
              <Text className="text-white font-bold text-sm">Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default LocationDisclosureModal;
