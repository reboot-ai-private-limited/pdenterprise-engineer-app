import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Platform,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  GET_CALLS_BY_ID,
  UPDATE_CALL,
  UPDATE_CALL_IMAGES,
  GET_CALL_ADD_FILTER,
} from "@/actions/callActions";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import CustomSelectpicker from "@/ui/CustomSelectpicker";
import Close from "@/icons/Close";
import { vh, vw } from "@/hooks/useDimesions";
import { getDocumentAsync as pick } from "expo-document-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import Loader from "@/ui/Loader";
import DateTimePicker from "@react-native-community/datetimepicker";

const CallEditScreen = () => {
  const [callDetails, setCallDetails] = useState<any>({});
  const [brands, setBrands] = useState<any>([]);
  const [jobStatus, setJobStatus] = useState<any>([]);
  const [warrantyTerms, setWarrantyTerms] = useState<any>([]);
  const [serviceTypes, setServiceTypes] = useState<any>([]);
  const [allProducts, setAllProducts] = useState<any>([]);
  const [dealers, setDealers] = useState<any>([]);

  const [callDate, setCallDate] = useState<Date | null>(null);
  const [visitDate, setVisitDate] = useState<Date | null>(null);
  const [callNumber, setCallNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [address, setAddress] = useState("");
  const [route, setRoute] = useState("");
  const [brandName, setBrandName] = useState("");
  const [warrantyTerm, setWarrantyTerm] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [status, setStatus] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [productsName, setProductsName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [TAT, setTAT] = useState("");
  const [remarks, setRemarks] = useState("");
  const [parts, setParts] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [iduser, setIduser] = useState("");
  const [closerCode, setCloserCode] = useState("");
  const [dateofPurchase, setDateofPurchase] = useState<Date | null>(null);
  const [oduser, setOduser] = useState("");
  const [followupdate, setFollowupdate] = useState<Date | null>(null);
  const [gddate, setGddate] = useState<Date | null>(null);
  const [receivefromEngineer, setReceivefromEngineer] = useState("");
  const [dealer, setDealer] = useState("");

  const [openCallDate, setOpenCallDate] = useState(false);
  const [openVisitDate, setOpenVisitDate] = useState(false);
  const [openDateofPurchase, setOpenDateofPurchase] = useState(false);
  const [openFollowupdate, setOpenFollowupdate] = useState(false);
  const [openGddate, setOpenGddate] = useState(false);
  const [serviceImages, setServiceImages] = useState<any>([]);
  const [loading, setLoading] = useState(false);

  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const nav = useRouter();

  const load = useCallback(
    async function () {
      try {
        if (id) {
          const { data, success } = await GET_CALLS_BY_ID(id);
          if (success) {
            setCallDetails(data.data);
            setCallDate(
              data.data.callDate ? new Date(data.data.callDate) : null,
            );
            setVisitDate(
              data.data.visitdate ? new Date(data.data.visitdate) : null,
            );
            setCallNumber(data.data.callNumber);
            setCustomerName(data.data.customerName);
            setAddress(data.data.address);
            setRoute(data.data.route);
            setContactNumber(data.data.contactNumber);
            setBrandName(data.data.brandName);
            setWarrantyTerm(data.data.warrantyTerms);
            setServiceType(data.data.serviceType);
            setStatus(data.data.jobStatus);
            setProductsName(data.data.productsName);
            setWhatsappNumber(data.data.whatsappNumber);
            setTAT(data.data.TAT?.toString());
            setRemarks(data.data.remarks);
            setParts(data.data.parts);
            setModelNumber(data.data.modelNumber);
            setIduser(data.data.iduser);
            setCloserCode(data.data.closerCode);
            setDateofPurchase(
              data.data.dateofPurchase
                ? new Date(data.data.dateofPurchase)
                : null,
            );
            setOduser(data.data.oduser);
            setFollowupdate(
              data.data.followupdate ? new Date(data.data.followupdate) : null,
            );
            setGddate(data.data.gddate ? new Date(data.data.gddate) : null);
            setReceivefromEngineer(data.data.receivefromEngineer?.toString());
            setDealer(data.data.dealer?._id ?? data.data.dealer ?? "");
            setServiceImages(data.data.service_images ?? []);
          }
        }
      } catch (error) {
        console.log(error);
        setCallDetails({});
      }
    },
    [id],
  );

  const loadFilters = useCallback(async function () {
    try {
      const data = await GET_CALL_ADD_FILTER();
      if (!data.success) return;
      setBrands(data.data?.brands);
      setJobStatus(
        data.data?.status.filter(
          (item: any) =>
            item.jobstatusName !== "CLOSED" &&
            item.jobstatusName !== "CANCEL" &&
            item.jobstatusName !== "Pending",
        ),
      );
      setWarrantyTerms(data.data?.warrenty);
      setServiceTypes(data.data?.service);
      setAllProducts(data.data?.products);
      setDealers(data.data?.dealers ?? []);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDocumentPicker() {
    try {
      if (serviceImages.length > 0) {
        for (const image of serviceImages) {
          if (image.hasOwnProperty("uri")) {
            Alert.alert("Error", "Please upload all the files before add new.");
            return;
          }
        }
      }
      const result = await pick({
        type: "*/*",
        multiple: false,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];

      if (asset.size && asset.size > 10000000) {
        Alert.alert("Error", "Size should be less than 10 MB.");
        return;
      }

      const fileType = asset.mimeType ?? "";

      if (!fileType.startsWith("image/") && fileType !== "video/mp4") {
        Alert.alert("Error", "Please select an Image or MP4 video.");
        return;
      }

      setServiceImages((prevImages: any) => [
        ...prevImages,
        { uri: asset.uri, name: asset.name, type: fileType },
      ]);
    } catch (error) {
      console.log(error);
      Alert.alert(
        "Error",
        error instanceof Error
          ? error.message
          : "Failed to update profile picture. Please try again.",
      );
    }
  }

  async function addCallFiles() {
    try {
      const formData = new FormData();

      if (serviceImages.length === 0) {
        formData.append("service_images", JSON.stringify([]));
      } else {
        serviceImages.forEach((image: any) => {
          if (image.hasOwnProperty("uri")) {
            formData.append("service_images", image);
          }
        });

        const channgedPicture = serviceImages?.filter((img: any) =>
          img.hasOwnProperty("public_id"),
        );

        if (channgedPicture?.length > 0) {
          formData.append(
            "service_images",
            JSON.stringify(channgedPicture ?? []),
          );
        }
      }

      if (dealer) {
        formData.append("dealer", dealer);
      }

      const { success } = await UPDATE_CALL_IMAGES(id, formData);

      if (success) {
        Alert.alert(
          "Success",
          "Service Completation files updated successfully.",
        );
        await load();
      }
    } catch (error) {
      console.log(error);
      Alert.alert(
        "Error",
        "Failed to update Service Completation files. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateCall() {
    try {
      if (serviceImages.length > 0) {
        for (const image of serviceImages) {
          if (image.hasOwnProperty("uri")) {
            Alert.alert("Error", "Please upload all the files before update.");
            return; // This return now correctly exits the handleDocumentPicker function
          }
        }
      }
      setLoading(true);

      const { success } = await UPDATE_CALL(id, {
        callDate: callDate
          ? new Date(
              Date.UTC(
                callDate.getFullYear(),
                callDate.getMonth(),
                callDate.getDate(),
              ),
            )
          : null,
        visitdate: visitDate
          ? new Date(
              Date.UTC(
                visitDate.getFullYear(),
                visitDate.getMonth(),
                visitDate.getDate(),
              ),
            )
          : null,
        callNumber,
        brandName,
        customerName,
        address,
        route,
        contactNumber,
        whatsappNumber,
        productsName,
        warrantyTerms: warrantyTerm,
        TAT: TAT && TAT.trim() ? parseInt(TAT) : 0,
        serviceType,
        remarks,
        parts,
        jobStatus: status,
        modelNumber,
        iduser,
        closerCode,
        dateofPurchase: dateofPurchase
          ? new Date(
              Date.UTC(
                dateofPurchase.getFullYear(),
                dateofPurchase.getMonth(),
                dateofPurchase.getDate(),
              ),
            )
          : null,
        oduser,
        followupdate: followupdate
          ? new Date(
              Date.UTC(
                followupdate.getFullYear(),
                followupdate.getMonth(),
                followupdate.getDate(),
              ),
            )
          : null,
        gddate: gddate
          ? new Date(
              Date.UTC(
                gddate.getFullYear(),
                gddate.getMonth(),
                gddate.getDate(),
              ),
            )
          : null,
        receivefromEngineer:
          receivefromEngineer && receivefromEngineer.trim()
            ? parseInt(receivefromEngineer)
            : null,
        dealer: dealer || null,
        service_images: JSON.stringify(serviceImages),
        changedBy: {
          name: user?.engineername || user?.name || "Engineer",
          role: "engineer",
          userId: user?._id || user?.id || null,
        },
      });

      if (success) {
        Alert.alert("Success", "Call updated successfully.");
        nav.replace("/home?isUpdated=true");
      } else {
        throw new Error("Failed to update call.");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to update call. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function removeImage(index: number) {
    const updatedImages = [...serviceImages];
    updatedImages.splice(index, 1);
    setServiceImages(updatedImages);
  }

  return (
    <>
      <View className="flex-1 bg-white px-5 py-4 gap-2">
        <View className="flex-row justify-between items-center mb-4">
          <TouchableOpacity
            className="items-center justify-center flex-row"
            onPress={() => nav.back()}
          >
            <Text className="text-custom-black text-3xl font-semibold text-center">
              &larr;
            </Text>
          </TouchableOpacity>
          <Text className="text-custom-black text-center text-lg font-bold mt-2">
            Edit Call Details {callDetails.callNumber}
          </Text>
          <Text />
        </View>
        <ScrollView contentContainerClassName="gap-3">
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Call Date
            </Text>
            <TouchableOpacity
              className="border border-custom-black rounded-lg py-1 px-2"
              onPress={() => setOpenCallDate(true)}
            >
              <Text className="text-sm">
                {callDate
                  ? format(callDate, "eee do MMM yyyy")
                  : "Select Call Date"}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Visit Date
            </Text>
            <TouchableOpacity
              className="border border-custom-black rounded-lg py-1 px-2"
              onPress={() => setOpenVisitDate(true)}
            >
              <Text className="text-sm">
                {visitDate
                  ? format(visitDate, "eee do MMM yyyy")
                  : "Select Visit Date"}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Call Number
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={callNumber}
              onChangeText={(text) => setCallNumber(text)}
              placeholder="Enter Call Number"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Brands
            </Text>
            <CustomSelectpicker
              data={[{ label: "Brands", value: "" }].concat(
                brands.map((brand: any) => ({
                  label: brand.brandname,
                  value: brand.brandname,
                })),
              )}
              selectedValue={brandName}
              onValueChange={(itemValue) => setBrandName(itemValue)}
              wrapperClassName="bg-white/10 border border-custom-black rounded-lg relative p-2"
              wrapperTextClassName="text-sm text-custom-black"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Customer Name
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={customerName}
              onChangeText={(text) => setCustomerName(text)}
              placeholder="Enter Customer Name"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Customer Address
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={address}
              onChangeText={(text) => setAddress(text)}
              placeholder="Enter Customer Address"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">Route</Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={route}
              onChangeText={(text) => setRoute(text)}
              placeholder="Enter Route"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">Dealer</Text>
            <CustomSelectpicker
              data={[{ label: "Select Dealer", value: "" }].concat(
                dealers.map((d: any) => ({
                  label: `${d.name} (${d.dealerCode})`,
                  value: d._id,
                })),
              )}
              selectedValue={dealer}
              onValueChange={(itemValue) => setDealer(itemValue)}
              wrapperClassName="bg-white/10 border border-custom-black rounded-lg relative p-2"
              wrapperTextClassName="text-sm text-custom-black"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Customer Contact Number
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={contactNumber}
              onChangeText={(text) => setContactNumber(text)}
              inputMode="tel"
              placeholder="Enter Contact Number"
              keyboardType="phone-pad"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Customer Whatsapp Number
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={whatsappNumber}
              onChangeText={(text) => setWhatsappNumber(text)}
              placeholder="Enter WhatsApp Number"
              inputMode="tel"
              keyboardType="phone-pad"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Product Name
            </Text>
            <CustomSelectpicker
              data={[{ label: "By Products", value: "" }].concat(
                allProducts.map((prod: any) => ({
                  label: prod.productname,
                  value: prod.productname,
                })),
              )}
              selectedValue={productsName}
              onValueChange={(itemValue) => setProductsName(itemValue)}
              wrapperClassName="bg-white/10 border border-custom-black rounded-lg relative p-2"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Warranty Terms
            </Text>
            <CustomSelectpicker
              data={[{ label: "By Warrenty Terms", value: "" }].concat(
                warrantyTerms.map((wrt: any) => ({
                  label: wrt.warrantytype,
                  value: wrt.warrantytype,
                })),
              )}
              selectedValue={warrantyTerm}
              onValueChange={(itemValue) => setWarrantyTerm(itemValue)}
              wrapperClassName="bg-white/10 border border-custom-black rounded-lg relative p-2"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">T A T</Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={TAT}
              onChangeText={(text) => setTAT(text)}
              placeholder="Enter T A T"
              inputMode="decimal"
              keyboardType="phone-pad"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Service Types
            </Text>
            <CustomSelectpicker
              data={[{ label: "By Service Types", value: "" }].concat(
                serviceTypes.map((type: any) => ({
                  label: type.servicetype,
                  value: type.servicetype,
                })),
              )}
              selectedValue={serviceType}
              onValueChange={(itemValue) => setServiceType(itemValue)}
              wrapperClassName="bg-white/10 border border-custom-black rounded-lg relative p-2"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Remarks
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={remarks}
              onChangeText={(text) => setRemarks(text)}
              placeholder="Enter Remarks"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">Parts</Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={parts}
              onChangeText={(text) => setParts(text)}
              placeholder="Enter Parts"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Job Status
            </Text>
            <CustomSelectpicker
              data={[{ label: "By Status", value: "" }].concat(
                jobStatus.map((stat: any) => ({
                  label: stat.jobstatusName,
                  value: stat.jobstatusName,
                })),
              )}
              selectedValue={status}
              onValueChange={(itemValue) => setStatus(itemValue)}
              wrapperClassName="bg-white/10 border border-custom-black rounded-lg relative p-2"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Model Number
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={modelNumber}
              onChangeText={(text) => setModelNumber(text)}
              placeholder="Enter Model Number"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              IDU Serial Number
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={iduser}
              onChangeText={(text) => setIduser(text)}
              placeholder="Enter IDU Serial Number"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              ODU Serial Number
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={oduser}
              onChangeText={(text) => setOduser(text)}
              placeholder="Enter ODU Serial Number"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Closer Code
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={closerCode}
              onChangeText={(text) => setCloserCode(text)}
              placeholder="Enter Closer Code"
              keyboardType="default"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Date of Purchase
            </Text>
            <TouchableOpacity
              className="border border-custom-black rounded-lg py-1 px-2"
              onPress={() => setOpenDateofPurchase(true)}
            >
              <Text className="text-sm">
                {dateofPurchase
                  ? format(dateofPurchase, "eee do MMM yyyy")
                  : "Select Purchase Date"}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Follow-Up Date
            </Text>
            <TouchableOpacity
              className="border border-custom-black rounded-lg py-1 px-2"
              onPress={() => setOpenFollowupdate(true)}
            >
              <Text className="text-sm">
                {followupdate
                  ? format(followupdate, "eee do MMM yyyy")
                  : "Select Follow-up Date"}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              GD Date
            </Text>
            <TouchableOpacity
              className="border border-custom-black rounded-lg py-1 px-2"
              onPress={() => setOpenGddate(true)}
            >
              <Text className="text-sm">
                {gddate ? format(gddate, "eee do MMM yyyy") : "Select GD Date"}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Receive from Engineer
            </Text>
            <TextInput
              className="border border-custom-black rounded-lg p-1 text-sm"
              value={receivefromEngineer}
              onChangeText={(text) => setReceivefromEngineer(text)}
              placeholder="Enter Receive Amount from Customer"
              inputMode="decimal"
              keyboardType="phone-pad"
              placeholderTextColor="#090909"
            />
          </View>
          <View className="gap-2">
            <Text className="text-sm font-medium text-custom-black">
              Service Completation Images
            </Text>
            <TouchableOpacity
              className="border border-custom-black rounded-lg"
              onPress={handleDocumentPicker}
            >
              <Text className="text-sm p-1 text-custom-black">
                Choose Image
              </Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row gap-2 flex-wrap">
            {serviceImages.map((image: any, index: number) => {
              // Check if the item is a video by its type or secure_url
              const isVideo =
                image.type?.startsWith("video/") ||
                (image.content_type && image.content_type.startsWith("video/"));

              // Determine the correct source, preferring secure_url if available
              const sourceUri = image.secure_url || image.uri;

              return (
                <View key={index} className="relative">
                  <TouchableOpacity
                    className="absolute top-2 right-2 z-[1100]"
                    onPress={() => removeImage(index)}
                  >
                    <Close width={18} height={18} />
                  </TouchableOpacity>

                  {isVideo ? (
                    <VideoPlayerComponent sourceUri={sourceUri} />
                  ) : (
                    <Image
                      source={{ uri: sourceUri }}
                      className="h-36 rounded-lg"
                      style={{ width: vw(40.5), height: vh(20.5) }}
                    />
                  )}
                  {image.uri && (
                    <TouchableOpacity
                      className="bg-blue-600 px-2.5 py-1 rounded-lg absolute left-0 bottom-2 w-full"
                      onPress={addCallFiles}
                    >
                      <Text className="text-white font-medium text-base text-center">
                        Add
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
          <TouchableOpacity
            className="bg-custom-black py-2 px-4 rounded-lg my-2 flex-row items-center justify-center gap-2"
            onPress={handleUpdateCall}
            disabled={loading}
          >
            {loading && <Loader size="small" color="#d9d9d9" />}
            <Text className="text-white text-sm font-medium text-center">
              Confirm
            </Text>
          </TouchableOpacity>
          <View className="h-5" />
        </ScrollView>
      </View>

      {openCallDate && (
        <DateTimePicker
          value={callDate || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              setCallDate(null);
              setOpenCallDate(false);
              return;
            }

            const currentDate = selectedDate || callDate; // Fallback to current date if user cancels
            setOpenCallDate(Platform.OS === "ios");
            setCallDate(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}

      {openVisitDate && (
        <DateTimePicker
          value={visitDate || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              setVisitDate(null);
              setOpenVisitDate(false);
              return;
            }

            const currentDate = selectedDate || visitDate; // Fallback to current date if user cancels
            setOpenVisitDate(Platform.OS === "ios");
            setVisitDate(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}

      {openDateofPurchase && (
        <DateTimePicker
          value={dateofPurchase || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              setDateofPurchase(null);
              setOpenDateofPurchase(false);
              return;
            }

            const currentDate = selectedDate || dateofPurchase; // Fallback to current date if user cancels
            setOpenDateofPurchase(Platform.OS === "ios");
            setDateofPurchase(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}

      {openFollowupdate && (
        <DateTimePicker
          value={followupdate || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              //   setFilterDate(null);
              setFollowupdate(null);
              setOpenFollowupdate(false);
              return;
            }

            const currentDate = selectedDate || followupdate; // Fallback to current date if user cancels
            setOpenFollowupdate(Platform.OS === "ios");
            setFollowupdate(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}

      {openGddate && (
        <DateTimePicker
          value={gddate || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              setGddate(null);
              setOpenGddate(false);
              return;
            }

            const currentDate = selectedDate || gddate; // Fallback to current date if user cancels
            setOpenGddate(Platform.OS === "ios");
            setGddate(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}
    </>
  );
};

const VideoPlayerComponent = ({ sourceUri }: { sourceUri: string }) => {
  const player = useVideoPlayer(sourceUri, (player) => {
    player.loop = false;
  });

  return (
    <VideoView
      player={player}
      style={{ width: vw(40.5), height: vh(20.5) }}
      fullscreenOptions={{ enable: true }}
      allowsPictureInPicture
    />
  );
};

export default CallEditScreen;
