import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { getDocuments, getUserProfile, logout } from "../utils/storage";

interface UserProfile {
  name: string;
  surname: string;
  email?: string;
  [key: string]: any;
}

interface Documents {
  "applicant-id": any[];
  "directors-id": any[];
  "company-registration": any[];
  [key: string]: any[];
}

export default function SuccessScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [documentCount, setDocumentCount] = useState<number>(0);

  useEffect(() => {
    loadApplicationData();
  }, []);

  const loadApplicationData = async () => {
    try {
      const userProfile = (await getUserProfile()) as UserProfile | null;
      const documents = (await getDocuments()) as Documents;

      setProfile(userProfile);

      const totalDocs = Object.values(documents).reduce(
        (total: number, docs: any[]) => total + docs.length,
        0
      );
      setDocumentCount(totalDocs);
    } catch (error) {
      console.error("Error loading application data:", error);
    }
  };

  const handleStartOver = async () => {
    await logout();
    router.replace("/");
  };

  const handleViewApplication = () => {
    router.push("./upload-documents");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#013333" />

      <View style={styles.content}>
        <View style={styles.successIcon}>
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text style={styles.title}>Application Completed!</Text>

        <Text style={styles.subtitle}>
          Congratulations {profile?.name}! Your application has been
          successfully submitted.
        </Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Application Summary</Text>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Name:</Text>
            <Text style={styles.summaryValue}>
              {profile?.name} {profile?.surname}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Documents Uploaded:</Text>
            <Text style={styles.summaryValue}>{documentCount} files</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Submitted:</Text>
            <Text style={styles.summaryValue}>
              {new Date().toLocaleDateString()}
            </Text>
          </View>
        </View>

        <Text style={styles.nextSteps}>
          Your application is now being processed. You will receive an email
          confirmation shortly.
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleViewApplication}
        >
          <Text style={styles.secondaryButtonText}>Edit Application</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleStartOver}
        >
          <Text style={styles.primaryButtonText}>Start New Application</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.homeIndicator} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#013333",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    alignItems: "center",
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#3dd78d",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  checkmark: {
    fontSize: 40,
    color: "#013333",
    fontWeight: "bold",
  },
  title: {
    fontFamily: "Poppins",
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontFamily: 'Poppins',
    fontSize: 16,
    color: "#3dd78d",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 40,
  },
  summaryCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    width: "100%",
    marginBottom: 32,
  },
  summaryTitle: {
    fontFamily: 'Poppins',
    fontSize: 18,
    fontWeight: "bold",
    color: "#013333",
    marginBottom: 16,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#6b7280",
  },
  summaryValue: {
    fontSize: 14,
    color: "#1f2937",
    fontWeight: "600",
  },
  nextSteps: {
    fontSize: 14,
    color: "#3dd78d",
    textAlign: "center",
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#3dd78d",
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#3dd78d",
    fontSize: 16,
    fontWeight: "600",
  },
  primaryButton: {
    backgroundColor: "#3dd78d",
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#013333",
    fontSize: 16,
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
