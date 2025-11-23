import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronDown, ListFilter as Filter } from "lucide-react";
import "./MyPlants.scss";
import PlantCard from "../../components/plantCard/PlantCard";
import { db } from "../../config/firebase";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";

const MyPlants = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [plants, setPlants] = useState([]);
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState("createdAt");
  const [loading, setLoading] = useState(true);

  const reSort = (type) => {
    setSort(type);
    setOpen(false);
  };

  useEffect(() => {
    if (!currentUser) return;

    const fetchMyPlants = async () => {
      setLoading(true);
      try {
        const plantsRef = collection(db, "plants");

        // Safe query: only orderBy if the field exists
        let q;
        if (sort === "createdAt") {
        // Only orderBy createdAt if you know all docs have it
        q = query(plantsRef, where("ownerId", "==", currentUser.uid));
        } else if (sort === "name") {
        q = query(plantsRef, where("ownerId", "==", currentUser.uid), orderBy("name"));
        }

        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPlants(fetched);
      } catch (error) {
        console.error("Error fetching user plants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyPlants();
  }, [currentUser, sort]);

  return (
    <div className="myPlants">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <div className="title-section">
              <h1>🌿 My Plants</h1>
              <p>Manage your plants and find sitters!</p>
            </div>
            <button
              className="add-plant-btn"
              onClick={() => navigate("/addPlant")}
            >
              <Plus size={20} />
              Add New Plant
            </button>
          </div>
        </div>

        <div className="controls">
          <div className="plants-count">
            <span>
              {plants.length} plant{plants.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="sort-controls">
            <div className="sort-dropdown">
              <Filter size={16} />
              <span className="sortBy">Sort By:</span>
              <div className="sort-selector" onClick={() => setOpen(!open)}>
                <span className="sortType">
                  {sort === "createdAt" ? "Recently Added" : "Name"}
                </span>
                <ChevronDown size={16} className={`chevron ${open ? "open" : ""}`} />
                {open && (
                  <div className="sort-menu">
                    {sort === "createdAt" ? (
                      <span onClick={() => reSort("name")}>Name</span>
                    ) : (
                      <span onClick={() => reSort("createdAt")}>Recently Added</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="content">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading your plants...</p>
            </div>
          ) : plants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🌱</div>
              <h3>No plants added yet</h3>
              <p>Start by adding your first plant to find caring sitters!</p>
              <button
                className="empty-cta-btn"
                onClick={() => navigate("/addPlant")}
              >
                <Plus size={20} />
                Add Your First Plant
              </button>
            </div>
          ) : (
            <div className="cards">
              {plants.map((plant) => (
                <PlantCard key={plant.id} item={plant} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPlants;
