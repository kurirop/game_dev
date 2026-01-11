import { Projectile } from './Projectile.js';

export class Boss {
    constructor(game, x, y, floor) {
        this.game = game;
        this.floor = floor;
        this.x = x;
        this.y = y;
        this.width = 120;
        this.height = 120;
        this.hp = 20 + (floor * 2); // Scale HP with floor
        this.maxHp = this.hp;
        this.markedForDeletion = false;
        this.type = 'boss';

        this.state = 'idle';
        // States: idle, attack_prep, attack_active, charge_prep, charge_active, jump_prep, jump_active, throw_prep, throw_active, cooldown
        this.timer = 0;
        this.vX = 0;
        this.vY = 0;
        this.gravity = 0.5;
        this.facingRight = false;

        this.grounded = false; // Track grounding for jump logic
    }

    update(deltaTime) {
        // Berserk Mode: 50th floor & HP < 50%
        let speedMult = 1.0;
        if (this.floor >= 50 && this.hp < this.maxHp * 0.5) {
            speedMult = 1.2;
        }

        // Face player (unless charging/attacking locked)
        if (this.state === 'idle' || this.state === 'cooldown') {
            if (this.game.player.x < this.x) this.facingRight = false;
            else this.facingRight = true;
        }

        switch (this.state) {
            case 'idle':
                this.timer += 1 * speedMult;
                // Move slowly
                const dx = this.game.player.x - this.x;
                this.vX = dx > 0 ? 1 * speedMult : -1 * speedMult;

                if (this.timer > 60) {
                    this.chooseAttack(dx);
                    this.timer = 0;
                }
                break;

            case 'attack_prep':
                this.vX = 0;
                this.timer += 1 * speedMult;
                if (this.timer > 30) {
                    this.state = 'attack_active';
                    this.timer = 0;
                }
                break;

            case 'attack_active':
                this.performMeleeAttack();
                this.lastMove = 'melee';
                this.state = 'cooldown';
                this.timer = 0;
                break;

            case 'charge_prep':
                this.vX = 0;
                this.timer += 1 * speedMult;
                if (this.timer > 40) { // Charge up time
                    this.state = 'charge_active';
                    this.timer = 0;
                    this.vX = this.facingRight ? 12 * speedMult : -12 * speedMult;
                }
                break;

            case 'charge_active':
                this.timer += 1 * speedMult;
                if (this.timer > 30) { // Dash duration
                    this.state = 'cooldown';
                    this.lastMove = 'charge';
                    this.timer = 0;
                    this.vX = 0;
                } else {
                    // Check collision while dashing
                    this.checkContactDamage();
                }
                break;

            case 'jump_prep':
                this.vX = 0;
                this.timer += 1 * speedMult;
                if (this.timer > 20) {
                    this.state = 'jump_active';
                    this.grounded = false;
                    this.vY = -15 * speedMult;
                    this.vX = (this.game.player.x - this.x > 0 ? 5 : -5) * speedMult;
                }
                break;

            case 'jump_active':
                // Falling handled by physics
                if (this.grounded) {
                    this.performMeleeAttack(); // Land smash
                    this.state = 'cooldown';
                    this.lastMove = 'jump';
                    this.vX = 0;
                    this.timer = 0;
                } else {
                    this.checkContactDamage();
                }
                break;

            case 'throw_prep':
                this.vX = 0;
                this.timer += 1 * speedMult;
                if (this.timer > 40) {
                    this.state = 'throw_active';
                    this.timer = 0;
                }
                break;

            case 'throw_active':
                this.spawnProjectile();
                this.state = 'cooldown';
                this.lastMove = 'throw';
                this.timer = 0;
                break;

            case 'cooldown':
                this.vX = 0;
                this.timer += 1 * speedMult;
                if (this.timer > 80) { // Cooldown duration
                    this.state = 'idle';
                    this.timer = 0;
                }
                break;
        }

        // Physics
        this.vY += this.gravity;
        this.x += this.vX;
        this.y += this.vY;

        this.grounded = false;
        this.game.level.checkCollision(this);

        // Horizontal boundaries for arena (optional, but good for bosses)
        if (this.x < 0) { this.x = 0; if (this.state === 'charge_active') this.state = 'cooldown'; }
        if (this.x > this.game.width - this.width) { this.x = this.game.width - this.width; if (this.state === 'charge_active') this.state = 'cooldown'; }
    }

    chooseAttack(dx) {
        const moves = ['attack']; // Always have basic attack
        const distance = Math.abs(dx);

        if (this.floor >= 20) {
            moves.push('charge');
        }
        if (this.floor >= 30) {
            moves.push('jump');
        }
        if (this.floor >= 40) {
            moves.push('throw');
        }

        // Basic AI Weighting
        let choice = moves[Math.floor(Math.random() * moves.length)];

        // Override based on distance
        if (distance > 300) {
            if (moves.includes('throw') && Math.random() < 0.6) choice = 'throw';
            else if (moves.includes('jump') && Math.random() < 0.5) choice = 'jump';
            else if (moves.includes('charge') && Math.random() < 0.4) choice = 'charge';
        } else if (distance < 150) {
            if (Math.random() < 0.7) choice = 'attack';
        }

        this.state = choice + '_prep';
        this.timer = 0;
    }

    performMeleeAttack() {
        const attackBox = {
            x: this.x + (this.facingRight ? 50 : -150),
            y: this.y,
            w: 200,
            h: 120
        };

        const p = this.game.player;
        if (
            p.x < attackBox.x + attackBox.w &&
            p.x + p.width > attackBox.x &&
            p.y < attackBox.y + attackBox.h &&
            p.y + p.height > attackBox.y
        ) {
            // Hit logic
            if (!p.invulnerable) {
                p.takeDamage(25); // Heavy damage
                p.vx = this.facingRight ? 15 : -15;
                p.vy = -10;
            }
        }
    }

    checkContactDamage() {
        const p = this.game.player;
        if (this.game.checkCollision(this, p)) {
            if (!p.invulnerable) {
                p.takeDamage(15);
                p.vx = this.facingRight ? 10 : -10;
                p.vy = -5;
            }
        }
    }

    spawnProjectile() {
        const vx = this.facingRight ? 8 : -8;
        const vy = 0; // Straight horizontal shot
        // Assuming Game has addProjectile method or direct array access. Using direct access as setup in Game.js
        this.game.projectiles.push(new Projectile(this.game, this.x + this.width / 2, this.y + this.height / 2, vx, vy, true));
    }

    draw(ctx) {
        const sprite = this.game.assets.boss;
        if (sprite) {
            ctx.save();
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            if (!this.facingRight) ctx.scale(-1, 1);

            // Visual Indication based on state
            if (this.state === 'attack_prep') ctx.filter = 'brightness(150%) sepia(100%)'; // Warning tint
            if (this.state === 'charge_prep') ctx.filter = 'hue-rotate(90deg)'; // Green/Blue tint?
            if (this.state === 'jump_prep') ctx.scale(1.1, 0.9); // Squash
            if (this.state === 'throw_prep') ctx.filter = 'invert(100%)';

            ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, -this.width / 2, -this.height / 2, this.width, this.height);

            // Visual Hitbox for Melee Attack (displayed briefly during cooldown start)
            if (this.state === 'cooldown' && this.timer < 10 && this.lastMove === 'melee') {
                ctx.filter = 'none';
                ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';

                ctx.fillRect(-10, -60, 200, 120);
            }

            ctx.filter = 'none';
            ctx.restore();
        } else {
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }

        // HP Bar
        ctx.fillStyle = 'black';
        ctx.fillRect(this.x, this.y - 20, this.width, 10);
        ctx.fillStyle = 'red';
        const hpPct = Math.max(0, this.hp / this.maxHp);
        ctx.fillRect(this.x, this.y - 20, this.width * hpPct, 10);

        // Debug Text
        // ctx.fillStyle = 'white';
        // ctx.fillText(this.state, this.x, this.y - 30);
    }

    takeDamage(damage) {
        this.hp -= damage;
        this.game.addEffect(this.x + this.width / 2 + (Math.random() * 40 - 20), this.y + this.height / 2 + (Math.random() * 40 - 20));
        this.game.addEffect(this.x + this.width / 2, this.y, 'text', damage, 'white');
        // Deletion handles by Game.js
    }
}
