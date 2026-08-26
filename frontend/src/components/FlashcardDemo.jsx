import { useState } from "react";
import "../css/FlashcardDemo.css";

const cards = [
  { question: "How does this site help?", answer: "Create, organize, and review flashcards easily." },
  { question: "How do I organize cards?", answer: "Group related cards into folders for focused study sessions." },
  { question: "How do I import cards?", answer: "Upload a CSV with Question and Answer columns." },
  { question: "How does review mode work?", answer: "Choose folders, then test yourself with swipe or typing mode." },
];

function FlashcardDemo() {
  const [flipped, setFlipped] = useState({});
  const toggle = (i) => setFlipped(prev => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="flashcard-demo-container">
      <div className="flashcard-demo">
        <div className="flashcard-container">
          {cards.map((card, i) => (
            <div
              key={i}
              className={`card ${flipped[i] ? "flipped" : ""}`}
              onClick={() => toggle(i)}
              onMouseEnter={() => setFlipped(prev => ({ ...prev, [i]: true }))}
              onMouseLeave={() => setFlipped(prev => ({ ...prev, [i]: false }))}
            >
              <div className="card-inner">
                <div className="card-front"><p>{card.question}</p></div>
                <div className="card-back"><p>{card.answer}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FlashcardDemo;
