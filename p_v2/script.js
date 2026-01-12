const state = {
    visitorName: 'Guest',
    discovered: new Set(),
    mode: 'hub', // 'hub', 'projects_detail', 'unlocked_section'
    uiMode: 'normal', // 'normal', 'dev'
    carouselIndex: 0,
    isTourRunning: false,
    cliHistory: [],
    cliHistoryIndex: -1
};

// Global Data Source (Populated from pages/projects.js if loaded)
const sections = ['home', 'projects', 'skills', 'experience', 'about', 'contact'];

// Callback references for specific sections
const sectionCallbacks = {
    home: () => {
        if (typeof initHeroCanvas === 'function') initHeroCanvas();
        if (typeof initHomeStats === 'function') initHomeStats();
    },
    projects: () => { if (typeof initProjectCarousel === 'function') initProjectCarousel(); },
    skills: () => { if (typeof renderSkills === 'function') renderSkills(); }
};

document.addEventListener('DOMContentLoaded', () => {
    initPortfolio();
});


function initPortfolio() {
    // Section 1: Auto-Login / Visitor Mode
    const defaultName = "Visitor";
    const savedName = localStorage.getItem('visitorName') || defaultName;

    state.visitorName = savedName;
    // Check if user has seen tour
    const hasSeenTour = localStorage.getItem('tourSeen');

    if (!hasSeenTour || hasSeenTour !== 'true') {
        // FIRST TIME USER: Launch Tour immediately
        initTourUI();
        startGuidedTour();
    } else {
        // RETURNING USER: Go straight to main UI
        skipToMainInterface(savedName);
    }


    // Setup CLI
    const cliInput = document.getElementById('cli-input');
    cliInput.addEventListener('keydown', handleCLI); // Changed to keydown for Tab/Arrows support

    // Setup Sidebar Navigation Listeners
    document.querySelectorAll('.nav-item-dock').forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            if (target) unlockSection(target);
        });
    });

    // Initialize Sidebar Repositioning
    initSidebarDrag();

    // Initialize Sidebar Toolbar
    initToolbar();
}

function showIntroFlow() {
    // Legacy intro code - kept for potential reuse
    const profileImg = document.querySelector('.profile-img-container');
    const inputGroup = document.querySelector('.input-group');
    const nameInput = document.getElementById('visitor-name');
    const greeting = document.getElementById('greeting-text');

    initBlobCanvas('intro-canvas');
    setTimeout(() => profileImg.classList.add('visible'), 500);
    setTimeout(() => {
        inputGroup.classList.add('visible');
        nameInput.focus();
    }, 1500);

    nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const name = nameInput.value.trim() || 'Visitor';
            state.visitorName = name;
            localStorage.setItem('visitorName', name);
            inputGroup.style.opacity = '0';
            profileImg.style.transform = 'scale(0.5) translateY(-50px)';
            profileImg.style.opacity = '0';
            greeting.innerHTML = `> IDENTITY CONFIRMED.<br>> WELCOME, <span style="color:var(--accent)">${name.toUpperCase()}</span>.<br>> AWAITING COMMANDS...`;
            greeting.parentElement.style.opacity = '1';
            setTimeout(() => activateMainInterface(name), 2500);
        }
    });
}

function skipToMainInterface(name) {
    document.querySelector('.intro-screen').style.display = 'none';
    activateMainInterface(name);

    // Quick welcome message that disappears
    setTimeout(() => {
        logToTerminal("> ACCESS GRANTED: GUEST_MODE. LOADING DATA...", "success");
        setTimeout(() => {
            const log = document.getElementById('terminal-log');
            if (log.firstChild) {
                log.firstChild.style.opacity = '0';
                setTimeout(() => log.firstChild.remove(), 500);
            }
        }, 2000); // Wait 2s
    }, 500);
}

function activateMainInterface(name, targetPage = 'home') {
    document.querySelector('.intro-screen').style.display = 'none';
    document.querySelector('.status-bar').classList.add('visible');
    document.getElementById('status-user').textContent = name.toUpperCase();

    // Show target section (Home by default)
    loadPage(targetPage);

    // Show CLI Bar (ONLY in Dev Mode)
    const cliBar = document.querySelector('.cli-bar');
    if (state.uiMode === 'dev' && cliBar) {
        cliBar.classList.add('visible');
    }

    // Show Sidebar Toolbar
    document.querySelector('.sidebar-toolbar').classList.add('visible');

    // Show initial CLI hint
    logToTerminal(`> SYSTEM READY.`, 'success');
    logToTerminal(`> HINT: Type 'ls' to scan, 'cd <name>' to unlock sections.`, 'info');
}

function initBlobCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = 'assets/profile.jpg';

    let time = 0;
    const radius = 240;
    const size = 600;

    img.onload = () => {
        canvas.width = size;
        canvas.height = size;

        function animate() {
            if (!document.getElementById(canvasId)) return; // Stop if element is gone
            time += 0.02;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const centerX = size / 2;
            const centerY = size / 2;

            const getPoint = (angle, offset = 0) => {
                const noise = Math.sin(angle * 3 + time + offset) * 15 +
                    Math.cos(angle * 2 - time * 0.5 + offset) * 10;
                const r = radius + noise;
                return {
                    x: centerX + Math.cos(angle) * r,
                    y: centerY + Math.sin(angle) * r
                };
            };

            ctx.save();
            ctx.beginPath();
            for (let i = 0; i <= Math.PI * 2 + 0.1; i += 0.1) {
                const p = getPoint(i);
                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.closePath();
            ctx.clip();

            let sw, sh, sx, sy;
            const imgAspect = img.width / img.height;
            if (imgAspect > 1) {
                sh = img.height; sw = img.height;
                sx = (img.width - sw) / 2; sy = 0;
            } else {
                sw = img.width; sh = img.width;
                sx = 0; sy = (img.height - sh) / 2;
            }
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
            ctx.restore();

            // Glow Border
            ctx.beginPath();
            ctx.lineWidth = 6;
            ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--primary').trim() || '#512bd4';
            for (let i = 0; i <= Math.PI * 2 + 0.1; i += 0.1) {
                const p = getPoint(i, 0.5);
                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.stroke();

            requestAnimationFrame(animate);
        }
        animate();
    };
}

function initHeroCanvas() {
    initBlobCanvas('hero-canvas');
}


// Single View "Mounting" Logic -> Modified for Offline Template Support (No CORS)
// Single View "Mounting" Logic -> Updated for External HTML Files (Requires Server)
async function loadPage(pageName) {
    const wrapper = document.querySelector('.sections-wrapper');
    const loader = document.getElementById('page-loader');
    if (!wrapper) return;

    // Show Loader immediately
    if (loader) loader.classList.add('active');

    // Handle exit animation for current content if exists
    const currentSection = wrapper.querySelector('.section-block.active');
    if (currentSection) {
        currentSection.classList.remove('active');
        currentSection.classList.add('page-exit');
        // Small delay to allow exit animation to begin before clearing (optional)
        await new Promise(r => setTimeout(r, 200));
    }

    // Remove old active items from sidebar
    document.querySelectorAll('.nav-item-dock').forEach(el => el.classList.remove('active'));
    const sidebarItem = document.querySelector(`.nav-item-dock[data-target="${pageName}"]`);
    if (sidebarItem) sidebarItem.classList.add('active');

    try {
        // Construct Path: pages/Home/home.html
        const folderName = pageName.charAt(0).toUpperCase() + pageName.slice(1);
        const path = `pages/${folderName}/${pageName}.html?t=${Date.now()}`;

        const response = await fetch(path);

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
        }

        const html = await response.text();

        // Clear and Inject
        wrapper.querySelectorAll('.section-block').forEach(el => el.remove());

        const sectionBlock = document.createElement('section');
        sectionBlock.id = `section-${pageName}`;
        sectionBlock.className = 'section-block active page-enter';
        sectionBlock.innerHTML = html; // Inject Fetched HTML

        wrapper.appendChild(sectionBlock);

        // Hide Loader
        if (loader) loader.classList.remove('active');

        // Update State
        state.currentSection = pageName;
        state.discovered.add(pageName);

        logToTerminal(`> Mounted [${pageName.toUpperCase()}]`, 'success');

        // Execute Init Callbacks (Safe check)
        setTimeout(() => {
            if (sectionCallbacks[pageName]) {
                console.log(`Executing callback for ${pageName}`);
                sectionCallbacks[pageName]();
            } else {
                console.warn(`No callback for ${pageName}`);
            }
        }, 100);

    } catch (e) {
        console.error("Load Error:", e);
        if (loader) loader.classList.remove('active');

        // User Friendly Error for CORS
        const isCors = e.message.includes('Failed to fetch') || e.name === 'TypeError';
        const msg = isCors
            ? "Access Denied (CORS).<br>Please run this project on a Local Server (e.g. VS Code Live Server)."
            : e.message;

        wrapper.innerHTML = `<div style="color:#ff5555; text-align:center; padding-top:40px; font-family:'Fira Code'">
            > FATAL ERROR: CANNOT READ SECTOR.<br>
            > ${msg}
        </div>`;
        logToTerminal(`Load failed: ${e.message}`, 'error');
    }
}

// Map old function calls to new logic
const unlockSection = loadPage; // Alias for compatibility with existing calls if any

function closeSection() {
    const wrapper = document.querySelector('.sections-wrapper');
    if (wrapper) wrapper.innerHTML = ''; // Clear content

    document.querySelectorAll('.nav-item-dock').forEach(el => el.classList.remove('active'));
    state.currentSection = null;
    logToTerminal("> Unmounted all drives. System Idle.", 'info');
}

// Project Logic moved to pages/projects.js

// Skill Animation moved to pages/skills.js

// CLI Handler
function handleCLI(e) {
    const cliInput = e.target;
    const input = cliInput.value.trim();

    // 1. History Navigation (ArrowUp/Down)
    if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.cliHistory.length > 0) {
            if (state.cliHistoryIndex < state.cliHistory.length - 1) {
                state.cliHistoryIndex++;
                cliInput.value = state.cliHistory[state.cliHistory.length - 1 - state.cliHistoryIndex];
            }
        }
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (state.cliHistoryIndex > 0) {
            state.cliHistoryIndex--;
            cliInput.value = state.cliHistory[state.cliHistory.length - 1 - state.cliHistoryIndex];
        } else if (state.cliHistoryIndex === 0) {
            state.cliHistoryIndex = -1;
            cliInput.value = '';
        }
    }

    // 2. Tab Autocomplete
    if (e.key === 'Tab') {
        e.preventDefault();
        if (!input) return;

        const allPossible = ['help', 'ls', 'dir', 'cd', 'clear', 'cls', 'reset', 'exit', 'cv', 'theme', 'mode', 'whoami', 'status', 'github', 'linkedin', 'email', 'socials', ...sections];
        const matches = allPossible.filter(cmd => cmd.startsWith(input.toLowerCase()));

        if (matches.length === 1) {
            cliInput.value = matches[0];
        } else if (matches.length > 1) {
            logToTerminal(`Suggestions: ${matches.join(', ')}`, 'info');
        }
    }

    // 3. Command Execution (Enter)
    if (e.key === 'Enter') {
        if (!input) return;
        cliInput.value = '';
        state.cliHistory.push(input);
        state.cliHistoryIndex = -1;

        logToTerminal(`visitor@portfolio:~$ ${input}`, 'prompt');

        const parts = input.toLowerCase().split(' ');
        const cmd = parts[0];
        const args = parts.slice(1);

        // Direct section navigation
        if (sections.includes(cmd)) {
            unlockSection(cmd);
            return;
        }

        switch (cmd) {
            case 'help':
                logToTerminal("— AVAILABLE COMMANDS —", 'success');
                logToTerminal("NAVIGATION:", 'info');
                logToTerminal("  ls, dir       : List drives", 'info');
                logToTerminal("  cd <name>     : Mount drive (e.g. 'projects')", 'info');
                logToTerminal("  cd ..         : Return to root", 'info');
                logToTerminal("SYSTEM:", 'info');
                logToTerminal("  theme <mode>  : dark | light", 'info');
                logToTerminal("  mode <ui>     : normal | dev", 'info');
                logToTerminal("  status        : System status", 'info');
                logToTerminal("  whoami        : User identity", 'info');
                logToTerminal("  clear, cls    : Clear screen", 'info');
                logToTerminal("  reset         : Factory reset", 'info');
                logToTerminal("UTILITIES:", 'info');
                logToTerminal("  cv            : Download my CV", 'info');
                logToTerminal("  socials       : Show links", 'info');
                logToTerminal("  github/li/em  : Open link", 'info');
                break;

            case 'ls':
            case 'dir':
                logToTerminal("> SCANNING DRIVES...", 'info');
                setTimeout(() => {
                    logToTerminal("VOLUMES FOUND:", 'success');
                    sections.forEach(sec => {
                        const marker = state.currentSection === sec ? "[OK]" : "[  ]";
                        logToTerminal(`${marker} ${sec}`, 'info');
                    });
                }, 400);
                break;

            case 'cd':
                if (args[0] === '..') {
                    closeSection();
                } else if (sections.includes(args[0])) {
                    unlockSection(args[0]);
                } else {
                    logToTerminal(`ERROR: Unit '${args[0]}' not found.`, 'error');
                }
                break;

            case 'cv':
                logToTerminal("> INITIATING SECURE DOWNLOAD...", "success");
                downloadCV();
                break;

            case 'theme':
                if (args[0] === 'light' || args[0] === 'dark') {
                    const isLight = args[0] === 'light';
                    if (isLight) document.body.classList.add('light-mode');
                    else document.body.classList.remove('light-mode');
                    localStorage.setItem('theme', args[0]);
                    if (typeof updateThemeIcon === 'function') updateThemeIcon(isLight);
                    logToTerminal(`> Environment: ${args[0].toUpperCase()} mode active.`, "success");
                } else {
                    logToTerminal("Usage: theme <dark|light>", "error");
                }
                break;

            case 'mode':
                if (args[0] === 'normal' || args[0] === 'dev') {
                    state.uiMode = args[0];
                    localStorage.setItem('uiMode', args[0]);
                    if (typeof applyUIMode === 'function') applyUIMode(args[0]);
                    logToTerminal(`> System: Switching to ${args[0].toUpperCase()} session.`, "success");
                } else {
                    logToTerminal("Usage: mode <normal|dev>", "error");
                }
                break;

            case 'whoami':
                logToTerminal(`> ID: ${state.visitorName.toUpperCase()}`, "info");
                break;

            case 'status':
                logToTerminal("> STATUS REPORT:", "success");
                logToTerminal(`  - USR: ${state.visitorName}`, "info");
                logToTerminal(`  - SYS: ${state.uiMode.toUpperCase()}`, "info");
                logToTerminal(`  - LOC: DISTRIBUTED_NODE`, "info");
                logToTerminal(`  - ARCH: .NET 8.0 CLR`, "info");
                break;

            case 'github':
                window.open('https://github.com/Redaessa7', '_blank');
                logToTerminal("> Redirecting to GitHub...", "success");
                break;

            case 'linkedin':
            case 'li':
                window.open('https://www.linkedin.com/in/redaessa7', '_blank');
                logToTerminal("> Redirecting to LinkedIn...", "success");
                break;

            case 'email':
            case 'em':
                window.open('mailto:contact@redaessa.dev', '_blank');
                logToTerminal("> Opening mail client...", "success");
                break;

            case 'socials':
                logToTerminal("CONNECT:", "success");
                logToTerminal("  - github   (gh)", "info");
                logToTerminal("  - linkedin (li)", "info");
                logToTerminal("  - email    (em)", "info");
                break;

            case 'clear':
            case 'cls':
                const log = document.getElementById('terminal-log');
                log.innerHTML = '';
                log.classList.remove('active');
                break;

            case 'reset':
                localStorage.removeItem('visitorName');
                localStorage.removeItem('uiMode');
                localStorage.removeItem('theme');
                location.reload();
                break;

            case 'exit':
                closeSection();
                break;

            default:
                logToTerminal(`'${cmd}' is not recognized as an internal command.`, 'error');
                logToTerminal(`Type 'help' for support.`, 'info');
        }
    }
}

function logToTerminal(message, type = 'info', duration = 6000) {
    if (state.uiMode === 'normal' && type !== 'prompt') return;

    const container = document.getElementById('terminal-log');
    if (!container) return;

    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;

    // Typewriter effect for system messages
    if (type !== 'prompt') {
        let i = 0;
        entry.textContent = '';
        const interval = setInterval(() => {
            entry.textContent += message[i];
            i++;
            if (i >= message.length) clearInterval(interval);
        }, 15);
    } else {
        entry.textContent = message;
    }

    container.insertBefore(entry, container.firstChild);
    container.classList.add('active');

    if (duration > 0) {
        setTimeout(() => {
            entry.classList.add('fade-out');
            setTimeout(() => {
                entry.remove();
                if (!container.hasChildNodes()) container.classList.remove('active');
            }, 500);
        }, duration);
    }
}

// Coffee Animation Effect
function triggerCoffeeAnimation() {
    const coffeeOverlay = document.createElement('div');
    coffeeOverlay.className = 'coffee-overlay';
    coffeeOverlay.innerHTML = `
        <div class="coffee-cup">
            <div class="coffee-steam">
                <span class="steam steam-1">~</span>
                <span class="steam steam-2">~</span>
                <span class="steam steam-3">~</span>
            </div>
            <div class="coffee-emoji">☕</div>
        </div>
    `;
    document.body.appendChild(coffeeOverlay);

    // Remove after animation
    setTimeout(() => {
        coffeeOverlay.style.opacity = '0';
        setTimeout(() => coffeeOverlay.remove(), 500);
    }, 2500);
}

// Download CV Function
function downloadCV() {
    // Create a link element
    const link = document.createElement('a');
    link.href = 'assets/Reda_Essa_CV.pdf'; // Update this path to your actual CV file
    link.download = 'Reda_Essa_CV.pdf';
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Sidebar Toolbar Functionality
function initToolbar() {
    const toolbar = document.querySelector('.sidebar-toolbar');
    const toggle = document.getElementById('toolbarToggle');
    const themeBtn = document.getElementById('themeToggle');
    const infoBtn = document.getElementById('infoTool');
    const settingsBtn = document.getElementById('settingsTool');
    const soundBtn = document.getElementById('soundToggle');
    const modeBtn = document.getElementById('modeToggle');

    // Load saved UI Mode
    const savedMode = localStorage.getItem('uiMode') || 'normal';
    state.uiMode = savedMode;
    applyUIMode(savedMode);

    // Toggle UI Mode
    modeBtn.addEventListener('click', () => {
        const newMode = state.uiMode === 'normal' ? 'dev' : 'normal';
        state.uiMode = newMode;
        localStorage.setItem('uiMode', newMode);
        applyUIMode(newMode);
        logToTerminal(`> UI Session: ${newMode.toUpperCase()}_MODE initialized.`, 'success');
        closeToolbar();
    });


    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        updateThemeIcon(true);
    }

    // Toggle Theme
    themeBtn.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-mode');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        updateThemeIcon(isLight);
        logToTerminal(`> Environment: ${isLight ? 'LIGHT' : 'DARK'}_MODE persistence set.`, 'info');
        closeToolbar();
    });

    // Toggle Toolbar Expansion
    toggle.addEventListener('click', () => {
        toolbar.classList.toggle('active');
        const icon = toggle.querySelector('.toggle-icon');
        if (icon) {
            icon.innerHTML = toolbar.classList.contains('active')
                ? '<i class="fi fi-rr-cross-small"></i>'
                : '<i class="fi fi-rr-settings"></i>';
        }
    });

    // Helper to close toolbar after click
    function closeToolbar() {
        if (toolbar.classList.contains('active')) {
            toolbar.classList.remove('active');
            const icon = toggle.querySelector('.toggle-icon');
            if (icon) {
                icon.innerHTML = '<i class="fi fi-rr-settings"></i>';
            }
        }
    }


    // Info Tool
    infoBtn.addEventListener('click', () => {
        logToTerminal("> System Architecture: .NET 8 Distributed Environment", "info");
        logToTerminal("> Status: All subsystems operational.", "success");
        unlockSection('about');
        closeToolbar();
    });

    // Power Tool (Reset)
    settingsBtn.addEventListener('click', () => {
        logToTerminal("> SYSTEM REBOOT INITIATED...", "error");
        setTimeout(() => location.reload(), 1500);
    });

    // Sound Toggle (Creative Placeholder)
    let soundEnabled = true;
    soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        logToTerminal(`> Audio output: ${soundEnabled ? 'ENABLED' : 'MUTED'}`, "info");
        closeToolbar();
    });
}

function applyUIMode(mode) {
    document.body.classList.remove('normal-mode', 'dev-mode');
    document.body.classList.add(`${mode}-mode`);

    const modeBtn = document.getElementById('modeToggle');
    const modeIcon = modeBtn ? modeBtn.querySelector('.mode-icon') : null;
    const modeLabel = modeBtn ? modeBtn.querySelector('.tool-label') : null;
    const cliBar = document.querySelector('.cli-bar');

    if (mode === 'normal') {
        if (modeIcon) modeIcon.innerHTML = '<i class="fi fi-rr-magic-wand"></i>';
        if (modeLabel) modeLabel.textContent = 'Normal Mode';
        if (cliBar) cliBar.classList.remove('visible');
    } else {
        if (modeIcon) modeIcon.innerHTML = '<i class="fi fi-rr-terminal"></i>';
        if (modeLabel) modeLabel.textContent = 'Dev Mode';
        if (cliBar) cliBar.classList.add('visible');
    }
}

function updateThemeIcon(isLight) {
    const themeBtn = document.getElementById('themeToggle');
    if (!themeBtn) return;
    const icon = themeBtn.querySelector('.theme-icon');
    if (icon) {
        icon.innerHTML = isLight
            ? '<i class="fi fi-rr-sun"></i>'
            : '<i class="fi fi-rr-moon-stars"></i>';
    }
}

// --- Tour Logic ---
let currentTourStep = 1;
let touchStartX = 0;
let touchEndX = 0;

function handleTourSwipe() {
    const swipeThreshold = 50; // Minimum distance for a swipe
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0 && currentTourStep < 3) {
            // Swipe left - next slide
            goToTourStep(currentTourStep + 1);
        } else if (diff < 0 && currentTourStep > 1) {
            // Swipe right - previous slide
            goToTourStep(currentTourStep - 1);
        }
    }
}

function initTourUI() {
    const nextBtn = document.getElementById('tour-next-btn');

    if (nextBtn) {
        nextBtn.onclick = () => nextTourStep();
    }

    // Make dots clickable
    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.onclick = () => goToTourStep(index + 1);
    });

    const overlay = document.getElementById('tour-overlay');
    if (overlay) {
        // Swipe Detection for Mobile
        overlay.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        overlay.addEventListener('touchend', e => {
            touchEndX = e.changedTouches[0].screenX;
            handleTourSwipe();
        }, { passive: true });
    }
}

function nextTourStep() {
    if (currentTourStep < 3) {
        goToTourStep(currentTourStep + 1);
    } else {
        endTour();
    }
}

function prevTourStep() {
    if (currentTourStep > 1) {
        goToTourStep(currentTourStep - 1);
    }
}

function goToTourStep(step) {
    const slides = document.querySelectorAll('.tour-slide');
    const dots = document.querySelectorAll('.dot');

    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));

    const targetSlide = document.querySelector(`.tour-slide[data-step="${step}"]`);
    if (targetSlide) {
        setTimeout(() => {
            targetSlide.classList.add('active');
            if (dots.length > 0 && dots[step - 1]) {
                dots[step - 1].classList.add('active');
            }
            currentTourStep = step;
        }, 10);

        // Update next button text
        const nextBtn = document.getElementById('tour-next-btn');
        if (nextBtn) {
            nextBtn.textContent = step === 3 ? 'Get Started' : 'Next';
        }

        // Update back button visibility
        const backBtn = document.getElementById('tour-back-btn');
        if (backBtn) {
            if (step === 1) {
                backBtn.classList.remove('visible');
            } else {
                backBtn.classList.add('visible');
            }
        }
    }
}

async function startGuidedTour() {
    const overlay = document.getElementById('tour-overlay');
    if (overlay) {
        document.body.classList.add('tour-open');
        overlay.classList.add('tour-active');
        state.isTourRunning = true;
    }
}

function endTour(skipped = false, targetPage = 'home') {
    const overlay = document.getElementById('tour-overlay');
    if (overlay) {
        overlay.style.opacity = '0';
        setTimeout(() => {
            overlay.classList.remove('tour-active');
            document.body.classList.remove('tour-open');
            state.isTourRunning = false;
            localStorage.setItem('tourSeen', 'true');

            activateMainInterface(state.visitorName || 'Visitor', targetPage);
            logToTerminal(skipped ? "> TOUR SKIPPED. Terminal access active." : "> TOUR COMPLETED. System ready.", "success");
        }, 600);
    }
}

// Alias for compatibility
const endGuidedTour = endTour;


function initSidebarDrag() {
    const sidebar = document.querySelector('.sidebar-nav');
    if (!sidebar) return;

    let isSidebarDragging = false;
    let dragOffset = { x: 0, y: 0 };
    let longPressTimer;
    let currentSnap = null;

    // Load initial position
    const savedPos = localStorage.getItem('sidebarPosition') || 'pos-left';
    sidebar.classList.add(savedPos);

    const startDrag = (e) => {
        // Only trigger on large screens (>768px)
        if (window.innerWidth <= 768) return;

        // Only trigger if clicking the sidebar itself, not buttons or toolbar
        if (e.target.closest('.nav-item-dock') || e.target.closest('.sidebar-toolbar')) return;

        sidebar.classList.add('preparing');

        longPressTimer = setTimeout(() => {
            isSidebarDragging = true;
            sidebar.classList.remove('preparing');
            sidebar.classList.add('dragging');

            const rect = sidebar.getBoundingClientRect();
            const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
            const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);

            dragOffset.x = clientX - rect.left;
            dragOffset.y = clientY - rect.top;

            // Show snap zones
            createSnapZones();
        }, 500);
    };

    const doDrag = (e) => {
        if (!isSidebarDragging) return;
        e.preventDefault();

        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);

        // Collision Check with Edge Zones (determines if we snap)
        updateSnapFeedback(clientX, clientY);

        if (currentSnap) {
            // Magnetic Snapping: If we are snapping, let CSS handle the position via classes
            // But we keep the element tracked internally
            sidebar.classList.add('previewing');
            // Remove manual offsets to let CSS snap-classes take over
            sidebar.style.left = '';
            sidebar.style.top = '';
            sidebar.style.right = '';
            sidebar.style.bottom = '';
        } else {
            // Free dragging logic
            sidebar.classList.remove('previewing');
            sidebar.style.position = 'fixed';
            sidebar.style.left = `${clientX - dragOffset.x}px`;
            sidebar.style.top = `${clientY - dragOffset.y}px`;
            sidebar.style.right = 'auto';
            sidebar.style.bottom = 'auto';
            sidebar.style.transform = 'none';
        }
    };

    const endDrag = () => {
        clearTimeout(longPressTimer);
        sidebar.classList.remove('preparing');
        if (!isSidebarDragging) return;

        isSidebarDragging = false;
        sidebar.classList.remove('dragging');

        if (currentSnap) {
            applySidebarPosition(currentSnap);
        } else {
            // Restore last valid or default position
            const lastPos = localStorage.getItem('sidebarPosition') || 'pos-left';
            applySidebarPosition(lastPos);
        }

        removeSnapZones();
    };

    function createSnapZones() {
        const zones = [
            { id: 'left', class: 'snap-left' },
            { id: 'right', class: 'snap-right' },
            { id: 'bottom', class: 'snap-bottom' }
        ];

        zones.forEach(z => {
            const zoneEl = document.createElement('div');
            zoneEl.className = `edge-snap-zone ${z.class} visible`;
            zoneEl.id = `snap-${z.id}`;
            document.body.appendChild(zoneEl);
        });
    }

    function updateSnapFeedback(x, y) {
        const zones = ['left', 'right', 'bottom'];
        let activeZone = null;

        zones.forEach(id => {
            const el = document.getElementById(`snap-${id}`);
            if (!el) return;
            const rect = el.getBoundingClientRect();

            if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
                el.classList.add('active');
                activeZone = `pos-${id}`;
            } else {
                el.classList.remove('active');
            }
        });

        if (activeZone !== currentSnap) {
            // New snap zone detected vs old one
            sidebar.classList.remove('preview-pos-left', 'preview-pos-right', 'preview-pos-bottom');
            if (activeZone) {
                sidebar.classList.add(`preview-${activeZone}`);
            }
            currentSnap = activeZone;
        }
    }

    function applySidebarPosition(pos) {
        sidebar.classList.remove('pos-left', 'pos-right', 'pos-bottom', 'previewing');
        sidebar.classList.remove('preview-pos-left', 'preview-pos-right', 'preview-pos-bottom');
        sidebar.classList.add(pos);
        sidebar.style.left = '';
        sidebar.style.top = '';
        sidebar.style.right = '';
        sidebar.style.bottom = '';
        sidebar.style.transform = '';
        sidebar.style.position = '';

        localStorage.setItem('sidebarPosition', pos);
        logToTerminal(`> Sidebar: Relocated to ${pos.replace('pos-', '').toUpperCase()}. Persistence active.`, "success");
    }

    function removeSnapZones() {
        document.querySelectorAll('.edge-snap-zone').forEach(z => z.remove());
    }

    sidebar.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', doDrag);
    window.addEventListener('mouseup', endDrag);

    sidebar.addEventListener('touchstart', startDrag);
    window.addEventListener('touchmove', doDrag, { passive: false });
    window.addEventListener('touchend', endDrag);
}
