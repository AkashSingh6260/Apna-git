import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Navbar";
import "./profile.css";

const API_URL = "http://localhost:3000";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [repositories, setRepositories] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId || userId === "undefined") {
        navigate("/auth");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/userProfile/${userId}`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || data.error || "Could not load profile.");
        }
        if (!cancelled) {
          setUser(data.user);
          setRepositories(data.repositories || []);
          setEmail(data.user.email);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    const userId = localStorage.getItem("userId");
    setError("");
    setSaving(true);

    try {
      const updates = { email };
      if (password) {
        updates.password = password;
      }

      const response = await fetch(`${API_URL}/updateProfile/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not update profile.");
      }

      setUser(data);
      setEmail(data.email);
      setPassword("");
      setEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="profile-page-wrapper">
        <aside className="user-profile-section">
          <div className="profile-image" aria-hidden="true" />
          {loading ? (
            <p className="profile-message">Loading profile...</p>
          ) : (
            <>
              <h1 className="user-name">{user?.username || "User profile"}</h1>
              <p className="profile-email">{user?.email}</p>
              <p className="profile-repository-count">
                {repositories.length}{" "}
                {repositories.length === 1 ? "repository" : "repositories"}
              </p>
              <button
                className="profile-action-button"
                type="button"
                onClick={() => setEditing((isEditing) => !isEditing)}
              >
                {editing ? "Cancel edit" : "Edit profile"}
              </button>
            </>
          )}

          {editing && (
            <form className="profile-edit-form" onSubmit={handleUpdateProfile}>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Leave blank to keep current"
                />
              </label>
              <button
                className="profile-action-button"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          )}
        </aside>

        <section className="user-repo-section">
          <div className="profile-repositories-heading">
            <div>
              <p className="profile-eyebrow">Your work</p>
              <h2>Repositories</h2>
            </div>
            <Link className="profile-action-link" to="/create">
              New repository
            </Link>
          </div>

          {error && <p className="profile-error">{error}</p>}
          {loading ? (
            <p className="profile-message">Loading repositories...</p>
          ) : repositories.length > 0 ? (
            <div className="repo-card-wrapper">
              {repositories.map((repository) => (
                <Link
                  className="repo"
                  key={repository._id}
                  to={`/repo/${repository._id}`}
                >
                  <div>
                    <h3 className="repo-name">{repository.name}</h3>
                    <p className="description">
                      {repository.description || "No description provided."}
                    </p>
                  </div>
                  <span className="repo-owner">
                    {repository.visibility ? "Public" : "Private"} ·{" "}
                    {repository.issues?.length || 0} issues
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            !error && (
              <p className="profile-message">
                You have no repositories yet. Create one to get started.
              </p>
            )
          )}
        </section>
      </main>
    </>
  );
};

export default Profile;
