export class Item {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 24;
        this.markedForDeletion = false;

        this.vy = 0;
        this.gravity = 0.5;
        this.bounce = -5;
        this.onGround = false;
    }

    update() {
        // Physics
        this.vy += this.gravity;
        this.y += this.vy;

        // Collision with platforms
        this.onGround = false;
        // Simple logic: if hits platform, stop.
        // Re-use level.checkCollision style logic?
        // Or access game.level.platforms
        const platforms = this.game.level.platforms;
        for (const p of platforms) {
            // Check only if falling
            if (this.vy > 0) {
                if (this.x + this.width > p.x && this.x < p.x + p.w) {
                    // Check vertical
                    if (this.y + this.height > p.y && this.y + this.height < p.y + p.h + this.vy) {
                        this.y = p.y - this.height;
                        this.vy = 0;
                        this.onGround = true;
                    }
                }
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#44ff44'; // Green potion
        // Draw bottle shape
        ctx.beginPath();
        ctx.moveTo(this.x + 8, this.y);
        ctx.lineTo(this.x + 16, this.y);
        ctx.lineTo(this.x + 16, this.y + 8);
        ctx.lineTo(this.x + 24, this.y + 16);
        ctx.lineTo(this.x + 24, this.y + 24);
        ctx.lineTo(this.x, this.y + 24);
        ctx.lineTo(this.x, this.y + 16);
        ctx.lineTo(this.x + 8, this.y + 8);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.fillRect(this.x + 10, this.y + 12, 4, 4); // Shine
    }
}
