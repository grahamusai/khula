import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const STORAGE_KEYS = {
  USER_PROFILE: 'user_profile',
  USER_CREDENTIALS: 'user_credentials',
  DOCUMENTS: 'uploaded_documents',
  IS_LOGGED_IN: 'is_logged_in'
};

// User Authentication
export const saveUserCredentials = async (username, password) => {
  try {
    const credentials = { username, password };
    await AsyncStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, JSON.stringify(credentials));
    await AsyncStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    return true;
  } catch (error) {
    console.error('Error saving credentials:', error);
    return false;
  }
};

export const getUserCredentials = async () => {
  try {
    const credentials = await AsyncStorage.getItem(STORAGE_KEYS.USER_CREDENTIALS);
    return credentials ? JSON.parse(credentials) : null;
  } catch (error) {
    console.error('Error getting credentials:', error);
    return null;
  }
};

export const isLoggedIn = async () => {
  try {
    const loginStatus = await AsyncStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
    return loginStatus === 'true';
  } catch (error) {
    console.error('Error checking login status:', error);
    return false;
  }
};

export const logout = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
    return true;
  } catch (error) {
    console.error('Error logging out:', error);
    return false;
  }
};

// Profile Management
export const saveUserProfile = async (profileData) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profileData));
    return true;
  } catch (error) {
    console.error('Error saving profile:', error);
    return false;
  }
};

export const getUserProfile = async () => {
  try {
    const profile = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return profile ? JSON.parse(profile) : null;
  } catch (error) {
    console.error('Error getting profile:', error);
    return null;
  }
};

// Document Management
export const saveDocuments = async (documents) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
    return true;
  } catch (error) {
    console.error('Error saving documents:', error);
    return false;
  }
};

export const getDocuments = async () => {
  try {
    const documents = await AsyncStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    return documents ? JSON.parse(documents) : {
      "applicant-id": [],
      "directors-id": [],
      "company-registration": []
    };
  } catch (error) {
    console.error('Error getting documents:', error);
    return {
      "applicant-id": [],
      "directors-id": [],
      "company-registration": []
    };
  }
};

// Clear all data (useful for development/testing)
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER_PROFILE,
      STORAGE_KEYS.USER_CREDENTIALS,
      STORAGE_KEYS.DOCUMENTS,
      STORAGE_KEYS.IS_LOGGED_IN
    ]);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};