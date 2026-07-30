import { View } from "react-native";
import { Skeleton } from "./Skeleton";

export function StoryReaderSkeleton() {
  return (
    <View className="flex-1">
      <Skeleton width="100%" height={256} borderRadius={0} />
      <View className="px-6 py-8 gap-4">
        <Skeleton height={18} borderRadius={4} />
        <Skeleton height={18} borderRadius={4} />
        <Skeleton width="80%" height={18} borderRadius={4} />
        <Skeleton height={18} borderRadius={4} style={{ marginTop: 12 }} />
        <Skeleton height={18} borderRadius={4} />
        <Skeleton width="60%" height={18} borderRadius={4} />
      </View>
    </View>
  );
}