export class Player {
    constructor(game) {
        this.game = game;
        this.x = 400;
        this.y = 500;
        this.width = 40;
        this.height = 40;
        this.vx = 0;
        this.vy = 0;
        this.speed = 7; // Increased speed
        this.jumpPower = -15; // Slightly higher jump
        this.gravity = 0.6;
        this.grounded = false;
        this.facingRight = true;
        this.isAttacking = false;
        this.attackTimer = 0;

        // Stats
        this.maxHp = 100;
        this.hp = this.maxHp;
        this.invulnerable = false;
        this.invulnerableTimer = 0;
        this.potions = 0;
    }

    update(input, deltaTime, level) {
        // Controls
        if (input.isDown('ArrowRight')) {
            this.vx = this.speed;
            this.facingRight = true;
        } else if (input.isDown('ArrowLeft')) {
            this.vx = -this.speed;
            this.facingRight = false;
        } else {
            this.vx = 0;
        }

        if ((input.isDown('c') || input.isDown('C')) && this.grounded) {
            this.vy = this.jumpPower;
            this.grounded = false;
        }

        if ((input.isDown('x') || input.isDown('X')) && !this.isAttacking) {
            this.isAttacking = true;
            this.attackTimer = 15;
            // console.log('Attack!');
        }

        if (this.isAttacking) {
            this.attackTimer--;
            if (this.attackTimer <= 0) this.isAttacking = false;
        }

        // Potion Logic
        if ((input.isDown('v') || input.isDown('V')) && this.potions > 0 && this.hp < this.maxHp) {
            if (!this.potionCooldown) {
                this.potions--;
                this.hp = Math.min(this.maxHp, this.hp + 50);
                this.potionCooldown = 30; // Half second cooldown
                this.game.addEffect(this.x + this.width / 2, this.y, 'text', '+50', '#44ff44');
            }
        }
        if (this.potionCooldown > 0) this.potionCooldown--;

        // Apply Gravity
        this.vy += this.gravity;

        // Apply Velocity
        this.x += this.vx;
        this.y += this.vy;

        // Floor Collision (Level)
        this.grounded = false;
        if (level) {
            level.checkCollision(this);
        }

        // Screen boundaries (Horizontal)
        if (this.x < 0) this.x = 0;
        if (this.x > this.game.width - this.width) this.x = this.game.width - this.width;

        // Fall off protection
        if (this.y > 1000) { // If fallen way below start
            this.takeDamage(10); // Damage from falling
            this.y = 500;
            this.vy = 0;
            this.x = 400;
        }

        // Update Invulnerability
        if (this.invulnerable) {
            this.invulnerableTimer--;
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
            }
        }
    }

    takeDamage(amount) {
        if (this.invulnerable) return;
        this.game.addEffect(this.x + this.width / 2, this.y, 'text', amount, '#ff4444');

        this.hp -= amount;
        if (this.hp < 0) this.hp = 0;

        this.invulnerable = true;
        this.invulnerableTimer = 60; // 1 second @ 60fps

        // Knockback (handled by game usually, but visual flash handled here)
    }

    draw(ctx) {
        const sprite = this.game.assets.player;
        if (sprite) {
            ctx.save();
            const cx = this.x + this.width / 2;
            const cy = this.y + this.height / 2;
            ctx.translate(cx, cy);
            if (!this.facingRight) ctx.scale(-1, 1);

            // Visual blink if invulnerable
            if (this.invulnerable) {
                ctx.globalAlpha = 0.5;
            }

            // Draw player
            // Source: assume full image is sprite
            ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, -this.width / 2, -this.height / 2, this.width, this.height);

            // Attack Effect
            if (this.isAttacking) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                // Simple slash effect area
                ctx.beginPath();
                ctx.arc(25, 0, 35, -Math.PI / 3, Math.PI / 3);
                ctx.arc(25, 0, 35, -Math.PI / 3, Math.PI / 3);
                ctx.fill();
            }
            ctx.globalAlpha = 1.0;
            ctx.restore();
        } else {
            ctx.fillStyle = this.isAttacking ? 'yellow' : 'cyan';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}
