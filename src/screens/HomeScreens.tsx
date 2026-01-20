import { FlatList, Platform, Text, View } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import TopHeader from '../components/home/TopHeader';
import HomeFilter from '../components/home/HomeFilter';
import { GET_CALLS } from '../actions/callActions';
import { format } from 'date-fns';
import DataTable from '../ui/DataTable';
import TableData from '../components/home/TableData';
import Loader from '../ui/Loader';
import columnConfig from '../config/tableColumn.config';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import FABBtn from '../ui/FABBtn';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

const HomeScreens = () => {
  const [loading, setLoading] = useState(false);

  const [allCalls, setAllCalls] = useState<any>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [productNames, setProductNames] = useState('');
  const [jobStatus, setJobStatus] = useState('');
  const [startCallDate, setStartCallDate] = useState<Date | null>(null);
  const [endCallDate, setEndCallDate] = useState<Date | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSearched, setIsSearched] = useState(false);

  const [active, setActive] = useState('');

  const [calculatedColumnWidths, setCalculatedColumnWidths] = useState<
    Record<string, number>
  >({});

  const { params } = useRoute<any>();

  const shouldLoad = params && params.isUpdated;

  const { user } = useAuth();

  const load = useCallback(
    async function () {
      try {
        setLoading(true);
        const { success, data } = await GET_CALLS({
          engineer: user?._id,
          jobStatus,
          startCallDate: startCallDate
            ? format(startCallDate, 'yyyy-MM-dd')
            : undefined,
          endCallDate: endCallDate
            ? format(endCallDate, 'yyyy-MM-dd')
            : undefined,
          number: searchFilter,
          page: currentPage,
          productNames,
        });
        if (success) {
          const filteredCalls = isSearched
            ? data.data
            : data.data.filter(
                (call: any) =>
                  call.jobStatus !== 'CLOSED' &&
                  call.jobStatus !== 'CANCEL' &&
                  call.jobStatus !== 'Pending',
              );
          if (currentPage === 1) {
            setAllCalls(filteredCalls);
          } else {
            setAllCalls((prevCalls: any) => [...prevCalls, ...filteredCalls]);
          }
          setTotalPages(data.totalPages);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    },
    [
      user,
      jobStatus,
      productNames,
      startCallDate,
      endCallDate,
      searchFilter,
      currentPage,
    ],
  );

  const scrollOffset = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler(event => {
    scrollOffset.value = event.contentOffset.y;
  });

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setCurrentPage(1);
  }, [productNames, jobStatus, startCallDate, endCallDate, searchFilter]);

  useEffect(() => {
    const newWidths: Record<string, number> = {};
    columnConfig.forEach(col => {
      let maxWidth = col.minWidth; // Start with a minimum width

      maxWidth = Math.max(maxWidth, col.header.length);

      // Measure data content width
      allCalls.forEach((item: any) => {
        let value = item[col.key];
        if (col.isDate && value) {
          value = format(new Date(value), 'dd-MM-yyyy');
        } else if (col.isActions) {
          // Estimate width for action buttons (e.g., "View" + "Edit" + padding)
          value = 'View Edit'; // Sum of text lengths
          maxWidth = Math.max(maxWidth, value.length); // Estimate for buttons + padding
        }
        if (value && !col.isActions) {
          // Don't re-calculate actions width based on data value
          maxWidth = Math.max(maxWidth, value.toString().length); // Add padding for data
        }
      });
      newWidths[col.key] = maxWidth;
    });
    setCalculatedColumnWidths(newWidths);
  }, [allCalls]);

  useFocusEffect(
    useCallback(() => {
      if (shouldLoad) {
        load();
      }
    }, []),
  );

  return (
    <View className="flex-1 bg-white relative">
      <TopHeader />
      <HomeFilter
        productName={productNames}
        setProductName={setProductNames}
        setStatus={setJobStatus}
        status={jobStatus}
        setStartCallDate={setStartCallDate}
        setEndCallDate={setEndCallDate}
        startCallDate={startCallDate}
        endCallDate={endCallDate}
        setSearchFilter={setSearchFilter}
        searchFilter={searchFilter}
        setIsSearched={setIsSearched}
      />
      <DataTable columnWidths={calculatedColumnWidths}>
        {allCalls.length <= 0 ? (
          <View className="items-center justify-center flex-row">
            <Text className="text-center text-custom-black font-medium text-xl">
              No Calls Found
            </Text>
          </View>
        ) : (
          <Animated.FlatList
            data={allCalls}
            onScroll={scrollHandler}
            renderItem={({ item }) => (
              <TableData
                columnWidths={calculatedColumnWidths}
                item={item}
                active={active}
                setActive={setActive}
                refresh={load}
              />
            )}
            keyExtractor={(item: any) => item._id}
            refreshing={loading && currentPage === 1 && allCalls.length === 0}
            contentContainerClassName="flex-grow mt-2"
            windowSize={11}
            removeClippedSubviews={Platform.OS === 'android'}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              if (!loading && currentPage < totalPages) {
                setCurrentPage(prevPage => prevPage + 1);
              }
            }}
            onRefresh={() => {
              setCurrentPage(1);
              setProductNames('');
              setJobStatus('');
              setStartCallDate(null);
              setEndCallDate(null);
              setSearchFilter('');
            }}
            initialNumToRender={20}
            ListFooterComponent={() => {
              if (loading) {
                return (
                  <View className="my-2 flex-row justify-center items-center">
                    <Loader size="large" />
                  </View>
                );
              }
              return null;
            }}
          />
        )}
      </DataTable>
      <FABBtn scrollOffset={scrollOffset} />
    </View>
  );
};

export default HomeScreens;
