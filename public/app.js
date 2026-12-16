const form = document.getElementById("note-form");
const input = document.getElementById("note-input");
const doneCheckbox = document.getElementById("note-done");
const list = document.getElementById("note-list");
const countPill = document.getElementById("note-count");
const statusBar = document.getElementById("status-bar");
const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-form");
const editTitleInput = document.getElementById("edit-title");
const editDoneCheckbox = document.getElementById("edit-done");
const editCancelBtn = document.getElementById("edit-cancel");

let editingNoteId = null;

function setStatus(message, isError = false) {
    statusBar.textContent = message;
    statusBar.className = `status-bar ${isError ? "err" : "ok"}`;
}

// 1. GET /notes — Load all notes from our backend
async function loadNotes() {
    try {
        const res = await fetch("/notes");
        if (!res.ok) throw new Error(`GET /notes → ${res.status}`);
        const notes = await res.json();
        renderNotes(notes);
        setStatus(`GET /notes → ${res.status} OK`);
    } catch (err) {
        setStatus(`Backend not ready yet (${err.message})`, true);
    }
}

// 2. POST /notes — Create a new note
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return;

    const res = await fetch("/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, done: doneCheckbox.checked }),
    });

    setStatus(`POST /notes → ${res.status} ${res.statusText}`, !res.ok);
    if (res.ok) {
        input.value = "";
        doneCheckbox.checked = false;
        loadNotes();
    }
});

// 3. PATCH /notes/:id — Toggle just `done` (partial update)
async function toggleDone(note) {
    const res = await fetch(`/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !note.done }),
    });
    setStatus(`PATCH /notes/${note.id} → ${res.status} ${res.statusText}`, !res.ok);
    if (res.ok) loadNotes();
}

// 4. PUT /notes/:id — Open modal to replace the entire note (both title & done)
function openEditModal(note) {
    editingNoteId = note.id;
    editTitleInput.value = note.title;
    editDoneCheckbox.checked = note.done;
    editModal.classList.remove("hidden");
    editTitleInput.focus();
}

function closeEditModal() {
    editingNoteId = null;
    editModal.classList.add("hidden");
}

editCancelBtn.addEventListener("click", closeEditModal);

editForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (editingNoteId === null) return;
    const newTitle = editTitleInput.value.trim();
    if (!newTitle) return;

    const res = await fetch(`/notes/${editingNoteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, done: editDoneCheckbox.checked }),
    });

    setStatus(`PUT /notes/${editingNoteId} → ${res.status} ${res.statusText}`, !res.ok);
    closeEditModal();
    if (res.ok) loadNotes();
});

// 5. DELETE /notes/:id — Delete a note
async function deleteNote(id) {
    const res = await fetch(`/notes/${id}`, { method: "DELETE" });
    setStatus(`DELETE /notes/${id} → ${res.status} ${res.statusText}`, !res.ok);
    if (res.ok) loadNotes();
}

function renderNotes(notes) {
    countPill.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
    list.innerHTML = "";

    for (const note of notes) {
        const li = document.createElement("li");
        li.className = `note-item ${note.done ? "done" : ""}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = note.done;
        checkbox.addEventListener("change", () => toggleDone(note));

        const titleSpan = document.createElement("span");
        titleSpan.className = "note-title";
        titleSpan.textContent = note.title;

        const idBadge = document.createElement("span");
        idBadge.className = "note-id";
        idBadge.textContent = `#${note.id}`;

        const editBtn = document.createElement("button");
        editBtn.className = "btn-icon";
        editBtn.title = "Edit (PUT)";
        editBtn.textContent = "✎";
        editBtn.addEventListener("click", () => openEditModal(note));

        const delBtn = document.createElement("button");
        delBtn.className = "btn-icon delete";
        delBtn.title = "Delete (DELETE)";
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", () => deleteNote(note.id));

        li.append(checkbox, titleSpan, idBadge, editBtn, delBtn);
        list.appendChild(li);
    }
}

loadNotes();
