// Current editing state
let currentEditId = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    setupEventListeners();
});

// Set up all event listeners
function setupEventListeners() {
    // Page navigation buttons
    document.querySelectorAll('.btn[data-page]').forEach(button => {
        button.addEventListener('click', function() {
            showPage(this.getAttribute('data-page'));
        });
    });
    
    // Diary functionality
    document.getElementById('save-diary').addEventListener('click', saveDiaryEntry);
    document.getElementById('cancel-edit').addEventListener('click', cancelEdit);
    
    // Gallery functionality
    document.getElementById('upload-btn').addEventListener('click', function() {
        document.getElementById('upload').click();
    });
    
    document.getElementById('upload').addEventListener('change', handleImageUpload);
}

// Show/hide pages
function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.style.display = 'none';
    });
    
    // Show the requested page
    if (pageId === 'main') {
        document.querySelector('.buttons-container').style.display = 'grid';
        document.querySelector('header').style.display = 'block';
    } else {
        document.querySelector('.buttons-container').style.display = 'none';
        document.querySelector('header').style.display = 'none';
        document.getElementById(pageId).style.display = 'block';
        
        // Load content if needed
        if (pageId === 'diary') {
            loadDiaryEntries();
        } else if (pageId === 'gallery') {
            loadGalleryImages();
        }
    }
}

// Diary functionality
function loadDiaryEntries() {
    const diaryContent = document.getElementById('diary-content');
    diaryContent.innerHTML = '';
    
    // Get entries from localStorage
    const entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
    
    if (entries.length === 0) {
        diaryContent.innerHTML = '<p>No diary entries yet. Write your first one!</p>';
        return;
    }
    
    // Display entries in reverse chronological order
    entries.sort((a, b) => new Date(b.date) - new Date(a.date))
           .forEach(entry => {
        const entryEl = document.createElement('div');
        entryEl.className = 'diary-entry';
        entryEl.innerHTML = `
            <div class="diary-header">
                <span>${formatDate(entry.date)}</span>
                <span>Entry #${entry.id}</span>
            </div>
            <div class="diary-content">${entry.text}</div>
            <div class="diary-buttons">
                <button class="btn btn-small edit-diary" data-id="${entry.id}">Edit</button>
                <button class="btn btn-small btn-danger delete-diary" data-id="${entry.id}">Delete</button>
            </div>
        `;
        diaryContent.appendChild(entryEl);
    });
    
    // Add event listeners to new buttons
    document.querySelectorAll('.edit-diary').forEach(button => {
        button.addEventListener('click', function() {
            editDiaryEntry(parseInt(this.getAttribute('data-id')));
        });
    });
    
    document.querySelectorAll('.delete-diary').forEach(button => {
        button.addEventListener('click', function() {
            deleteDiaryEntry(parseInt(this.getAttribute('data-id')));
        });
    });
}

function saveDiaryEntry() {
    const text = document.getElementById('diary-text').value.trim();
    if (!text) {
        alert('Please write something!');
        return;
    }
    
    // Get existing entries
    const entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
    
    if (currentEditId !== null) {
        // Update existing entry
        const index = entries.findIndex(entry => entry.id === currentEditId);
        if (index !== -1) {
            entries[index].text = text;
            entries[index].date = new Date().toISOString();
        }
        currentEditId = null;
    } else {
        // Create new entry
        const newEntry = {
            id: entries.length > 0 ? Math.max(...entries.map(e => e.id)) + 1 : 1,
            text: text,
            date: new Date().toISOString()
        };
        entries.push(newEntry);
    }
    
    // Save back to localStorage
    localStorage.setItem('diaryEntries', JSON.stringify(entries));
    
    // Reset form and reload entries
    document.getElementById('diary-text').value = '';
    loadDiaryEntries();
}

function editDiaryEntry(id) {
    const entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
    const entry = entries.find(e => e.id === id);
    
    if (entry) {
        document.getElementById('diary-text').value = entry.text;
        currentEditId = id;
        document.getElementById('diary-text').focus();
    }
}

function deleteDiaryEntry(id) {
    if (confirm('Are you sure you want to delete this diary entry?')) {
        const entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
        const filteredEntries = entries.filter(entry => entry.id !== id);
        localStorage.setItem('diaryEntries', JSON.stringify(filteredEntries));
        loadDiaryEntries();
    }
}

function cancelEdit() {
    document.getElementById('diary-text').value = '';
    currentEditId = null;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Gallery functionality
function loadGalleryImages() {
    const galleryContent = document.getElementById('gallery-content');
    galleryContent.innerHTML = '';
    
    // Get images from localStorage
    const images = JSON.parse(localStorage.getItem('galleryImages')) || [];
    
    if (images.length === 0) {
        galleryContent.innerHTML = '<p>No images yet. Upload your first one!</p>';
        return;
    }
    
    // Display images
    images.forEach(image => {
        const imgEl = document.createElement('div');
        imgEl.className = 'gallery-item';
        imgEl.innerHTML = `
            <img src="${image.data}" alt="Gallery image">
            <div class="btn-container">
                <button class="btn btn-small btn-danger delete-image" data-id="${image.id}">Delete</button>
            </div>
        `;
        galleryContent.appendChild(imgEl);
    });
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-image').forEach(button => {
        button.addEventListener('click', function() {
            deleteGalleryImage(parseInt(this.getAttribute('data-id')));
        });
    });
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            // Get existing images
            const images = JSON.parse(localStorage.getItem('galleryImages')) || [];
            
            // Create new image entry
            const newImage = {
                id: images.length > 0 ? Math.max(...images.map(img => img.id)) + 1 : 1,
                data: e.target.result,
                date: new Date().toISOString()
            };
            
            // Save to localStorage
            images.push(newImage);
            localStorage.setItem('galleryImages', JSON.stringify(images));
            
            // Reload gallery
            loadGalleryImages();
        };
        reader.readAsDataURL(file);
    }
}

function deleteGalleryImage(id) {
    if (confirm('Are you sure you want to delete this image?')) {
        const images = JSON.parse(localStorage.getItem('galleryImages')) || [];
        const filteredImages = images.filter(img => img.id !== id);
        localStorage.setItem('galleryImages', JSON.stringify(filteredImages));
        loadGalleryImages();
    }
}

// Initialize with some example data if empty
function initializeData() {
    // Add example diary entries if none exist
    if (!localStorage.getItem('diaryEntries')) {
        const exampleEntries = [
            {
                id: 1,
                text: "Dear Diary, today I made a new friend! You! 💖",
                date: new Date().toISOString()
            }
        ];
        localStorage.setItem('diaryEntries', JSON.stringify(exampleEntries));
    }
    
    // Add example gallery images if none exist
    if (!localStorage.getItem('galleryImages')) {
        // Create a simple placeholder image
        const canvas = document.createElement('canvas');
        canvas.width = 150;
        canvas.height = 150;
        const ctx = canvas.getContext('2d');
        
        // Draw a simple placeholder
        ctx.fillStyle = '#ffcce6';
        ctx.fillRect(0, 0, 150, 150);
        ctx.fillStyle = '#3399ff';
        ctx.font = '12px Arial';
        ctx.fillText('Your Image Here', 20, 75);
        
        const dataUrl = canvas.toDataURL();
        
        const exampleImages = [
            {
                id: 1,
                data: dataUrl,
                date: new Date().toISOString()
            }
        ];
        localStorage.setItem('galleryImages', JSON.stringify(exampleImages));
    }
}