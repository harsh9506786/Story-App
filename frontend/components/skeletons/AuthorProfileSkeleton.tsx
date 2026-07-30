import { View } from "react-native";
import { Skeleton } from "./Skeleton";
import { StoryListSkeleton } from "./StoryCardSkeleton";

export function AuthorProfileSkeleton() {
  return (
    <View className="px-4 py-4">
      {/* Profile card */}
      <View className="rounded-2xl p-5 bg-sepia-100 mb-6">
        <View className="flex-row items-center gap-4 mb-4">
          <Skeleton width={72} height={72} borderRadius={36} />
          <View className="flex-1">
            <Skeleton width="60%" height={20} borderRadius={4} style={{ marginBottom: 8 }} />
            <Skeleton width="90%" height={14} borderRadius={4} />
          </View>
        </View>
        <Skeleton width="100%" height={40} borderRadius={12} />
      </View>

      {/* Stats */}
      <View className="flex-row justify-between mb-6">
        <Skeleton width="31%" height={90} borderRadius={12} />
        <Skeleton width="31%" height={90} borderRadius={12} />
        <Skeleton width="31%" height={90} borderRadius={12} />
      </View>

      <Skeleton width={150} height={20} borderRadius={4} style={{ marginBottom: 12 }} />
      <StoryListSkeleton count={3} />
    </View>
  );
}