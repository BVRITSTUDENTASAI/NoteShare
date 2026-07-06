/* ==========================================
   NoteShare - Script.js
   PART 1
   Navigation & Page Management
========================================== */

let notes = [];
let filteredNotes = [];

/* ===========================
   Page Navigation
=========================== */

function showPage(page) {

    // Hide all pages
    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    // Show selected page
    const currentPage = document.getElementById("page-" + page);

    if (currentPage) {
        currentPage.classList.add("active");
    }

    // Remove active class from navbar
    document.querySelectorAll(".nav-links a").forEach(link => {
        link.classList.remove("active");
    });

    document.querySelectorAll(".mobile-menu a").forEach(link => {
        link.classList.remove("active");
    });

    // Desktop navbar
    const desktop = document.getElementById("nav-" + page);
    if (desktop) desktop.classList.add("active");

    // Mobile navbar
    const mobile = document.getElementById("mnav-" + page);
    if (mobile) mobile.classList.add("active");

    // Close mobile menu
    document.getElementById("mobileMenu").classList.remove("open");

    // Load notes whenever View/Admin opens
    if (page === "view" || page === "admin") {
        loadNotes();
    }

    // Scroll to top
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

/* ===========================
   Mobile Menu
=========================== */

function toggleMobile() {

    document
        .getElementById("mobileMenu")
        .classList
        .toggle("open");

}

/* ===========================
   Close Mobile Menu on Resize
=========================== */

window.addEventListener("resize", () => {

    if (window.innerWidth > 768) {

        document
            .getElementById("mobileMenu")
            .classList
            .remove("open");

    }

});

/* ===========================
   Initial Page Load
=========================== */

document.addEventListener("DOMContentLoaded", () => {

    showPage("home");

});
/* ==========================================
   PART 2
   Upload Notes
========================================== */

/* ===========================
   File Selection
=========================== */

function fileSelected(input) {

    const file = input.files[0];
    const fileChosen = document.getElementById("fileChosen");

    if (!file) {
        fileChosen.style.display = "none";
        return;
    }

    if (file.type !== "application/pdf") {
        alert("Please select a PDF file.");
        input.value = "";
        fileChosen.style.display = "none";
        return;
    }

    fileChosen.style.display = "block";
    fileChosen.innerHTML = "📄 " + file.name;

}

/* ===========================
   Upload Note
=========================== */

async function submitNote() {

    const title = document.getElementById("noteTitle").value.trim();
    const subject = document.getElementById("noteSubject").value;
    const description = document.getElementById("noteDesc").value.trim();
    const uploader = document.getElementById("noteName").value.trim();
    const file = document.getElementById("pdfFile").files[0];

    if (!title || !subject || !description || !uploader || !file) {
        alert("Please fill all fields.");
        return;
    }

    const formData = new FormData();

    formData.append("title", title);
    formData.append("subject", subject);
    formData.append("description", description);
    formData.append("uploader", uploader);
    formData.append("file", file);

    try {

        const response = await fetch("/api/notes", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("Upload Failed");
        }

        showToast();

        clearForm();

        loadNotes();

        showPage("view");

    } catch (err) {

        console.error(err);

        alert("Unable to upload note.");

    }

}

/* ===========================
   Clear Upload Form
=========================== */

function clearForm() {

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteSubject").value = "";
    document.getElementById("noteDesc").value = "";
    document.getElementById("noteName").value = "";
    document.getElementById("pdfFile").value = "";

    const fileChosen = document.getElementById("fileChosen");

    fileChosen.innerHTML = "";
    fileChosen.style.display = "none";

}

/* ===========================
   Success Toast
=========================== */

function showToast() {

    const toast = document.getElementById("successToast");

    if (!toast) return;

    toast.style.display = "block";

    setTimeout(() => {

        toast.style.display = "none";

    }, 3000);

}
/* ==========================================
   PART 3
   Load & Render Notes
========================================== */

/* ===========================
   Load Notes
=========================== */

async function loadNotes() {

    try {

        const response = await fetch("/api/notes");

        if (!response.ok) {
            throw new Error("Unable to load notes");
        }

        notes = await response.json();

        filteredNotes = [...notes];

        renderNotes(filteredNotes);

        renderAdminTable(filteredNotes);

    } catch (error) {

        console.error(error);

        document.getElementById("notesGrid").innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-folder-open"></i>
                <h3>No Notes Found</h3>
                <p>Upload the first PDF to get started.</p>
            </div>
        `;

    }

}

/* ===========================
   Render Notes
=========================== */

function renderNotes(noteList) {

    const grid = document.getElementById("notesGrid");

    const count = document.getElementById("notesCount");

    if (count) {
        count.textContent = noteList.length;
    }

    if (noteList.length === 0) {

        grid.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-folder-open"></i>
                <h3>No Notes Available</h3>
                <p>No uploaded notes found.</p>
            </div>
        `;

        return;

    }

    grid.innerHTML = "";

    noteList.forEach(note => {

        grid.innerHTML += `

        <div class="note-card">

            <div class="note-top">

                <div class="note-icon">
                    <i class="fa-solid fa-file-pdf"></i>
                </div>

                <h3>${note.title}</h3>

                <span class="note-subject">
                    ${note.subject}
                </span>

            </div>

            <div class="note-body">

                <p>${note.description}</p>

                <div class="note-meta">

                    <span>
                        <i class="fa-solid fa-user"></i>
                        ${note.uploader}
                    </span>

                    <span>
                        <i class="fa-solid fa-calendar"></i>
                        ${note.date}
                    </span>

                </div>

                <div class="note-actions">

                    <button
                        class="view-btn"
                        onclick="viewPDF('${note.file}')">

                        <i class="fa-solid fa-eye"></i>
                        View

                    </button>

                    <button
                        class="download-btn"
                        onclick="downloadPDF('${note.file}')">

                        <i class="fa-solid fa-download"></i>
                        Download

                    </button>

                </div>

            </div>

        </div>

        `;

    });

}

/* ===========================
   View PDF
=========================== */

function viewPDF(file) {

    window.open("/uploads/" + file, "_blank");

}

/* ===========================
   Download PDF
=========================== */

function downloadPDF(file) {

    const link = document.createElement("a");

    link.href = "/uploads/" + file;

    link.download = file;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

}
/* ==========================================
   PART 4
   Search, Filter, Sort & Admin
========================================== */

/* ===========================
   Search & Filter Notes
=========================== */

function filterNotes() {

    const search = document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    const subject = document
        .getElementById("subjectFilter")
        .value;

    filteredNotes = notes.filter(note => {

        const matchSearch =
            note.title.toLowerCase().includes(search) ||
            note.description.toLowerCase().includes(search) ||
            note.uploader.toLowerCase().includes(search);

        const matchSubject =
            subject === "" ||
            note.subject === subject;

        return matchSearch && matchSubject;

    });

    renderNotes(filteredNotes);

}

/* ===========================
   Sort Notes
=========================== */

function sortNotes(type) {

    switch(type){

        case "newest":

            filteredNotes.sort((a,b)=>b.id-a.id);

            break;

        case "oldest":

            filteredNotes.sort((a,b)=>a.id-b.id);

            break;

        case "az":

            filteredNotes.sort((a,b)=>
                a.title.localeCompare(b.title)
            );

            break;

    }

    renderNotes(filteredNotes);

}

/* ===========================
   Render Admin Table
=========================== */

function renderAdminTable(noteList){

    const tbody =
        document.getElementById("adminTableBody");

    if(!tbody) return;

    tbody.innerHTML="";

    noteList.forEach((note,index)=>{

        tbody.innerHTML += `

<tr>

<td>${index+1}</td>

<td>${note.title}</td>

<td>${note.subject}</td>

<td>${note.uploader}</td>

<td>${note.date}</td>

<td>

<span class="status active">

Active

</span>

</td>

<td>

<button
class="action-btn view-admin-btn"
onclick="viewPDF('${note.file}')">

<i class="fa-solid fa-eye"></i>

</button>

<button
class="action-btn delete-btn"
onclick="deleteNote('${note.id}')">

<i class="fa-solid fa-trash"></i>

</button>

</td>

</tr>

`;

    });

}

/* ===========================
   Delete Note
=========================== */

async function deleteNote(id){

    const confirmDelete = confirm(
        "Delete this note?"
    );

    if(!confirmDelete) return;

    try{

        const response = await fetch(
            "/api/notes/"+id,
            {
                method:"DELETE"
            }
        );

        if(!response.ok){

            throw new Error("Delete failed");

        }

        loadNotes();

    }

    catch(error){

        console.error(error);

        alert("Unable to delete note.");

    }

}
/* ==========================================
   PART 5
   Drag & Drop, PDF Modal & Initialization
========================================== */

/* ===========================
   Drag & Drop Upload
=========================== */

const dropZone = document.getElementById("dropZone");

if (dropZone) {

    dropZone.addEventListener("dragover", function (e) {
        e.preventDefault();
        dropZone.style.borderColor = "#4f46e5";
        dropZone.style.background = "#eef2ff";
    });

    dropZone.addEventListener("dragleave", function () {
        dropZone.style.borderColor = "";
        dropZone.style.background = "";
    });

    dropZone.addEventListener("drop", function (e) {

        e.preventDefault();

        dropZone.style.borderColor = "";
        dropZone.style.background = "";

        const files = e.dataTransfer.files;

        if (files.length > 0) {

            document.getElementById("pdfFile").files = files;

            fileSelected(document.getElementById("pdfFile"));

        }

    });

}

/* ===========================
   PDF Modal
=========================== */

function openPDFModal(file){

    const modal = document.getElementById("pdfModal");

    const viewer = document.getElementById("pdfViewer");

    if(!modal || !viewer){

        window.open("/uploads/" + file,"_blank");

        return;

    }

    viewer.src="/uploads/" + file;

    modal.style.display="flex";

}

function closePDFModal(){

    const modal=document.getElementById("pdfModal");

    const viewer=document.getElementById("pdfViewer");

    if(modal){

        modal.style.display="none";

    }

    if(viewer){

        viewer.src="";

    }

}

/* ===========================
   ESC Key Close
=========================== */

document.addEventListener("keydown",function(e){

    if(e.key==="Escape"){

        closePDFModal();

    }

});

/* ===========================
   Click Outside Modal
=========================== */

window.onclick=function(e){

    const modal=document.getElementById("pdfModal");

    if(e.target===modal){

        closePDFModal();

    }

};

/* ===========================
   Refresh Notes
=========================== */

function refreshNotes(){

    loadNotes();

}

/* ===========================
   Initialize
=========================== */

document.addEventListener("DOMContentLoaded",async()=>{

    try{

        await loadNotes();

    }

    catch(err){

        console.error(err);

    }

});

/* ===========================
   Console Message
=========================== */

console.log(
    "%c📚 NoteShare Loaded Successfully",
    "color:#4f46e5;font-size:18px;font-weight:bold;"
);