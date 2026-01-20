import { View, Text, TouchableOpacity, Alert, Pressable } from 'react-native';
import React from 'react';
import { format } from 'date-fns';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import columnConfig from '../../config/tableColumn.config';
import Clipboard from '@react-native-clipboard/clipboard';
import Copy from '../../icons/Copy';
import Pencil from '../../icons/Pencil';
import Eye from '../../icons/Eye';
import Location from '../../icons/Location';
import { useCurrentLocation } from '../../hooks/useCurrentLocation';
import { UPDATE_CALL } from '../../actions/callActions';

const TableData = ({
  item,
  columnWidths,
  active,
  setActive,
  refresh,
}: {
  item: any;
  columnWidths: { [key: string]: number };
  active: string;
  setActive: (id: string) => void;
  refresh?: () => void;
}) => {
  const nav = useNavigation<NativeStackNavigationProp<any>>();

  const handleCopy = () => {
    const leadText = `Customer Name: ${item.customerName}\nContact Number: ${item.contactNumber}\nBrand: ${item.brandName}\nCall Number: ${item.callNumber}\nAddress: ${item.address}\nRoute: ${item.route}
      \nProduct Name: ${item.productsName}\nWarranty Terms:${item.warrantyTerms}\nService Type:${item.serviceType}`;

    Clipboard.setString(leadText);
    Alert.alert('Copied!', 'Text has been copied to your clipboard.');
  };

  const handleUpdateLocation = async () => {
    try {
      const myLoc = await useCurrentLocation();
      const { latitude, longitude } = myLoc.coords;

      if (!latitude || !longitude) {
        Alert.alert('Error', 'Unable to get your location. Please try again.');
        return;
      }

      const { success } = await UPDATE_CALL(item._id, {
        check_in_location: JSON.stringify({ latitude, longitude }),
      });

      if (success) {
        Alert.alert('Success', 'Location updated successfully.');
        refresh?.();
      }
    } catch (error) {
      console.log(error);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Unknown error occurred',
      );
    }
  };

  return (
    <Pressable
      className={`flex-row gap-2 ${active === item._id ? 'bg-[rgb(14,135,233)] border-white' : 'bg-white border-custom-black'} py-3 px-4 justify-between border-b  items-center`}
      onPress={() => setActive(item._id)}
    >
      {columnConfig.map(col => {
        if (col.isActions) {
          return (
            <View
              key={col.key}
              className="flex-row gap-1.5 items-center"
              style={{ width: columnWidths[col.key] || col.minWidth }}
            >
              <TouchableOpacity
                className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
                onPress={handleUpdateLocation}
              >
                <Location width={16} height={16} />
              </TouchableOpacity>
              <Text>|</Text>
              <TouchableOpacity
                className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
                onPress={handleCopy}
              >
                <Copy width={16} height={16} />
              </TouchableOpacity>
              <Text>|</Text>
              <TouchableOpacity
                className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
                onPress={() => nav.navigate('CallEdit', { id: item._id })}
              >
                <Pencil width={16} height={16} />
              </TouchableOpacity>
              <Text>|</Text>
              <TouchableOpacity
                className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
                onPress={() => nav.navigate('CallView', { id: item._id })}
              >
                <Eye width={16} height={16} color="#d9d9d9" />
              </TouchableOpacity>
            </View>
          );
        }

        let displayValue = item[col.key] ?? 'N/A';
        if (col.isDate && item[col.key]) {
          displayValue = format(new Date(item[col.key]), 'dd-MM-yyyy');
        }

        return (
          <Text
            key={col.key}
            className={`${active === item._id ? 'text-white' : 'text-custom-black'} text-sm whitespace-nowrap`}
            numberOfLines={1}
            style={{ width: columnWidths[col.key] || col.minWidth }}
          >
            {displayValue}
          </Text>
        );
      })}
    </Pressable>
  );
};

export default TableData;
