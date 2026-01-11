import { Player } from './Player.js';
import { InputHandler } from './Input.js';
import { Level } from './Level.js';
import { Enemy } from './Enemy.js';
import { Boss } from './Boss.js';
import { Effect } from './Effect.js';
import { Projectile } from './Projectile.js';
import { Item } from './Item.js';

export class Game {
    constructor(width, height, assets) {
        this.width = width;
        this.height = height;
        this.assets = assets;
        this.input = new InputHandler();

        this.enemies = [];
        this.projectiles = [];
        this.effects = [];
        this.items = []; // Add items array
        this.cameraY = 0;

        // Init level which spawns enemies, so do this last in constructor or careful with order
        this.level = new Level(this);
        this.player = new Player(this);

        this.gameOver = false;
        this.gameClear = false;
        this.bossesDefeated = 0;
    }

    spawnEnemy(type, x, y, floor) {
        if (type === 'boss') {
            this.enemies.push(new Boss(this, x, y, floor));
        } else {
            this.enemies.push(new Enemy(this, x, y));
        }
    }

    addEffect(x, y, type = 'hit', value = null, color = 'white') {
        this.effects.push(new Effect(this, x, y, type, value, color));
    }

    update(deltaTime) {
        if (this.gameOver) {
            if (this.input.isDown('Enter')) {
                location.reload();
            }
            return;
        }

        if (this.gameClear) {
            if (this.input.isDown('Enter')) {
                location.reload();
            }
            return;
        }

        this.player.update(this.input, deltaTime, this.level);

        // Game Over Check
        if (this.player.hp <= 0) {
            this.gameOver = true;
        }

        // 1. Update Enemies (Physics, Logic, Damage Calculation)
        this.enemies.forEach(e => {
            e.update(deltaTime);

            // Check Collision with Player (Damage to Player)
            if (this.checkCollision(this.player, e)) {
                if (!this.player.invulnerable) {
                    this.player.takeDamage(20);
                    // Knockback
                    if (this.player.x < e.x) this.player.x -= 30;
                    else this.player.x += 30;
                    this.player.vy = -10;
                }
            }

            // Check Collision with Player Attack (Damage to Enemy)
            if (this.player.isAttacking) {
                const attackBox = {
                    x: this.player.facingRight ? this.player.x + this.player.width / 2 : this.player.x - 40,
                    y: this.player.y,
                    w: 60,
                    h: 40
                };

                if (
                    e.x < attackBox.x + attackBox.w &&
                    e.x + e.width > attackBox.x &&
                    e.y < attackBox.y + attackBox.h &&
                    e.y + e.height > attackBox.y
                ) {
                    e.takeDamage(1);
                }
            }
        });

        // 2. Process Deaths (Unlock Logic & Drops)
        this.enemies.forEach(e => {
            if (e.hp <= 0 && !e.markedForDeletion) {
                e.markedForDeletion = true;

                if (e.type === 'boss') {
                    this.bossesDefeated++;
                    console.log(`Boss defeated! Floor: ${e.floor}, Count: ${this.bossesDefeated}`);

                    if (e.floor >= 50) {
                        this.gameClear = true;
                    } else if (e.floor >= this.level.maxUnlockedFloor) {
                        this.level.unlockNextTier();
                    }
                } else if (Math.random() < 0.1) {
                    // Slime/Normal enemy drop
                    this.items.push(new Item(this, e.x, e.y));
                }
            }
        });

        // 3. Remove Dead Enemies
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);

        // Update Projectiles
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
        this.projectiles.forEach(p => p.update());

        // Update Items
        this.items = this.items.filter(i => !i.markedForDeletion);
        this.items.forEach(i => {
            i.update();
            if (this.checkCollision(this.player, i)) {
                i.markedForDeletion = true;
                this.player.potions++;
                this.addEffect(i.x, i.y, 'text', '+POTION', '#44ff44');
            }
        });

        // Update Effects
        this.effects = this.effects.filter(e => !e.markedForDeletion);
        this.effects.forEach(e => e.update());

        // Camera Follow
        const targetCamY = this.player.y - this.height * 0.6;
        this.cameraY += (targetCamY - this.cameraY) * 0.1;
        if (this.cameraY > 0) this.cameraY = 0;
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.width, this.height);

        ctx.save();
        ctx.translate(0, -this.cameraY);

        ctx.fillStyle = '#222';
        ctx.fillRect(0, this.cameraY, this.width, this.height);

        this.level.draw(ctx);

        this.items.forEach(i => i.draw(ctx));
        this.enemies.forEach(e => e.draw(ctx));
        this.player.draw(ctx);
        this.projectiles.forEach(p => p.draw(ctx));
        this.effects.forEach(e => e.draw(ctx));

        ctx.restore();

        // UI
        const altitude = 550 - this.player.y;
        const floor = Math.max(1, Math.floor(altitude / 90) + 1);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px sans-serif';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 4;
        ctx.fillText(`Floor: ${floor} / 50`, 20, 40);

        // HP Display
        ctx.fillStyle = this.player.hp < 30 ? '#ff4444' : 'white';
        ctx.fillText(`HP: ${this.player.hp} / ${this.player.maxHp}`, 20, 80);

        // Potions Display
        ctx.fillStyle = '#44ff44';
        ctx.fillText(`POTIONS: ${this.player.potions}`, 20, 120);

        ctx.fillStyle = 'white';
        ctx.fillText(`BOSSES DEFEATED: ${this.bossesDefeated}`, 20, 160);

        if (this.gameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, this.width, this.height);

            ctx.fillStyle = '#ff4444';
            ctx.font = 'bold 60px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', this.width / 2, this.height / 2);

            ctx.fillStyle = 'white';
            ctx.font = '24px sans-serif';
            ctx.fillText('Press Enter to Restart', this.width / 2, this.height / 2 + 60);
            ctx.textAlign = 'left';
        }

        if (this.gameClear) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.fillRect(0, 0, this.width, this.height);

            ctx.fillStyle = 'gold';
            ctx.font = 'bold 60px sans-serif';
            ctx.shadowColor = 'orange';
            ctx.shadowBlur = 10;
            ctx.textAlign = 'center';
            ctx.fillText('GAME CLEAR!', this.width / 2, this.height / 2);

            ctx.fillStyle = 'black';
            ctx.font = 'bold 24px sans-serif';
            ctx.shadowBlur = 0;
            ctx.fillText('Congratulations!', this.width / 2, this.height / 2 + 50);
            ctx.fillText('Press Enter to Restart', this.width / 2, this.height / 2 + 100);
            ctx.textAlign = 'left';
        }
    }
}
