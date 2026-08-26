import React, { useState, useEffect, useRef } from "react";
import "../css/typing-mode.css";
import { useOutletContext } from "react-router-dom";
import { FaArrowRight, FaCheck, FaClock, FaTimes } from "react-icons/fa";

const API = "http://localhost:5000/api";

function Typing() {
	const [user, setUser] = useState(null);
	const [flashcards, setFlashcards] = useState([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isFlipped, setIsFlipped] = useState(false);
	const [userAnswer, setUserAnswer] = useState("");
	const [feedback, setFeedback] = useState(null);
	const [timeLeft, setTimeLeft] = useState(15);
	const [isStarted, setIsStarted] = useState(false);
	const [completed, setCompleted] = useState(false);

	const timerRef = useRef(null);
	const outletContext = useOutletContext();
	const setPageTitle = outletContext?.setPageTitle || (() => {});

	useEffect(() => {
		setPageTitle("Typing Mode");
	}, [setPageTitle]);

	useEffect(() => {
		const data = localStorage.getItem("user");
		if (data) setUser(JSON.parse(data));
	}, []);

	useEffect(() => {
		const selectedFolderIndices = (() => { 
			try {
				const val = sessionStorage.getItem("reviewFolderIndices"); 
				return val ? JSON.parse(val) : [];
			} catch {
				return [];
			}
		})();

		// If logged in, load from API, else load from local storage
		if (user?._id) {
			async function loadCards() {
				try {
					const res = await fetch(`${API}/folders/${user._id}`);
					const data = await res.json();

					const filtered = data.filter((folder, index) =>
						selectedFolderIndices.includes(index)
					);

					const merged = filtered.flatMap((folder, folderIndex) =>
						folder.flashcards.map((card, cardIndex) => ({
							...card,
							folderIndex: folderIndex, 
							cardIndex: cardIndex, 
						}))
					);

					setFlashcards(merged);
				} catch (err) {
					console.error(err);
				}
			}

			loadCards();
		} else {
			const local = localStorage.getItem('local_folders');
			const parsed = local ? JSON.parse(local) : [];
			const filtered = parsed.filter((folder, index) => selectedFolderIndices.includes(index));
			const merged = filtered.flatMap((folder, folderIndex) =>
				(folder.flashcards || []).map((card, cardIndex) => ({
					...card,
					folderIndex: folderIndex,
					cardIndex: cardIndex,
				}))
			);
			setFlashcards(merged);
		}
	}, [user?._id]);

	useEffect(() => {
		if (!isStarted || completed || !flashcards.length) return;

		setIsFlipped(false);
		setFeedback(null);
		setUserAnswer("");
		setTimeLeft(15);

		if (timerRef.current) clearInterval(timerRef.current);

		timerRef.current = setInterval(() => {
			setTimeLeft(sec => {
				if (sec <= 1) {
					clearInterval(timerRef.current);
					handleTimeout();
					return 0;
				}
				return sec - 1;
			});
		}, 1000);

		return () => clearInterval(timerRef.current);
	}, [currentIndex, isStarted, completed, flashcards]);

	const markWrong = async (card) => {
		try {
			console.log("Marking card as not-memorized:", card.question);
			const response = await fetch(`${API}/flashcards/status`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					userId: user._id, 
					folderIndex: card.folderIndex, 
					cardIndex: card.cardIndex, 
					status: "not-memorized",
				}),
			});
			
			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error || 'Failed to mark card');
			}
			
			const result = await response.json();
			console.log("Marked as not-memorized:", result);
		} catch (err) {
			console.error("Error marking wrong", err);
		}
	};

	const handleTimeout = async () => {
		const card = flashcards[currentIndex];
		if (!card) return;
		
		console.log("Time limit exceeded - marking as not memorized");
		await markWrong(card);
		setFeedback("timeout");
		setIsFlipped(true);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		clearInterval(timerRef.current);

		const card = flashcards[currentIndex];
		const correct = card.answer.trim().toLowerCase();
		const typed = userAnswer.trim().toLowerCase();

		if (typed === correct) {
			setFeedback("correct");
		} else {
			console.log("Wrong answer - marking as not memorized");
			setFeedback("wrong");
			await markWrong(card);
		}

		setIsFlipped(true);
	};

	const nextCard = () => {
		if (currentIndex + 1 >= flashcards.length) {
			setCompleted(true);
		} else {
			setCurrentIndex(i => i + 1);
		}
	};

	const startReview = () => {
		setIsStarted(true);
		setCompleted(false);
		setCurrentIndex(0);
		setUserAnswer("");
		setFeedback(null);
		setIsFlipped(false);
	};

	const startOver = () => {
		setIsStarted(false);
		setCompleted(false);
		setCurrentIndex(0);
		setUserAnswer("");
		setFeedback(null);
		setIsFlipped(false);
		if (timerRef.current) clearInterval(timerRef.current);
	};

	const endReview = () => {
		if (timerRef.current) clearInterval(timerRef.current);
		setCompleted(true);
		setIsStarted(false);
	};

	if (!flashcards.length) return <p>No flashcards found.</p>;

	const card = flashcards[currentIndex];

	return (
		<div className="typing-review-container">
			{!isStarted ? (
				<div className="start-screen">
					<h2 className="name">Typing Mode</h2>
					<p className="sentence">
						{flashcards.length === 1 
							? "You have 1 card to review" 
							: `You have ${flashcards.length} cards to review`
						}
					</p>
					<button className="start-btn" onClick={startReview}>
						Start Review
					</button>
				</div>
			) : completed ? (
				<div className="completed-screen">
					<h2>Review Completed!</h2>
					<p>
						{flashcards.length === 1
							? "You've reviewed 1 card"
							: `You've reviewed all ${flashcards.length} cards`
						}
					</p>
					<div className="completed-buttons">
						<button className="start-over-btn" onClick={startOver}>
							Start Over
						</button>
					</div>
				</div>
			) : (
				<>
					<div className="typing-card-counter-top">
						<div className="card-count">
							{flashcards.length === 1
								? "Card 1 of 1"
								: `Card ${currentIndex + 1} of ${flashcards.length}`
							}
						</div>
						<div className="typing-timer">Time left: {timeLeft}s</div>
					</div>

					<div className={`Rev-card ${isFlipped ? "flipped" : ""}`}>
						<div className="inner">
							<div className="front">
								<div className="card-content">
									<p className="question">{card.question}</p>
									
									<form onSubmit={handleSubmit}>
										<textarea
											className="answer-input"
											value={userAnswer}
											onChange={(e) => setUserAnswer(e.target.value)}
											placeholder="Type your answer..."
											rows="4"
											disabled={feedback}
										/>
										
										{!feedback && (
											<button type="submit" className="submit-btn">
												Submit Answer
											</button>
										)}
									</form>
								</div>
							</div>

							<div className="back">
								<div className="card-content">
									<p className="answer-label">Your Answer:</p>
									<p className="user-answer">"{userAnswer || "-"}"</p>

									<p className="answer-label">Correct Answer:</p>
									<p className="answer-text">{card.answer}</p>

									{feedback === "correct" && (
										<p className="feedback-correct"><FaCheck /> Correct!</p>
									)}
									{feedback === "wrong" && (
										<p className="feedback-wrong"><FaTimes /> Wrong</p>
									)}
									{feedback === "timeout" && (
										<p className="feedback-timeout"><FaClock /> Time's Up</p>
									)}

									<button onClick={nextCard} className="back-btn">
										{currentIndex + 1 < flashcards.length 
											? <><span>Next Card</span><FaArrowRight /></>
											: "Finish"
										}
									</button>
								</div>
							</div>
						</div>
					</div>

					<div className="typing-meta-controls">
						<button className="end-btn" onClick={endReview}>
							End Review
						</button>
						<button className="start-over-btn" onClick={startOver}>
							Start Over
						</button>
					</div>
				</>
			)}
		</div>
	);
}

export default Typing;
