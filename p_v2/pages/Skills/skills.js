/* Page: Skills JS */
const SKILLS_DATA = {
    backend: [
        { name: "C# / .NET (7,8,9)", level: 90, icon: "fi-rr-code-compare" },
        { name: "ASP.NET Core Web API", level: 88, icon: "fi-rr-globe" },
        { name: "Entity Framework Core", level: 85, icon: "fi-rr-database" },
        { name: "ADO.NET", level: 80, icon: "fi-rr-database" },
        { name: "LINQ", level: 85, icon: "fi-rr-filter" }
    ],
    cloud: [
        { name: "Azure", level: 78, icon: "fi-rr-cloud" },
        { name: "Git & GitHub", level: 85, icon: "fi-rr-branch" },
        { name: "Postman", level: 82, icon: "fi-rr-paper-plane" },
        { name: "Swagger / OpenAPI", level: 80, icon: "fi-rr-document" }
    ],
    arch: [
        { name: "Clean Architecture", level: 90, icon: "fi-rr-building" },
        { name: "SOLID Principles", level: 88, icon: "fi-rr-cube" },
        { name: "Design Patterns", level: 82, icon: "fi-rr-puzzle-piece" },
        { name: "SQL Server & T-SQL", level: 85, icon: "fi-rr-disk" },
        { name: "OOP", level: 90, icon: "fi-rr-settings" }
    ]
};

function renderSkills() {
    // Helper to render a category
    const renderCategory = (id, data) => {
        const container = document.getElementById(id);
        if (!container) return;
        container.innerHTML = '';

        data.forEach((skill, index) => {
            const card = document.createElement('div');
            card.className = 'skill-card';
            card.style.animationDelay = `${index * 0.1}s`;

            card.innerHTML = `
                <div class="skill-header">
                    <span class="skill-name">${skill.name}</span>
                    <span class="skill-icon"><i class="fi ${skill.icon}"></i></span>
                </div>
                <div class="skill-bar-track">
                    <div class="skill-bar-fill" style="width: 0%"></div>
                </div>
                <div class="skill-meta">
                    <span>Proficiency</span>
                    <span>${skill.level}%</span>
                </div>
            `;

            container.appendChild(card);

            // Animate Bar Fill after entry
            setTimeout(() => {
                const bar = card.querySelector('.skill-bar-fill');
                if (bar) bar.style.width = `${skill.level}%`;
            }, 500 + (index * 100));
        });
    };

    renderCategory('grid-backend', SKILLS_DATA.backend);
    renderCategory('grid-cloud', SKILLS_DATA.cloud);
    renderCategory('grid-arch', SKILLS_DATA.arch);
}
