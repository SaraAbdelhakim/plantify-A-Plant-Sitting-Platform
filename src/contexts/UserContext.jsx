import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAllUsers } from '../firebase/users';
import { User } from 'lucide-react';

const UserContext = createContext();

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUsers must be used within UserProvider');
  return context;
};

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    const allUsers = await getAllUsers();
    setUsers(allUsers);
    setLoading(false);
  };

  const getUserById = (id) => {
    return users.find(user => user.id === id) || { name: 'Unknown', avatar: '', area: 'Unknown area' };
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const value = { users, loading, fetchUsers, getUserById };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
export const useUserContext = () => useContext(UserContext);
