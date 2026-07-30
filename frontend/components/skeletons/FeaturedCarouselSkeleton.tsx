import { View } from "react-native";
import { Skeleton } from "./Skeleton";

export function FeaturedCarouselSkeleton() {
  return (
    <View className="px-4">
      <Skeleton width={328} height={200} borderRadius={16} />
    </View>
  );
}