import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    loadProjectsFromFirebase();
});

function initMobileMenu() {
    const toggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (!toggle || !navMenu) return;

    toggle.addEventListener('click', () => {
        navMenu.classList.toggle('show');
        const isOpen = navMenu.classList.contains('show');
        toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    navMenu.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => navMenu.classList.remove('show'));
    });
}

async function loadProjectsFromFirebase() {
    try {
        // Load completed projects
        const projectsSnapshot = await getDocs(query(collection(db, 'projects')));
        const projects = [];
        projectsSnapshot.forEach(doc => {
            projects.push({ id: doc.id, ...doc.data() });
        });
        renderProjects(projects);

        // Load upcoming projects
        const upcomingSnapshot = await getDocs(query(collection(db, 'upcoming')));
        const upcoming = [];
        upcomingSnapshot.forEach(doc => {
            upcoming.push({ id: doc.id, ...doc.data() });
        });
        renderComingSoon(upcoming);
    } catch (error) {
        console.error('Erro ao carregar projetos:', error);
    }
}

function renderProjects(projects) {
    const projectsGrid = document.getElementById('projects-grid');
    if (!projectsGrid) return;

    const fragment = document.createDocumentFragment();

    projects.forEach(project => {
        const card = document.createElement('article');
        card.className = 'project-card';

        const imageHTML = project.image
            ? `<img src="${project.image}" alt="${project.title}" class="project-card__image" loading="lazy">`
            : '';

        const tagsHTML = project.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        const linksHTML = `
            <div class="project-card__links">
                ${project.github ? `<a href="${project.github}" target="_blank" rel="noopener" class="btn btn--small btn--outline">GitHub</a>` : ''}
                ${project.demo ? `<a href="${project.demo}" target="_blank" rel="noopener" class="btn btn--small btn--primary">Demo</a>` : ''}
            </div>
        `;

        card.innerHTML = `
            ${imageHTML}
            <h3 class="project-card__title">${project.title}</h3>
            <p class="project-card__desc">${project.desc}</p>
            <div class="project-card__tags">${tagsHTML}</div>
            ${linksHTML}
        `;
        fragment.appendChild(card);
    });

    projectsGrid.appendChild(fragment);
}

function renderComingSoon(upcoming) {
    const grid = document.getElementById('coming-soon-grid');
    if (!grid) return;

    const fragment = document.createDocumentFragment();

    upcoming.forEach(project => {
        const card = document.createElement('article');
        card.className = 'coming-soon-card';

        const tagsHTML = project.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        card.innerHTML = `
            <div class="coming-soon-card__header">
                <h3 class="coming-soon-card__title">${project.title}</h3>
                <span class="coming-soon-card__status">${project.status}</span>
            </div>
            <p class="coming-soon-card__desc">${project.desc}</p>
            <div class="coming-soon-card__tags">${tagsHTML}</div>
            <div class="coming-soon-card__progress">
                <div class="progress-text">
                    <span>Progresso</span>
                    <span>${project.progress}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-bar__fill" style="width: ${project.progress}%"></div>
                </div>
            </div>
        `;
        fragment.appendChild(card);
    });

    grid.appendChild(fragment);
}