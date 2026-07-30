import { View, Text, Pressable, Modal } from "react-native";
import { LucideIcon } from "lucide-react-native";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean; // true = red confirm button, false = brand amber color
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  visible,
  title,
  message,
  icon: Icon,
  iconColor = "#dc2626",
  iconBg = "#fee2e2",
  confirmText = "Confirm",
  cancelText = "Cancel",
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable
        onPress={onCancel}
        style={{
          flex: 1,
          backgroundColor: "rgba(61,43,31,0.45)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 32,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full rounded-2xl p-5 bg-sepia-50"
          style={{
            shadowColor: "#3d2b1f",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.25,
            shadowRadius: 20,
            elevation: 10,
          }}
        >
          {Icon && (
            <View
              className="w-12 h-12 rounded-full items-center justify-center mb-3"
              style={{ backgroundColor: iconBg }}
            >
              <Icon size={22} color={iconColor} />
            </View>
          )}
          <Text className="font-serif text-lg font-semibold text-brown-900 mb-1.5">
            {title}
          </Text>
          <Text className="text-sm text-brown-600 mb-5 leading-relaxed">
            {message}
          </Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={onCancel}
              className="flex-1 py-3 rounded-xl items-center bg-sepia-200 active:bg-sepia-300"
            >
              <Text className="font-medium text-brown-700">{cancelText}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              className="flex-1 py-3 rounded-xl items-center"
              style={{ backgroundColor: destructive ? "#dc2626" : "#c17f3a" }}
            >
              <Text className="font-medium text-white">{confirmText}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}