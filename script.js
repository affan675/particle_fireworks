/**
         * Particle Fireworks - Logic & Animation
         * No external libraries. Pure HTML5 Canvas rendering.
         */

        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no transparency on the root element
        let width, height;

        // Interaction state
        let isDragging = false;
        let mouseX = -1000;
        let mouseY = -1000;

        // Particle storage
        const particles = [];

        // Base palettes (Hue values)
        const PALETTES = [
            [310, 340], // Magentas to Pinks
            [180, 220], // Cyans to Blues
            [20, 50],   // Oranges to Golds
            [260, 290], // Deep Purples
            [140, 170]  // Electric Greens
        ];

        // Handle Window Resize
        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            // Fill initial background
            ctx.fillStyle = '#030308';
            ctx.fillRect(0, 0, width, height);
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        /**
         * Particle Class
         * Handles individual physics, lifespan, and rendering of a spark.
         */
        class Particle {
            constructor(x, y, isMassive = false, isSparkler = false, forcePalette = null) {
                this.x = x;
                this.y = y;

                // Creative Freedom: Varied personalities.
                // Massive blooms have slower, farther reaching particles.
                // Sparklers are chaotic and quick.
                
                const angle = Math.random() * Math.PI * 2;
                
                // Determine speed based on type
                let speed;
                if (isMassive) speed = Math.random() * 8 + 2;
                else if (isSparkler) speed = Math.random() * 6 + 1;
                else speed = Math.random() * 12 + 1;

                // Turbulence/Velocity
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;

                // Physics traits
                this.friction = isMassive ? 0.97 : (Math.random() * 0.04 + 0.94); 
                this.gravity = isSparkler ? 0.2 : (Math.random() * 0.15 + 0.05); // Some are heavier, some lighter

                // Size
                this.radius = isMassive ? Math.random() * 3 + 1.5 : Math.random() * 2.5 + 0.5;
                this.initialRadius = this.radius;

                // Lifespan
                this.life = 1;
                this.decay = isMassive ? (Math.random() * 0.005 + 0.005) : (Math.random() * 0.015 + 0.01);

                // Color mapping
                // Pick a palette for the cluster, or random if chaotic
                const palette = forcePalette || PALETTES[Math.floor(Math.random() * PALETTES.length)];
                this.baseHue = Math.random() * (palette[1] - palette[0]) + palette[0];
                
                // Pure white core occasionally
                this.isCoreSpark = Math.random() < 0.1; 
            }

            update() {
                // Apply physics
                this.vx *= this.friction;
                this.vy *= this.friction;
                this.vy += this.gravity; // Pull down
                
                // Slight air resistance / turbulence (Creative freedom)
                this.vx += (Math.random() - 0.5) * 0.2; 

                this.x += this.vx;
                this.y += this.vy;

                // Age the particle
                this.life -= this.decay;

                // Shrink as it dies (cooling metal effect)
                this.radius = Math.max(0.1, this.initialRadius * this.life);
            }

            draw(ctx) {
                if (this.life <= 0) return;

                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

                // Fading & Shifting: 
                // As life goes down, lightness drops (cooling) and hue shifts slightly towards red (lower hue value).
                const currentHue = this.baseHue - ((1 - this.life) * 20); 
                let lightness = this.isCoreSpark ? (this.life * 80 + 20) : (this.life * 50 + 10);
                
                // Electric bright cores
                if (this.isCoreSpark && this.life > 0.8) {
                    ctx.fillStyle = `hsla(${currentHue}, 100%, 95%, ${this.life})`;
                } else {
                    ctx.fillStyle = `hsla(${currentHue}, 100%, ${lightness}%, ${this.life})`;
                }

                ctx.fill();
            }
        }

        /**
         * Explosion Generators
         */
        
        // Standard click burst
        function createExplosion(x, y) {
            const count = Math.random() * 40 + 60; // 60 to 100 particles
            const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
            for (let i = 0; i < count; i++) {
                particles.push(new Particle(x, y, false, false, palette));
            }
        }

        // Massive slow-mo bloom (Right/Double click)
        function createMassiveBloom(x, y) {
            const count = Math.random() * 100 + 150; // 150 to 250 particles
            const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
            
            // Generate standard massive particles
            for (let i = 0; i < count; i++) {
                particles.push(new Particle(x, y, true, false, palette));
            }
            
            // Add a secondary core color for depth
            const secondaryPalette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
            for (let i = 0; i < count / 3; i++) {
                particles.push(new Particle(x, y, true, false, secondaryPalette));
            }
        }

        // Sparkler trail (Drag)
        function createSparkler(x, y) {
            // Emits fewer particles but rapidly
            const count = Math.random() * 2 + 2; 
            for (let i = 0; i < count; i++) {
                // Randomize palette for the sparkler for a chaotic rainbow/sparkler feel
                particles.push(new Particle(x, y, false, true, null));
            }
        }


        /**
         * Event Listeners
         */
        
        canvas.addEventListener('mousedown', (e) => {
            if (e.button === 2) return; // Ignore right click for drag, handled in contextmenu
            isDragging = true;
            mouseX = e.clientX;
            mouseY = e.clientY;
            createExplosion(mouseX, mouseY);
        });

        canvas.addEventListener('mousemove', (e) => {
            if (isDragging) {
                mouseX = e.clientX;
                mouseY = e.clientY;
                createSparkler(mouseX, mouseY);
            }
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Massive Bloom Triggers
        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault(); // Stop right-click menu
            createMassiveBloom(e.clientX, e.clientY);
        });

        canvas.addEventListener('dblclick', (e) => {
            createMassiveBloom(e.clientX, e.clientY);
        });

        // Touch Support for Mobile
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            isDragging = true;
            mouseX = e.touches[0].clientX;
            mouseY = e.touches[0].clientY;
            
            // Check for double tap
            const now = new Date().getTime();
            const timeSinceLastTap = now - (canvas.lastTap || 0);
            if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
                createMassiveBloom(mouseX, mouseY);
            } else {
                createExplosion(mouseX, mouseY);
            }
            canvas.lastTap = now;
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (isDragging) {
                mouseX = e.touches[0].clientX;
                mouseY = e.touches[0].clientY;
                createSparkler(mouseX, mouseY);
            }
        }, { passive: false });

        window.addEventListener('touchend', () => {
            isDragging = false;
        });


        /**
         * Animation Loop
         */
        function animate() {
            requestAnimationFrame(animate);

            // The Afterglow: 
            // Instead of clearing the canvas, we draw a semi-transparent dark rectangle.
            // This stacks up layers of ghost light.
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = 'rgba(3, 3, 8, 0.2)'; // 0.2 determines the trail length (lower = longer tails)
            ctx.fillRect(0, 0, width, height);

            // Set composite operation to lighter so overlapping particles glow violently
            ctx.globalCompositeOperation = 'lighter';

            // Iterate backwards to safely remove dead particles
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.update();
                
                if (p.life <= 0) {
                    particles.splice(i, 1);
                } else {
                    p.draw(ctx);
                }
            }
        }

        // Ignite the loop
        animate();