import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  getUserProfile,
  saveUserCredentials,
  saveUserProfile,
} from "../utils/storage";

export default function ProfileCompletionScreen() {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadExistingProfile();
  }, []);

  const loadExistingProfile = async () => {
    try {
      const profile = await getUserProfile();
      if (profile) {
        setName(profile.name || "");
        setSurname(profile.surname || "");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const validateForm = () => {
    if (!name.trim()) {
      setError("Name is required");
      return false;
    }
    if (!surname.trim()) {
      setError("Surname is required");
      return false;
    }
    if (!password) {
      setError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    return true;
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const credentialsSaved = await saveUserCredentials(name.trim(), password);

      if (!credentialsSaved) {
        setError("Failed to save credentials. Please try again.");
        setLoading(false);
        return;
      }

      const profileData = {
        name: name.trim(),
        surname: surname.trim(),
        completedAt: new Date().toISOString(),
      };

      const profileSaved = await saveUserProfile(profileData);

      if (profileSaved) {
        router.push("./upload-documents");
      } else {
        setError("Failed to save profile. Please try again.");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      setError("Failed to save profile. Please try again.");
    }

    setLoading(false);
  };

  const handleClose = () => {
    Alert.alert(
      "Exit Profile Setup",
      "Are you sure you want to exit? Your progress will be lost.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Exit", style: "destructive", onPress: () => router.push("/") },
      ]
    );
  };

  const EyeIcon = ({ visible, onPress }: any) => (
    <TouchableOpacity onPress={onPress} style={styles.eyeIcon}>
      <Text style={styles.eyeIconText}>{visible ? "👁️" : "👁️‍🗨️"}</Text>
    </TouchableOpacity>
  );

  const CloseIcon = ({ onPress }: any) => (
    <TouchableOpacity onPress={onPress} style={styles.closeIcon}>
      <Text style={styles.closeIconText}>✕</Text>
    </TouchableOpacity>
  );

  const ProgressIndicator = ({ currentStep, totalSteps }: any) => (
    <View style={styles.progressContainer}>
      {Array.from({ length: totalSteps }, (_, index) => (
        <View
          key={index}
          style={[
            styles.progressBar,
            index < currentStep
              ? styles.progressBarActive
              : styles.progressBarInactive,
          ]}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      <View style={styles.header}>
        <CloseIcon onPress={handleClose} />
      </View>

      <ProgressIndicator currentStep={3} totalSteps={4} />

      <View style={styles.content}>
        <Text style={styles.title}>Complete your profile</Text>
        <Text style={styles.subtitle}>
          Almost there! Please add a few more details to complete your profile.
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Name"
              placeholderTextColor="#6b7280"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setError("");
              }}
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Surname"
              placeholderTextColor="#6b7280"
              value={surname}
              onChangeText={(text) => {
                setSurname(text);
                setError("");
              }}
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Password"
              placeholderTextColor="#6b7280"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError("");
              }}
              secureTextEntry={!showPassword}
              editable={!loading}
            />
            <EyeIcon
              visible={showPassword}
              onPress={() => setShowPassword(!showPassword)}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Confirm password"
              placeholderTextColor="#6b7280"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                setError("");
              }}
              secureTextEntry={!showConfirmPassword}
              editable={!loading}
            />
            <EyeIcon
              visible={showConfirmPassword}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            />
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.continueButton, loading && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={loading}
        >
          <Text style={styles.continueButtonText}>
            {loading ? "Saving..." : "Continue"}
          </Text>
          {!loading && <ChevronRight color="#3dd78d" size={20} />}
        </TouchableOpacity>
      </View>

      <View style={styles.homeIndicator} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  closeIcon: {
    padding: 8,
  },
  closeIconText: {
    fontSize: 18,
    color: "#6b7280",
    fontFamily: "Poppins-Regular",
  },
  progressContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 40,
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressBarActive: {
    backgroundColor: "#3dd78d",
  },
  progressBarInactive: {
    backgroundColor: "#d1d5db",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 12,
    fontFamily: "Poppins-Bold",
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    lineHeight: 24,
    marginBottom: 40,
    fontFamily: "Poppins-Regular",
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    position: "relative",
  },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: "#1f2937",
    fontFamily: "Poppins-Regular",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: "absolute",
    right: 16,
    top: 16,
    padding: 4,
  },
  eyeIconText: {
    fontSize: 18,
    color: "#6b7280",
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  continueButton: {
    backgroundColor: "#013333",
    borderRadius: 50,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  continueButtonText: {
    color: "#3dd78d",
    fontSize: 18,
    fontFamily: "Poppins-SemiBold",
  },
  arrow: {
    color: "#3dd78d",
    fontSize: 20,
    fontWeight: "bold",
  },
  homeIndicator: {
    width: 134,
    height: 5,
    backgroundColor: "#000000",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 8,
  },
  error: {
    color: "#ef4444",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
    fontFamily: "Poppins-Medium",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
