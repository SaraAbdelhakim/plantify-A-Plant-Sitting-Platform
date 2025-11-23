import React, { useState, useEffect } from "react";
import { ChevronDown, Filter, Leaf } from "lucide-react";
import "./Plants.scss";
import PlantCard from "../../components/plantCard/PlantCard";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../../config/firebase";

const Plants = () => {
  const [plants, setPlants] = useState([]);
  const [sort, setSort] = useState("createdAt");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlants = async () => {
      try {
        setLoading(true);
        const plantsRef = collection(db, "plants");
        const q = query(plantsRef, orderBy(sort, "desc"));
        const snapshot = await getDocs(q);

        const fetchedPlants = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPlants(fetchedPlants);
      } catch (error) {
        console.error("Error fetching plants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlants();
  }, [sort]);

  const reSort = (type) => {
    setSort(type);
    setOpen(false);
  };

  return (
    <div className="plants">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <div className="title-section">
              <h1>🌿 Browse Available Plants</h1>
              <p>Discover plants looking for a temporary home.</p>
            </div>
          </div>
        </div>

        <div className="controls">
          <div className="plants-count">
            <span>
              {plants.length} plant{plants.length !== 1 ? "s" : ""} available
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
              <p>Loading plants...</p>
            </div>
          ) : plants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🌱</div>
              <h3>No plants available right now</h3>
              <p>Check back later for new plants looking for caring sitters!</p>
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

export default Plants;