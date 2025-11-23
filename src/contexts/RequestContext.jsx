import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { getRequestsByOwner, addRequest, deleteRequestById } from "../firebase/requests";

const RequestContext = createContext();

export const RequestProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [userRequests, setUserRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all requests for the current user
  const fetchUserRequests = async () => {
    if (!currentUser) {
      setUserRequests([]);
      return;
    }
    setLoading(true);
    try {
      const data = await getRequestsByOwner(currentUser.uid);
      setUserRequests(data || []);
    } catch (error) {
      console.error("Error loading requests:", error);
      setUserRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserRequests();
  }, [currentUser]);

  // Create a new request
  const createRequest = async (requestData) => {
    if (!currentUser) return;
    try {
      const id = await addRequest({ ...requestData, ownerId: currentUser.uid });
      setUserRequests((prev) => [{ id, ...requestData }, ...prev]);
      return id;
    } catch (error) {
      console.error("Error creating request:", error);
      return null;
    }
  };

  // Delete a request by ID
  const deleteRequest = async (requestId) => {
    try {
      await deleteRequestById(requestId);
      setUserRequests((prev) => prev.filter((r) => r.id !== requestId));
    } catch (error) {
      console.error("Error deleting request:", error);
    }
  };

  return (
    <RequestContext.Provider
      value={{ userRequests, loading, fetchUserRequests, createRequest, deleteRequest }}
    >
      {children}
    </RequestContext.Provider>
  );
};

export const useRequest = () => useContext(RequestContext);
