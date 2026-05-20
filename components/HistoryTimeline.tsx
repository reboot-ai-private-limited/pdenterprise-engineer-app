import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";

interface Change {
  field: string;
  oldValue: string | null;
  newValue: string | null;
}

interface HistoryEntry {
  changedBy: {
    name: string;
    role: string;
    userId: string;
  };
  changedAt: string;
  changes: Change[];
}

interface HistoryTimelineProps {
  history: HistoryEntry[];
}

const roleBadgeColors: Record<string, string> = {
  admin: "bg-blue-100 text-blue-800",
  teamleader: "bg-green-100 text-green-800",
  engineer: "bg-orange-100 text-orange-800",
};

const formatFieldName = (field: string): string => {
  return field
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .replace(/_/g, " ");
};

const HistoryTimeline = ({ history }: HistoryTimelineProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!history || history.length === 0) {
    return null;
  }

  const sortedHistory = [...history].reverse();

  return (
    <View className="mt-4 pt-4 border-t border-gray-200">
      <TouchableOpacity
        className="flex-row items-center gap-2"
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <Text className="text-xs text-gray-600">
          {isExpanded ? "▼" : "▶"}
        </Text>
        <Text className="text-sm font-semibold text-gray-700">
          History ({sortedHistory.length}{" "}
          {sortedHistory.length === 1 ? "change" : "changes"})
        </Text>
      </TouchableOpacity>

      {isExpanded && (
        <ScrollView className="mt-3" nestedScrollEnabled>
          {sortedHistory.map((entry, index) => (
            <View
              key={index}
              className="ml-3 pl-4 border-l-2 border-gray-200 pb-4"
            >
              <View className="flex-row items-center gap-2 mb-1">
                <Text className="text-[10px] text-gray-400">
                  {new Date(entry.changedAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </Text>
                <Text className="text-[10px] text-gray-300">|</Text>
                <Text className="text-[10px] text-gray-500">
                  {entry.changedBy?.name || "Unknown"}
                </Text>
                {entry.changedBy?.role && (
                  <View
                    className={`px-1.5 py-0.5 rounded ${
                      roleBadgeColors[entry.changedBy.role] ||
                      "bg-gray-100"
                    }`}
                  >
                    <Text className="text-[9px] font-medium">
                      {entry.changedBy.role}
                    </Text>
                  </View>
                )}
              </View>

              {entry.changes.map((change, ci) => (
                <View key={ci} className="flex-row flex-wrap mb-0.5">
                  <Text className="text-xs font-medium text-gray-600">
                    {formatFieldName(change.field)}:
                  </Text>
                  <Text className="text-xs text-red-400 line-through ml-1">
                    {change.oldValue ?? "N/A"}
                  </Text>
                  <Text className="text-xs text-gray-400 mx-1">→</Text>
                  <Text className="text-xs text-green-600">
                    {change.newValue ?? "N/A"}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default HistoryTimeline;
