import { View, Text, ScrollView, ScrollViewInstance } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import columnConfig from '../config/tableColumn.config';

const DataTable = ({
  columnWidths,
  children,
}: {
  columnWidths: { [key: string]: number };
  children: React.ReactNode | React.ReactNode[];
}) => {
  const scrollViewRef = useRef<ScrollViewInstance>(null);

  const [scrollViewWidth, setScrollViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    if (scrollViewRef.current && scrollViewWidth > 0 && contentWidth > 0) {
      const scrollX = (contentWidth - scrollViewWidth) / 2;
      if (scrollX > 0) {
        // Only scroll if content is wider than the scroll view
        scrollViewRef.current.scrollTo({ x: scrollX, animated: false });
      }
    }
  }, [scrollViewWidth, contentWidth, columnWidths]);

  return (
    <ScrollView
      contentContainerClassName="gap-1 flex-col my-4"
      nestedScrollEnabled
      horizontal
      // ref={scrollViewRef}
      // onLayout={event => {
      //   setScrollViewWidth(event.nativeEvent.layout.width);
      // }}
      // onContentSizeChange={(width, height) => {
      //   setContentWidth(width);
      // }}
    >
      <View className="flex-row gap-4 bg-custom-black py-3 px-4 justify-between">
        {columnConfig.map(col => (
          <Text
            key={col.key}
            className="text-white text-sm font-medium mx-2 whitespace-nowrap"
            style={{ width: columnWidths[col.key] || col.minWidth }}
          >
            {col.header}
          </Text>
        ))}
      </View>
      <View className="">{children}</View>
    </ScrollView>
  );
};

export default DataTable;
