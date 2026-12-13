import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Navbar";
import "./repository.css";

const API_URL = "http://localhost:3000";

const CreateRepository = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const owner = localStorage.getItem("userId");
    if (!owner || owner === "undefined") {
      setError("Sign in before creating a repository.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/repo/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner, name, description, visibility: isPublic }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not create repository.");
      }

      navigate(`/repo/${data.repository._id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="repository-page">
        <div className="repository-page-heading">
          <div>
            <p className="repository-eyebrow">New project</p>
            <h1>Create a repository</h1>
            <p>Start a repository to organize your project and its issues.</p>
          </div>
          <Link className="repository-secondary-button" to="/">
            Cancel
          </Link>
        </div>

        <form className="repository-form" onSubmit={handleSubmit}>
          <label>
            Repository name
            <input
              autoFocus
              required
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="my-project"
            />
          </label>
          <label>
            Description <span>(optional)</span>
            <textarea
              rows={4}
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this repository for?"
            />
          </label>
          <label className="repository-visibility">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(event) => setIsPublic(event.target.checked)}
            />
            Public repository
          </label>
          {error && <p className="repository-error">{error}</p>}
          <button className="repository-primary-button" disabled={saving}>
            {saving ? "Creating..." : "Create repository"}
          </button>
        </form>
      </main>
    </>
  );
};

export default CreateRepository;
