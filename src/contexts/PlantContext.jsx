import React, { createContext, useContext, useState, useEffect } from 'react';
import { getPlants, addPlant, getPlantById } from '../firebase/plants';

const PlantContext = createContext();

export const usePlants = () => {
  const context = useContext(PlantContext);
  if (!context) throw new Error('usePlants must be used within PlantProvider');
  return context;
};

export const PlantProvider = ({ children }) => {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPlants = async () => {
    setLoading(true);
    const allPlants = await getPlants();
    setPlants(allPlants);
    setLoading(false);
  };

  const addNewPlant = async (plantData) => {
    const id = await addPlant(plantData);
    await fetchPlants(); // refresh list after adding
    return id;
  };

  const getPlant = async (id) => {
    return await getPlantById(id);
  };

  const getPlantById = (id) => {
    return plants.find((plant) => plant.id === id);
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const value = {
    plants,
    loading,
    fetchPlants,
    addNewPlant,
    getPlant,
    getPlantById,
  };

  return <PlantContext.Provider value={value}>{children}</PlantContext.Provider>;
};

export const usePlantContext = () => useContext(PlantContext);
