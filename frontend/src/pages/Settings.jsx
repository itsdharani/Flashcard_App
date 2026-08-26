import React, { useState, useEffect } from "react";
import "../css/settings.css";
import { useOutletContext } from "react-router-dom";
import { MdLockOutline, MdMailOutline } from "react-icons/md";
import { BiLogOut } from "react-icons/bi";

const API = "https://flashcard-app-264n.onrender.com/api";

function Settings() {
    const outletContext = useOutletContext();
    const setPageTitle = outletContext?.setPageTitle || (() => {});
    useEffect(() => { setPageTitle("Settings"); }, [setPageTitle]);

    const [user, setUser] = useState(null);
    useEffect(() => {
        try {
            const userData = localStorage.getItem("user");
            if (userData) setUser(JSON.parse(userData));
        } catch (e) {}
    }, []);

    const [expanded, setExpanded] = useState(null);
    const [emailData, setEmailData] = useState({ newEmail: "", confirmEmail: "", currentPassword: "" });
    const [passwordData, setPasswordData] = useState({ newPassword: "", confirmPassword: "", currentPassword: "" });
    const [emailMsg, setEmailMsg] = useState({ text: "", type: "" });
    const [passwordMsg, setPasswordMsg] = useState({ text: "", type: "" });

    const toggle = (key) => {
        setExpanded(prev => prev === key ? null : key);
        setEmailMsg({ text: "", type: "" });
        setPasswordMsg({ text: "", type: "" });
    };

    const handleLogout = () => {
        if (!window.confirm("Are you sure you want to log out?")) return;
        localStorage.removeItem("user");
        sessionStorage.removeItem("reviewFolderIndices");
        window.location.assign("/");
    };

    const handleEmailChange = (e) => {
        const { name, value } = e.target;
        setEmailData(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        if (!user) return setEmailMsg({ text: "Not logged in.", type: "error" });
        const { newEmail, confirmEmail, currentPassword } = emailData;
        if (!newEmail || !confirmEmail || !currentPassword) return setEmailMsg({ text: "Please fill all fields.", type: "error" });
        if (newEmail !== confirmEmail) return setEmailMsg({ text: "Emails do not match.", type: "error" });
        try {
            const res = await fetch(`${API}/users/update-email`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user._id, newEmail, currentPassword }),
            });
            const data = await res.json();
            if (res.ok) {
                setEmailMsg({ text: "Email updated.", type: "success" });
                setEmailData({ newEmail: "", confirmEmail: "", currentPassword: "" });
                if (data.user) { localStorage.setItem("user", JSON.stringify(data.user)); setUser(data.user); }
            } else {
                setEmailMsg({ text: data.message || "Error updating email.", type: "error" });
            }
        } catch {
            setEmailMsg({ text: "Network error.", type: "error" });
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (!user) return setPasswordMsg({ text: "Not logged in.", type: "error" });
        const { newPassword, confirmPassword, currentPassword } = passwordData;
        if (!newPassword || !confirmPassword || !currentPassword) return setPasswordMsg({ text: "Please fill all fields.", type: "error" });
        if (newPassword !== confirmPassword) return setPasswordMsg({ text: "Passwords do not match.", type: "error" });
        if (newPassword.length < 6) return setPasswordMsg({ text: "Minimum 6 characters.", type: "error" });
        try {
            const res = await fetch(`${API}/users/update-password`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user._id, newPassword, currentPassword }),
            });
            const data = await res.json();
            if (res.ok) {
                setPasswordMsg({ text: "Password updated.", type: "success" });
                setPasswordData({ newPassword: "", confirmPassword: "", currentPassword: "" });
            } else {
                setPasswordMsg({ text: data.message || "Error updating password.", type: "error" });
            }
        } catch {
            setPasswordMsg({ text: "Network error.", type: "error" });
        }
    };

    if (!user) return (
        <div className="settings-container">
            <p className="settings-guest">Please log in to view settings.</p>
        </div>
    );

    return (
        <div className="settings-container">
            <div className="settings-wrapper">

                <div className="settings-section-label">Account</div>
                <div className="settings-group">
                    <div className="settings-row info-row">
                        <div className="settings-row-avatar">{user.email?.[0]?.toUpperCase() || "U"}</div>
                        <div className="settings-row-content">
                            <span className="settings-row-title">{user.email}</span>
                            <span className="settings-row-sub">Signed in</span>
                        </div>
                    </div>
                </div>

                <div className="settings-section-label">Security</div>
                <div className="settings-group">

                    <div className={`settings-row clickable ${expanded === "email" ? "active" : ""}`} onClick={() => toggle("email")}>
                        <div className="settings-row-icon"><MdMailOutline /></div>
                        <div className="settings-row-content">
                            <span className="settings-row-title">Change Email</span>
                        </div>
                        <span className={`settings-chevron ${expanded === "email" ? "open" : ""}`} />
                    </div>
                    {expanded === "email" && (
                        <div className="settings-expand">
                            <form onSubmit={handleEmailSubmit}>
                                <label>New Email</label>
                                <input type="email" name="newEmail" value={emailData.newEmail} onChange={handleEmailChange} placeholder="Enter new email" />
                                <label>Confirm New Email</label>
                                <input type="email" name="confirmEmail" value={emailData.confirmEmail} onChange={handleEmailChange} placeholder="Re-enter new email" />
                                <label>Current Password</label>
                                <input type="password" name="currentPassword" value={emailData.currentPassword} onChange={handleEmailChange} placeholder="Your current password" />
                                {emailMsg.text && <p className={`field-msg ${emailMsg.type}`}>{emailMsg.text}</p>}
                                <button type="submit" className="expand-btn">Update Email</button>
                            </form>
                        </div>
                    )}

                    <div className="settings-divider" />

                    <div className={`settings-row clickable ${expanded === "password" ? "active" : ""}`} onClick={() => toggle("password")}>
                        <div className="settings-row-icon"><MdLockOutline /></div>
                        <div className="settings-row-content">
                            <span className="settings-row-title">Change Password</span>
                        </div>
                        <span className={`settings-chevron ${expanded === "password" ? "open" : ""}`} />
                    </div>
                    {expanded === "password" && (
                        <div className="settings-expand">
                            <form onSubmit={handlePasswordSubmit}>
                                <label>New Password</label>
                                <input type="password" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange} placeholder="Enter new password" />
                                <label>Confirm New Password</label>
                                <input type="password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} placeholder="Re-enter new password" />
                                <label>Current Password</label>
                                <input type="password" name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordChange} placeholder="Your current password" />
                                {passwordMsg.text && <p className={`field-msg ${passwordMsg.type}`}>{passwordMsg.text}</p>}
                                <button type="submit" className="expand-btn">Update Password</button>
                            </form>
                        </div>
                    )}
                </div>

                <div className="settings-section-label">Session</div>
                <div className="settings-group">
                    <div className="settings-row clickable danger-row" onClick={handleLogout}>
                        <div className="settings-row-icon danger-icon"><BiLogOut /></div>
                        <div className="settings-row-content">
                            <span className="settings-row-title danger-title">Log Out</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Settings;
