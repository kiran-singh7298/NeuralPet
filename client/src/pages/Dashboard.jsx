import { useEffect, useState, useCallback, useRef } from "react";
import { PawPrint, LogOut, RefreshCw, Coins, ShoppingBag } from "lucide-react";

import PetScene from "../three/PetScene";
import PetStats from "../components/PetStats";
import PetInventory from "../components/PetInventory";
import PetTraining from "../components/PetTraining";
import PetShop from "../components/PetShop";
import { getCoinBalance } from "../services/shopService";
import AdoptPet from "./AdoptPet";

import { useAuth } from "../context/AuthContext";

import {
  getMyPets,
  getPetDetails,
} from "../services/petService";

import { getPetStats } from "../services/careService";
import { getInventory } from "../services/inventoryService";

function Dashboard() {
  const { user, logout } = useAuth();

  const [petDetails, setPetDetails] = useState(null);
  const [liveStats, setLiveStats] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [trainingAction, setTrainingAction] = useState(null);
  const [showTraining, setShowTraining] = useState(true);

  const [showShop, setShowShop] = useState(false);
  const [coinBalance, setCoinBalance] = useState(null);
  const balanceRequestId = useRef(0);

  const [loading, setLoading] = useState(true);
  const [inventoryLoading, setInventoryLoading] =
    useState(true);

  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [inventoryError, setInventoryError] =
    useState("");

  const petId = petDetails?.pet?.pet_id;

  // Load the user's adopted pet
  const loadPet = async () => {
    try {
      setLoading(true);
      setError("");
      setStatsError("");
      setLiveStats(null);

      const pets = await getMyPets();

      if (pets.length === 0) {
        setPetDetails(null);
        return;
      }

      const details = await getPetDetails(
        pets[0].pet_id
      );

      setPetDetails(details);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to load your pet. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPet();
  }, [user?.user_id]);

  // Refresh pet statistics
  const refreshStats = useCallback(async () => {
    if (!petId) return;

    try {
      const response = await getPetStats(petId);

      setLiveStats(response);
      setStatsError("");
    } catch {
      setStatsError(
        "Unable to refresh pet statistics. Retrying automatically."
      );
    }
  }, [petId]);

  // Refresh inventory
  const refreshInventory = useCallback(async () => {
    if (!petId) return;

    try {
      const response = await getInventory();

      setInventory(response);
      setInventoryError("");
    } catch {
      setInventoryError(
        "Unable to load inventory. Please try again."
      );
    } finally {
      setInventoryLoading(false);
    }
  }, [petId]);

  // Load and periodically refresh statistics
  useEffect(() => {
    if (!petId) return;

    refreshStats();

    const interval = setInterval(
      refreshStats,
      30000
    );

    return () => clearInterval(interval);
  }, [petId, refreshStats]);

  // Load inventory
  useEffect(() => {
    if (!petId) return;

    setInventoryLoading(true);
    refreshInventory();
  }, [petId, refreshInventory]);

  // Refresh coin balance
  const refreshCoinBalance = useCallback(async () => {
    const requestId = ++balanceRequestId.current;

    try {
      const response = await getCoinBalance();

      if (requestId === balanceRequestId.current) {
        setCoinBalance(response.coin_balance);
      }
    } catch {
      if (requestId === balanceRequestId.current) {
        setCoinBalance(null);
      }
    }
  }, []);

  // Load coin balance
  useEffect(() => {
    if (!petId) return;

    refreshCoinBalance();

    return () => {
      balanceRequestId.current += 1;
    };
  }, [petId, user?.user_id, refreshCoinBalance]);

  // Refresh after shop purchase
  const handlePurchaseCompleted = useCallback(async () => {
    await Promise.all([
      refreshCoinBalance(),
      refreshInventory()
    ]);
  }, [refreshCoinBalance, refreshInventory]);

  // Refresh dashboard after care or training
  const handleCareCompleted = useCallback(async () => {
    await Promise.all([
      refreshStats(),
      refreshInventory(),
      refreshCoinBalance(),
    ]);
  }, [refreshStats, refreshInventory, refreshCoinBalance]);

  // Refresh after adoption
  const handleAdopted = () => {
    loadPet();
  };
  const trainingRequestId = useRef(0);
const pendingTraining = useRef(null);

const handleTrainingAnimationCompleted = useCallback(
  (id, success = true) => {
    const pending = pendingTraining.current;

    if (!pending || pending.id !== id) return;

    clearTimeout(pending.timeout);
    pendingTraining.current = null;

    setTrainingAction(null);

    pending.resolve(success);
  },
  []
);

const handleTrainingAction = useCallback((action) => {
  if (pendingTraining.current) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    const id = ++trainingRequestId.current;

    const timeout = setTimeout(() => {
      handleTrainingAnimationCompleted(id, false);
    }, 35000);

    pendingTraining.current = {
      id,
      resolve,
      timeout,
    };

    setTrainingAction({
      id,
      action,
    });
  });
}, [handleTrainingAnimationCompleted]);

useEffect(() => {
  return () => {
    const pending = pendingTraining.current;

    if (pending) {
      clearTimeout(pending.timeout);
      pendingTraining.current = null;
      pending.resolve(false);
    }
  };
}, []);

  const capitalize = (value) => {
    if (!value) return "";

    return (
      value.charAt(0).toUpperCase() +
      value.slice(1)
    );
  };

  // Loading screen
  if (loading) {
    return (
      <div className="auth-loading">
        <PawPrint size={40} />
        <p>Loading your companion...</p>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="auth-loading">
        <PawPrint size={40} />

        <p>{error}</p>

        <button
          className="adoption-logout"
          onClick={loadPet}
        >
          <RefreshCw size={18} />
          Try Again
        </button>

        <button
          className="adoption-logout"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    );
  }

  // Adoption screen
  if (!petDetails) {
    return (
      <AdoptPet onAdopted={handleAdopted} />
    );
  }

  const { pet, breed, stats } = petDetails;

  const currentStats =
    liveStats?.stats ?? stats;

  const currentLevel =
    liveStats?.pet_level ?? pet.pet_level;

  const currentExperience =
    liveStats?.experience_points ??
    pet.experience_points;

  const mood =
    Number(currentStats?.health) < 40
      ? "Needs Care"
      : Number(currentStats?.hunger) > 70
      ? "Hungry"
      : Number(currentStats?.thirst) > 70
      ? "Thirsty"
      : Number(currentStats?.energy) < 30
      ? "Sleepy"
      : Number(currentStats?.stress) > 60
      ? "Stressed"
      : Number(currentStats?.happiness) >= 70
      ? "Happy"
      : "Relaxed";

  return (
    <main className="neural-dashboard">

      <header className="neural-header">

        <div className="neural-brand">
          <div className="neural-brand-icon">
            <PawPrint size={28} />
          </div>

          <div>
            <h2>NeuralPet</h2>
            <p>Your little AI companion</p>
          </div>
        </div>

        <nav className="neural-navigation">
          <a href="#pet-world">My Pet</a>
          <a href="#pet-vitals">Wellness</a>
          <a href="#pet-backpack">Backpack</a>
        </nav>

        <div className="neural-owner">

          <span className="neural-coin-balance">
            <Coins size={19} />
            {coinBalance ?? "—"} Coins
          </span>

          <button
            type="button"
            className="neural-shop-button"
            onClick={() => {
              refreshCoinBalance();
              setShowShop(true);
            }}
          >
            <ShoppingBag size={18} />
            Shop
          </button>
          <span>
            Hello, {user?.full_name || "Pet Owner"}
          </span>

          <button
            className="adoption-logout"
            onClick={logout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

      </header>

      <section className="neural-profile">

        <div className="neural-profile-content">

          <span className="neural-eyebrow">
            MY LITTLE COMPANION
          </span>

          <h1>Meet {pet.pet_name}!</h1>

          <p>
            {breed.breed_name} {" | "}
            {capitalize(pet.gender)} {" | "}
            {pet.life_stage === "baby"
              ? "Puppy"
              : capitalize(pet.life_stage)}
          </p>

          <div className="neural-profile-badges">
            <span className="neural-mood">
              Mood: {mood}
            </span>

            <span>Level {currentLevel}</span>
            <span>{currentExperience} XP</span>
            <span>Age: {pet.age_days} days</span>
            <span>{pet.color}</span>
          </div>

          <p className="neural-profile-note">
            Every little moment helps your companion learn and grow.
          </p>

        </div>

        <div className="neural-profile-art" aria-hidden="true">
          <PawPrint size={100} strokeWidth={1.4} />
        </div>

      </section>

      <div id="pet-vitals">

      {/* Live Pet Statistics */}

      {statsError && (
        <p
          style={{
            textAlign: "center",
            color: "#C0392B",
            padding: "10px",
          }}
        >
          {statsError}
        </p>
      )}

      <PetStats
        stats={currentStats}
        petName={pet.pet_name}
        level={currentLevel}
        experience={currentExperience}
      />

      </div>

      {/* Manual Refresh */}

      <div
        style={{
          maxWidth: "1400px",
          margin: "16px auto",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <button
          className="adoption-logout"
          onClick={handleCareCompleted}
        >
          <RefreshCw size={17} />
          Refresh Pet Data
        </button>
      </div>

      {/* Pet Environment and AI Training Workspace */}

           {/* Pet Environment and AI Training Workspace */}

      <div id="pet-world" className="pet-workspace-toolbar">

        <div className="pet-workspace-heading">
          <span className="workspace-paw">ðŸ¾</span>

          <div>
            <h2>{pet.pet_name}'s Little World</h2>
            <p>Play, care, learn and grow together.</p>
          </div>
        </div>

        <button
          type="button"
          className="training-toggle-button"
          onClick={() => setShowTraining((previous) => !previous)}
          aria-expanded={showTraining}
          aria-controls="training-academy"
        >
          {showTraining
            ? "âœ• Close Training"
            : "ðŸŽ“ Open Training"}
        </button>

      </div>

      <div
        className={`pet-training-workspace ${
          showTraining ? "" : "training-hidden"
        }`}
      >

        {/* 3D Pet Environment */}

        <div className="pet-scene-column">

          <PetScene
            key={`scene-${pet.pet_id}`}
            petId={pet.pet_id}
            petName={pet.pet_name}
            petColor={pet.color}
            petGender={pet.gender}
            onCareCompleted={handleCareCompleted}
            trainingAction={trainingAction}
            onTrainingAnimationCompleted={
            handleTrainingAnimationCompleted
            }
          />

          <p className="pet-scene-instructions">
            ðŸ¾ Drag to rotate â€¢ Scroll to zoom â€¢ Touch to pet
          </p>

        </div>

        {/* AI Training Academy */}

        <div
          id="training-academy"
          className="pet-training-column"
          style={{
            display: showTraining ? undefined : "none",
          }}
        >

          <PetTraining
            key={`training-${pet.pet_id}`}
            petId={pet.pet_id}
            petName={pet.pet_name}
            onTrainingAction={handleTrainingAction}
            onTrainingCompleted={handleCareCompleted}
          />

        </div>

      </div>

    <section id="pet-backpack">
        {/* Pet Inventory */}

      <PetInventory
        key={`inventory-${pet.pet_id}`}
        inventory={inventory}
        petName={pet.pet_name}
        loading={inventoryLoading}
        error={inventoryError}
      />

      
      </section>
      {showShop && (
        <PetShop
          coinBalance={coinBalance}
          onClose={() => setShowShop(false)}
          onPurchaseCompleted={handlePurchaseCompleted}
        />
      )}

    </main>
  );
}

export default Dashboard;
