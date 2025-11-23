import { db } from '../config/firebase'; 
import { collection, doc, setDoc, getDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';

const plantsCollection = collection(db, 'plants');

// Add a new plant
export const addPlant = async (plantData) => {
  try {
    const newDocRef = doc(plantsCollection); // auto-generated ID
    await setDoc(newDocRef, {
      ...plantData,
      createdAt: serverTimestamp(),
    });
    return newDocRef.id;
  } catch (error) {
    console.error('Error adding plant:', error);
    throw error;
  }
};

// Get all plants
export const getPlants = async () => {
  try {
    const q = query(plantsCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching plants:', error);
    return [];
  }
};

// Get a single plant by ID
export const getPlantById = async (id) => {
  try {
    const docRef = doc(plantsCollection, id);
    const snapshot = await getDoc(docRef);
    return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
  } catch (error) {
    console.error('Error fetching plant:', error);
    return null;
  }
};
