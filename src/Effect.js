export class Effect {
    constructor(game, x, y, type = 'hit', value = null, color = 'white') {
        this.game = game;
        this.x = x;
        this.y = y;
        this.type = type;
        this.value = value;
        this.color = color;

        this.markedForDeletion = false;

        // Hit Effect Props
        this.frame = 0;
        this.maxFrame = 10;

        // Common Timer
        this.timer = 0;

        // Text Effect Props
        this.vy = -2;
        this.alpha = 1;
    }

    update() {
        if (this.type === 'hit') {
            this.timer++;
            if (this.timer % 3 === 0) {
                this.frame++;
            }
            if (this.frame > this.maxFrame) this.markedForDeletion = true;
        } else if (this.type === 'text') {
            this.y += this.vy;
            this.alpha -= 0.03;
            if (this.alpha <= 0) this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        if (this.type === 'hit') {
            const sprite = this.game.assets.effect_hit;
            if (sprite) {
                ctx.globalAlpha = 1 - (this.frame / this.maxFrame);
                ctx.drawImage(sprite, this.x - 16, this.y - 16, 32, 32);
                ctx.globalAlpha = 1;
            } else {
                ctx.fillStyle = 'orange';
                ctx.fillRect(this.x, this.y, 10, 10);
            }
        } else if (this.type === 'text') {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.alpha);
            ctx.fillStyle = this.color;
            ctx.font = 'bold 24px monospace';
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 3;
            ctx.strokeText(this.value, this.x, this.y);
            ctx.fillText(this.value, this.x, this.y);
            ctx.restore();
        }
    }
}
