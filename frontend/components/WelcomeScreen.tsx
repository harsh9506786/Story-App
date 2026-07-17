import React from 'react';
import { View, Text } from 'react-native';
import { BookOpen } from 'lucide-react-native';

export default function WelcomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-sepia-50 px-6">
      {/* Icon box */}
      <View
        className="w-20 h-20 bg-amber-warm rounded-2xl items-center justify-center shadow-amber"
        style={{ elevation: 6 }}
      >
        <BookOpen color="#fdf6e3" size={36} strokeWidth={2} />
      </View>

      {/* App name */}
      <Text
        className="text-brown-900 text-4xl mt-6"
        style={{ fontFamily: 'PlayfairDisplay_700Bold' }}
      >
        StoryMirror
      </Text>

      {/* Tagline */}
      <Text className="text-brown-700 text-sm mt-2 opacity-80">
        Every great story begins here.
      </Text>
    </View>
  );
}