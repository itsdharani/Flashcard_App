import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import "../css/Login.css";

const Login = ({ onLoginSuccess }) => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { email, password } = formData;
        try {
            const res = await fetch("https://flashcard-app-264n.onrender.com/api/users/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem("user", JSON.stringify(data.user));
                if (onLoginSuccess) onLoginSuccess();
                navigate("/app/my");
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error("Login Error:", error);
        }
    };

    return (
        <div className="login-page-container">
            <motion.div
                className="login-card"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
            >
                <h1 className="login-title">Welcome!</h1>

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <i className="fa fa-user input-icon"></i>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter Email"
                            value={formData.email}
                            onChange={handleChange}
                            className="input-field"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <i className="fa fa-lock input-icon"></i>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter Password"
                            value={formData.password}
                            onChange={handleChange}
                            className="input-field"
                            required
                        />
                    </div>

                    <button type="submit" className="submit-button">Log In</button>
                </form>

                <p className="signup-text">
                    Don't have an account? <Link to="/register">Sign up</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Login;