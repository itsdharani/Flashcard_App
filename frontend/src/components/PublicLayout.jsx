import React from "react";
import Navigation from "./navigation.jsx";
import Header from "./Header.jsx";
import { Outlet } from "react-router-dom";
function PublicLayout({ iconcolor, themeIcon, color1, color2, handleThemeChange, pageTitle, setPageTitle }) {
    const [sidebarOpen, setSidebarOpen] = React.useState(false);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="public-layout">
            <Header
                handleChange={handleThemeChange}
                icon={themeIcon}
                color1={color1}
                color2={color2}
                onCardClick={toggleSidebar}
                isLoggedIn={true}
                title={pageTitle}
            />

            <Navigation iconcolor={iconcolor} sidebar={sidebarOpen} onClose={closeSidebar} />

            <main className="main-content">
                <Outlet context={{ setPageTitle }} />
            </main>
        </div>
    );
}

export default PublicLayout;
