import { useState, useEffect } from "react";
import "../css/NotMemorized.css";
import { MdDelete } from "react-icons/md";
import { useOutletContext } from "react-router-dom";

const API = "https://flashcard-app-264n.onrender.com/api";

function NotMemorized() {
    const outletContext = useOutletContext();
    const setPageTitle = outletContext?.setPageTitle || (() => {});

    useEffect(() => { setPageTitle("Not Memorized"); }, [setPageTitle]);

    const [user, setUser] = useState(null);
    const [notMemorizedCards, setNotMemorizedCards] = useState([]);
    const [flippedIndices, setFlippedIndices] = useState([]);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) setUser(JSON.parse(userData));
    }, []);

    useEffect(() => {
        if (!user?._id) return;
        async function loadCards() {
            try {
                const res = await fetch(`${API}/flashcards/not-memorized/${user._id}`);
                if (!res.ok) throw new Error("Failed to fetch");
                const data = await res.json();
                setNotMemorizedCards(data);
            } catch (err) {
                console.error("Error loading cards:", err);
            }
        }
        loadCards();
    }, [user?._id]);

    const toggleFlip = (index) => {
        setFlippedIndices(prev =>
            prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
        );
    };

    const deleteCard = async (e, card, index) => {
        e.stopPropagation();
        try {
            const res = await fetch(`${API}/flashcards/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: user._id,
                    folderIndex: card.folderIndex,
                    cardIndex: card.cardIndex,
                    status: "new",
                }),
            });
            if (!res.ok) throw new Error("Failed to update");
            const updated = [...notMemorizedCards];
            updated.splice(index, 1);
            setNotMemorizedCards(updated);
            setFlippedIndices(prev => prev.filter(i => i !== index).map(i => i > index ? i - 1 : i));
        } catch (err) {
            console.error("Error updating status", err);
        }
    };

    const clearAllCards = async () => {
        if (!window.confirm("Clear ALL not memorized cards?")) return;
        try {
            await Promise.all(notMemorizedCards.map(card =>
                fetch(`${API}/flashcards/status`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        userId: user._id,
                        folderIndex: card.folderIndex,
                        cardIndex: card.cardIndex,
                        status: "new",
                    }),
                })
            ));
            setNotMemorizedCards([]);
            setFlippedIndices([]);
        } catch (err) {
            console.error("Error clearing all", err);
        }
    };

    if (!user) return (
        <div className="nm-container">
            <p className="nm-empty">Please log in to view cards.</p>
        </div>
    );

    return (
        <div className="nm-container">
            <div className="nm-header">
                {notMemorizedCards.length > 0 && (
                    <button className="nm-clear-btn" onClick={clearAllCards}>Clear All</button>
                )}
            </div>

            {notMemorizedCards.length === 0 ? (
                <p className="nm-empty">No cards marked as not memorized yet.</p>
            ) : (
                <div className="nm-grid">
                    {notMemorizedCards.map((card, index) => (
                        <div
                            key={`${card.folderIndex}-${card.cardIndex}`}
                            className={`flip-card ${flippedIndices.includes(index) ? "flipped" : ""}`}
                            onClick={() => toggleFlip(index)}
                        >
                            <div className="flip-card-inner">
                                <div className="flip-card-front">
                                    <span className="nm-folder-tag">{card.folderName}</span>
                                    <button
                                        className="nm-delete-btn"
                                        onClick={(e) => deleteCard(e, card, index)}
                                        title="Remove from not memorized"
                                    >
                                        <MdDelete size={16} />
                                    </button>
                                    <p>{card.question}</p>
                                </div>
                                <div className="flip-card-back">
                                    <button
                                        className="nm-delete-btn"
                                        onClick={(e) => deleteCard(e, card, index)}
                                        title="Remove from not memorized"
                                    >
                                        <MdDelete size={16} />
                                    </button>
                                    <p>{card.answer}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default NotMemorized;