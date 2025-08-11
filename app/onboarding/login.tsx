import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getUserCredentials, isLoggedIn } from "../utils/storage";

export default function LoginScreen() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!name || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const storedCredentials = await getUserCredentials();

      if (!storedCredentials) {
        setError("No account found. Please sign up first.");
        setLoading(false);
        return;
      }

      if (
        storedCredentials.username === name &&
        storedCredentials.password === password
      ) {

        await AsyncStorage.setItem("is_logged_in", "true");

        router.replace("/dashboard/home");
      } else {
        setError("Invalid name or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Login failed. Please try again.");
    }

    setLoading(false);
  };

  const checkLoginStatus = async () => {
    const loggedIn = await isLoggedIn();
    if (loggedIn) {
      router.replace("/dashboard/home");
    }
  };

  React.useEffect(() => {
    checkLoginStatus();
  }, []);

  const EyeIcon = ({ visible, onPress }: any) => (
    <TouchableOpacity onPress={onPress} style={styles.eyeIcon}>
      <Text style={styles.eyeIconText}>{visible ? "👁️" : "👁️‍🗨️"}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/logo.png")}
        style={styles.logoImage}
      />
      <Text style={styles.heading}>Welcome Back</Text>
      <Text style={styles.title}>Sign into your account</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError("");
        }}
        style={styles.input}
        autoCapitalize="words"
        editable={!loading}
      />
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError("");
          }}
          style={[styles.input, styles.passwordInput]}
          secureTextEntry={!showPassword}
          editable={!loading}
        />
        <EyeIcon
          visible={showPassword}
          onPress={() => setShowPassword(!showPassword)}
        />
      </View>
      <Link href={`./signup`} style={styles.linkText}>
        Don't have an account? Sign up
      </Link>
      <TouchableOpacity
        style={[styles.submit, loading && styles.submitDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={{ color: "#013333", textAlign: "center", fontSize: 18 }}>
          {loading ? "Logging in..." : "Login"}
        </Text>
        {!loading && <ChevronRight color="#013333" size={20} />}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#013333",
  },

  logoImage: {
    width: 204,
    height: 204,
    resizeMode: "contain",
    alignSelf: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    marginBottom: 24,
    color: "#3dd78d",
    fontWeight: "bold",
    fontFamily: "Poppins",
  },
  linkText: {
    color: "#ffffffff",
    textAlign: "left",
    fontFamily: "Poppins",
    marginVertical: 16,
  },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginHorizontal: 5,
    marginVertical: 10,
    fontSize: 16,
    color: "#1f2937",
  },
  inputContainer: {
    position: "relative",
    marginHorizontal: 5,
    marginVertical: 10,
  },
  passwordInput: {
    paddingRight: 50,
    marginHorizontal: 0,
    marginVertical: 0,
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
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
    padding: 20,
  },
  heading: {
    fontSize: 44,
    fontFamily: "Poppins",
    marginBottom: 16,
    color: "#ffffffff",
    fontWeight: "bold",
  },
  submit: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#3dd78d",
    color: "#fff",
    padding: 12,
    borderRadius: 6,
    textAlign: "center",
    fontFamily: "Poppins",
    fontSize: 26,
    fontWeight: "bold",
  },
  submitDisabled: {
    opacity: 0.6,
  },
  error: { color: "red", marginBottom: 12, textAlign: "center" },
});
