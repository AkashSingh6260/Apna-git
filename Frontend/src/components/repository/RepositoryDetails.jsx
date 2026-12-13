import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../Navbar";
import "./repository.css";

const API_URL = "http://localhost:3000";

const RepositoryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [repository, setRepository] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingIssue, setSavingIssue] = useState(false);
  const [error, setError] = useState("");

  const fetchRepository = useCallback(async () => {
    const response = await fetch(`${API_URL}/repo/${id}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Could not load repository.");
    }
    return data;
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetchRepository()
      .then((data) => {
        if (!cancelled) {
          setRepository(data);
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchRepository]);

  const refreshRepository = async () => {
    setRepository(await fetchRepository());
  };

  const handleCreateIssue = async (event) => {
    event.preventDefault();
    setError("");
    setSavingIssue(true);
    try {
      const response = await fetch(`${API_URL}/issue/repository/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not create issue.");
      }

      setTitle("");
      setDescription("");
      await refreshRepository();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingIssue(false);
    }
  };

  const updateIssueStatus = async (issue) => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/issue/update/${issue._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: issue.status === "open" ? "closed" : "open",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not update issue.");
      }
      await refreshRepository();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteIssue = async (issueId) => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/issue/delete/${issueId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not delete issue.");
      }
      await refreshRepository();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteRepository = async () => {
    if (!window.confirm("Delete this repository and all of its issues?")) {
      return;
    }

    setError("");
    try {
      const response = await fetch(`${API_URL}/repo/delete/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not delete repository.");
      }
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const ownerId =
    repository?.owner && typeof repository.owner === "object"
      ? repository.owner._id
      : repository?.owner;
  const isOwner = ownerId === localStorage.getItem("userId");

  return (
    <>
      <Navbar />
      <main className="repository-page">
        {loading && <p>Loading repository...</p>}
        {!loading && error && !repository && (
          <div className="repository-error-panel">
            <p className="repository-error">{error}</p>
            <Link to="/">Back to repositories</Link>
          </div>
        )}
        {!loading && repository && (
          <>
            <div className="repository-page-heading">
              <div>
                <p className="repository-eyebrow">
                  {repository.visibility ? "Public repository" : "Private repository"}
                </p>
                <h1>{repository.name}</h1>
                <p>
                  {repository.description || "No description provided."}
                  {repository.owner?.username && (
                    <> · owned by {repository.owner.username}</>
                  )}
                </p>
              </div>
              <div className="repository-actions">
                <Link className="repository-secondary-button" to="/">
                  All repositories
                </Link>
                {isOwner && (
                  <button
                    className="repository-danger-button"
                    type="button"
                    onClick={deleteRepository}
                  >
                    Delete repository
                  </button>
                )}
              </div>
            </div>

            {error && <p className="repository-error">{error}</p>}

            <section className="issue-section">
              <div className="issue-section-heading">
                <div>
                  <h2>Issues</h2>
                  <p>{repository.issues?.length || 0} tracked in this repository</p>
                </div>
              </div>

              <form className="issue-form" onSubmit={handleCreateIssue}>
                <label>
                  Issue title
                  <input
                    required
                    maxLength={120}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Describe the issue"
                  />
                </label>
                <label>
                  Description
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Add details that will help resolve it"
                  />
                </label>
                <button
                  className="repository-primary-button"
                  disabled={savingIssue}
                >
                  {savingIssue ? "Creating..." : "Create issue"}
                </button>
              </form>

              <div className="issue-list">
                {repository.issues?.map((issue) => (
                  <article className="issue-card" key={issue._id}>
                    <div className="issue-card-content">
                      <div className="issue-title-row">
                        <h3>{issue.title}</h3>
                        <span className={`issue-status issue-status-${issue.status}`}>
                          {issue.status}
                        </span>
                      </div>
                      <p>{issue.description}</p>
                    </div>
                    <div className="issue-card-actions">
                      <button
                        type="button"
                        className="repository-secondary-button"
                        onClick={() => updateIssueStatus(issue)}
                      >
                        {issue.status === "open" ? "Close issue" : "Reopen issue"}
                      </button>
                      {isOwner && (
                        <button
                          type="button"
                          className="repository-danger-button"
                          onClick={() => deleteIssue(issue._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </article>
                ))}
                {repository.issues?.length === 0 && (
                  <p className="repository-empty">
                    No issues yet. Use the form above to create the first one.
                  </p>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
};

export default RepositoryDetails;
