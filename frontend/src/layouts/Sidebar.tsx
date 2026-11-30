
import {
    ChartNoAxesCombined,
    CreditCard,
    LayoutDashboard,
    Map,
    Plane,
    Wallet,
} from "lucide-react";

import { NavLink } from "react-router-dom";

import "./Sidebar.css";

export default function Sidebar() {

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Plane size={25} />
                <h2>Travel Planner</h2>
            </div>

            <nav className="sidebar-nav">
                <NavLink to="/dashboard" end>
                    <LayoutDashboard size={19} />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/trips" end>
                    <Map size={19} />
                    <span>My Trips</span>
                </NavLink>

                <NavLink to="/expenses">
                    <Wallet size={19} />
                    <span>Expenses</span>
                </NavLink>

                <NavLink to="/analytics" end>
                    <ChartNoAxesCombined size={19} />
                    <span>Analytics</span>
                </NavLink>

                <NavLink to="/subscription" end>
                    <CreditCard size={19} />
                    <span>Subscription</span>
                </NavLink>
            </nav>
        </aside>
    );
}
