// Custom Cursor Logic - Sparkle Effect Only
document.addEventListener('DOMContentLoaded', () => {
    // Custom cursor movement removed. Default cursor active.

    // Background Glow Effect
    const glow = document.createElement('div');
    glow.classList.add('mouse-glow');
    document.body.appendChild(glow);

    // Track mouse movement
    document.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;

        // Update glow position (centered on cursor)
        glow.style.background = `radial-gradient(600px circle at ${clientX}px ${clientY}px, rgba(81, 43, 212, 0.15), transparent 40%)`;
    });

    // Sparkle Effect on Click
    document.addEventListener('click', (e) => {
        createSparkles(e.clientX, e.clientY);
    });

    function createSparkles(x, y) {
        const sparkleCount = 8;
        for (let i = 0; i < sparkleCount; i++) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            document.body.appendChild(sparkle);

            // Random direction
            const angle = Math.random() * Math.PI * 2;
            const velocity = 30 + Math.random() * 50; // Distance to travel
            const tx = Math.cos(angle) * velocity + 'px';
            const ty = Math.sin(angle) * velocity + 'px';

            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;
            sparkle.style.setProperty('--tx', tx);
            sparkle.style.setProperty('--ty', ty);

            // Random color variation (optional, keep to theme for now)
            sparkle.style.backgroundColor = Math.random() > 0.5 ? 'var(--primary)' : 'var(--accent)';

            // Cleanup
            sparkle.addEventListener('animationend', () => {
                sparkle.remove();
            });
        }
    }
});
