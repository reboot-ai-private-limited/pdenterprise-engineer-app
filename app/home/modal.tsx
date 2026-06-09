import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import useDialer from "@/hooks/useDialer";
import { useRedirectToMap } from "@/hooks/useRedirectToMap";
import useMediaViewer from "@/hooks/useMediaViewer";
import { GET_CALLS_BY_ID } from "@/actions/callActions";
import Loader from "@/ui/Loader";
import { vw } from "@/hooks/useDimesions";
import Eye from "@/icons/Eye";
import Copy from "@/icons/Copy";
import { useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import HistoryTimeline from "../../components/HistoryTimeline";
import MediaViewerModal from "../../components/MediaViewerModal";

const CallViewScreen = () => {
  const [callDetails, setCallDetails] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const { id } = useLocalSearchParams<{ id: string }>();

  const call = useDialer();

  const sendToMap = useRedirectToMap();

  const { visible, media, openMedia, closeMedia } = useMediaViewer();

  const load = useCallback(
    async function () {
      try {
        if (id) {
          setLoading(true);
          const { data, success } = await GET_CALLS_BY_ID(id);
          if (success) {
            setCallDetails(data.data);
          }
        }
      } catch (error) {
        console.log(error);
        setCallDetails({});
      } finally {
        setLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleCopy = async () => {
    const leadText = `Customer Name: ${callDetails.customerName}\nContact Number: ${callDetails.contactNumber}\nBrand: ${callDetails.brandName}\nCall Number: ${callDetails.callNumber}\nAddress: ${callDetails.address}\nRoute: ${callDetails.route}
    \nProduct Name: ${callDetails.productsName}\nWarranty Terms:${callDetails.warrantyTerms}\nService Type:${callDetails.serviceType}`;

    await Clipboard.setStringAsync(leadText);
    Alert.alert("Copied!", "Text has been copied to your clipboard.");
  };

  const handleViewMedia = (url: string) => {
    openMedia(url);
  };

  if (loading) {
    return (
      <View className="items-center justify-center flex-row">
        <Loader size="large" />
      </View>
    );
  }

  if (Object.keys(callDetails).length <= 0) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-custom-black text-lg font-semibold text-center">
          No Call Found or Something went wrong
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white px-5 py-4 gap-2">
      <View className="flex-row justify-between items-center">
        <Text className="text-custom-black text-center text-lg font-bold mb-4">
          Call Details of {callDetails.callNumber}
        </Text>
        <TouchableOpacity
          onPress={handleCopy}
          className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
        >
          <Copy />
        </TouchableOpacity>
      </View>
      {Object.keys(callDetails).length <= 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-custom-black text-lg font-semibold text-center">
            No Call Found or Something went wrong
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerClassName="gap-2">
          <Text className="text-custom-black text-base font-semibold">
            &bull; Customer Name: {callDetails.customerName}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Customer Address:{" "}
            {callDetails.address !== "" ? callDetails.address : "N/A"}
          </Text>
          <View className="flex-row gap-2">
            <Text className="text-custom-black text-base font-semibold">
              &bull; Mobile Number:
            </Text>
            <TouchableOpacity onPress={() => call(callDetails.contactNumber)}>
              <Text className="text-custom-black text-base font-semibold">
                {callDetails.contactNumber}
              </Text>
            </TouchableOpacity>
          </View>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Route: {callDetails.route !== "" ? callDetails.route : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Product Name: {callDetails.productsName}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Model Number:{" "}
            {callDetails.modelNumber !== "" ? callDetails.modelNumber : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Product Brand: {callDetails.brandName}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Product Warrrnty Terms: {callDetails.warrantyTerms}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Service Type: {callDetails.serviceType}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; T A T: {callDetails.TAT ? callDetails.TAT : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; N P S: {callDetails.NPS ? callDetails.NPS : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Parts: {callDetails.parts !== "" ? callDetails.parts : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Date of Purchase:{" "}
            {callDetails.dateofPurchase && callDetails.dateofPurchase !== ""
              ? format(new Date(callDetails.dateofPurchase), "eee, do MMM yyyy")
              : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Call Date:{" "}
            {callDetails.callDate && callDetails.callDate !== ""
              ? format(new Date(callDetails.callDate), "eee, do MMM yyyy")
              : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Visit Date:{" "}
            {callDetails.visitdate && callDetails.visitdate !== ""
              ? format(new Date(callDetails.visitdate), "eee, do MMM yyyy")
              : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Follow Up Date:{" "}
            {callDetails.followupdate && callDetails.followupdate !== ""
              ? format(new Date(callDetails.followupdate), "eee, do MMM yyyy")
              : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Remarks:{" "}
            {callDetails.remarks !== "" ? callDetails.remarks : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; User Id:{" "}
            {callDetails.iduser !== "" ? callDetails.iduser : "N/A"}
          </Text>
          <Text className="text-custom-black text-base font-semibold">
            &bull; User OD:{" "}
            {callDetails.oduser !== "" ? callDetails.oduser : "N/A"}
          </Text>
          <View className="items-center justify-start flex-row gap-2">
            <Text className="text-custom-black text-base font-semibold ">
              &bull; Check In Location:{" "}
            </Text>
            {callDetails.check_in_location ? (
              <TouchableOpacity
                className="flex-row items-center justify-center m-0 p-0"
                onPress={() =>
                  sendToMap({
                    latitude: JSON.parse(callDetails.check_in_location)
                      ?.latitude,
                    longitude: JSON.parse(callDetails.check_in_location)
                      ?.longitude,
                  })
                }
              >
                <Text className="text-custom-black text-base font-semibold">
                  View In Map
                </Text>
              </TouchableOpacity>
            ) : (
              <Text className="text-custom-black text-base font-semibold ">
                N/A
              </Text>
            )}
          </View>
          <Text className="text-custom-black text-base font-semibold">
            &bull; Service Images
          </Text>
          <View className="flex-row gap-2 flex-wrap justify-between">
            {callDetails.service_images?.length > 0 ? (
              callDetails.service_images?.map((image: any, index: number) => (
                <View className="relative" key={index}>
                  <Image
                    source={{ uri: image.secure_url }}
                    style={{ width: vw(45), height: 150 }}
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    className="absolute top-1 right-1 bg-green-500/50 p-1 rounded-full"
                    onPress={() => handleViewMedia(image.secure_url)}
                  >
                    <Eye width={vw(4.5)} height={vw(4.5)} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <Text className="text-custom-black text-base font-semibold">
                No Images Available
              </Text>
            )}
          </View>
          <HistoryTimeline history={callDetails?.history || []} />
          <MediaViewerModal
            visible={visible}
            url={media?.url ?? null}
            type={media?.type ?? null}
            onClose={closeMedia}
          />
        </ScrollView>
      )}
    </View>
  );
};

export default CallViewScreen;
