import "../css/about.css";
import { useOutletContext } from "react-router-dom";
import { useEffect } from "react";

const About = () => {

    const outletContext = useOutletContext();
    const setPageTitle = outletContext?.setPageTitle || (() => {});

    useEffect(() => {
        setPageTitle("");
    }, [setPageTitle]);

    return (
        <div className="about-page">
            <div className="about-content">

                <h1>About Flashcard App</h1>

                <p>
                    The Flashcard App is a simple study tool that helps learners
                    organize information and review efficiently. Users can create
                    flashcards, group them into folders, and revise them through
                    an easy flip-card interface.
                </p>

                <h2 className="about-section-title">Purpose</h2>
                <p>
                    The goal of this application is to provide students with a
                    clean and distraction-free way to revise concepts quickly
                    without complicated features.
                </p>

                <h2 className="about-section-title">Features</h2>
                <ul>
                    <li>Folder-based flashcard organization</li>
                    <li>Quick card creation and editing</li>
                    <li>Flip-card review mode</li>
                    <li>Light/Dark theme support</li>
                    <li>User authentication</li>
                    <li>MongoDB + Express backend</li>
                </ul>

                <h2 className="about-section-title">Creators</h2>
                <ul>
                    <li>
                         <a href="mailto:anu293575@gmail.com">Dharani S</a>
                    </li>
                    <li>
                        <a href="mailto:diyajithumarar@gmail.com"> Diya J Marar </a>
                    </li>
                    <li>
                        <a href="mailto:dishab719@gmail.com"> Disha Bose</a>
                    </li>
                </ul>

            </div>
        </div>
    );
};

export default About;