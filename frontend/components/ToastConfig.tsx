import { View, Text } from "react-native";
import { CheckCircle, XCircle } from "lucide-react-native";
import { BaseToastProps } from "react-native-toast-message";

export const toastConfig = {
  success: ({ text1, text2 }: BaseToastProps) => (
    <View
      className="mx-4 mt-2 p-4 rounded-xl bg-brown-900 flex-row items-center gap-3"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      <CheckCircle size={22} color="#f0c882" />
      <View className="flex-1">
        <Text className="font-serif font-semibold text-sepia-50">{text1}</Text>
        {text2 && (
          <Text className="text-sm text-sepia-200 mt-0.5">{text2}</Text>
        )}
      </View>
    </View>
  ),
  error: ({ text1, text2 }: BaseToastProps) => (
    <View
      className="mx-4 mt-2 p-4 rounded-xl bg-brown-900 flex-row items-center gap-3"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      <XCircle size={22} color="#f87171" />
      <View className="flex-1">
        <Text className="font-serif font-semibold text-sepia-50">{text1}</Text>
        {text2 && (
          <Text className="text-sm text-sepia-200 mt-0.5">{text2}</Text>
        )}
      </View>
    </View>
  ),
};