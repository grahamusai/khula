import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getDocuments, saveDocuments } from "../utils/storage";

type DocKind = "applicant-id" | "directors-id" | "company-registration";

type Attachment = {
  uri: string;
  name: string;
  mimeType?: string | null;
  size?: number | null;
};

type DocSection = {
  id: DocKind;
  title: string;
  description: string;
  supported: string;
};

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const GREEN = "#0d6c5f";
const GREEN_50 = "#e6f3f1";
const BORDER = "#e8ebe8";
const TEXT_MUTED = "#5a6a63";
const BG = "#f5f7f5";
const TRACK = "#dfe4e1";

export default function UploadDocumentsScreen() {
  const [documentsLoaded, setDocumentsLoaded] = useState(false);

  useEffect(() => {
    loadExistingDocuments();
  }, []);

  const loadExistingDocuments = async () => {
    try {
      const savedDocuments = await getDocuments();
      setAttachments(savedDocuments);
      setDocumentsLoaded(true);
    } catch (error) {
      console.error("Error loading documents:", error);
      setDocumentsLoaded(true);
    }
  };

  const ProgressIndicator = ({
    currentStep,
    totalSteps,
  }: {
    currentStep: number;
    totalSteps: number;
  }) => (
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

  const sections: DocSection[] = useMemo(
    () => [
      {
        id: "applicant-id",
        title: "Applicant ID document",
        description: "Upload a certified version of your ID document.",
        supported: "Supported: JPG, PDF, PNG. Maximum file size: 10MB",
      },
      {
        id: "directors-id",
        title: "Directors ID documents",
        description: "Upload all directors ID documents.",
        supported: "Supported: JPG, PDF, PNG. Maximum file size: 10MB",
      },
      {
        id: "company-registration",
        title: "Company registration documents",
        description: "COR 14.3, COR 15.3 or CM1, CM2 or CM9 from CIPC.",
        supported: "Supported: JPG, PDF, PNG. Maximum file size: 10MB",
      },
    ],
    []
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<DocSection | null>(null);
  const [attachments, setAttachments] = useState<Record<DocKind, Attachment[]>>(
    {
      "applicant-id": [],
      "directors-id": [],
      "company-registration": [],
    }
  );

  function openSheet(section: DocSection) {
    setActiveSection(section);
    setSheetOpen(true);
  }

  function closeSheet() {
    setSheetOpen(false);
  }

  function addAttachment(kind: DocKind, item: Attachment) {
    setAttachments((prev) => {
      const updated = {
        ...prev,
        [kind]: [...prev[kind], item],
      };

      // Save to AsyncStorage
      saveDocuments(updated).catch((error) => {
        console.error("Error saving documents:", error);
        Alert.alert("Error", "Failed to save document. Please try again.");
      });

      return updated;
    });
  }

  const getDocumentStats = () => {
    return Object.entries(attachments).map(([key, docs]) => ({
      type: key,
      count: docs.length,
      section: sections.find((s) => s.id === key),
    }));
  };

  function removeAttachment(kind: DocKind, index: number) {
    setAttachments((prev) => {
      const next = [...prev[kind]];
      next.splice(index, 1);
      const updated = { ...prev, [kind]: next };

      // Save to AsyncStorage
      saveDocuments(updated).catch((error) => {
        console.error("Error saving documents:", error);
        Alert.alert("Error", "Failed to remove document. Please try again.");
      });

      return updated;
    });
  }

  async function ensureSizeOK(uri: string) {
    try {
      const info = await FileSystem.getInfoAsync(uri, { size: true });

      const size = (info as any).size ?? 0;
      if (size > MAX_SIZE_BYTES) {
        Alert.alert("File too large", "Please select a file up to 10MB.");
        return { ok: false, size };
      }
      return { ok: true, size };
    } catch {
      return { ok: true, size: null };
    }
  }

  async function handleTakePhoto() {
    try {
      const camPerm = await ImagePicker.requestCameraPermissionsAsync();
      if (camPerm.status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Camera access is required to take a photo."
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.9,
      });
      if (result.canceled || !activeSection) return;

      const asset = result.assets[0];
      const sizeCheck = await ensureSizeOK(asset.uri);
      if (!sizeCheck.ok) return;

      addAttachment(activeSection.id, {
        uri: asset.uri,
        name: asset.fileName ?? `photo_${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
        size: sizeCheck.size,
      });
      closeSheet();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not take photo.");
    }
  }

  const handleClose = () => {
    router.push("/");
  };

  const handleGoBack = () => {
    router.back();
  };

  const handleContinue = async () => {
    const totalDocuments = Object.values(attachments).reduce(
      (total, docs) => total + docs.length,
      0
    );

    if (totalDocuments === 0) {
      Alert.alert(
        "No Documents",
        "Please upload at least one document before continuing.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      // Save final document state
      await saveDocuments(attachments);

      Alert.alert(
        "Success!",
        "Your application has been completed successfully.",
        [
          {
            text: "OK",
            onPress: () => {
              console.log("Application completed with documents:", attachments);
              router.push("./success"); 
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error completing application:", error);
      Alert.alert("Error", "Failed to complete application. Please try again.");
    }
  };

  async function handlePickImage() {
    try {
      const libPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (libPerm.status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Library access is required to pick a photo."
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
        selectionLimit: 1,
      });
      if (result.canceled || !activeSection) return;

      const asset = result.assets[0];
      const sizeCheck = await ensureSizeOK(asset.uri);
      if (!sizeCheck.ok) return;

      addAttachment(activeSection.id, {
        uri: asset.uri,
        name: asset.fileName ?? `image_${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
        size: sizeCheck.size,
      });
      closeSheet();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not pick image.");
    }
  }

  const CloseIcon = ({ onPress }: { onPress: () => void }) => (
    <TouchableOpacity onPress={onPress} style={styles.closeIcon}>
      <Text style={styles.closeIconText}>✕</Text>
    </TouchableOpacity>
  );

  async function handlePickDocument() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !activeSection) return;

      const file = result.assets[0];
      const sizeCheck = await ensureSizeOK(file.uri);
      if (!sizeCheck.ok) return;

      addAttachment(activeSection.id, {
        uri: file.uri,
        name: file.name ?? `file_${Date.now()}`,
        mimeType: file.mimeType ?? null,
        size: sizeCheck.size,
      });
      closeSheet();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not pick file.");
    }
  }

  const handleClearAllDocuments = () => {
    Alert.alert(
      "Clear All Documents",
      "Are you sure you want to remove all uploaded documents?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            const emptyDocs = {
              "applicant-id": [],
              "directors-id": [],
              "company-registration": [],
            };
            setAttachments(emptyDocs);
            await saveDocuments(emptyDocs);
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      <View style={styles.header}>
        <CloseIcon onPress={handleClose} />
      </View>
      <SafeAreaView style={{ flex: 1 }}>
        <ProgressIndicator currentStep={4} totalSteps={4} />
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.h1}>Upload supporting{"\n"}documents</Text>
          <Text style={styles.lead}>
            Submit the required documents by uploading files or capturing photos
            to complete your application and verify your information.
          </Text>

          {sections.map((s) => (
            <View key={s.id} style={styles.card}>
              <Text style={styles.cardTitle}>{s.title}</Text>
              <Text style={styles.cardDesc}>{s.description}</Text>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => openSheet(s)}
                activeOpacity={0.8}
                style={styles.uploadRow}
              >
                <View style={styles.plusCircle}>
                  <Text style={styles.plus}>+</Text>
                </View>
                <Text style={styles.uploadText}>Tap here to upload</Text>
              </TouchableOpacity>

              {attachments[s.id].length > 0 && (
                <View style={{ marginTop: 10, gap: 8 }}>
                  {attachments[s.id].map((a, idx) => (
                    <View key={`${a.uri}-${idx}`} style={styles.fileChip}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {a.name}
                      </Text>
                      <Pressable
                        accessibilityLabel="Remove file"
                        hitSlop={10}
                        onPress={() => removeAttachment(s.id, idx)}
                        style={styles.removeBtn}
                      >
                        <Text style={{ color: GREEN, fontWeight: "700" }}>
                          ×
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <Text style={styles.supported}>{s.supported}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Bottom Navigation Buttons */}
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity style={styles.goBackButton} onPress={handleGoBack}>
            <Text style={styles.goBackButtonText}>Go Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>

        <BottomSheet
          title={
            activeSection
              ? `Add ${activeSection.title
                  .replace(" document", "")
                  .replace(" documents", "")}`
              : "Add document"
          }
          visible={sheetOpen}
          onClose={closeSheet}
        >
          <ActionItem label="Take a photo" onPress={handleTakePhoto} />
          <ActionItem
            label="Choose a photo from gallery"
            onPress={handlePickImage}
          />
          <ActionItem label="Upload a file" onPress={handlePickDocument} />
        </BottomSheet>
      </SafeAreaView>
    </View>
  );
}

function BottomSheet({
  title,
  visible,
  onClose,
  children,
}: {
  title?: string;
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>{title || "Add document"}</Text>
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
            <Text style={{ fontSize: 20, color: "#183b33" }}>×</Text>
          </TouchableOpacity>
        </View>
        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

function ActionItem({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.actionItem}
    >
      <View style={styles.actionIcon}>
        <Text style={{ color: GREEN, fontSize: 18 }}>⌁</Text>
      </View>
      <Text style={styles.actionText}>{label}</Text>
      <Text style={styles.chevron}>
        {Platform.select({ ios: "›", android: "›", default: "›" })}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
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
  headerBar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#e4e9e6",
  },
  headerClose: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  h1: {
    fontSize: 34,
    lineHeight: 38,
    fontFamily: "Poppins-Bold",
    color: "#0b3b33",
    marginTop: 12,
  },
  lead: {
    marginTop: 12,
    fontSize: 16,
    color: TEXT_MUTED,
    fontFamily: "Poppins-Regular",
  },
  card: {
    marginTop: 18,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTitle: {
    fontSize: 22,
    fontFamily: "Poppins-Bold",
    color: "#0b3b33",
  },
  cardDesc: {
    marginTop: 8,
    fontSize: 16,
    color: TEXT_MUTED,
    fontFamily: "Poppins-Regular",
  },
  uploadRow: {
    marginTop: 16,
    backgroundColor: GREEN_50,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  plusCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#d6ece8",
    alignItems: "center",
    justifyContent: "center",
  },
  plus: {
    color: GREEN,
    fontSize: 18,
    fontFamily: "Poppins-Bold",
    includeFontPadding: false,
  },
  uploadText: {
    fontSize: 18,
    color: GREEN,
    fontFamily: "Poppins-Bold",
  },
  supported: {
    marginTop: 12,
    color: TEXT_MUTED,
    fontFamily: "Poppins-Regular",
  },
  fileChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f4f1",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  fileName: {
    flex: 1,
    color: "#27453f",
    fontFamily: "Poppins-Regular",
  },
  removeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#b9cec6",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  // Bottom buttons
  bottomButtonContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  goBackButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#3dd78d",
  },
  goBackButtonText: {
    color: "#3dd78d",
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
  },
  continueButton: {
    flex: 1,
    backgroundColor: "#013333",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  continueButtonText: {
    color: "#3dd78d",
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
  },
  sheetHandle: {
    alignSelf: "center",
    width: 60,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#dcdedd",
    marginBottom: 8,
  },
  sheetHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: "Poppins-Bold",
    color: "#0b3b33",
  },
  actionItem: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 16,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: GREEN_50,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: "#0b3b33",
    fontFamily: "Poppins-SemiBold",
  },
  chevron: {
    fontSize: 26,
    color: GREEN,
    marginLeft: 8,
    lineHeight: 26,
  },
});
