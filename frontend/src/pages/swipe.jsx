import { useState, useEffect, useRef } from "react";
import "../css/swipe.css";
import { useOutletContext } from "react-router-dom";
import { VscTriangleRight } from "react-icons/vsc";
import { RxCross2 } from "react-icons/rx";
import { GiCheckMark } from "react-icons/gi";
import { FaPause, FaPlay } from "react-icons/fa";
const API = "https://flashcard-app-264n.onrender.com/api";

function Swipe() {
	const [user, setUser] = useState(null);
	const [flashcards, setFlashcards] = useState([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isFlipped, setIsFlipped] = useState(false);
	const [timeLeft, setTimeLeft] = useState(5);
	const [swipeClass, setSwipeClass] = useState("");
	const [isStarted, setIsStarted] = useState(false);
	const [isPaused, setIsPaused] = useState(false);
	const [completed, setCompleted] = useState(false);

	const timerRef = useRef(null);
	const outletContext = useOutletContext();
	const setPageTitle = outletContext?.setPageTitle || (() => {});

	useEffect(() => {
		setPageTitle("Review Mode");
	}, [setPageTitle]);

	useEffect(() => {
		try {
			const userData = localStorage.getItem("user");
			if (userData) {
				const parsed = JSON.parse(userData);
				setUser(parsed);
			}
		} catch (error) {
			console.error("Error loading user data:", error);
		}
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

		// If logged in, fetch from API; otherwise pull from local_folders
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

					setFlashcards(merged || []);
				} catch (error) {
					console.error("Error loading flashcards:", error);
				}
			}
			loadCards();
		} else {
			// local mode
			const local = localStorage.getItem('local_folders');
			const parsed = local ? JSON.parse(local) : [];
			const filtered = parsed.filter((folder, index) => selectedFolderIndices.includes(index));
			const merged = filtered.flatMap((folder, folderIndex) => 
				folder.flashcards?.map((card, cardIndex) => ({
					...card,
					folderIndex: folderIndex,
					cardIndex: cardIndex,
				})) || []
			);
			setFlashcards(merged || []);
		}
	}, [user?._id]);

	useEffect(() => {
		if (!isStarted || isPaused || completed || flashcards.length === 0) return;

		setTimeLeft(5);
		setSwipeClass("");

		if (timerRef.current) clearInterval(timerRef.current);

		timerRef.current = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					clearInterval(timerRef.current);
					handleTimeout();
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(timerRef.current);
	}, [currentIndex, isStarted, isPaused, completed, flashcards]);

	const markWrong = async (card) => {
		if (!card) return;
		try {
			console.log("Marking card as not-memorized:", {
				userId: user._id,
				folderIndex: card.folderIndex,
				cardIndex: card.cardIndex,
				question: card.question
			});
			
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
			
			const responseText = await response.text();
			console.log("Raw response:", responseText);
			
			if (!response.ok) {
				let errorMessage = responseText;
				try {
					const errorData = JSON.parse(responseText);
					errorMessage = errorData.error || responseText;
				} catch {
				}
				throw new Error(`HTTP ${response.status}: ${errorMessage}`);
			}
			
			const result = JSON.parse(responseText);
			console.log("Success:", result);
			return result;
		} catch (error) {
			console.error("Error marking card as wrong:", error);
			throw error;
		}
	};

	const nextCard = () => {
		if (timerRef.current) clearInterval(timerRef.current);
		setIsFlipped(false);
		setSwipeClass("");
		
		if (currentIndex + 1 >= flashcards.length) {
			setCompleted(true);
		} else {
			setCurrentIndex((i) => i + 1);
		}
	};

	const handleTimeout = async () => {
		const card = flashcards[currentIndex];
		if (!card) return;
		
		console.log("Time limit exceeded - marking as not memorized");
		await markWrong(card);
		setSwipeClass("out-left");
		
		setTimeout(() => {
			nextCard();
		}, 420);
	};

	const handleWrong = async () => {
		const card = flashcards[currentIndex];
		if (!card) return;
		
		console.log("User marked as wrong - marking as not memorized");
		setSwipeClass("out-left");
		if (timerRef.current) clearInterval(timerRef.current);

		await markWrong(card);

		setTimeout(() => {
			nextCard();
		}, 420);
	};

	const handleRight = async () => {
		const card = flashcards[currentIndex];
		if (!card) return;
		
		setSwipeClass("out-right");
		if (timerRef.current) clearInterval(timerRef.current);

		setTimeout(() => {
			nextCard();
		}, 420);
	};

	const toggleFlip = () => {
		if (isStarted && !isPaused && !completed) {
			setIsFlipped((s) => !s);
		}
	};

	const startReview = () => {
		setIsStarted(true);
		setCompleted(false);
		setCurrentIndex(0);
		setIsPaused(false);
	};

	const startOver = () => {
		setIsStarted(false);
		setCompleted(false);
		setCurrentIndex(0);
		setIsPaused(false);
		setIsFlipped(false);
		setSwipeClass("");
		if (timerRef.current) clearInterval(timerRef.current);
	};

	const togglePause = () => {
		if (!isStarted || completed) return;
		setIsPaused(!isPaused);
		if (isPaused) {
			setTimeLeft(5);
		} else {
			if (timerRef.current) clearInterval(timerRef.current);
		}
	};

	const endReview = () => {
		if (timerRef.current) clearInterval(timerRef.current);
		setCompleted(true);
		setIsStarted(false);
	};

	useEffect(() => {
		const onKey = (e) => {
			if (!isStarted || isPaused || completed) return;
			
			if (e.key === "j" || e.key === "J") {
				handleWrong();
			} else if (e.key === "l" || e.key === "L") {
				handleRight();
			} else if (e.key === " ") {
				e.preventDefault();
				toggleFlip();
			} else if (e.key === "p" || e.key === "P") {
				e.preventDefault();
				togglePause();
			}
		};

		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isStarted, isPaused, completed, flashcards, currentIndex]);

	if (flashcards.length === 0) {
		return (
			<div className="review-container">
				<p>No flashcards available.</p>
			</div>
		);
	}

	const currentCard = flashcards[currentIndex];
	var cards = (flashcards.length>1 || flashcards.length==0) ? "cards" : "card"

	return (
		<div className="review-container">
			{!isStarted ? (
				<div className="start-screen">
					<p className="sentence">You have {flashcards.length} {cards} to review</p>
					<button className="start-btn" onClick={startReview}>
						Start Review
					</button>
				</div>
			) : completed ? (
				<div className="completed-screen">
					<h2>Review Completed!</h2>
					<p>You've reviewed all {flashcards.length} cards</p>
					<div className="completed-buttons">
						<button className="start-over-btn" onClick={startOver}>
							Start Over
						</button>
					</div>
				</div>
			) : (
				<>
					<div className="card-counter-top">
						<div className="card-count">Card {currentIndex + 1} of {flashcards.length}</div>
						<div className="timer">{timeLeft}s left</div>
						<div className="pause-indicator">{isPaused ? <><FaPause /> Paused</> : <><FaPlay /> Playing</>}</div>
					</div>

					<div className="review-card-wrapper">
						<div
							role="button"
							tabIndex={0}
							className={`review-card modern ${isFlipped ? "flipped" : ""} ${swipeClass}`}
							onClick={toggleFlip}
						>
							<div className="review-card-inner">
								<div className="review-card-front">
									<p className="card-question">{currentCard?.question}</p>
								</div>
								<div className="review-card-back">
									<p className="card-answer">{currentCard?.answer}</p>
								</div>
							</div>
						</div>
					</div>

					<div className="review-controls modern-controls">
						<button className="control-btn previous" onClick={() => { 
							if (currentIndex > 0) setCurrentIndex(i => i - 1); 
						}}>prev </button>
						
						<button className="control-btn wrong" onClick={handleWrong}>
							 <RxCross2 size={30}/>
						</button>
						
						<button className="control-btn pause" onClick={togglePause}>
							{isPaused ? <VscTriangleRight size="30"/> : <FaPause size="24" />}
						</button>
						
						<button className="control-btn right" onClick={handleRight}>
							 <GiCheckMark size={30}/>
						</button>
						
						<button className="control-btn next" onClick={() => { 
							if (currentIndex < flashcards.length - 1) setCurrentIndex(i => i + 1); 
						}}>Next </button>
					</div>

					<div className="review-meta-controls">
						<button className="end-btn" onClick={endReview}>
							End Review
						</button>
						<button className="start-over-btn" onClick={startOver}>
							Start Over
						</button>
					</div>

					<div className="tip">
						<span>Tip:</span> Tap card to flip. J = wrong, L = memorized, Space = flip, P = pause.
					</div>
				</>
			)}
		</div>
	);
}

export default Swipe;
