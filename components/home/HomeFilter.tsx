import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Platform, Text, TextInput, TouchableOpacity, View } from "react-native";
import { DOWNLOAD_ROUTE_CALLS, GET_CALL_FILTERS } from "../../actions/callActions";
import { useAuth } from "../../hooks/useAuth";
import SearchableMultiSelect from "../../ui/SearchableMultiSelect";
import { vw } from "../../hooks/useDimesions";
import CustomSelectpicker from "../../ui/CustomSelectpicker";

const HomeFilter = ({
  status,
  setStatus,
  startCallDate,
  setStartCallDate,
  endCallDate,
  setEndCallDate,
  searchFilter,
  setSearchFilter,
  setIsSearched,
  route,
  setRoute,
}: {
  status: string;
  setStatus: (arg: string) => void;
  startCallDate: Date | null;
  setStartCallDate: (arg: Date | null) => void;
  endCallDate: Date | null;
  setEndCallDate: (arg: Date | null) => void;
  searchFilter: string;
  setSearchFilter: (arg: string) => void;
  productName: string;
  setProductName: (arg: string) => void;
  setIsSearched: (arg: boolean) => void;
  route: string[];
  setRoute: (arg: string[]) => void;
}) => {
  const [jobStatus, setJobStatus] = useState([]);
  const [productNames, setProductNames] = useState<any>([]);
  const [routes, setRoutes] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const { user } = useAuth();
  const [openCallStartDate, setOpenCallStartDate] = useState(false);
  const [openCallEndDate, setOpenCallEndDate] = useState(false);

  const loadFilters = useCallback(async function () {
    try {
      const data = await GET_CALL_FILTERS(user?._id);
      setJobStatus(
        data.data.jobStatuss.filter(
          (item: any) =>
            item !== "CLOSED" && item !== "CANCEL" && item !== "Pending",
        ),
      );
      setProductNames(data.data.products);
      setRoutes(data.data.routes || []);
    } catch (error) {
      console.log(error);
    }
  }, [user?._id]);

  useEffect(() => {
    loadFilters();
  }, [loadFilters]);

  const handleDownload = async () => {
    setDownloading(true);
    const result = await DOWNLOAD_ROUTE_CALLS(route);
    setDownloading(false);
    if (!result.success) Alert.alert("Download", result.message || "Download failed");
  };

  return (
    <>
      <View className="mx-5 my-4 flex-row flex-wrap gap-2">
        <TextInput
          placeholder="Search by name, contact, model number, serial, parts"
          value={searchFilter}
          placeholderTextColor="#444444"
          onChangeText={(text) => {
            text.trim() !== "" ? setIsSearched(true) : setIsSearched(false);
            setSearchFilter(text);
          }}
          className="bg-white/10 border border-custom-black rounded-2xl text-sm text-custom-black basis-full py-2 px-4"
        />
        {/* <TouchableOpacity
          className="bg-white/10 border border-main-gray-border rounded-2xl p-2 justify-center"
          style={{ width: vw(44.5) }}
          onPress={() => setOpenCallStartDate(true)}
        >
          <Text className="text-sm text-custom-black">
            {startCallDate
              ? new Date(startCallDate as Date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Choose Call Start Date'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-white/10 border border-main-gray-border rounded-2xl p-2 justify-center"
          style={{ width: vw(44.5) }}
          onPress={() => setOpenCallEndDate(true)}
        >
          <Text className="text-sm text-custom-black">
            {endCallDate
              ? new Date(endCallDate as Date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Choose Call End Date'}
          </Text>
        </TouchableOpacity> */}
        {/* <CustomSelectpicker
          data={[{ label: 'By Products', value: '' }].concat(
            productNames.map((type: any) => ({
              label: type.productname,
              value: type.productname,
            })),
          )}
          selectedValue={productName}
          onValueChange={itemValue => setProductName(itemValue)}
          style={{ width: vw(44.5) }}
          wrapperClassName="bg-white/10 border border-custom-black rounded-2xl relative p-2"
        /> */}
        <CustomSelectpicker
          data={[{ label: "By Status", value: "" }].concat(
            jobStatus
              .filter((s) => s !== "CANCEL" && s !== "CLOSED")
              .map((stat) => ({ label: stat, value: stat })),
          )}
          selectedValue={status}
          onValueChange={(itemValue) => setStatus(itemValue)}
          style={{ width: vw(91) }}
          wrapperClassName="bg-white/10 border border-custom-black rounded-2xl relative p-2"
        />
        <SearchableMultiSelect
          title="By Route"
          placeholder="Search route"
          options={routes}
          selected={route}
          onChange={setRoute}
          style={{ width: vw(route.length ? 62 : 91) }}
        />
        {route.length > 0 && (
          <TouchableOpacity
            onPress={handleDownload}
            disabled={downloading}
            className="bg-black rounded-2xl justify-center items-center px-3"
            style={{ width: vw(28), opacity: downloading ? 0.6 : 1 }}
          >
            <Text className="text-white text-sm font-medium">
              {downloading ? "Preparing..." : "Download"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {openCallStartDate && (
        <DateTimePicker
          value={startCallDate || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              //   setFilterDate(null);
              setStartCallDate(null);
              setOpenCallStartDate(false);
              return;
            }

            const currentDate = selectedDate || startCallDate; // Fallback to current date if user cancels
            setOpenCallStartDate(Platform.OS === "ios");
            setStartCallDate(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}
      {openCallEndDate && (
        <DateTimePicker
          value={endCallDate || new Date()} // Ensure a valid Date object is passed
          mode="date" // Use 'date' mode
          display={Platform.OS === "ios" ? "spinner" : "default"} // 'spinner' for iOS, 'default' (calendar) for Android
          onChange={(event: any, selectedDate?: Date) => {
            if (event.type === "dismissed") {
              //   setFilterDate(null);
              setEndCallDate(null);
              setOpenCallEndDate(false);
              return;
            }

            const currentDate = selectedDate || endCallDate; // Fallback to current date if user cancels
            setOpenCallEndDate(Platform.OS === "ios");
            setEndCallDate(currentDate);
          }}
          minimumDate={new Date(1900, 0, 1)} // Example: Set minimum date
          timeZoneName="Asia/Kolkata" // Use timeZoneName for RNDTP
        />
      )}
    </>
  );
};

export default HomeFilter;
