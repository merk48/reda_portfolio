/**
 * Projects Data & Logic for Reda Essa Portfolio
 */

const PROJECTS_DATA = [
    {
        id: 'muqabalati',
        title: 'Muqabalati',
        subtitle: 'AI Job Interview Simulator',
        desc: 'An AI-powered job interview simulator built with ASP.NET Core Web API and EF Core, integrating Google Gemini API to generate interview questions and feedback in Arabic dialects. Achieved 7th place at Salamhack 2025.',
        tags: ['ASP.NET Core', 'EF Core', 'Google Gemini API', 'AI'],
        category: 'Backend',
        image: 'assets/projects/muqabalati.jpg',
        links: {
            github: 'https://github.com/arammtech/Muqabalati',
            demo: '#'
        },
        featured: true
    },
    {
        id: 'bookstore-online',
        title: 'BookStore Online',
        subtitle: 'Bookstore Web Application',
        desc: 'Backend system for an online bookstore developed using ASP.NET Core, focusing on performance optimization and efficient SQL Server integration using ADO.NET. Built as a collaborative team project at ArammTech.',
        tags: ['ASP.NET Core', 'ADO.NET', 'SQL Server', 'Backend'],
        category: 'Backend',
        image: 'assets/projects/bookstore.jpg',
        links: {
            github: 'https://github.com/abdallaahmedsd/BookStore',
            demo: '#'
        }
    },
    {
        id: 'mottrist',
        title: 'Mottrist',
        subtitle: 'Travel Platform Backend',
        desc: 'A backend system for a travel booking platform enabling traveler-driver matching. Includes admin approval workflows, advanced search filters, availability management, and cloud deployment on Azure.',
        tags: ['.NET 8', 'EF Core', 'SQL Server', 'Azure'],
        category: 'Backend',
        image: 'assets/projects/mottrist.jpg',
        links: {
            github: 'https://github.com/Redaessa7',
            demo: '#'
        }
    }
];


/**
 * Initialize Projects Page
 */
function initProjectCarousel() {
    renderProjects();
    initProjectFilters();
}

/**
 * Render Project Cards
 */
function renderProjects(filter = 'all') {
    const grid = document.querySelector('.projects-grid');
    if (!grid) return;

    const filteredProjects = filter === 'all'
        ? PROJECTS_DATA
        : PROJECTS_DATA.filter(p => p.category.toLowerCase() === filter.toLowerCase());

    grid.innerHTML = filteredProjects.map((project, index) => `
        <div class="project-card" style="animation-delay: ${index * 0.1}s">
            <div class="project-content">
                <div class="project-header">
                    <span class="category-tag">${project.category}</span>
                    <div class="project-links">
                        <a href="${project.links.github}" target="_blank" title="GitHub" aria-label="View ${project.title} on GitHub"><i class="fi fi-rr-social-network"></i></a>
                        ${project.links.demo && project.links.demo !== '#' ? `<a href="${project.links.demo}" target="_blank" title="Live Demo" aria-label="View live demo of ${project.title}"><i class="fi fi-rr-rocket-lunch"></i></a>` : ''}
                    </div>
                </div>
                <h3 class="project-title">${project.title}</h3>
                <p class="project-subtitle">${project.subtitle}</p>
                <p class="project-desc">${project.desc}</p>
                <div class="project-tags">
                    ${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
            <div class="project-backdrop"></div>
        </div>
    `).join('');
}

/**
 * Initialize Category Filters
 */
function initProjectFilters() {
    const filters = document.querySelectorAll('.filter-btn');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderProjects(btn.dataset.filter);
        });
    });
}
