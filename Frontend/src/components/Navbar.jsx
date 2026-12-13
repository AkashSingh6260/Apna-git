import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../authContext";
import logo from "../assets/github-mark-white.svg";
import "./navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setCurrentUser(null);
    navigate("/auth");
  };

  return (
    <nav>
      <Link to="/">
        <div>
          <img src={logo} alt="Apna Git" />
          <h3>Apna Git</h3>
        </div>
      </Link>
      <div>
        <Link to="/create">
          <p>New repository</p>
        </Link>
        <Link to="/profile">
          <p>Profile</p>
        </Link>
        <button type="button" className="navbar-logout" onClick={handleLogout}>
          Sign out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
