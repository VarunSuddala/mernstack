import { NavLink } from "react-router-dom";

const navConfig = {
  student: [
    { to: "/dashboard", label: "Overview" },
    { to: "/profile", label: "Profile" },
    { to: "/assessments", label: "Assessments" },
    { to: "/leaderboard", label: "Leaderboard" },
  ],
  trainer: [
    { to: "/dashboard", label: "Overview" },
    { to: "/batches", label: "Batches" },
    { to: "/training", label: "Training" },
    { to: "/leaderboard", label: "Leaderboard" },
  ],
  tpo: [
    { to: "/tpo", label: "Overview" },
    { to: "/batches", label: "Batches" },
    { to: "/leaderboard", label: "Leaderboard" },
  ],
  admin: [
    { to: "/dashboard", label: "Overview" },
    { to: "/assessments", label: "Assessments" },
    { to: "/batches", label: "Batches" },
    { to: "/leaderboard", label: "Leaderboard" },
    { to: "/tpo", label: "Analytics" },
  ],
  recruiter: [
    { to: "/dashboard", label: "Overview" },
    { to: "/leaderboard", label: "Leaderboard" },
    { to: "/assessments", label: "Assessments" },
  ],
};

const Sidebar = ({ role }) => {
  const items = navConfig[role] || navConfig.student;

  return (
    <aside className="sidebar">
      <p className="sidebar-label">Workspace</p>
      <div className="sidebar-links">
        {items.map((item) => (
          <NavLink
            key={item.to}
            className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
            to={item.to}
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
