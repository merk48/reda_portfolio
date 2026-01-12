/* Page: Home JS */


/**
 * Update Hero Stats dynamically
 */
function initHomeStats() {
    // 1. Calculate Projects Count
    const projectsCount = (typeof PROJECTS_DATA !== 'undefined') ? PROJECTS_DATA.length : 0;
    const projectEl = document.getElementById('stat-projects');
    if (projectEl) projectEl.textContent = `${projectsCount}+`;

    // 2. Calculate Skills Count
    let skillsCount = 0;
    if (typeof SKILLS_DATA !== 'undefined') {
        Object.values(SKILLS_DATA).forEach(category => {
            skillsCount += category.length;
        });
    }
    const skillsEl = document.getElementById('stat-skills');
    if (skillsEl) skillsEl.textContent = `${skillsCount}+`;

    // 3. Years of Experience (Calculated or Constant)
    // Using a constant 1+ for now as per user's current role level
    const expEl = document.getElementById('stat-experience');
    if (expEl) expEl.textContent = `1+`;

    console.log(`Stats updated: ${projectsCount} projects, ${skillsCount} skills`);
}

// Tilt Effect Logic
(function () {
    console.log("Home Page Logic Ready");

    // Tilt Effect on Card
    const card = document.querySelector('.profile-card');
    const container = document.querySelector('.home-container');

    if (card && container) {
        container.addEventListener('mousemove', (e) => {
            const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 25;
            card.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });

        container.addEventListener('mouseleave', () => {
            card.style.transform = `rotateY(0deg) rotateX(0deg)`;
            card.style.transition = 'transform 0.5s ease';
        });

        container.addEventListener('mouseenter', () => {
            card.style.transition = 'none';
        });
    }
})();
