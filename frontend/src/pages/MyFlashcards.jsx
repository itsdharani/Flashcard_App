import { useState, useEffect, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import { IoMdAddCircleOutline } from "react-icons/io";
import { MdSelectAll, MdDeselect, MdDelete } from "react-icons/md";
import { RxCrossCircled } from "react-icons/rx";
import "../css/myFlashcards.css";

import FolderItem from "../components/FolderItem.jsx";
import FlashcardItem from "../components/FlashcardItem.jsx";
import FlashcardForm from "../components/FlashcardForm.jsx";
import FolderForm from "../components/FolderForm.jsx";
import FAB from "../components/FAB.jsx";

const API = "https://flashcard-app-264n.onrender.com/api";

const escapeCell = (str) => {
  if (str == null) return "";
  const s = String(str);
  return s.includes('"') || s.includes(',') || s.includes('\n') || s.includes('\r')
    ? '"' + s.replace(/"/g, '""') + '"'
    : s;
};

const buildCSV = (cards) => {
  const rows = cards.map(c => `${escapeCell(c.question)},${escapeCell(c.answer)}`);
  return ["Question,Answer", ...rows].join("\r\n");
};

const parseCSV = (content) => {
  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  if (lines[0].toLowerCase().includes("question")) lines.shift();

  const parseRow = (row) => {
    const result = []; let cur = ""; let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) { result.push(cur); cur = ""; }
      else cur += ch;
    }
    return [...result, cur];
  };

  return lines.reduce((acc, line) => {
    const parts = parseRow(line);
    if (parts.length >= 2) {
      const q = parts[0].trim().replace(/^"|"$/g, "");
      const a = parts.slice(1).join(",").trim().replace(/^"|"$/g, "");
      if (q && a) acc.push({ question: q, answer: a });
    }
    return acc;
  }, []);
};

function MyFlashcards() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isLoggedIn = Boolean(user?._id);

  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedFolderIndex, setSelectedFolderIndex] = useState(null);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [flippedIndex, setFlippedIndex] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedCards, setSelectedCards] = useState(new Set());

  const fileInputRef = useRef(null);
  const { setPageTitle = () => {} } = useOutletContext() ?? {};

  const allSelected = selectedFolder && selectedCards.size === selectedFolder.flashcards.length;

  useEffect(() => { loadFolders(); setPageTitle("My Flashcards"); }, [isLoggedIn]);

  const loadFolders = async () => {
    setLoading(true);
    try {
      if (isLoggedIn) {
        const res = await fetch(`${API}/folders/${user._id}`);
        setFolders(await res.json());
      } else {
        setFolders(JSON.parse(localStorage.getItem("local_folders") ?? "[]"));
      }
    } catch (err) { console.error("Error loading folders", err); }
    setLoading(false);
  };

  const saveLocal = (newFolders) => {
    setFolders(newFolders);
    localStorage.setItem("local_folders", JSON.stringify(newFolders));
  };

  const refreshSelectedFolder = async () => {
    if (isLoggedIn) {
      const res = await fetch(`${API}/folders/${user._id}`);
      const updated = await res.json();
      setFolders(updated);
      if (selectedFolderIndex !== null && updated[selectedFolderIndex]) {
        setSelectedFolder(updated[selectedFolderIndex]);
        setSelectedCards(new Set());
      }
    } else {
      const updated = JSON.parse(localStorage.getItem("local_folders") ?? "[]");
      setFolders(updated);
      if (selectedFolderIndex !== null && updated[selectedFolderIndex]) {
        setSelectedFolder(updated[selectedFolderIndex]);
        setSelectedCards(new Set());
      }
    }
  };

  const openFolder = (index) => {
    const folder = folders[index];
    setSelectedFolder(folder);
    setSelectedFolderIndex(index);
    setShowForm(false);
    setError("");
    setPageTitle(`My Flashcards / ${folder.name}`);
  };

  const handleBackClick = () => {
    setSelectedFolder(null);
    setSelectedFolderIndex(null);
    setPageTitle("My Flashcards");
  };

  const handleSaveFolder = async () => {
    const name = newFolderName.trim();
    if (!name) return setError("Folder name cannot be empty!");
    try {
      if (isLoggedIn) {
        await fetch(`${API}/folders/create`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user._id, name }),
        });
        await loadFolders();
      } else {
        saveLocal([...folders, { name, flashcards: [] }]);
      }
      setShowFolderForm(false);
    } catch { setError("Error creating folder."); }
  };

  const handleDeleteFolder = async (index) => {
    if (!window.confirm("Delete this folder and all its flashcards?")) return;
    try {
      if (isLoggedIn) {
        await fetch(`${API}/folders/${user._id}/${index}`, { method: "DELETE" });
        await loadFolders();
      } else {
        saveLocal(folders.filter((_, i) => i !== index));
      }
      setSelectedFolder(null);
      setSelectedFolderIndex(null);
      setPageTitle("My Flashcards");
    } catch { setError("Error deleting folder"); }
  };

  const handleSaveFlashcard = async () => {
    if (!question.trim() || !answer.trim()) return setError("Please fill out both fields!");
    try {
      if (isLoggedIn) {
        const url = editIndex !== null ? `${API}/flashcards/update` : `${API}/flashcards/add`;
        const method = editIndex !== null ? "PUT" : "POST";
        await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user._id, folderIndex: selectedFolderIndex, cardIndex: editIndex, question, answer }),
        });
        await refreshSelectedFolder();
      } else {
        const newFolders = [...folders];
        const target = newFolders[selectedFolderIndex];
        if (editIndex !== null) target.flashcards[editIndex] = { question, answer };
        else target.flashcards.push({ question, answer });
        saveLocal(newFolders);
        setSelectedFolder(target);
      }
      setShowForm(false);
    } catch { setError("Error saving flashcard"); }
  };

  const handleDeleteFlashcard = async (index) => {
    try {
      if (isLoggedIn) {
        await fetch(`${API}/flashcards/delete`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user._id, folderIndex: selectedFolderIndex, cardIndex: index }),
        });
        await refreshSelectedFolder();
      } else {
        const newFolders = [...folders];
        newFolders[selectedFolderIndex].flashcards.splice(index, 1);
        saveLocal(newFolders);
        setSelectedFolder(newFolders[selectedFolderIndex]);
      }
    } catch { setError("Error deleting flashcard"); }
  };

  const handleDeleteSelected = async () => {
    if (!selectedCards.size) return alert("No cards selected!");
    if (!window.confirm(`Delete ${selectedCards.size} selected flashcard(s)?`)) return;
    try {
      for (const cardIndex of Array.from(selectedCards).sort((a, b) => b - a)) {
        await fetch(`${API}/flashcards/delete`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user._id, folderIndex: selectedFolderIndex, cardIndex }),
        });
      }
      await refreshSelectedFolder();
      setSelectionMode(false);
    } catch { setError("Error deleting flashcards"); }
  };

  const handleDownloadClick = async () => {
    if (!selectedFolder) return alert("Open a folder first.");
    const cards = selectionMode
      ? Array.from(selectedCards).sort((a, b) => a - b).map(i => selectedFolder.flashcards[i])
      : selectedFolder.flashcards.slice();
    if (!cards.length) return alert("No flashcards to download.");
    try {
      const blob = new Blob([buildCSV(cards)], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: `${selectedFolder.name || "flashcards"}.csv` });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { setError("Error downloading CSV"); }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const cards = parseCSV(e.target.result);
        if (!cards.length) return setError("Invalid CSV or no valid cards found.");
        if (isLoggedIn) {
          const res = await fetch(`${API}/flashcards/import`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user._id, folderIndex: selectedFolderIndex, cards }),
          });
          const data = await res.json();
          if (!res.ok) return setError(data.message || "Import failed.");
          await refreshSelectedFolder();
          alert(data.message || `Imported ${cards.length} flashcards!`);
        } else {
          const newFolders = [...folders];
          newFolders[selectedFolderIndex].flashcards.push(...cards);
          saveLocal(newFolders);
          setSelectedFolder(newFolders[selectedFolderIndex]);
          alert(`Imported ${cards.length} flashcards locally!`);
        }
      } catch { setError("Error importing CSV."); }
      finally { event.target.value = ""; }
    };
    reader.readAsText(file);
  };

  const toggleSelectAll = () => {
    if (allSelected) { setSelectedCards(new Set()); }
    else { setSelectedCards(new Set(selectedFolder.flashcards.map((_, i) => i))); }
  };

  const handleSelectCard = (index) => {
    const next = new Set(selectedCards);
    next.has(index) ? next.delete(index) : next.add(index);
    setSelectedCards(next);
  };

  const toggleSelectionMode = () => {
    setSelectionMode(prev => !prev);
    setSelectedCards(new Set());
  };

  return (
    <div className="container">
      <input type="file" ref={fileInputRef} accept=".csv" style={{ display: "none" }} onChange={handleFileUpload} />

      {!selectedFolder && !showFolderForm && (
        <div className="folder-view" style={{ padding: "2rem 1rem" }}>
          {loading && <p style={{ textAlign: "center" }}>Loading...</p>}
          <div className="folder-grid">
            {!loading && folders.length === 0 && <p className="empty-msg">No folders yet.</p>}
            {folders.map((folder, index) => (
              <FolderItem key={index} folder={folder} index={index} onOpen={openFolder} onDelete={handleDeleteFolder} />
            ))}
          </div>
          <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 50 }}>
            <div className="fab-main" onClick={() => { setShowFolderForm(true); setNewFolderName(""); setError(""); }} title="Create folder">
              <IoMdAddCircleOutline size={28} color="white" />
            </div>
          </div>
        </div>
      )}

      {showFolderForm && (
        <FolderForm
          newFolderName={newFolderName}
          setNewFolderName={setNewFolderName}
          error={error}
          onSave={handleSaveFolder}
          onCancel={() => setShowFolderForm(false)}
        />
      )}

      {selectedFolder && !showForm && (
        <>
          <FAB
            fabOpen={fabOpen}
            onToggleFab={() => setFabOpen(p => !p)}
            onImportClick={() => fileInputRef.current?.click()}
            onDownloadClick={handleDownloadClick}
            onAddClick={() => { setQuestion(""); setAnswer(""); setEditIndex(null); setShowForm(true); }}
            onBackClick={handleBackClick}
            onSelectClick={toggleSelectionMode}
          />

          {selectionMode && (
            <div className="selection-controls">
              <div className="selection-actions">
                <button className="selection-btn" onClick={toggleSelectAll} title={allSelected ? "Deselect all" : "Select all"}>
                  {allSelected ? <MdDeselect size={20} /> : <MdSelectAll size={20} />}
                </button>
                <button className="selection-btn delete-btn" onClick={handleDeleteSelected} disabled={!selectedCards.size}>
                  <MdDelete size={20} /> ({selectedCards.size})
                </button>
                <button className="selection-btn cancel-btn" onClick={toggleSelectionMode}>
                  <RxCrossCircled size={20} />
                </button>
              </div>
            </div>
          )}

          <div className="card-list-container">
            {selectedFolder.flashcards.length === 0 && <p>No flashcards in this folder.</p>}
            {selectedFolder.flashcards.map((card, index) => (
              <FlashcardItem
                key={index}
                card={card}
                index={index}
                isFlipped={flippedIndex === index}
                onFlip={(i) => setFlippedIndex(flippedIndex === i ? null : i)}
                onEdit={(i) => { const c = selectedFolder.flashcards[i]; setQuestion(c.question); setAnswer(c.answer); setEditIndex(i); setShowForm(true); }}
                onDelete={handleDeleteFlashcard}
                onSelect={handleSelectCard}
                isSelected={selectedCards.has(index)}
                selectionMode={selectionMode}
              />
            ))}
          </div>
        </>
      )}

      {showForm && (
        <FlashcardForm
          question={question} setQuestion={setQuestion}
          answer={answer} setAnswer={setAnswer}
          editIndex={editIndex} error={error}
          onSave={handleSaveFlashcard}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

export default MyFlashcards;