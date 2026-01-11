export class Level {
    constructor(game) {
        this.game = game;
        this.platforms = [];
        this.maxUnlockedFloor = 10;
        this.spawnQueue = [];
        this.generate();
        this.spawnTierEnemies(0, 10);
    }

    unlockNextTier() {
        const oldMax = this.maxUnlockedFloor;
        this.maxUnlockedFloor += 10;
        this.spawnTierEnemies(oldMax + 1, this.maxUnlockedFloor);
    }

    spawnTierEnemies(minFloor, maxFloor) {
        const toSpawn = this.spawnQueue.filter(e => e.floor >= minFloor && e.floor <= maxFloor);
        toSpawn.forEach(data => {
            this.game.spawnEnemy(data.type, data.x, data.y, data.floor);
        });
        this.spawnQueue = this.spawnQueue.filter(e => e.floor < minFloor || e.floor > maxFloor);
    }

    generate() {
        // Ground (Base)
        this.platforms.push({ x: -200, y: 550, w: 1200, h: 50 });

        let y = 450;
        const floorHeight = 90; // Reduced height for better reachability

        for (let i = 1; i <= 200; i++) { // Generate enough platforms
            // Check if Boss Floor (Every 10 floors)
            if (i % 10 === 0) {
                // Boss Arena
                const arenaY = 550 - (i * floorHeight);
                const arenaW = 800;
                const arenaX = 0;

                this.platforms.push({ x: arenaX, y: arenaY, w: arenaW, h: 40, type: 'boss_floor', floor: i });

                // Queue Boss Spawn
                this.spawnQueue.push({ type: 'boss', x: 350, y: arenaY - 150, floor: i });

                y = arenaY - 150; // Next platform higher up
            } else {
                // Normal platforms
                const currentY = 550 - (i * floorHeight);
                // Ensure playable path: Generate 2-3 platforms per level
                const count = 2 + Math.floor(Math.random() * 2);

                for (let j = 0; j < count; j++) {
                    const w = 120 + Math.random() * 80; // Slightly wider platforms
                    const x = Math.random() * (800 - w);
                    // Use less vertical variance
                    this.platforms.push({ x, y: currentY + (Math.random() * 30 - 15), w, h: 20, floor: i });

                    // Spawn Enemy Chance (Queue)
                    if (Math.random() < 0.2) {
                        this.spawnQueue.push({ type: 'slime', x: x + w / 2, y: currentY - 50, floor: i });
                    }
                }
            }
        }
    }

    checkCollision(entity) {
        const bottom = entity.y + entity.height;
        // Support both vy (Player) and vY (Enemy)
        const vy = entity.vy !== undefined ? entity.vy : entity.vY;

        // If falling (or stationary on ground)
        if (vy >= 0) {
            for (const p of this.platforms) {
                if (p.floor > this.maxUnlockedFloor) continue;

                // Check horizontal overlap
                // Standard AABB check to avoid edge clipping
                if (entity.x + entity.width > p.x && entity.x < p.x + p.w) {
                    // Check vertical overlap
                    // Allow generous threshold for high velocity falling
                    // If moving fast, vy is large, so we check a larger area below.
                    const threshold = Math.max(16, vy + 5);

                    if (bottom >= p.y && bottom <= p.y + threshold) {
                        entity.y = p.y - entity.height;

                        // Stop velocity
                        if (entity.vy !== undefined) entity.vy = 0;
                        if (entity.vY !== undefined) entity.vY = 0;

                        entity.grounded = true;
                        return; // Landed
                    }
                }
            }
        }
    }

    draw(ctx) {
        for (const p of this.platforms) {
            if (p.floor > this.maxUnlockedFloor) continue;

            if (p.type === 'boss_floor') {
                ctx.fillStyle = '#420'; // Darker for boss floor
                ctx.fillRect(p.x, p.y, p.w, p.h);
                // Decoration
                ctx.strokeStyle = 'red';
                ctx.strokeRect(p.x, p.y, p.w, p.h);
            } else if (this.game.assets.tiles) {
                // Tiled drawing with clipping to match physical width
                ctx.save();
                ctx.beginPath();
                ctx.rect(p.x, p.y, p.w, p.h);
                ctx.clip();

                const cols = Math.ceil(p.w / 64);
                // Draw tiles
                for (let k = 0; k < cols; k++) {
                    ctx.drawImage(this.game.assets.tiles, 0, 0, 64, 64, p.x + k * 64, p.y, 64, p.h);
                }
                ctx.restore();
            } else {
                ctx.fillStyle = '#654';
                ctx.fillRect(p.x, p.y, p.w, p.h);
            }
        }
    }
}
