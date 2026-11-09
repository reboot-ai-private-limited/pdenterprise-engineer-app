import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Close from "../icons/Close";

type Props = {
  title: string;
  placeholder?: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  style?: any;
  wrapperClassName?: string;
};

/**
 * Picker with a search box and checkboxes: choose one or many values.
 */
const SearchableMultiSelect = ({
  title,
  placeholder = "Search",
  options,
  selected,
  onChange,
  style,
  wrapperClassName = "bg-white/10 border border-custom-black rounded-2xl p-2",
}: Props) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value],
    );
  };

  const label =
    selected.length === 0
      ? title
      : selected.length === 1
        ? selected[0]
        : `${selected.length} selected`;

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <View style={style}>
      <TouchableOpacity className={wrapperClassName} onPress={() => setOpen(true)}>
        <Text
          numberOfLines={1}
          className={`text-sm ${selected.length ? "text-custom-black font-medium" : "text-custom-black"}`}
        >
          {label}
        </Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable
          className="flex-1 bg-black/50 justify-center items-center"
          onPress={close}
        >
          <Pressable
            className="bg-white rounded-2xl w-[90%] max-h-[75%] p-4"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-semibold text-custom-black">{title}</Text>
              <TouchableOpacity onPress={close} hitSlop={10}>
                <Close />
              </TouchableOpacity>
            </View>

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={placeholder}
              placeholderTextColor="#444444"
              autoCorrect={false}
              className="border border-custom-black rounded-xl text-sm text-custom-black py-2 px-4 mb-3"
            />

            <FlatList
              data={visible}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text className="text-center text-custom-black py-4">Nothing found</Text>
              }
              renderItem={({ item }) => {
                const checked = selected.includes(item);
                return (
                  <TouchableOpacity
                    onPress={() => toggle(item)}
                    className="flex-row items-center py-3 border-b border-gray-200"
                  >
                    <View
                      className={`w-5 h-5 mr-3 rounded border items-center justify-center ${checked ? "bg-black border-black" : "border-custom-black"}`}
                    >
                      {checked && <Text className="text-white text-xs">✓</Text>}
                    </View>
                    <Text className="text-base text-custom-black flex-1">{item}</Text>
                  </TouchableOpacity>
                );
              }}
            />

            <View className="flex-row justify-between mt-3">
              <TouchableOpacity onPress={() => onChange([])} disabled={selected.length === 0}>
                <Text className={`text-sm py-2 ${selected.length ? "text-red-600" : "text-gray-400"}`}>
                  Clear ({selected.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={close} className="bg-black rounded-xl px-6 py-2">
                <Text className="text-white text-sm font-medium">Done</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default SearchableMultiSelect;
