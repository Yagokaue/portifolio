import { auth, db } from './firebase-config.js';
import { 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { 
    collection, 
    getDocs, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Elements
const authContainer = document.getElementById('auth-container');
const adminContainer = document.getElementById('admin-container');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const authError = document.getElementById('auth-error');

const projectsList = document.getElementById('projects-list');
const upcomingList = document.getElementById('upcoming-list');
const addProjectBtn = document.getElementById('add-project-btn');
const addUpcomingBtn = document.getElementById('add-upcoming-btn');

const modal = document.getElementById('project-modal');
const modalTitle = document.getElementById('modal-title');
const modalClose = document.getElementById('modal-close');
const projectForm = document.getElementById('project-form');
const cancelBtn = document.getElementById('cancel-btn');

// Auth State
onAuthStateChanged(auth, (user) => {
    if (user) {
        authContainer.style.display = 'none';
        adminContainer.style.display = 'block';
        loadProjects();
    } else {
        authContainer.style.display = 'flex';
        adminContainer.style.display = 'none';
    }
});

// Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        authError.style.display = 'none';
    } catch (error) {
        authError.textContent = 'Email ou senha inválidos';
        authError.style.display = 'block';
    }
});

// Logout
logoutBtn.addEventListener('click', async () => {
    await signOut(auth);
});

// Load Projects
async function loadProjects() {
    // Load completed projects
    const projectsSnapshot = await getDocs(collection(db, 'projects'));
    projectsList.innerHTML = '';
    projectsSnapshot.forEach(doc => {
        renderAdminCard(doc.data(), doc.id, 'projects');
    });

    // Load upcoming projects
    const upcomingSnapshot = await getDocs(collection(db, 'upcoming'));
    upcomingList.innerHTML = '';
    upcomingSnapshot.forEach(doc => {
        renderAdminCard(doc.data(), doc.id, 'upcoming');
    });
}

// Render Admin Card
function renderAdminCard(project, id, type) {
    const card = document.createElement('div');
    card.className = 'admin-card';

    const tagsHTML = project.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    
    let extraHTML = '';
    if (type === 'upcoming') {
        extraHTML = `
            <div class="progress-info">
                <span>${project.status}</span>
                <span>${project.progress}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${project.progress}%"></div>
            </div>
        `;
    }

    card.innerHTML = `
        <h3>${project.title}</h3>
        <p>${project.desc}</p>
        <div class="tags">${tagsHTML}</div>
        ${extraHTML}
        <div class="card-actions">
            <button class="btn btn--small btn--outline" onclick="editProject('${id}', '${type}')">Editar</button>
            <button class="btn btn--small btn--danger" onclick="deleteProject('${id}', '${type}')">Excluir</button>
        </div>
    `;

    const list = type === 'projects' ? projectsList : upcomingList;
    list.appendChild(card);
}

// Modal Controls
function openModal(type, project = null) {
    modal.classList.add('active');
    modalTitle.textContent = project ? 'Editar Projeto' : 'Novo Projeto';
    
    document.getElementById('project-type').value = type;
    document.getElementById('project-id').value = project?.id || '';
    
    const isUpcoming = type === 'upcoming';
    document.getElementById('github-group').style.display = isUpcoming ? 'none' : 'block';
    document.getElementById('demo-group').style.display = isUpcoming ? 'none' : 'block';
    document.getElementById('progress-group').style.display = isUpcoming ? 'block' : 'none';
    document.getElementById('status-group').style.display = isUpcoming ? 'block' : 'none';

    if (project) {
        document.getElementById('project-title').value = project.title;
        document.getElementById('project-desc').value = project.desc;
        document.getElementById('project-tags').value = project.tags.join(', ');
        if (!isUpcoming) {
            document.getElementById('project-github').value = project.github || '';
            document.getElementById('project-demo').value = project.demo || '';
        } else {
            document.getElementById('project-progress').value = project.progress;
            document.getElementById('project-status').value = project.status;
        }
    } else {
        projectForm.reset();
    }
}

function closeModal() {
    modal.classList.remove('active');
    projectForm.reset();
}

addProjectBtn.addEventListener('click', () => openModal('projects'));
addUpcomingBtn.addEventListener('click', () => openModal('upcoming'));
modalClose.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

// Save Project
projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('project-id').value;
    const type = document.getElementById('project-type').value;
    const isUpcoming = type === 'upcoming';

    const projectData = {
        title: document.getElementById('project-title').value,
        desc: document.getElementById('project-desc').value,
        tags: document.getElementById('project-tags').value.split(',').map(t => t.trim())
    };

    if (isUpcoming) {
        projectData.progress = parseInt(document.getElementById('project-progress').value);
        projectData.status = document.getElementById('project-status').value;
    } else {
        projectData.github = document.getElementById('project-github').value;
        projectData.demo = document.getElementById('project-demo').value;
    }

    try {
        if (id) {
            await updateDoc(doc(db, type, id), projectData);
        } else {
            await addDoc(collection(db, type), projectData);
        }
        closeModal();
        loadProjects();
    } catch (error) {
        alert('Erro ao salvar projeto: ' + error.message);
    }
});

// Global Functions
window.editProject = async (id, type) => {
    const docRef = doc(db, type, id);
    const docSnap = await getDocs(collection(db, type));
    const project = docSnap.docs.find(d => d.id === id).data();
    project.id = id;
    openModal(type, project);
};

window.deleteProject = async (id, type) => {
    if (confirm('Tem certeza que deseja excluir este projeto?')) {
        await deleteDoc(doc(db, type, id));
        loadProjects();
    }
};