import { View } from "react-native";
import { Skeleton } from "./Skeleton";

export function StoryCardSkeleton() {
  return (
    <View className="flex-row gap-3 p-3 rounded-xl bg-sepia-100">
      <Skeleton width={80} height={112} borderRadius={8} />
      <View className="flex-1 justify-between py-0.5">
        <View>
          <Skeleton height={16} borderRadius={4} style={{ marginBottom: 6 }} />
          <Skeleton width="70%" height={14} borderRadius={4} />
          <View className="flex-row items-center gap-2 mt-2">
            <Skeleton width={20} height={20} borderRadius={10} />
            <Skeleton width={80} height={12} borderRadius={4} />
          </View>
        </View>
        <View className="flex-row items-center justify-between mt-2">
          <Skeleton width={60} height={18} borderRadius={9} />
          <Skeleton width={40} height={12} borderRadius={4} />
        </View>
      </View>
    </View>
  );
}

export function StoryListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View className="gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <StoryCardSkeleton key={i} />
      ))}
    </View>
  );
}