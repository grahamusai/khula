import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getUserProfile, isLoggedIn, logout } from "../utils/storage";

export default function LandingScreen() {
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const loggedIn = await isLoggedIn();
      setUserLoggedIn(loggedIn);

      if (loggedIn) {
        const profile = await getUserProfile();
        setUserProfile(profile);
      }
    } catch (error) {
      console.error("Error checking login status:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    router.push("../onboarding/login");
  };

  const handleSignUp = () => {
    router.push("../onboarding/signup");
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            setUserLoggedIn(false);
            setUserProfile(null);
            router.replace("/");
          } catch (error) {
            console.error("Error logging out:", error);
            Alert.alert("Error", "Failed to logout. Please try again.");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar barStyle="light-content" backgroundColor="#013333" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (userLoggedIn) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#013333" />

        <View style={styles.header}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logoImage}
          />

          <Text style={styles.welcomeText}>
            Welcome back, {userProfile?.name || "User"}!
          </Text>
          <Text style={styles.appName}>Khula Dashboard</Text>

          <Text style={styles.description}>
            Your smart farming journey continues here. Manage your trades,
            funding, and growth with Khula.
          </Text>
        </View>

        <View style={styles.homeIndicator} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#013333" />

      <View style={styles.content}>
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logoImage}
        />

        <Text style={styles.welcomeText}>Welcome to</Text>
        <Text style={styles.appName}>Khula</Text>

        <Text style={styles.description}>
          Smart farming starts here Trade smarter, fund faster, and grow bigger
          with Khula.
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.signUpButton} onPress={handleSignUp}>
          <Text style={styles.signUpButtonText}>Create Account</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.homeIndicator} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#013333",
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#ffffff",
    fontSize: 18,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  logoutButton: {
    backgroundColor: "#ff4444",
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  logoutButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  logoImage: {
    width: 120,
    height: 120,
    resizeMode: "contain",
    marginBottom: 32,
  },
  welcomeText: {
    fontSize: 24,
    color: "#ffffff",
    marginBottom: 8,
  },
  appName: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#3dd78d",
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 24,
    opacity: 0.8,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  loginButton: {
    backgroundColor: "#3dd78d",
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: "center",
  },
  loginButtonText: {
    color: "#013333",
    fontSize: 18,
    fontWeight: "600",
  },
  signUpButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#3dd78d",
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: "center",
  },
  signUpButtonText: {
    color: "#3dd78d",
    fontSize: 18,
    fontWeight: "600",
  },
  homeIndicator: {
    width: 134,
    height: 5,
    backgroundColor: "#3dd78d",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 8,
  },
});
