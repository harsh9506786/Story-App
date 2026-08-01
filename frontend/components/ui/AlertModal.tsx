import { View, Text, Pressable, Modal } from "react-native";

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  buttonText?: string;
  onDismiss: () => void;
}

export function AlertModal({
  visible,
  title,
  message,
  buttonText = "OK",
  onDismiss,
}: AlertModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable
        onPress={onDismiss}
        style={{
          flex: 1,
          backgroundColor: "rgba(61,43,31,0.45)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 48,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full rounded-2xl overflow-hidden bg-sepia-50"
          style={{
            shadowColor: "#3d2b1f",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.25,
            shadowRadius: 20,
            elevation: 10,
          }}
        >
          <View className="px-5 pt-5 pb-4 items-center">
            <Text className="font-serif text-base font-semibold text-brown-900 mb-1.5 text-center">
              {title}
            </Text>
            <Text className="text-sm text-brown-600 text-center leading-relaxed">
              {message}
            </Text>
          </View>

          <View style={{ height: 1, backgroundColor: "#e8d5b7" }} />

          <Pressable
            onPress={onDismiss}
            className="py-3 items-center active:bg-sepia-100"
          >
            <Text className="text-base font-semibold text-brown-900">
              {buttonText}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}