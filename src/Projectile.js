export class Projectile {
    constructor(game, x, y, vx, vy, isEnemy = true) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.width = 20;
        this.height = 20;
        this.isEnemy = isEnemy;
        this.markedForDeletion = false;
        this.timer = 0;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.timer++;

        // Gravity for arc? Or straight? User said "Throw", usually implies arc, but straight is easier.
        // Let's do slight arc.
        // Gravity for straight flight
        // this.vy += 0.2;

        if (this.timer > 200) this.markedForDeletion = true;

        // Ground collision handled? Or just pass through ground? 
        // Simple: removed if off screen or hits player.

        if (this.x < 0 || this.x > this.game.width || this.y > this.game.height) {
            this.markedForDeletion = true;
        }

        if (this.isEnemy) {
            // Hit Player
            if (this.game.checkCollision(this, this.game.player)) {
                if (!this.game.player.invulnerable) {
                    this.game.player.takeDamage(15);
                    this.markedForDeletion = true;
                }
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = 'purple';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 10, 0, Math.PI * 2);
        ctx.fill();
    }
}
