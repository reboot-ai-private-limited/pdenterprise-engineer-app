import { View, TouchableOpacity, Alert } from 'react-native';
import React from 'react';
import Logo from '../../icons/Logo';
import Bell from '../../icons/Bell';
import Logout from '../../icons/Logout';
import { useAuth } from '../../hooks/useAuth';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { UPDATE_ENGINEER } from '../../actions/authActions';
import CenteredModal from '../../ui/CenteredModal';
import NotificationModal from './NotificationModal';

const TopHeader = () => {
  const [openNotificationModal, setOpenNotificationModal] =
    React.useState(false);

  const { logout, user } = useAuth();

  const nav = useNavigation<NavigationProp<any>>();

  async function handelLogout() {
    try {
      await UPDATE_ENGINEER(user._id, ' ');
      await logout();
      nav.navigate('Login');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert(
        'Logout Error',
        error instanceof Error ? error.message : 'Unknown error occurred',
      );
    }
  }

  return (
    <>
      <View className="flex-row items-center justify-between mx-5 my-4">
        <Logo />
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
            onPress={() => setOpenNotificationModal(true)}
          >
            <Bell />
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
            onPress={handelLogout}
          >
            <Logout />
          </TouchableOpacity>
        </View>
      </View>
      <CenteredModal
        open={openNotificationModal}
        onClose={() => setOpenNotificationModal(false)}
      >
        <NotificationModal />
      </CenteredModal>
    </>
  );
};

export default TopHeader;
