import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Header from "./components/Header.jsx";
import { Routes, Route } from "react-router-dom";
import Demo from "./pages/Demo.jsx";
import MyFlashcards from "./pages/MyFlashcards.jsx";
import ReviewMode from "./pages/reviewMode.jsx";
import NotMemorized from "./pages/NotMemorized.jsx";
import "../src/css/App.css";
import Footer from "./components/Footer.jsx";
import { FaSun, FaMoon } from "react-icons/fa";
import { Navigate } from "react-router-dom";
import PublicLayout from "./components/PublicLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoggedInLayout from "./components/LoggedInLayout.jsx";
import Settings from "./pages/Settings.jsx";
import { useState, useEffect } from "react";
import About from "./pages/about.jsx";
import Swipe from "./pages/swipe.jsx";
import Typing from "./pages/typing-mode.jsx";

function App() {
    const [isDark, setIsDark] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

   
    const [pageTitle, setPageTitle] = useState("");

    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
            setIsLoggedIn(true);
        }
    }, []);

    const handleLoginSuccess = () => {
        setIsLoggedIn(true);
    };
    return (
        <div data-theme={isDark ? "dark" : "light"}>
            <main className="app-container">
                <Routes>         
                        {!isLoggedIn ? (
                            <Route path="/" element={<PublicLayout
                                iconcolor={isDark ? "white" : "black"}
                                themeIcon={isDark ? FaSun : FaMoon}
                                color1={isDark ? "#fffbc7" : "#283452"}
                                color2={isDark ? "#a89070"  : "#6b5c48"}
                                handleThemeChange={() => setIsDark(!isDark)}
                                pageTitle={pageTitle}
                                setPageTitle={setPageTitle}
                            />}>
                                <Route index element={<Demo />} />
                                <Route path="my" element={<MyFlashcards />} />
                                <Route path="review" element={<ReviewMode />} />
                                <Route path="review/swipe" element={<Swipe />} />
                                <Route path="review/typing" element={<Typing />} />
                                <Route path="not_memorized" element={<NotMemorized />} />
                                <Route path="settings" element={<Settings />} />
                                <Route path="about" element={<About />} />
                            </Route>
                        ) : (
                        <Route path="/" element={<Navigate to="/app/my" replace />} />
                    )}

                    
                    <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />

                   
                    <Route path="/register" element={<Register />} />

                    
                    <Route
                        path="/app/*"
                        element={
                            <ProtectedRoute isLoggedIn={isLoggedIn}>
                                <LoggedInLayout
                                    iconcolor={isDark ? "white" : "black"}
                                    themeIcon={isDark ? FaSun : FaMoon}
                                    color1={isDark ? "#fffbc7" : "#283452"}
                                    color2={isDark ? "#a5417cff" : "black"}
                                    handleThemeChange={() => setIsDark(!isDark)}
                                    pageTitle={pageTitle}
                                    setPageTitle={setPageTitle}
                                />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<MyFlashcards />} />
                        <Route path="my" element={<MyFlashcards />} />

                        <Route path="review" element={<ReviewMode />} />
                        <Route path="review/swipe" element={<Swipe />} />
                        <Route path="review/typing" element={<Typing />} />

                        <Route path="not_memorized" element={<NotMemorized />} />
                        <Route path="settings" element={<Settings />} />
                        <Route path="about" element={<About />} />
                    </Route>
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

export default App;