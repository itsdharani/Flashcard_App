import { useState, useEffect } from "react";
import "../css/reviewMode.css";
import { useOutletContext, useNavigate } from "react-router-dom";

const API = "https://flashcard-app-264n.onrender.com/api";

function ReviewMode() {
  const [user, setUser] = useState(null);
  const [folders, setFolders] = useState([]);
  const [selectedFolderIndices, setSelectedFolderIndices] = useState([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);

  const outletContext = useOutletContext();
  const setPageTitle = outletContext?.setPageTitle || (() => {});
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Review Mode");
    try {
      const userData = localStorage.getItem("user");
      if (userData) setUser(JSON.parse(userData));
    } catch (error) {
      console.error("Error loading user:", error);
    }
  }, []);

  useEffect(() => {
    async function loadFolders() {
      try {
        setLoading(true);
        const res = await fetch(`${API}/folders/${user._id}`);
        if (!res.ok) throw new Error("Failed to fetch folders");
        const data = await res.json();
        setFolders(data || []);
      } catch (err) {
        console.error("Error loading folders:", err);
        setFolders([]);
      } finally {
        setLoading(false);
      }
    }

    if (user?._id) {
      loadFolders();
      return;
    }

    try {
      const local = localStorage.getItem("local_folders");
      setFolders(local ? JSON.parse(local) : []);
    } catch (error) {
      console.error("Error loading local folders:", error);
      setFolders([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const toggleFolder = (index) => {
    setSelectedFolderIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const proceedToMode = () => {
    if (selectedFolderIndices.length === 0) return;
    try {
      sessionStorage.setItem("reviewFolderIndices", JSON.stringify(selectedFolderIndices));
    } catch {}
    const userData = localStorage.getItem("user");
    const isLoggedIn = Boolean(userData);
    if (isLoggedIn) navigate("/app/review/swipe");
    else navigate("/review/swipe");
  };

  const handleModeSelect = (mode) => {
    sessionStorage.setItem("reviewFolderIndices", JSON.stringify(selectedFolderIndices));
    const prefix = user?._id ? "/app" : "";
    if (mode === "swipe") navigate(`${prefix}/review/swipe`);
    else if (mode === "typing") navigate(`${prefix}/review/typing`);
  };

  if (step === 0) {
    return (
      <div className="review-container">
        <div className="review-content">
          <h2 className="review-title">Select Folders to Review</h2>

          {loading ? (
            <p>Loading folders...</p>
          ) : folders.length === 0 ? (
            <div>
              <p>No folders found.</p>
              <p className="selection-info">Create folders in "My Flashcards" first.</p>
            </div>
          ) : (
            <>
              <div className="folder-select-list">
                {folders.map((folder, index) => (
                  <label
                    key={index}
                    className={`folder-select-item${
                      selectedFolderIndices.includes(index) ? " selected" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedFolderIndices.includes(index)}
                      onChange={() => toggleFolder(index)}
                    />
                    <div className="folder-info">
                      <span className="folder-name">{folder.name}</span>
                      <span className="folder-count">
                        {folder.flashcards?.length || 0} card{(folder.flashcards?.length || 0) !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="button-container">
                <button
                  className="proceed-btn"
                  disabled={selectedFolderIndices.length === 0}
                  onClick={proceedToMode}
                >
                  Next ({selectedFolderIndices.length} folder{selectedFolderIndices.length !== 1 ? "s" : ""} selected)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (step === 1) {
    const selectedFolders = folders.filter((folder, index) => selectedFolderIndices.includes(index));
    const totalCards = selectedFolders.reduce((sum, folder) => sum + (folder.flashcards?.length || 0), 0);

    return (
      <div className="review-container">
        <h2 className="review-title">Choose Review Mode</h2>

        <p className="selection-info">
          Selected {selectedFolderIndices.length} folder{selectedFolderIndices.length !== 1 ? "s" : ""} • {totalCards} card{totalCards !== 1 ? 's' : ''} total
        </p>

        <div className="mode-select-list">
          <button className="mode-btn" onClick={() => handleModeSelect("swipe")}>
            <div className="mode-title">Swipe Mode</div>
            <div className="mode-desc">Flip cards and swipe to indicate your answer</div>
          </button>

          <button className="mode-btn" onClick={() => handleModeSelect("typing")}>
            <div className="mode-title">Typing Mode</div>
            <div className="mode-desc">Type answers to test recall accuracy</div>
          </button>
        </div>

        <div className="button-group">
          <button className="back-btn" onClick={() => setStep(0)}>
            Back to Selection
          </button>
          <button
            className="proceed-btn"
            onClick={() => handleModeSelect("swipe")}
          >
            Start Review
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default ReviewMode;
