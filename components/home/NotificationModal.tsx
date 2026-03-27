import { Text, View, FlatList, Platform } from 'react-native';
import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../ui/Loader';
import Bell from '../../icons/Bell';
import { GET_NOTIFICATIONS } from '../../actions/authActions';

const NotificationModal = () => {
  const [notifications, setNotifications] = React.useState<any>([]);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(true); // To track if there are more pages to load
  const [isInitialLoad, setIsInitialLoad] = React.useState(true); // Helps differentiate initial fetch from pagination

  const { user } = useAuth();

  const renderItems = React.useCallback(({ item }: { item: any }) => {
    return (
      <View
        className="flex-row gap-2 bg-[#f9f9f9] border border-[#f0f0f0] rounded-md p-2"
      >
        <View className="rounded-full items-center justify-center bg-custom-black p-1.5 self-center">
          <Bell />
        </View>
        <View className="flex-1 basis-[75%] gap-2">
          <Text className="text-custom-black font-medium text-sm flex-shrink">
            {item.title}
          </Text>
          <Text className="text-gray-500 font-medium font-be-vietnam-pro-500 text-sm flex-shrink">
            {item.body}
          </Text>
          <Text className="text-gray-500 font-medium font-be-vietnam-pro-500 text-sm flex-shrink">
            on{' '}
            {new Date(item.sentAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}{' '}
            at{' '}
            {new Date(item.sentAt).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })}
          </Text>
        </View>
        <View className="items-center justify-center gap-2 flex-1 basis-[25%]">
          <Text className="font-medium text-blue-600 text-xs capitalize text-center">
            {item.customData.type.split('_').join(' ')}
          </Text>
          <Text className="text-xs text-gray-500 text-center">
            Status
          </Text>
        </View>
      </View>
    );
  }, []);

  const loadNotifications = React.useCallback(
    async (pageToFetch: number, isNewSearch: boolean) => {
      if (loading) {
        return; // Prevent multiple simultaneous fetches
      }
      if (!isNewSearch && !hasMore && pageToFetch > 1) {
        return; // Prevent loading more if there are no more pages for the current search
      }
      if (!user?._id) {
        console.warn('User ID is missing. Cannot fetch notifications.');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await GET_NOTIFICATIONS({
          id: user._id,
          page: pageToFetch,
        });
        if (isNewSearch) {
          setNotifications(response.data);
        } else {
          setNotifications((prevNotifications: any) => [
            ...prevNotifications,
            ...response.data,
          ]); // Append for pagination
        }

        setTotalPages(response.totalPages || 1); // Ensure totalPages is at least 1
        setHasMore(pageToFetch < (response.totalPages || 1)); // Update hasMore based on current page vs total pages
        setIsInitialLoad(false); // Mark initial load as complete
      } catch (err) {
        console.error('Failed to fetch businesses:', err);
        if (isNewSearch) {
          setNotifications([]); // Clear businesses only on a failed new search
        }
        setTotalPages(1);
        setHasMore(false);
        setIsInitialLoad(false);
      } finally {
        setLoading(false);
      }
    },
    [loading, hasMore, user?._id, page],
  );

  const handleLoadMore = React.useCallback(() => {
    // Trigger `setCurrentPage` to load the next page if conditions met
    if (!loading && hasMore && page < totalPages) {
      setPage(prevPage => prevPage + 1);
    }
  }, [loading, hasMore, page, totalPages]);

  React.useEffect(() => {
    setPage(1);
    setNotifications([]);
    setHasMore(true);
    setIsInitialLoad(true);
    loadNotifications(1, true);
  }, [user?._id]);

  const ListFooterComponent = () => {
    if (loading && notifications.length > 0) {
      return (
        <View>
          <Loader size="large" />
        </View>
      );
    }
    return null; // Don't show footer otherwise
  };
  const ListHeaderComponent = () => {
    return (
      <Text className="text-lg font-semibold text-custom-black text-center">
        Notification List
      </Text>
    );
  };
  return loading && isInitialLoad && notifications.length === 0 ? (
    <View className="my-2">
      <Loader size="large" />
    </View>
  ) : notifications.length === 0 && !loading && !isInitialLoad ? (
    <View className="w-full min-w-[40%] min-h-[20%] justify-center items-center">
      <Text className="text-custom-black text-base">No Notification found</Text>
    </View>
  ) : (
    <FlatList
      data={notifications}
      renderItem={renderItems}
      keyExtractor={item => item._id}
      // Use style prop instead of contentContainerClassName
      contentContainerClassName="my-2 gap-4 w-full"
      initialNumToRender={20} // Adjust based on average items visible on screen
      maxToRenderPerBatch={5}
      windowSize={11} // Render 5 screens above/below visible area
      removeClippedSubviews={Platform.OS === 'android'} // Use cautiously on Android
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5} // Trigger when 50% from the end
      ListFooterComponent={ListFooterComponent}
      ListHeaderComponent={ListHeaderComponent}
      // `onRefresh` and `refreshing` for pull-to-refresh
      refreshing={loading && page === 1} // Can be used for initial refresh
      onRefresh={() => {
        setPage(1);
        setHasMore(true);
        setIsInitialLoad(true);
        loadNotifications(1, true);
      }}
    />
  );
};

export default NotificationModal;
