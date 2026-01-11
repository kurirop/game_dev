export class Enemy {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.vX = 2; // Patrol speed
        this.vY = 0;
        this.gravity = 0.5;
        this.markedForDeletion = false;
        this.hp = 1; // 1 Hit die
        this.type = 'slime';

        // Simple Patrol logic
        this.patrolRange = 100;
        this.startX = x;
        this.facingRight = true;
    }

    update(deltaTime) {
        // Patrol
        if (this.x > this.startX + this.patrolRange) this.vX = -2;
        if (this.x < this.startX - this.patrolRange) this.vX = 2;

        this.x += this.vX;
        this.y += this.vY;
        this.vY += this.gravity;

        this.facingRight = this.vX > 0;

        // Platform collision handled by game or simple floor check
        // For simplicity, enemies just float or stick to platforms if complex
        // Here we just assume they are placed ON platforms and don't fall off for now
        // or check collision with level similar to player.
        // Let's reuse Level collision logic if possible or keep it simple.

        this.game.level.checkCollision(this);
    }

    draw(ctx) {
        const sprite = this.game.assets.slime;
        if (sprite) {
            ctx.save();
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            if (!this.facingRight) ctx.scale(-1, 1);

            ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, -this.width / 2, -this.height / 2, this.width, this.height);
            ctx.restore();
        } else {
            ctx.fillStyle = 'green';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }

    takeDamage(damage) {
        this.hp -= damage;
        // Effect
        this.game.addEffect(this.x + this.width / 2, this.y + this.height / 2);
        this.game.addEffect(this.x + this.width / 2, this.y, 'text', damage, 'white');

        // Deletion handled by Game.js
    }
}
