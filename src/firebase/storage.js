import { storage } from "../config/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export const uploadImage = async (file, userId) => {
  try {
    const imageRef = ref(storage, `profilePics/${userId}-${file.name}`);

    // Upload file
    await uploadBytes(imageRef, file);

    // Get public URL
    const url = await getDownloadURL(imageRef);
    return url;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
};
