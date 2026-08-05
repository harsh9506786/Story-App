import { useEffect, useState } from "react";
import { View, Pressable, Text, ActivityIndicator } from "react-native";
import Svg, { Path } from "react-native-svg";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/config/firebase";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { useQueryClient } from "@tanstack/react-query";
import { fetchTrendingStories, fetchAllStories } from "@/data/stories";

// Required once per app so the browser-based OAuth flow can close
// itself and hand control back to the app after Google redirects back.
WebBrowser.maybeCompleteAuthSession();

function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

export function SocialButtons() {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const [, response, promptAsync] = Google.useAuthRequest({
    webClientId:
      "373086563499-h1amgvfnskpdf5kn8dc9o72ifctc9nkc.apps.googleusercontent.com",
    androidClientId:
      "373086563499-pul2shjg01j3s1d8djnn9ppdnivi9b5h.apps.googleusercontent.com",
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;
      handleGoogleCredential(id_token);
    } else if (response?.type === "error") {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: "Google Sign-In Failed",
        text2: "Please try again.",
      });
    } else if (response?.type === "cancel" || response?.type === "dismiss") {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  async function handleGoogleCredential(idToken: string) {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);
      const user = userCredential.user;

      // Only create the Firestore profile doc the first time this
      // Google account signs in — merge:true so we never overwrite an
      // existing user's data on subsequent logins.
      const userDocRef = doc(db, "users", user.uid);
      const existingDoc = await getDoc(userDocRef);
      if (!existingDoc.exists()) {
        await setDoc(
          userDocRef,
          {
            bio: "📚 New here | Excited to explore great stories!",
            createdAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      // Same prefetch pattern as email/password login — home data is
      // ready before navigation completes, no cold-start lag.
      queryClient.prefetchQuery({
        queryKey: ["trendingStories"],
        queryFn: () => fetchTrendingStories(1, 10),
      });
      queryClient.prefetchQuery({
        queryKey: ["newArrivals"],
        queryFn: () => fetchAllStories(undefined, 1, 5),
      });

      Toast.show({
        type: "success",
        text1: "Welcome! 👋",
        text2: `Signed in as ${user.displayName ?? "Google user"}.`,
      });

      router.replace("/(tabs)");
      // loading intentionally stays true here — this screen unmounts
      // on navigation, same pattern as the email/password forms.
    } catch (error) {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: "Sign-In Failed",
        text2: "Something went wrong. Please try again.",
      });
    }
  }

  const handlePress = () => {
    setLoading(true);
    promptAsync();
  };

  return (
    <View className="mt-8">
      <View className="relative items-center justify-center mb-6">
        <View className="absolute w-full h-px bg-sepia-300" />
        <Text className="bg-sepia-50 px-4 text-sm text-brown-500">
          Or continue with
        </Text>
      </View>

      <Pressable
        onPress={handlePress}
        disabled={loading}
        className="w-full py-3 flex-row items-center justify-center gap-2 rounded-xl border border-sepia-300 bg-sepia-100 active:bg-sepia-200"
      >
        {loading ? (
          <ActivityIndicator size="small" color="#a07855" />
        ) : (
          <>
            <GoogleIcon />
            <Text className="text-brown-900">Continue with Google</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}