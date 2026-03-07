import "../css/Demo.css";
import { useOutletContext } from "react-router-dom";
import { useEffect } from "react";
import FlashcardDemo from "../components/FlashcardDemo.jsx";

function Demo() {
    const outletContext = useOutletContext();
    const setPageTitle = outletContext?.setPageTitle || (() => {});

    useEffect(() => {
        setPageTitle("");
    }, [setPageTitle]);
    return (
        <div className="demo-container">
            <h2>FLASHCARD MAKER</h2>
            <p className="title">The ultimate study weapon </p>
            <p className="info">A better way to study with flashcards is here. Creating your own set of flashcards is simple with our free flashcard maker.</p>
            <div className="demo">
                <div className="demo-bg">
                    <FlashcardDemo/>
                    <br></br>
                </div>

                <div className="wrapper">
                    <div className="btn">
                        <p>Boost your learning efficiency</p>
                        <p>Sign up now to make your own </p>
                        <br></br>
                        <div className="btn-container">
                            <a href="/register" className="btn-link primary">Get started</a>
                            <a
                                href="/login"
                                className="btn-link secondary"
                                onClick={(e) => {
                                    // Force a full navigation to /login in case a router or overlay is intercepting clicks
                                    e.preventDefault();
                                    window.location.assign('/login');
                                }}
                            >
                                Login
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Demo;