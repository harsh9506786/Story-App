import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { router } from 'expo-router';
import WelcomeScreen from '@/components/WelcomeScreen';

export default function SplashScreen() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_700Bold,
  });

  useEffect(() => {
    if (!fontsLoaded) return;

    const timer = setTimeout(() => {
      router.replace('/(tabs)'); // hamesha Home, auth check nahi
    }, 2500);

    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-sepia-50">
        <ActivityIndicator color="#c17f3a" />
      </View>
    );
  }

  return <WelcomeScreen />;
}