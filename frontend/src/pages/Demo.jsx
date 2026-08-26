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
            <p className="info">
                Flashcard App helps learners organize information and review efficiently.
                Create cards, group them into folders, and revise with a simple flip-card experience.
            </p>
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
