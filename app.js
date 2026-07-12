// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        button.classList.add('active');
        document.getElementById(button.dataset.tab).classList.add('active');
    });
});

// Fun colors for subject cards
const subjectColors = [
    '#5d9cec',
    '#26de81',
    '#fed330',
    '#a55eea',
    '#fd79a8',
    '#778ca3',
    '#3867d6',
    '#fc5c65'
];

// Default subjects
const defaultSubjects = [
    { id: 'math', name: 'Math', description: 'Algebra, Geometry, Calculus', isDefault: true },
    { id: 'science', name: 'Science', description: 'Biology, Chemistry, Physics', isDefault: true },
    { id: 'english', name: 'English', description: 'Reading, Writing, Grammar', isDefault: true },
    { id: 'history', name: 'History', description: 'World History, Geography', isDefault: true },
    { id: 'art', name: 'Art', description: 'Drawing, Painting, Design', isDefault: true },
    { id: 'other', name: 'Other', description: 'Everything else!', isDefault: true }
];

let subjects = [];

function loadSubjects() {
    const saved = localStorage.getItem('homeworkHelperSubjects');
    if (saved) {
        subjects = JSON.parse(saved);
    } else {
        subjects = [...defaultSubjects];
    }
    renderSubjects();
    renderAssignmentSubjects();
}

function saveSubjects() {
    localStorage.setItem('homeworkHelperSubjects', JSON.stringify(subjects));
}

function renderSubjects() {
    const container = document.getElementById('subjects-grid');
    container.innerHTML = '';
    
    subjects.forEach((subject, index) => {
        const colorIndex = index % subjectColors.length;
        const card = document.createElement('div');
        card.className = 'subject-card';
        card.style.background = subjectColors[colorIndex];
        if (subjectColors[colorIndex] === '#fed330') {
            card.style.color = '#1e293b';
        } else {
            card.style.color = 'white';
        }
        
        card.innerHTML = `
            <h3>${subject.name}</h3>
            <p>${subject.description || ''}</p>
            <div style="margin-top: 10px; display: flex; gap: 8px; justify-content: center;">
                <button class="btn btn-success" onclick="event.stopPropagation(); editSubject('${subject.id}')" style="padding: 6px 12px; font-size: 0.8rem;">Edit</button>
                <button class="btn btn-danger" onclick="event.stopPropagation(); deleteSubject('${subject.id}')" style="padding: 6px 12px; font-size: 0.8rem;">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function renderAssignmentSubjects() {
    const select = document.getElementById('assignment-subject');
    select.innerHTML = '<option value="">Select subject</option>';
    
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.name;
        option.textContent = subject.name;
        select.appendChild(option);
    });
}

function editSubject(id) {
    const subject = subjects.find(s => s.id === id);
    if (subject) {
        document.getElementById('edit-subject-id').value = subject.id;
        document.getElementById('edit-subject-name').value = subject.name;
        document.getElementById('edit-subject-desc').value = subject.description || '';
        document.getElementById('edit-subject-modal').style.display = 'flex';
    }
}

function deleteSubject(id) {
    subjects = subjects.filter(s => s.id !== id);
    saveSubjects();
    renderSubjects();
    renderAssignmentSubjects();
}

document.getElementById('subject-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('subject-name').value;
    const description = document.getElementById('subject-desc').value;
    const id = 'subject-' + Date.now(); // unique ID
    
    subjects.push({ id, name, description, isDefault: false });
    saveSubjects();
    renderSubjects();
    renderAssignmentSubjects();
    e.target.reset();
});

document.getElementById('edit-subject-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-subject-id').value;
    const name = document.getElementById('edit-subject-name').value;
    const description = document.getElementById('edit-subject-desc').value;
    
    subjects = subjects.map(subject => {
        if (subject.id === id) {
            return { ...subject, name, description };
        }
        return subject;
    });
    
    saveSubjects();
    renderSubjects();
    renderAssignmentSubjects();
    document.getElementById('edit-subject-modal').style.display = 'none';
    e.target.reset();
});

// Assignment Tracker
let assignments = [];

function loadAssignments() {
    const saved = localStorage.getItem('homeworkHelperAssignments');
    if (saved) {
        assignments = JSON.parse(saved);
    }
    renderAssignments();
}

function saveAssignments() {
    localStorage.setItem('homeworkHelperAssignments', JSON.stringify(assignments));
}

function renderAssignments() {
    const container = document.getElementById('assignments-list');
    container.innerHTML = '';
    
    if (assignments.length === 0) {
        container.innerHTML = '<p style="color: #6c757d; text-align: center;">No assignments yet! Add one above.</p>';
        return;
    }
    
    assignments.forEach((assignment, index) => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.style.cursor = 'pointer';
        item.innerHTML = `
            <div class="list-item-content">
                <div class="list-item-title">${assignment.title}</div>
                <div class="list-item-details">
                    <strong>Subject:</strong> ${assignment.subject}<br>
                    <strong>Due:</strong> ${new Date(assignment.due).toLocaleDateString()}
                    ${assignment.notes ? `<br><strong>Notes:</strong> ${assignment.notes.substring(0, 30)}${assignment.notes.length > 30 ? '...' : ''}` : ''}
                </div>
            </div>
            <div class="list-item-actions">
                <button class="btn btn-danger" onclick="event.stopPropagation(); deleteAssignment(${index})">Delete</button>
            </div>
        `;
        item.addEventListener('click', () => showAssignmentDetail(index));
        container.appendChild(item);
    });
}

function showAssignmentDetail(index) {
    const assignment = assignments[index];
    document.getElementById('modal-title').textContent = assignment.title;
    document.getElementById('modal-subject').textContent = assignment.subject;
    document.getElementById('modal-due').textContent = new Date(assignment.due).toLocaleDateString();
    
    const notesSection = document.getElementById('modal-notes-section');
    if (assignment.notes) {
        notesSection.style.display = 'block';
        document.getElementById('modal-notes').textContent = assignment.notes;
    } else {
        notesSection.style.display = 'none';
    }
    
    document.getElementById('detail-modal').style.display = 'flex';
}

function deleteAssignment(index) {
    assignments.splice(index, 1);
    saveAssignments();
    renderAssignments();
}

document.getElementById('assignment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('assignment-title').value;
    const subject = document.getElementById('assignment-subject').value;
    const due = document.getElementById('assignment-due').value;
    const notes = document.getElementById('assignment-notes').value;
    
    assignments.push({ title, subject, due, notes });
    saveAssignments();
    renderAssignments();
    e.target.reset();
});

// To-Do List
let todos = [];

function loadTodos() {
    const saved = localStorage.getItem('homeworkHelperTodos');
    if (saved) {
        todos = JSON.parse(saved);
    }
    renderTodos();
}

function saveTodos() {
    localStorage.setItem('homeworkHelperTodos', JSON.stringify(todos));
}

function renderTodos() {
    const container = document.getElementById('todo-list');
    container.innerHTML = '';
    
    if (todos.length === 0) {
        container.innerHTML = '<p style="color: #6c757d; text-align: center;">No tasks yet! Add one above.</p>';
        return;
    }
    
    todos.forEach((todo, index) => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
            <div class="list-item-content">
                <div class="list-item-title" style="${todo.completed ? 'text-decoration: line-through; color: #6c757d;' : ''}">${todo.text}</div>
            </div>
            <div class="list-item-actions">
                <button class="btn ${todo.completed ? 'btn-danger' : 'btn-success'}" onclick="toggleTodo(${index})">${todo.completed ? 'Undo' : 'Done'}</button>
                <button class="btn btn-danger" onclick="deleteTodo(${index})">Delete</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function toggleTodo(index) {
    todos[index].completed = !todos[index].completed;
    saveTodos();
    renderTodos();
}

function deleteTodo(index) {
    todos.splice(index, 1);
    saveTodos();
    renderTodos();
}

document.getElementById('todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = document.getElementById('todo-item').value;
    todos.push({ text, completed: false });
    saveTodos();
    renderTodos();
    e.target.reset();
});

// Study Timer
let timerInterval = null;
let timeLeft = 25 * 60; // 25 minutes in seconds

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timer-display').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

document.getElementById('timer-start').addEventListener('click', () => {
    if (timerInterval) return;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            alert('Time\'s up! Great job studying! 🎉');
            document.getElementById('timer-start').disabled = false;
            document.getElementById('timer-pause').disabled = true;
        }
    }, 1000);
    
    document.getElementById('timer-start').disabled = true;
    document.getElementById('timer-pause').disabled = false;
});

document.getElementById('timer-pause').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById('timer-start').disabled = false;
    document.getElementById('timer-pause').disabled = true;
});

document.getElementById('timer-reset').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timeLeft = 25 * 60;
    updateTimerDisplay();
    document.getElementById('timer-start').disabled = false;
    document.getElementById('timer-pause').disabled = true;
});

document.querySelectorAll('.btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
        timeLeft = parseInt(btn.dataset.minutes) * 60;
        updateTimerDisplay();
        document.getElementById('timer-start').disabled = false;
        document.getElementById('timer-pause').disabled = true;
    });
});

// Modal close functionality
document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    });
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
});

// Initialize everything
loadSubjects();
loadAssignments();
loadTodos();
updateTimerDisplay();
