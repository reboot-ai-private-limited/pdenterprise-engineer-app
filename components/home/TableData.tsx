import { View, Text, TouchableOpacity, Alert, Pressable } from "react-native";
import React, { useState } from "react";
import { format } from "date-fns";
import columnConfig from "../../config/tableColumn.config";
import * as Clipboard from "expo-clipboard";
import Copy from "../../icons/Copy";
import Pencil from "../../icons/Pencil";
import Eye from "../../icons/Eye";
import Location from "../../icons/Location";
import { useCurrentLocation } from "../../hooks/useCurrentLocation";
import { UPDATE_CALL } from "../../actions/callActions";
import { useRouter } from "expo-router";
import * as ExpoLocation from "expo-location";
import LocationDisclosureModal from "../LocationDisclosureModal";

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
  const nav = useRouter();
  const [showLocationDisclosure, setShowLocationDisclosure] = useState(false);

  const handleCopy = async () => {
    const leadText = `Customer Name: ${item.customerName}\nContact Number: ${item.contactNumber}\nBrand: ${item.brandName}\nCall Number: ${item.callNumber}\nAddress: ${item.address}\nRoute: ${item.route}
      \nProduct Name: ${item.productsName}\nWarranty Terms:${item.warrantyTerms}\nService Type:${item.serviceType}`;

    await Clipboard.setStringAsync(leadText);
    Alert.alert("Copied!", "Text has been copied to your clipboard.");
  };

  const proceedWithLocationUpdate = async () => {
    try {
      const myLoc = await useCurrentLocation();
      const { latitude, longitude } = myLoc.coords;

      if (!latitude || !longitude) {
        Alert.alert("Error", "Unable to get your location. Please try again.");
        return;
      }

      const { success } = await UPDATE_CALL(item._id, {
        check_in_location: JSON.stringify({ latitude, longitude }),
      });

      if (success) {
        Alert.alert("Success", "Location updated successfully.");
        refresh?.();
      }
    } catch (error) {
      console.log(error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unknown error occurred",
      );
    }
  };

  const handleUpdateLocation = async () => {
    try {
      const { status } = await ExpoLocation.getForegroundPermissionsAsync();
      if (status === "granted") {
        await proceedWithLocationUpdate();
      } else {
        setShowLocationDisclosure(true);
      }
    } catch (error) {
      console.log(error);
      setShowLocationDisclosure(true);
    }
  };

  return (
    <Pressable
      className={`flex-row gap-2 ${active === item._id ? "bg-[rgb(14,135,233)] border-white" : "bg-white border-custom-black"} py-3 px-4 justify-between border-b  items-center`}
      onPress={() => setActive(item._id)}
    >
      {columnConfig.map((col) => {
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
                onPress={() => nav.push(`/home/call-edit?id=${item._id}`)}
              >
                <Pencil width={16} height={16} />
              </TouchableOpacity>
              <Text>|</Text>
              <TouchableOpacity
                className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
                onPress={() => nav.push(`/home/modal?id=${item._id}`)}
              >
                <Eye width={16} height={16} color="#d9d9d9" />
              </TouchableOpacity>
            </View>
          );
        }

        let displayValue = item[col.key] ?? "N/A";
        if (col.isDate && item[col.key]) {
          displayValue = format(new Date(item[col.key]), "dd-MM-yyyy");
        } else if (col.transform) {
          displayValue = col.transform(item[col.key]);
        }

        return (
          <Text
            key={col.key}
            className={`${active === item._id ? "text-white" : "text-custom-black"} text-sm whitespace-nowrap`}
            numberOfLines={1}
            style={{ width: columnWidths[col.key] || col.minWidth }}
          >
            {displayValue}
          </Text>
        );
      })}
      <LocationDisclosureModal
        visible={showLocationDisclosure}
        onAccept={() => {
          setShowLocationDisclosure(false);
          setTimeout(async () => {
            await proceedWithLocationUpdate();
          }, 300);
        }}
        onDeny={() => {
          setShowLocationDisclosure(false);
          Alert.alert(
            "Permission Denied",
            "Location permission is required to track your position for check-in."
          );
        }}
      />
    </Pressable>
  );
};

export default TableData;
