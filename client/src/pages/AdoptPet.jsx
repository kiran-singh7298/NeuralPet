import { useEffect, useState } from "react";
import { PawPrint, Heart, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getSpecies,
  getBreeds,
  adoptPet,
} from "../services/petService";

function AdoptPet({ onAdopted }) {
  const { user, logout } = useAuth();

  const [species, setSpecies] = useState([]);
  const [breeds, setBreeds] = useState([]);
  const [speciesId, setSpeciesId] = useState("");
  const [breedId, setBreedId] = useState("");
  const [petName, setPetName] = useState("");
  const [gender, setGender] = useState("male");
  const [color, setColor] = useState("Golden");
  const [loading, setLoading] = useState(true);
  const [breedsLoading, setBreedsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSpecies = async () => {
      try {
        const data = await getSpecies();
        setSpecies(data);

        const available = data.find(
          (item) => item.is_available
        );

        if (available) {
          setSpeciesId(String(available.species_id));
        }
      } catch {
        setError("Unable to load pet species.");
      } finally {
        setLoading(false);
      }
    };

    loadSpecies();
  }, []);

  useEffect(() => {
    if (!speciesId) return;

    let active = true;

    const loadBreeds = async () => {
      setBreedsLoading(true);
      setBreedId("");
      setBreeds([]);

      try {
        const data = await getBreeds(speciesId);

        if (!active) return;

        setBreeds(data);

        const available = data.find(
          (item) => item.is_available
        );

        if (available) {
          setBreedId(String(available.breed_id));
        }
      } catch {
        if (active) {
          setError("Unable to load pet breeds.");
        }
      } finally {
        if (active) setBreedsLoading(false);
      }
    };

    loadBreeds();

    return () => {
      active = false;
    };
  }, [speciesId]);

  const handleAdoption = async (event) => {
    event.preventDefault();
    setError("");

    if (!petName.trim() || !breedId) {
      setError("Please select a breed and enter a pet name.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await adoptPet({
        breed_id: Number(breedId),
        pet_name: petName.trim(),
        gender,
        color,
      });

      if (response.success) {
        onAdopted(response.data);
      } else {
        setError("Adoption could not be completed.");
      }
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to adopt your pet. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <PawPrint size={40} />
        <p>Finding your new companion...</p>
      </div>
    );
  }

  return (
    <main className="adoption-page">
      <header className="adoption-header">
        <div className="adoption-brand">
          <PawPrint size={32} />
          <h2>NeuralPet</h2>
        </div>

        <button
          className="adoption-logout"
          onClick={logout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <div className="adoption-container">
        <div className="adoption-intro">
          <PawPrint size={64} />

          <h1>Meet Your New Best Friend</h1>

          <p>
            Welcome, {user?.full_name}! Your journey
            begins with adopting your first virtual pet.
          </p>

          <p>
            Care for your companion, teach new commands
            and watch your pet learn from you.
          </p>

          <div className="adoption-features">
            <span>AI-powered learning</span>
            <span>Interactive pet care</span>
            <span>Unique personality</span>
            <span>Lifelong companionship</span>
          </div>
        </div>

        <form
          className="adoption-card"
          onSubmit={handleAdoption}
        >
          <h2>Adopt Your Pet</h2>

          <p>Choose your perfect companion.</p>

          {error && (
            <div className="auth-error">{error}</div>
          )}

          <div className="adoption-field">
            <label>Pet Species</label>

            <select
              value={speciesId}
              onChange={(e) => {
                setError("");
                setSpeciesId(e.target.value);
              }}
              required
            >
              <option value="">Select species</option>

              {species.map((item) => (
                <option
                  key={item.species_id}
                  value={item.species_id}
                  disabled={!item.is_available}
                >
                  {item.species_name}
                  {!item.is_available
                    ? " — Coming Soon"
                    : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="adoption-field">
            <label>Pet Breed</label>

            <select
              value={breedId}
              onChange={(e) => setBreedId(e.target.value)}
              disabled={breedsLoading}
              required
            >
              <option value="">
                {breedsLoading
                  ? "Loading breeds..."
                  : "Select breed"}
              </option>

              {breeds.map((item) => (
                <option
                  key={item.breed_id}
                  value={item.breed_id}
                  disabled={!item.is_available}
                >
                  {item.breed_name}
                  {!item.is_available
                    ? " — Coming Soon"
                    : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="adoption-field">
            <label>Pet Name</label>

            <input
              type="text"
              placeholder="Give your pet a name"
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="adoption-field">
            <label>Gender</label>

            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div className="adoption-field">
            <label>Coat Color</label>

            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
            >
              <option value="Golden">Golden</option>
              <option value="Cream">Cream</option>
              <option value="Dark Golden">
                Dark Golden
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="adoption-submit"
            disabled={submitting || breedsLoading || !breedId}
          >
            <Heart size={20} />

            {submitting
              ? "Adopting your pet..."
              : "Adopt My Pet"}
          </button>

          <p className="adoption-note">
            Your pet comes with a starter care kit,
            including food, treats, toys and accessories.
          </p>
        </form>
      </div>
    </main>
  );
}

export default AdoptPet;