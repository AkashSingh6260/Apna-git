import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./dashboard.css";
import Navbar from "../Navbar";

const API_URL = "http://localhost:3000";

const Dashboard = () => {
  const [repositories, setRepositories] = useState([]);
  const [allRepositories, setAllRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  const visibleRepositories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const source = query ? allRepositories : repositories;

    return source.filter((repository) =>
      [repository.name, repository.description, repository.owner?.username]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [allRepositories, repositories, searchQuery]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    const fetchRepositories = async () => {
      try {
        const [allResponse, userResponse] = await Promise.all([
          fetch(`${API_URL}/repo/all`),
          userId && userId !== "undefined"
            ? fetch(`${API_URL}/repo/user/${userId}`)
            : Promise.resolve(null),
        ]);

        const allData = await allResponse.json();
        if (!allResponse.ok) {
          throw new Error(allData.error || "Could not load repositories.");
        }
        setAllRepositories(allData);

        if (userResponse) {
          const userData = await userResponse.json();
          if (!userResponse.ok) {
            throw new Error(userData.error || "Could not load your repositories.");
          }
          setRepositories(userData.repositories);
        }
      } catch (requestError) {
        setError(requestError.message);
        console.error("Could not load repositories:", requestError);
      }
    };

    fetchRepositories();
  }, []);

  return (
    <>
      <Navbar />
      <section id="dashboard">
        <aside>
          <h3>Public repositories</h3>
          {allRepositories.slice(0, 5).map((repository) => (
            <Link
              className="dashboard-suggested-repository"
              key={repository._id}
              to={`/repo/${repository._id}`}
            >
              <h4>{repository.name}</h4>
              <p>{repository.description || "No description provided."}</p>
            </Link>
          ))}
          {allRepositories.length === 0 && <p>No public repositories yet.</p>}
        </aside>

        <main>
          <div className="dashboard-heading">
            <h2>{searchQuery.trim() ? "Search repositories" : "Your repositories"}</h2>
            <Link className="dashboard-create-link" to="/create">
              New repository
            </Link>
          </div>
          <div id="search">
            <input
              type="search"
              value={searchQuery}
              placeholder="Search public repositories by name or owner..."
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          {error && <p className="dashboard-error">{error}</p>}
          {visibleRepositories.map((repository) => (
            <Link
              className="dashboard-repository-card"
              key={repository._id}
              to={`/repo/${repository._id}`}
            >
              <h4>{repository.name}</h4>
              <p>{repository.description || "No description provided."}</p>
              <span>
                {repository.owner?.username || "Repository"} ·{" "}
                {repository.issues?.length || 0} issues
              </span>
            </Link>
          ))}
          {!error && visibleRepositories.length === 0 && (
            <p className="dashboard-empty">
              {searchQuery.trim()
                ? "No repositories match that search."
                : "You have not created any repositories yet."}
            </p>
          )}
        </main>

        <aside>
          <h3>Getting started</h3>
          <p>Create a repository to organize your project and track its issues.</p>
          <Link className="dashboard-create-link" to="/create">
            Create a repository
          </Link>
        </aside>
      </section>
    </>
  );
};

export default Dashboard;
