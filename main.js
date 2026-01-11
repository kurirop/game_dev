import './style.css';
import { Game } from './src/Game.js';
import { loadImage } from './src/Loader.js';

window.addEventListener('load', async () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width = 800;
    canvas.height = 600;

    const assets = {};
    try {
        console.log('Loading assets...');
        assets.player = await loadImage('/assets/player.png');
        assets.tiles = await loadImage('/assets/tiles.png');
        assets.slime = await loadImage('/assets/slime.png');
        assets.boss = await loadImage('/assets/boss.png');
        assets.effect_hit = await loadImage('/assets/effect_hit.png');
        console.log('Assets loaded!');
    } catch (e) {
        console.error('Failed to load assets:', e);
    }

    const game = new Game(canvas.width, canvas.height, assets);

    let lastTime = 0;
    function animate(timestamp) {
        const deltaTime = timestamp - lastTime;
        lastTime = timestamp;

        game.update(deltaTime);
        game.draw(ctx);

        requestAnimationFrame(animate);
    }

    animate(0);
});
