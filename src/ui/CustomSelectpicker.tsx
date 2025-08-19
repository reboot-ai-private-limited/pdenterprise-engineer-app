import { View, Text, TouchableOpacity } from 'react-native';
import React, { useRef } from 'react';
import { Picker } from '@react-native-picker/picker';

const CustomSelectpicker = ({
  data,
  selectedValue,
  onValueChange,
  style,
  wrapperClassName,
  wrapperTextClassName = 'text-sm text-custom-black',
}: {
  data: { label: string; value: string }[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  style?: any;
  wrapperClassName?: string;
  wrapperTextClassName?: string;
}) => {
  const pickerRef = useRef<Picker<string>>(null);

  const displayLabel =
    data.find(item => item.value === selectedValue)?.label ||
    'Select an option';

  /**
   * Opens the native picker dialog.
   * This is triggered when the custom touchable area is pressed.
   */
  const openPicker = () => {
    if (pickerRef.current) {
      pickerRef.current.focus(); // Programmatically focus the hidden picker
    }
  };

  /**
   * Closes the native picker dialog.
   * This can be called programmatically, though the native picker usually closes on selection/cancellation.
   */
  const closePicker = () => {
    if (pickerRef.current) {
      pickerRef.current.blur(); // Programmatically blur the hidden picker
    }
  };
  return (
    <View className="items-stretch" style={{ ...style }}>
      {/*
        This is the custom-styled UI element that *looks* like a picker.
        It uses your NativeWind classes for styling.
        When pressed, it will trigger the native picker.
      */}
      <TouchableOpacity
        onPress={openPicker} // Call openPicker when the custom UI is touched
        className={wrapperClassName}
      >
        <Text className={wrapperTextClassName} numberOfLines={1}>
          {displayLabel}
        </Text>
      </TouchableOpacity>

      {/*
        The actual @react-native-picker/picker component.
        It is rendered but visually hidden (height: 1, opacity: 0, etc.)
        Its visibility is controlled by the `focus()` and `blur()` methods via `pickerRef`.
      */}
      <View className="h-0.5 overflow-hidden absolute opacity-0 w-full">
        <Picker
          ref={pickerRef} // Attach the ref to the Picker component
          selectedValue={selectedValue}
          onValueChange={onValueChange}
        >
          {/* Map your data array to Picker.Item components */}
          {data.map((item, index: string | number) => (
            <Picker.Item
              key={index} // Use value as key for uniqueness
              label={item.label}
              value={item.value}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
};

export default CustomSelectpicker;
