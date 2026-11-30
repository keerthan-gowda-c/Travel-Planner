
import { useNavigate } from "react-router-dom";
import "./Navbar.css";
import { Bell, CircleUserRound, Crown, LogOut } from "lucide-react";
import { useDispatch } from "react-redux";
import { useGetUserProfileQuery } from "../features/profile/profileApi";
import { apiSlice } from "../strore/api/apiSlice";

export default function Navbar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { data: profile } = useGetUserProfileQuery();

    const isPremium =
        profile?.subscription.plan === "premium" &&
        profile?.subscription.status === "active";

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        dispatch(apiSlice.util.resetApiState());

        navigate("/login", { replace: true });
    };

    return (
        <header className="topbar">
            <div className="navbar-actions">
                <button className="notification-button" aria-label="Notification">
                    <Bell size={18} />
                    <span className="notification-dot"></span>
                </button>

                <button
                    type="button"
                    className="navbar-profile"
                    onClick={() => navigate("/profile")}
                >
                    <div className={`navbar-profile-icon ${isPremium ? "premium" : "free"}`}>
                        {isPremium ? <Crown size={27} /> : <CircleUserRound size={27} />}
                    </div>

                    <div className="navbar-profile-info">
                        <h4>
                            Welcome, {profile?.full_name || profile?.username || "Traveler"}
                        </h4>

                        <span className={isPremium ? "premium-label" : "free-label"}>
                            {isPremium ? "Premium Member" : "Free Member"}
                        </span>
                    </div>
                </button>

                <button
                    className="navbar-logout-button"
                    type="button"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </header>
    );
}
