import { router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  const handleLogin = () => {
    router.push("./onboarding/login");
  };
  const handleSignup = () => {
    router.push("./onboarding/signup");
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require("../assets/images/start-image.png")}
          style={styles.startImage}
        />
        <Text style={styles.title}>Khula trader</Text>
        <Text style={styles.heading}>
          Sell your products and chat with your buyers.
        </Text>
        <View style={styles.buttonContainer}>
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.signupButton}
              onPress={handleSignup}
            >
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.signinButton} onPress={handleLogin}>
              <Text style={styles.signinText}>Login</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.team}>Accept team invite code</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#013333",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  content: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
    maxWidth: 400,
  },
  heading: {
    color: "#fff",
    fontSize: 30,
    fontFamily: "Poppins-Bold",
    textAlign: "left",
    marginBottom: 20,
  },
  title: {
    color: "#3dd78d",
    fontSize: 30,
    fontFamily: "Poppins-Bold",
    textAlign: "left",
    marginBottom: 10,
  },
  buttonContainer: {
    alignItems: "center",
    width: "100%",
  },
  signupButton: {
    backgroundColor: "#013333",
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#3dd78d",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    height: 50,
  },
  signinButton: {
    backgroundColor: "#3dd78d",
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#013333",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    height: 50,
  },
  row: {
    flexDirection: "row",
    gap: 20,
    width: "100%",
    marginBottom: 20,
  },
  signupText: {
    color: "#3dd78d",
    fontSize: 20,
    fontFamily: "Poppins-Regular",
  },
  signinText: {
    color: "#013333",
    fontSize: 20,
    fontFamily: "Poppins-Regular",
  },
  team: {
    color: "#3dd78d",
    marginTop: 10,
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
    textAlign: "left",
  },
  startImage: {
    width: "100%",
    height: 300,
    resizeMode: "contain",
    marginBottom: 20,
  },
});
