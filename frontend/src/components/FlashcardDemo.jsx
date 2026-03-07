import { useState } from "react";
import "../css/FlashcardDemo.css";

const cards = [
  { question: "How does this site help?", answer: "Create, organize, and review flashcards easily." },
  { question: "Can I use it offline?", answer: "Yes! Cards are saved locally without an account." },
  { question: "How do I import cards?", answer: "Upload a CSV with Question and Answer columns." },
  { question: "Is it free?", answer: "Completely free  no limits, no paywalls." },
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