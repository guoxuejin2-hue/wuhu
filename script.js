// 游戏变量
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const fireButton = document.getElementById('fireButton');
const autoFireButton = document.getElementById('autoFireButton');
const victoryScreen = document.getElementById('victoryScreen');
const victoryScore = document.getElementById('victoryScore');
const victoryTotalScore = document.getElementById('victoryTotalScore');
const victoryRestartButton = document.getElementById('victoryRestartButton');
const victoryShopButton = document.getElementById('victoryShopButton');
const startScreen = document.getElementById('startScreen');
const gameContainer = document.getElementById('game-container');
const startButton = document.getElementById('startButton');
const continueButton = document.getElementById('continueButton');
const shopButton = document.getElementById('shopButton');
const shopScreen = document.getElementById('shopScreen');
const closeShopButton = document.getElementById('closeShopButton');
const highScoreElement = document.getElementById('highScore');
const totalScoreElement = document.getElementById('totalScore');
const shopTotalScoreElement = document.getElementById('shopTotalScore');

// 积分系统
let highScore = parseInt(localStorage.getItem('highScore')) || 0;
let totalScore = parseInt(localStorage.getItem('totalScore')) || 0;
let currentGameScore = 0;

// 商店物品和兑换次数（积分提高10倍，消耗也提高10倍）
let shopItems = {
    doubleScore: {
        cost: 1000,
        count: parseInt(localStorage.getItem('doubleScoreCount')) || 0,
        maxCount: 5
    },
    shield: {
        cost: 1500,
        count: parseInt(localStorage.getItem('shieldCount')) || 0,
        maxCount: 3
    },
    doubleBullet: {
        cost: 2000,
        count: parseInt(localStorage.getItem('doubleBulletCount')) || 0,
        maxCount: 3
    }
};

// 开局获得的buff
let startBuffs = {
    doubleScore: false,
    shield: false,
    doubleBullet: false
};

// 音效
const audio = {
    shoot: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3'),
    hit: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-explosion-1699.mp3'),
    buff: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-game-bonus-earned-2058.mp3'),
    gameOver: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-player-losing-or-failing-2042.mp3')
};

// 触摸控制变量
let touchStartX = 0;
let touchStartY = 0;
let touchMoveX = 0;
let touchMoveY = 0;
let isTouching = false;

// 全局敌人子弹数组
let enemyBullets = [];

let gameRunning = false;
let savedGameState = null; // 保存的游戏状态（用于继续游戏）
let autoFire = false; // 自动开火状态
let score = 0;
let player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 100,
    width: 50,
    height: 50,
    speed: 5,
    bullets: [],
    shield: false, // 护盾状态
    shieldHealth: 0, // 护盾生命值（可抵挡的攻击次数）
    doubleBullet: false, // 双子弹状态
    doubleBulletStack: 0, // 双子弹叠加次数
    speedBuffActive: false, // 加速buff激活状态
    doubleScoreActive: false // 双倍积分buff激活状态
};

let enemies = [];
let enemySpeed = 1.6; // 降低速度0.2倍
let enemySpawnRate = 75; // 降低生成速度0.2倍
let frameCount = 0;
let bulletCooldown = 20; // 子弹发射间隔（减少发射速度50%）
let gameSpeed = 1; // 游戏速度倍率
let scaleFactor = 1; // 缩放因子，用于适配不同屏幕大小

// BOSS
let boss = null;
let bossSpawned = false;
let bossHasAppeared = false; // BOSS是否已经出现过（防止重复生成）
let bossHealth = 800; // BOSS血量调整为800（增加200）
let bossAttackPattern = 0; // BOSS攻击模式（0: 3波弹幕，1: 6发矩阵弹幕，2: 单发追踪弹幕，3: 三线弹幕）
let bossAttackTimer = 0; // BOSS攻击计时器
let bossAttackInterval = 120; // BOSS攻击间隔（2秒，更频繁）
let bossAttackPhase = 0; // BOSS攻击阶段

// 追踪子弹
let trackingBullets = [];

// buff掉落物
let buffs = [];
let buffTypes = ['speed', 'fireRate', 'shield', 'doubleBullet'];
let buffSpeed = 1.2; // 降低速度0.2倍
let buffDropRate = 0.2; // 增加buff掉落率
let buffDuration = 10000; // 初始效果持续时间（毫秒，10秒）
let activeBuffs = []; // 活跃的buff效果

// 键盘控制
const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    space: false
};

// 监听键盘事件
window.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp':
            keys.up = true;
            break;
        case 'ArrowDown':
            keys.down = true;
            break;
        case 'ArrowLeft':
            keys.left = true;
            break;
        case 'ArrowRight':
            keys.right = true;
            break;
        case ' ': // 空格键
            keys.space = true;
            break;
    }
});

window.addEventListener('keyup', (e) => {
    switch(e.key) {
        case 'ArrowUp':
            keys.up = false;
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case ' ': // 空格键
            keys.space = false;
            break;
    }
});

// 触摸事件监听器
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    isTouching = true;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isTouching) {
        touchMoveX = e.touches[0].clientX;
        touchMoveY = e.touches[0].clientY;
    }
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    isTouching = false;
});

// 鼠标事件监听器
canvas.addEventListener('mousedown', (e) => {
    isTouching = true;
    const canvasRect = canvas.getBoundingClientRect();
    touchMoveX = e.clientX;
    touchMoveY = e.clientY;
});

// 鼠标移动事件
canvas.addEventListener('mousemove', (e) => {
    if (isTouching) {
        const canvasRect = canvas.getBoundingClientRect();
        touchMoveX = e.clientX;
        touchMoveY = e.clientY;
    }
});

// 鼠标按下事件
canvas.addEventListener('mousedown', (e) => {
    isTouching = true;
    const canvasRect = canvas.getBoundingClientRect();
    touchMoveX = e.clientX;
    touchMoveY = e.clientY;
});

canvas.addEventListener('mouseup', (e) => {
    isTouching = false;
});

// 鼠标离开画布时停止触摸
canvas.addEventListener('mouseleave', (e) => {
    isTouching = false;
});

// 开火按钮点击事件
fireButton.addEventListener('click', () => {
    keys.space = true;
    // 短暂延迟后释放空格键状态，避免连续发射
    setTimeout(() => {
        keys.space = false;
    }, 100);
});

// 自动开火按钮点击事件
autoFireButton.addEventListener('click', () => {
    autoFire = !autoFire;
    autoFireButton.classList.toggle('active');
    
    // 显示提示信息
    if (autoFire) {
        showToast('🔥 自动开火已开启！');
    } else {
        showToast('❄️ 自动开火已关闭');
    }
});

// 显示提示信息
function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 20px 40px;
        border-radius: 10px;
        font-size: 24px;
        font-weight: bold;
        z-index: 1000;
        animation: fadeInOut 2s ease-in-out;
    `;
    document.body.appendChild(toast);
    
    // 2秒后移除提示
    setTimeout(() => {
        document.body.removeChild(toast);
    }, 2000);
}

// 添加淡入淡出动画
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
        20% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
        80% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
    }
`;
document.head.appendChild(style);

// 绘制玩家飞机
function drawPlayer() {
    // 绘制护盾效果
    if (player.shield) {
        const centerX = player.x + player.width / 2;
        const centerY = player.y + player.height / 2;
        const shieldRadius = player.width * 0.7;
        const time = Date.now() / 1000;
        
        // 外层护盾 - 旋转的六边形
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(time * 0.5);
        ctx.strokeStyle = `hsl(${Math.sin(time * 2) * 60 + 120}, 100%, 60%)`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI / 3);
            const x = Math.cos(angle) * shieldRadius * 1.2;
            const y = Math.sin(angle) * shieldRadius * 1.2;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        
        // 中层护盾 - 圆形带发光
        ctx.shadowColor = '#00ff00';
        ctx.shadowBlur = 15;
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(centerX, centerY, shieldRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        // 内层护盾 - 旋转的三角形
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(-time * 0.8);
        ctx.strokeStyle = `hsl(${Math.sin(time * 3) * 60 + 150}, 100%, 70%)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
            const angle = (i * 2 * Math.PI / 3) - Math.PI / 2;
            const x = Math.cos(angle) * shieldRadius * 0.6;
            const y = Math.sin(angle) * shieldRadius * 0.6;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        
        // 护盾粒子效果
        const particleCount = 8;
        for (let i = 0; i < particleCount; i++) {
            const angle = (i * 2 * Math.PI / particleCount) + time * 2;
            const particleRadius = shieldRadius * 0.9 + Math.sin(time * 4 + i) * 3;
            const x = centerX + Math.cos(angle) * particleRadius;
            const y = centerY + Math.sin(angle) * particleRadius;
            
            ctx.fillStyle = `hsla(${Math.sin(time * 2 + i) * 60 + 120}, 100%, 70%, 0.8)`;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 护盾生命值显示 - 更美观
        const healthBarWidth = player.width * 0.8;
        const healthBarHeight = 6;
        const healthBarX = centerX - healthBarWidth / 2;
        const healthBarY = player.y - 20;
        
        // 生命值背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
        
        // 生命值条
        const healthPercent = player.shieldHealth / 2;
        const healthGradient = ctx.createLinearGradient(healthBarX, healthBarY, healthBarX + healthBarWidth, healthBarY);
        healthGradient.addColorStop(0, '#ff0000');
        healthGradient.addColorStop(0.5, '#ffff00');
        healthGradient.addColorStop(1, '#00ff00');
        ctx.fillStyle = healthGradient;
        ctx.fillRect(healthBarX, healthBarY, healthBarWidth * healthPercent, healthBarHeight);
        
        // 生命值边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
        
        // 生命值文字
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`护盾: ${player.shieldHealth}/2`, centerX, healthBarY - 2);
    }
    
    // 绘制双子弹效果
    if (player.doubleBullet) {
        // 绘制双子弹特有效果：环绕的子弹图案（阶梯形态）
        const time = Date.now() / 1000;
        const bulletCount = player.doubleBulletStack + 1;
        
        // 绘制环绕的子弹，实现阶梯形态
        for (let i = 0; i < bulletCount; i++) {
            // 每个子弹的角度和半径不同，形成阶梯效果
            const angle = (i * Math.PI * 2 / bulletCount) + time * 2;
            // 半径随叠加次数递增，形成阶梯
            const radius = player.width * (0.6 + i * 0.15);
            const x = player.x + player.width / 2 + Math.cos(angle) * radius;
            const y = player.y + player.height / 2 + Math.sin(angle) * radius;
            
            // 绘制菱形子弹形状（与发射的子弹一致）
            const gradient = ctx.createLinearGradient(x - 2, y - 5, x + 2, y + 5);
            gradient.addColorStop(0, '#ff00ff');
            gradient.addColorStop(1, '#ff66ff');
            ctx.fillStyle = gradient;
            
            // 绘制菱形
            ctx.beginPath();
            ctx.moveTo(x, y - 5);
            ctx.lineTo(x + 2, y);
            ctx.lineTo(x, y + 5);
            ctx.lineTo(x - 2, y);
            ctx.closePath();
            ctx.fill();
            
            // 添加发光效果
            ctx.shadowColor = '#ff00ff';
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // 绘制子弹旋转效果（箭头指示方向）
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle + Math.PI / 2); // 子弹朝向旋转方向
            ctx.fillStyle = '#ff99ff';
            ctx.beginPath();
            ctx.moveTo(0, -7);
            ctx.lineTo(1.5, -5);
            ctx.lineTo(0, -3);
            ctx.lineTo(-1.5, -5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        
        // 绘制双子弹叠加次数
        ctx.fillStyle = '#ff00ff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`D: ${bulletCount}`, player.x + player.width / 2, player.y - 15);
    }
    
    // 玩家飞机 - 更精致的设计
    
    // 机身底部发光效果
    const gradient = ctx.createRadialGradient(
        player.x + player.width / 2, player.y + player.height * 0.7, 0,
        player.x + player.width / 2, player.y + player.height * 0.7, player.width * 0.6
    );
    gradient.addColorStop(0, 'rgba(0, 255, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 255, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height * 0.7, player.width * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    // 主机身 - 三个三角形并列，中间的长一些
    ctx.fillStyle = '#00ff00';
    
    // 中间的三角形（长一些）
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width / 2 - 15, player.y + player.height);
    ctx.lineTo(player.x + player.width / 2 + 15, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    // 添加机身细节纹理
    ctx.fillStyle = '#00cc00';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y + player.height * 0.2);
    ctx.lineTo(player.x + player.width / 2 - 10, player.y + player.height * 0.7);
    ctx.lineTo(player.x + player.width / 2 + 10, player.y + player.height * 0.7);
    ctx.closePath();
    ctx.fill();
    
    // 左侧三角形
    ctx.fillStyle = '#00dd00';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2 - 15, player.y + player.height * 0.3);
    ctx.lineTo(player.x, player.y + player.height * 0.8);
    ctx.lineTo(player.x + player.width / 2 - 15, player.y + player.height * 0.8);
    ctx.closePath();
    ctx.fill();
    
    // 右侧三角形
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2 + 15, player.y + player.height * 0.3);
    ctx.lineTo(player.x + player.width, player.y + player.height * 0.8);
    ctx.lineTo(player.x + player.width / 2 + 15, player.y + player.height * 0.8);
    ctx.closePath();
    ctx.fill();
    
    // 添加机身装饰线条
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y + player.height * 0.1);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height * 0.9);
    ctx.stroke();
    
    // 尾翼 - 更精致的设计
    ctx.fillStyle = '#00cc00';
    // 上尾翼
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y + player.height * 0.6);
    ctx.lineTo(player.x + player.width / 2 - 20, player.y + player.height * 0.9);
    ctx.lineTo(player.x + player.width / 2 + 20, player.y + player.height * 0.9);
    ctx.closePath();
    ctx.fill();
    
    // 添加尾翼装饰
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y + player.height * 0.7);
    ctx.lineTo(player.x + player.width / 2 - 12, player.y + player.height * 0.9);
    ctx.lineTo(player.x + player.width / 2 + 12, player.y + player.height * 0.9);
    ctx.closePath();
    ctx.fill();
    
    // 侧尾翼
    // 左侧尾翼
    ctx.fillStyle = '#00bb00';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y + player.height * 0.8);
    ctx.lineTo(player.x - 20, player.y + player.height * 0.9);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    // 右侧尾翼
    ctx.beginPath();
    ctx.moveTo(player.x + player.width, player.y + player.height * 0.8);
    ctx.lineTo(player.x + player.width + 20, player.y + player.height * 0.9);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    // 添加侧尾翼装饰
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y + player.height * 0.85);
    ctx.lineTo(player.x - 12, player.y + player.height * 0.92);
    ctx.lineTo(player.x, player.y + player.height * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(player.x + player.width, player.y + player.height * 0.85);
    ctx.lineTo(player.x + player.width + 12, player.y + player.height * 0.92);
    ctx.lineTo(player.x + player.width, player.y + player.height * 0.95);
    ctx.closePath();
    ctx.fill();
    
    // 驾驶舱 - 更精致的设计
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height * 0.3, player.width * 0.15, 0, Math.PI * 2);
    ctx.fill();
    
    // 添加驾驶舱高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2 - 2, player.y + player.height * 0.28, player.width * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // 添加驾驶舱边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height * 0.3, player.width * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    
    // 引擎 - 更精致的设计
    ctx.fillStyle = '#ff6600';
    // 左引擎
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.2, player.y + player.height * 0.8);
    ctx.lineTo(player.x + player.width * 0.2, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.3, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.35, player.y + player.height * 0.8);
    ctx.closePath();
    ctx.fill();
    // 右引擎
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.65, player.y + player.height * 0.8);
    ctx.lineTo(player.x + player.width * 0.6, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.8, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.8, player.y + player.height * 0.8);
    ctx.closePath();
    ctx.fill();
    
    // 添加引擎装饰
    ctx.fillStyle = '#ff9900';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.22, player.y + player.height * 0.82);
    ctx.lineTo(player.x + player.width * 0.22, player.y + player.height * 0.95);
    ctx.lineTo(player.x + player.width * 0.28, player.y + player.height * 0.95);
    ctx.lineTo(player.x + player.width * 0.32, player.y + player.height * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.68, player.y + player.height * 0.82);
    ctx.lineTo(player.x + player.width * 0.62, player.y + player.height * 0.95);
    ctx.lineTo(player.x + player.width * 0.78, player.y + player.height * 0.95);
    ctx.lineTo(player.x + player.width * 0.78, player.y + player.height * 0.82);
    ctx.closePath();
    ctx.fill();
    
    // 引擎火焰 - 更精致的设计
    const time = Date.now() / 100;
    // 根据加速buff调整火焰大小
    const flameScale = player.speedBuffActive ? 1.8 : 1;
    const flameLength = player.speedBuffActive ? 18 : 10;
    const flameCoreLength = player.speedBuffActive ? 12 : 6;
    
    ctx.fillStyle = '#ffcc00';
    // 左火焰
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.25, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.2, player.y + player.height + flameLength + Math.sin(time) * 3 * flameScale);
    ctx.lineTo(player.x + player.width * 0.3, player.y + player.height + flameLength + Math.sin(time + 1) * 3 * flameScale);
    ctx.closePath();
    ctx.fill();
    // 右火焰
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.75, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.7, player.y + player.height + flameLength + Math.sin(time + 0.5) * 3 * flameScale);
    ctx.lineTo(player.x + player.width * 0.8, player.y + player.height + flameLength + Math.sin(time + 1.5) * 3 * flameScale);
    ctx.closePath();
    ctx.fill();
    
    // 添加火焰核心
    ctx.fillStyle = '#ff6600';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.25, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.22, player.y + player.height + flameCoreLength + Math.sin(time) * 2 * flameScale);
    ctx.lineTo(player.x + player.width * 0.28, player.y + player.height + flameCoreLength + Math.sin(time + 1) * 2 * flameScale);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.75, player.y + player.height);
    ctx.lineTo(player.x + player.width * 0.72, player.y + player.height + flameCoreLength + Math.sin(time + 0.5) * 2 * flameScale);
    ctx.lineTo(player.x + player.width * 0.78, player.y + player.height + flameCoreLength + Math.sin(time + 1.5) * 2 * flameScale);
    ctx.closePath();
    ctx.fill();
    
    // 加速buff时添加额外的火焰效果
    if (player.speedBuffActive) {
        ctx.fillStyle = 'rgba(255, 200, 0, 0.5)';
        ctx.beginPath();
        ctx.moveTo(player.x + player.width * 0.25, player.y + player.height);
        ctx.lineTo(player.x + player.width * 0.18, player.y + player.height + 25 + Math.sin(time * 1.5) * 4);
        ctx.lineTo(player.x + player.width * 0.32, player.y + player.height + 25 + Math.sin(time * 1.5 + 1) * 4);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(player.x + player.width * 0.75, player.y + player.height);
        ctx.lineTo(player.x + player.width * 0.68, player.y + player.height + 25 + Math.sin(time * 1.5 + 0.5) * 4);
        ctx.lineTo(player.x + player.width * 0.82, player.y + player.height + 25 + Math.sin(time * 1.5 + 1.5) * 4);
        ctx.closePath();
        ctx.fill();
    }
    
    // 添加机翼装饰线条
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.15, player.y + player.height * 0.4);
    ctx.lineTo(player.x + player.width * 0.25, player.y + player.height * 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.85, player.y + player.height * 0.4);
    ctx.lineTo(player.x + player.width * 0.75, player.y + player.height * 0.6);
    ctx.stroke();
}

// 绘制子弹
function drawBullets() {
    player.bullets.forEach((bullet, index) => {
        // 根据双子弹状态设置子弹样式
        if (player.doubleBullet) {
            // 双子弹状态：使用渐变色和菱形
            const gradient = ctx.createLinearGradient(bullet.x, bullet.y, bullet.x, bullet.y + 10);
            gradient.addColorStop(0, '#ff00ff');
            gradient.addColorStop(1, '#ff66ff');
            ctx.fillStyle = gradient;
            
            // 绘制菱形子弹
            ctx.beginPath();
            ctx.moveTo(bullet.x + 2.5, bullet.y);
            ctx.lineTo(bullet.x + 5, bullet.y + 5);
            ctx.lineTo(bullet.x + 2.5, bullet.y + 10);
            ctx.lineTo(bullet.x, bullet.y + 5);
            ctx.closePath();
            ctx.fill();
            
            // 添加发光效果
            ctx.shadowColor = '#ff00ff';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        } else {
            // 普通状态：红色矩形子弹
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(bullet.x, bullet.y, 5, 10);
        }
        
        bullet.y -= 10;
        
        // 移除超出画布的子弹
        if (bullet.y < 0) {
            player.bullets.splice(index, 1);
        }
    });
}

// 生成敌人
function spawnEnemy() {
    // 检查是否需要生成BOSS（只生成一次）
    if (score >= 800 && !bossHasAppeared) {
        spawnBoss();
        return;
    }
    
    // 如果BOSS已经出现，停止生成普通敌人
    if (bossSpawned || boss) {
        return;
    }
    
    // 随机生成敌人类型
    const enemyType = Math.random();
    let enemy;
    
    if (enemyType < 0.3) {
        // 普通敌人（1颗子弹击败）
        enemy = {
            x: Math.random() * (canvas.width - 50),
            y: -50,
            width: 50,
            height: 50,
            health: 1,
            type: 'normal'
        };
    } else if (enemyType < 0.6) {
        // 耐打敌人（3颗子弹击败）
        enemy = {
            x: Math.random() * (canvas.width - 60),
            y: -60,
            width: 60,
            height: 60,
            health: 3,
            type: 'tough'
        };
    } else {
        // 发射弹幕的敌人
        enemy = {
            x: Math.random() * (canvas.width - 55),
            y: -55,
            width: 55,
            height: 55,
            health: 2,
            type: 'shooter',
            fireCooldown: 120,
            fireTimer: 0,
            bullets: []
        };
    }
    
    enemies.push(enemy);
    
    // 生成buff
    if (Math.random() < buffDropRate) {
        spawnBuff(enemy.x, enemy.y);
    }
}

// 生成BOSS
function spawnBoss() {
    boss = {
        x: canvas.width / 2 - 100,
        y: -200,
        width: 200,
        height: 200,
        health: bossHealth,
        bullets: [],
        trackingBullets: [], // 追踪子弹数组
        attackPattern: 0, // 攻击模式
        fireCooldown: 60, // BOSS发射间隔
        fireTimer: 0
    };
    bossSpawned = true;
    bossHasAppeared = true; // 标记BOSS已经出现过
    // 增加游戏速度
    gameSpeed = 1.2;
    // 减少buff掉落率（再减半）
    buffDropRate = 0.05;
    // 减短buff效果持续时间（再缩短）
    buffDuration = 1250;
}

// 生成buff掉落物
function spawnBuff(x, y) {
    const buff = {
        x: x + 25 - 15, // 居中生成
        y: y + 25 - 15,
        width: 30,
        height: 30,
        type: buffTypes[Math.floor(Math.random() * buffTypes.length)]
    };
    buffs.push(buff);
}

// 绘制敌人
function drawEnemies() {
    enemies.forEach((enemy, index) => {
        // 根据敌人类型设置颜色
        let mainColor, wingColor, cockpitColor, accentColor;
        switch(enemy.type) {
            case 'normal':
                mainColor = '#ff00ff';
                wingColor = '#cc00cc';
                cockpitColor = '#ff66ff';
                accentColor = '#ff33ff';
                break;
            case 'tough':
                mainColor = '#ff6600';
                wingColor = '#cc5500';
                cockpitColor = '#ff9933';
                accentColor = '#ffcc00';
                break;
            case 'shooter':
                mainColor = '#0099ff';
                wingColor = '#0077cc';
                cockpitColor = '#33bbff';
                accentColor = '#00ccff';
                break;
        }
        
        // 敌人主机身 - 更精致的设计
        ctx.fillStyle = mainColor;
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width / 2, enemy.y);
        ctx.lineTo(enemy.x, enemy.y + enemy.height * 0.6);
        ctx.lineTo(enemy.x, enemy.y + enemy.height * 0.8);
        ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height);
        ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height * 0.8);
        ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height * 0.6);
        ctx.closePath();
        ctx.fill();
        
        // 添加机身细节
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height * 0.2);
        ctx.lineTo(enemy.x + enemy.width * 0.7, enemy.y + enemy.height * 0.3);
        ctx.lineTo(enemy.x + enemy.width * 0.3, enemy.y + enemy.height * 0.5);
        ctx.lineTo(enemy.x + enemy.width / 2, enemy.y + enemy.height * 0.7);
        ctx.closePath();
        ctx.fill();
        
        // 敌人机翼 - 更精致的设计
        ctx.fillStyle = wingColor;
        // 左翼
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width * 0.2, enemy.y + enemy.height * 0.4);
        ctx.lineTo(enemy.x - enemy.width * 0.25, enemy.y + enemy.height * 0.6);
        ctx.lineTo(enemy.x + enemy.width * 0.2, enemy.y + enemy.height * 0.8);
        ctx.closePath();
        ctx.fill();
        // 右翼
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width * 0.8, enemy.y + enemy.height * 0.4);
        ctx.lineTo(enemy.x + enemy.width * 1.25, enemy.y + enemy.height * 0.6);
        ctx.lineTo(enemy.x + enemy.width * 0.8, enemy.y + enemy.height * 0.8);
        ctx.closePath();
        ctx.fill();
        
        // 添加机翼装饰
        ctx.fillStyle = accentColor;
        // 左翼装饰
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width * 0.15, enemy.y + enemy.height * 0.5);
        ctx.lineTo(enemy.x - enemy.width * 0.1, enemy.y + enemy.height * 0.7);
        ctx.lineTo(enemy.x + enemy.width * 0.15, enemy.y + enemy.height * 0.9);
        ctx.closePath();
        ctx.fill();
        // 右翼装饰
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width * 0.85, enemy.y + enemy.height * 0.5);
        ctx.lineTo(enemy.x + enemy.width * 1.1, enemy.y + enemy.height * 0.7);
        ctx.lineTo(enemy.x + enemy.width * 0.85, enemy.y + enemy.height * 0.9);
        ctx.closePath();
        ctx.fill();
        
        // 敌人驾驶舱 - 更精致的设计
        ctx.fillStyle = cockpitColor;
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height * 0.35, enemy.width * 0.18, 0, Math.PI * 2);
        ctx.fill();
        
        // 添加驾驶舱高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height * 0.35, enemy.width * 0.1, 0, Math.PI * 2);
        ctx.fill();
        
        // 添加驾驶舱边框
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height * 0.35, enemy.width * 0.22, 0, Math.PI * 2);
        ctx.stroke();
        
        // 绘制敌人血条（对于耐打和射手敌人）
        if (enemy.type === 'tough' || enemy.type === 'shooter') {
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(enemy.x, enemy.y - 12, enemy.width * (enemy.health / (enemy.type === 'tough' ? 3 : 2)), 6);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(enemy.x, enemy.y - 12, enemy.width, 6);
        }
        
        // 敌人移动
        enemy.y += enemySpeed * gameSpeed;
        
        // 发射弹幕的敌人
        if (enemy.type === 'shooter') {
            enemy.fireTimer++;
            if (enemy.fireTimer >= enemy.fireCooldown) {
                enemy.fireTimer = 0;
                enemyFire(enemy);
            }
            // 绘制敌人子弹
            drawEnemyBullets(enemy);
        }
        
        // 移除超出画布的敌人
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
        }
    });
}

// 敌人发射弹幕
function enemyFire(enemy) {
    // 发射直线弹幕
    const speed = 3 * gameSpeed;
    enemy.bullets.push({
        x: enemy.x + enemy.width / 2 - 2.5,
        y: enemy.y + enemy.height,
        dx: 0,
        dy: speed,
        width: 5,
        height: 10
    });
    
    // 播放发射音效
    audio.shoot.currentTime = 0;
    audio.shoot.play().catch(e => console.log('Audio play failed:', e));
}

// 绘制敌人子弹
function drawEnemyBullets(enemy) {
    ctx.fillStyle = '#ffff00';
    enemy.bullets.forEach((bullet, index) => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;
        
        // 移除超出画布的子弹
        if (bullet.y > canvas.height) {
            enemy.bullets.splice(index, 1);
        }
    });
}

// 绘制全局敌人子弹
function drawGlobalEnemyBullets() {
    ctx.fillStyle = '#ffff00';
    enemyBullets.forEach((bullet, index) => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;
        
        // 移除超出画布的子弹
        if (bullet.y > canvas.height) {
            enemyBullets.splice(index, 1);
        }
    });
}

// 绘制buff掉落物
function drawBuffs() {
    buffs.forEach((buff, index) => {
        const centerX = buff.x + buff.width / 2;
        const centerY = buff.y + buff.height / 2;
        const size = buff.width / 2;
        
        // 根据buff类型绘制不同的形状
        switch(buff.type) {
            case 'speed':
                // 速度buff - 箭头形状（表示加速）
                ctx.fillStyle = '#00ffff';
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - size);
                ctx.lineTo(centerX + size * 0.5, centerY);
                ctx.lineTo(centerX + size * 0.3, centerY - size * 0.2);
                ctx.lineTo(centerX + size * 0.5, centerY + size);
                ctx.lineTo(centerX, centerY + size * 0.7);
                ctx.lineTo(centerX - size * 0.3, centerY - size * 0.2);
                ctx.lineTo(centerX - size * 0.5, centerY + size);
                ctx.closePath();
                ctx.fill();
                
                // 添加箭头效果
                ctx.fillStyle = '#00ffff';
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - size * 0.3);
                ctx.lineTo(centerX + size * 0.2, centerY - size * 0.1);
                ctx.lineTo(centerX, centerY - size * 0.5);
                ctx.lineTo(centerX - size * 0.2, centerY - size * 0.1);
                ctx.closePath();
                ctx.fill();
                
                // 添加发光效果
                ctx.shadowColor = '#00ffff';
                ctx.shadowBlur = 10;
                ctx.fill();
                ctx.shadowBlur = 0;
                break;
                
            case 'fireRate':
                // 射速buff - 火焰形状
                ctx.fillStyle = '#ffff00';
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - size);
                ctx.quadraticCurveTo(centerX + size * 0.5, centerY - size * 0.5, centerX + size * 0.3, centerY);
                ctx.quadraticCurveTo(centerX + size * 0.5, centerY + size * 0.5, centerX, centerY + size);
                ctx.quadraticCurveTo(centerX - size * 0.5, centerY + size * 0.5, centerX - size * 0.3, centerY);
                ctx.quadraticCurveTo(centerX - size * 0.5, centerY - size * 0.5, centerX, centerY - size);
                ctx.fill();
                
                // 添加火焰核心
                ctx.fillStyle = '#ff9900';
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - size * 0.5);
                ctx.quadraticCurveTo(centerX + size * 0.3, centerY - size * 0.25, centerX + size * 0.2, centerY);
                ctx.quadraticCurveTo(centerX + size * 0.3, centerY + size * 0.25, centerX, centerY + size * 0.5);
                ctx.quadraticCurveTo(centerX - size * 0.3, centerY + size * 0.25, centerX - size * 0.2, centerY);
                ctx.quadraticCurveTo(centerX - size * 0.3, centerY - size * 0.25, centerX, centerY - size * 0.5);
                ctx.fill();
                break;
                
            case 'shield':
                // 护盾buff - 盾牌形状
                ctx.fillStyle = '#00ff00';
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - size);
                ctx.quadraticCurveTo(centerX + size, centerY - size * 0.5, centerX + size, centerY);
                ctx.lineTo(centerX + size * 0.8, centerY + size * 0.3);
                ctx.lineTo(centerX, centerY + size);
                ctx.lineTo(centerX - size * 0.8, centerY + size * 0.3);
                ctx.lineTo(centerX - size, centerY);
                ctx.quadraticCurveTo(centerX - size, centerY - size * 0.5, centerX, centerY - size);
                ctx.fill();
                
                // 添加盾牌装饰
                ctx.strokeStyle = '#00ff88';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - size * 0.7);
                ctx.lineTo(centerX, centerY + size * 0.7);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.arc(centerX, centerY, size * 0.3, 0, Math.PI * 2);
                ctx.stroke();
                break;
                
            case 'doubleBullet':
                // 双子弹buff - 两个菱形子弹形状（攻击系）
                ctx.fillStyle = '#ff00ff';
                
                // 左子弹
                ctx.beginPath();
                ctx.moveTo(centerX - size * 0.4, centerY - size * 0.5);
                ctx.lineTo(centerX - size * 0.2, centerY);
                ctx.lineTo(centerX - size * 0.4, centerY + size * 0.5);
                ctx.lineTo(centerX - size * 0.6, centerY);
                ctx.closePath();
                ctx.fill();
                
                // 右子弹
                ctx.beginPath();
                ctx.moveTo(centerX + size * 0.4, centerY - size * 0.5);
                ctx.lineTo(centerX + size * 0.6, centerY);
                ctx.lineTo(centerX + size * 0.4, centerY + size * 0.5);
                ctx.lineTo(centerX + size * 0.2, centerY);
                ctx.closePath();
                ctx.fill();
                
                // 添加子弹发光效果
                ctx.shadowColor = '#ff00ff';
                ctx.shadowBlur = 10;
                ctx.fill();
                ctx.shadowBlur = 0;
                
                // 添加箭头指示攻击方向
                ctx.fillStyle = '#ff66ff';
                ctx.beginPath();
                ctx.moveTo(centerX - size * 0.4, centerY - size * 0.7);
                ctx.lineTo(centerX - size * 0.35, centerY - size * 0.55);
                ctx.lineTo(centerX - size * 0.45, centerY - size * 0.55);
                ctx.closePath();
                ctx.fill();
                
                ctx.beginPath();
                ctx.moveTo(centerX + size * 0.4, centerY - size * 0.7);
                ctx.lineTo(centerX + size * 0.45, centerY - size * 0.55);
                ctx.lineTo(centerX + size * 0.35, centerY - size * 0.55);
                ctx.closePath();
                ctx.fill();
                break;
        }
        
        buff.y += buffSpeed * gameSpeed;
        
        // 移除超出画布的buff
        if (buff.y > canvas.height) {
            buffs.splice(index, 1);
        }
    });
}

// 绘制BOSS
function drawBoss() {
    if (!boss) return;
    
    // BOSS主体 - 更精致的设计
    ctx.fillStyle = '#800080'; // 紫色
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width / 2, boss.y);
    ctx.lineTo(boss.x, boss.y + boss.height * 0.6);
    ctx.lineTo(boss.x, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width, boss.y + boss.height * 0.7);
    ctx.lineTo(boss.x + boss.width, boss.y + boss.height * 0.7);
    ctx.closePath();
    ctx.fill();
    
    // 添加机身细节
    ctx.fillStyle = '#993399'; // 浅紫色
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width / 2, boss.y);
    ctx.lineTo(boss.x + boss.width * 0.3, boss.y + boss.height * 0.5);
    ctx.lineTo(boss.x + boss.width * 0.3, boss.y + boss.height * 0.7);
    ctx.lineTo(boss.x + boss.width / 2, boss.y + boss.height * 0.8);
    ctx.closePath();
    ctx.fill();
    
    // BOSS机翼 - 更精致的设计
    ctx.fillStyle = '#660066'; // 深紫色
    // 左翼
    ctx.beginPath();
    ctx.moveTo(boss.x, boss.y + boss.height * 0.4);
    ctx.lineTo(boss.x - boss.width * 0.4, boss.y + boss.height * 0.7);
    ctx.lineTo(boss.x - boss.width * 0.4, boss.y + boss.height * 0.9);
    ctx.lineTo(boss.x, boss.y + boss.height * 0.8);
    ctx.closePath();
    ctx.fill();
    // 右翼
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width, boss.y + boss.height * 0.4);
    ctx.lineTo(boss.x + boss.width * 1.4, boss.y + boss.height * 0.7);
    ctx.lineTo(boss.x + boss.width * 1.4, boss.y + boss.height * 0.9);
    ctx.lineTo(boss.x + boss.width, boss.y + boss.height * 0.8);
    ctx.closePath();
    ctx.fill();
    
    // BOSS驾驶舱 - 更精致的设计
    ctx.fillStyle = '#ff00ff'; // 亮紫色
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + boss.height * 0.35, boss.width * 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // 添加驾驶舱高光
    ctx.fillStyle = 'rgba(255, 0, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + boss.height * 0.35, boss.width * 0.15, 0, Math.PI * 2);
    ctx.fill();
    
    // 添加驾驶舱边框
    ctx.strokeStyle = 'rgba(255, 0, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + boss.height * 0.35, boss.width * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    
    // BOSS引擎 - 更精致的设计
    ctx.fillStyle = '#ff6600'; // 橙色
    // 左引擎
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width * 0.2, boss.y + boss.height * 0.85);
    ctx.lineTo(boss.x + boss.width * 0.2, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width * 0.3, boss.y + boss.height * 0.9);
    ctx.closePath();
    ctx.fill();
    // 右引擎
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width * 0.8, boss.y + boss.height * 0.85);
    ctx.lineTo(boss.x + boss.width * 0.8, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width * 0.7, boss.y + boss.height * 0.9);
    ctx.closePath();
    ctx.fill();
    
    // 引擎火焰
    ctx.fillStyle = '#ffcc00'; // 黄色
    // 左火焰
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width * 0.2, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width * 0.15, boss.y + boss.height + 15);
    ctx.lineTo(boss.x + boss.width * 0.25, boss.y + boss.height);
    ctx.closePath();
    ctx.fill();
    // 右火焰
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width * 0.8, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width * 0.85, boss.y + boss.height + 15);
    ctx.lineTo(boss.x + boss.width * 0.75, boss.y + boss.height);
    ctx.closePath();
    ctx.fill();
    
    // BOSS装饰
    ctx.fillStyle = '#cc0066'; // 深紫色
    // 顶部装饰
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width * 0.3, boss.y);
    ctx.lineTo(boss.x + boss.width * 0.7, boss.y);
    ctx.lineTo(boss.x + boss.width * 0.7, boss.y + boss.height * 0.1);
    ctx.closePath();
    ctx.fill();
    
    // 绘制BOSS血条
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(boss.x, boss.y - 25, boss.width * (boss.health / bossHealth), 15);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(boss.x, boss.y - 25, boss.width, 15);
    
    // BOSS移动（降低速度）
    boss.y += 0.2 * gameSpeed;
    
    // BOSS左右移动（正弦波移动）
    const time = Date.now() / 1000;
    const moveSpeed = 2 * gameSpeed;
    boss.x += Math.sin(time * 2) * moveSpeed;
    
    // 限制BOSS在画布内
    if (boss.x < 0) {
        boss.x = 0;
    } else if (boss.x + boss.width > canvas.width) {
        boss.x = canvas.width - boss.width;
    }
    
    // BOSS发射弹幕
    bossAttackTimer++;
    if (bossAttackTimer >= bossAttackInterval) {
        bossAttackTimer = 0;
        bossAttackPhase++;
        bossFire();
    }
    
    // 绘制BOSS子弹
    drawBossBullets();
    
    // 绘制追踪子弹
    drawTrackingBullets();
}

// BOSS发射弹幕
function bossFire() {
    if (!boss) return;
    
    // 根据攻击模式发射不同的弹幕
    switch(boss.attackPattern) {
        case 0: // 3波弹幕
            bossFire3Waves();
            break;
        case 1: // 6发矩阵弹幕
            bossFire6Matrix();
            break;
        case 2: // 单发追踪弹幕
            bossFireTracking();
            break;
        case 3: // 三线弹幕
            bossFire3Lines();
            break;
    }
    
    // 切换到下一个攻击模式（循环）
    boss.attackPattern = (boss.attackPattern + 1) % 4;
    
    // 播放发射音效
    audio.shoot.currentTime = 0;
    audio.shoot.play().catch(e => console.log('Audio play failed:', e));
}

// BOSS发射3波弹幕
function bossFire3Waves() {
    // 发射3波弹幕
    for (let wave = 0; wave < 3; wave++) {
        const baseAngle = (wave * Math.PI / 3) - Math.PI / 2;
        for (let i = 0; i < 8; i++) {
            const angle = baseAngle + (i * Math.PI / 12);
            const speed = 3 * gameSpeed;
            boss.bullets.push({
                x: boss.x + boss.width / 2,
                y: boss.y + boss.height,
                dx: Math.cos(angle) * speed,
                dy: Math.sin(angle) * speed,
                width: 10,
                height: 10
            });
        }
    }
}

// BOSS发射6发矩阵弹幕
function bossFire6Matrix() {
    // 发射6发矩阵弹幕
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
            const x = boss.x + boss.width / 2 - 30 + col * 30;
            const y = boss.y + boss.height + 20 + row * 30;
            const speed = 3 * gameSpeed;
            boss.bullets.push({
                x: x,
                y: y,
                dx: 0,
                dy: speed,
                width: 10,
                height: 10
            });
        }
    }
}

// BOSS发射单发追踪弹幕
function bossFireTracking() {
    // 发射单发追踪弹幕
    const speed = 2.5 * gameSpeed;
    boss.trackingBullets.push({
        x: boss.x + boss.width / 2,
        y: boss.y + boss.height,
        dx: 0,
        dy: speed,
        width: 12,
        height: 12,
        isTracking: true,
        spawnTime: Date.now(), // 生成时间
        duration: 5000 // 持续时间5秒
    });
}

// BOSS发射三线弹幕
function bossFire3Lines() {
    // 发射三线弹幕（间隔距离为两架飞机的距离）
    const spacing = 100; // 两架飞机的距离
    for (let line = 0; line < 3; line++) {
        const x = boss.x + boss.width / 2 - spacing + line * spacing;
        const y = boss.y + boss.height + 20;
        const speed = 3 * gameSpeed;
        boss.bullets.push({
            x: x,
            y: y,
            dx: 0,
            dy: speed,
            width: 10,
            height: 10
        });
    }
}

// 绘制BOSS子弹
function drawBossBullets() {
    if (!boss) return;
    
    ctx.fillStyle = '#00ffff';
    boss.bullets.forEach((bullet, index) => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;
        
        // 移除超出画布的子弹
        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y > canvas.height) {
            boss.bullets.splice(index, 1);
        }
    });
}

// 绘制追踪子弹
function drawTrackingBullets() {
    if (!boss) return;
    
    ctx.fillStyle = '#ff00ff'; // 紫色
    boss.trackingBullets.forEach((bullet, index) => {
        // 计算追踪方向
        const targetX = player.x + player.width / 2;
        const targetY = player.y + player.height / 2;
        const dx = targetX - bullet.x;
        const dy = targetY - bullet.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 归一化方向
        const speed = 2.5 * gameSpeed;
        bullet.dx = (dx / distance) * speed;
        bullet.dy = (dy / distance) * speed;
        
        // 绘制追踪子弹
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        
        // 检查是否超过持续时间
        const currentTime = Date.now();
        if (currentTime - bullet.spawnTime > bullet.duration) {
            boss.trackingBullets.splice(index, 1);
        }
    });
}

// 检测碰撞
function checkCollisions() {
    // 子弹与敌人碰撞
    player.bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + 5 > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + 10 > enemy.y
            ) {
                // 碰撞发生
                player.bullets.splice(bulletIndex, 1);
                
                // 减少敌人血量
                enemy.health -= 1;
                
                // 播放击中音效
                audio.hit.currentTime = 0;
                audio.hit.play().catch(e => console.log('Audio play failed:', e));
                
                // 检查敌人是否被击败
                if (enemy.health <= 0) {
                    // 对于射手敌人，保留其子弹
                    if (enemy.type === 'shooter') {
                        // 将敌人的子弹添加到全局子弹数组
                        enemy.bullets.forEach(bullet => {
                            // 标记为敌人子弹
                            bullet.fromEnemy = true;
                            // 添加到全局子弹数组
                            enemyBullets.push(bullet);
                        });
                    }
                    // 根据敌人类型设置不同的分数
                    let enemyScore = 10; // 默认分数
                    switch(enemy.type) {
                        case 'normal':
                            enemyScore = 10;
                            break;
                        case 'tough':
                            enemyScore = 30; // 耐打敌人分数更高
                            break;
                        case 'shooter':
                            enemyScore = 20; // 射手敌人分数中等
                            break;
                    }
                    enemies.splice(enemyIndex, 1);
                    // 双倍积分buff激活时得分翻倍
                    const finalScore = player.doubleScoreActive ? enemyScore * 2 : enemyScore;
                    score += finalScore;
                    scoreElement.textContent = `分数: ${score}`;
                    
                    // 攻击敌人有几率掉落buff
                    if (Math.random() < 0.15) { // 15%的几率
                        spawnBuff(enemy.x, enemy.y);
                    }
                }
            }
        });
        
        // 子弹与BOSS碰撞
        if (boss) {
            if (
                bullet.x < boss.x + boss.width &&
                bullet.x + 5 > boss.x &&
                bullet.y < boss.y + boss.height &&
                bullet.y + 10 > boss.y
            ) {
                // 碰撞发生
                player.bullets.splice(bulletIndex, 1);
                boss.health -= 5;
                // 播放击中音效
                audio.hit.currentTime = 0;
                audio.hit.play().catch(e => console.log('Audio play failed:', e));
                
                // BOSS被击败
                if (boss.health <= 0) {
                    boss = null;
                    bossSpawned = false;
                    score += 200;
                    scoreElement.textContent = `分数: ${score}`;
                    // 增加游戏速度
                    gameSpeed = 1.4;
                    
                    // 显示胜利画面
                    showVictory();
                }
            }
        }
    });
    
    // 敌人与玩家碰撞
    enemies.forEach((enemy, enemyIndex) => {
        if (
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            if (player.shield) {
                // 消耗护盾生命值
                player.shieldHealth -= 1;
                // 移除敌人
                enemies.splice(enemyIndex, 1);
                // 播放击中音效
                audio.hit.currentTime = 0;
                audio.hit.play().catch(e => console.log('Audio play failed:', e));
                // 检查护盾是否耗尽
                if (player.shieldHealth <= 0) {
                    player.shield = false;
                    player.shieldHealth = 0;
                }
            } else {
                // 游戏结束
                gameOver();
            }
        }
        
        // 射手敌人子弹与玩家碰撞
        if (enemy.type === 'shooter') {
            enemy.bullets.forEach((bullet, index) => {
                if (
                    player.x < bullet.x + bullet.width &&
                    player.x + player.width > bullet.x &&
                    player.y < bullet.y + bullet.height &&
                    player.y + player.height > bullet.y
                ) {
                    if (player.shield) {
                        // 消耗护盾生命值
                        player.shieldHealth -= 1;
                        // 移除子弹
                        enemy.bullets.splice(index, 1);
                        // 播放击中音效
                        audio.hit.currentTime = 0;
                        audio.hit.play().catch(e => console.log('Audio play failed:', e));
                        // 检查护盾是否耗尽
                        if (player.shieldHealth <= 0) {
                            player.shield = false;
                            player.shieldHealth = 0;
                        }
                    } else {
                        // 游戏结束
                        gameOver();
                    }
                }
            });
        }
    });
    
    // 全局敌人子弹与玩家碰撞
    enemyBullets.forEach((bullet, index) => {
        if (
            player.x < bullet.x + bullet.width &&
            player.x + player.width > bullet.x &&
            player.y < bullet.y + bullet.height &&
            player.y + player.height > bullet.y
        ) {
            if (player.shield) {
                // 消耗护盾生命值
                player.shieldHealth -= 1;
                // 移除子弹
                enemyBullets.splice(index, 1);
                // 播放击中音效
                audio.hit.currentTime = 0;
                audio.hit.play().catch(e => console.log('Audio play failed:', e));
                // 检查护盾是否耗尽
                if (player.shieldHealth <= 0) {
                    player.shield = false;
                    player.shieldHealth = 0;
                }
            } else {
                // 游戏结束
                gameOver();
            }
        }
    });
    
    // BOSS子弹与玩家碰撞
    if (boss) {
        boss.bullets.forEach((bullet, index) => {
            if (
                player.x < bullet.x + bullet.width &&
                player.x + player.width > bullet.x &&
                player.y < bullet.y + bullet.height &&
                player.y + player.height > bullet.y
            ) {
                if (player.shield) {
                    // 消耗护盾生命值
                    player.shieldHealth -= 1;
                    // 移除子弹
                    boss.bullets.splice(index, 1);
                    // 播放击中音效
                    audio.hit.currentTime = 0;
                    audio.hit.play().catch(e => console.log('Audio play failed:', e));
                    // 检查护盾是否耗尽
                    if (player.shieldHealth <= 0) {
                        player.shield = false;
                        player.shieldHealth = 0;
                    }
                } else {
                    // 游戏结束
                    gameOver();
                }
            }
        });
        
        // 追踪子弹与玩家碰撞
        boss.trackingBullets.forEach((bullet, index) => {
            if (
                player.x < bullet.x + bullet.width &&
                player.x + player.width > bullet.x &&
                player.y < bullet.y + bullet.height &&
                player.y + player.height > bullet.y
            ) {
                if (player.shield) {
                    // 消耗护盾生命值
                    player.shieldHealth -= 1;
                    // 移除子弹
                    boss.trackingBullets.splice(index, 1);
                    // 播放击中音效
                    audio.hit.currentTime = 0;
                    audio.hit.play().catch(e => console.log('Audio play failed:', e));
                    // 检查护盾是否耗尽
                    if (player.shieldHealth <= 0) {
                        player.shield = false;
                        player.shieldHealth = 0;
                    }
                } else {
                    // 游戏结束
                    gameOver();
                }
            }
        });
    }
    
    // 玩家与buff碰撞
    buffs.forEach((buff, index) => {
        if (
            player.x < buff.x + buff.width &&
            player.x + player.width > buff.x &&
            player.y < buff.y + buff.height &&
            player.y + player.height > buff.y
        ) {
            // 碰撞发生，应用buff效果
            switch(buff.type) {
                case 'speed':
                    // 增加玩家速度
                    player.speed = Math.min(player.speed + 1, 10);
                    player.speedBuffActive = true;
                    // 设置buff效果持续时间
                    setTimeout(() => {
                        player.speed = Math.max(player.speed - 1, 5);
                        player.speedBuffActive = false;
                    }, buffDuration);
                    break;
                case 'fireRate':
                    // 增加射速（减少子弹发射间隔）
                    bulletCooldown = Math.max(bulletCooldown - 1, 6); // 设置最低值为6，避免射速太快
                    // 设置buff效果持续时间
                    setTimeout(() => {
                        bulletCooldown = Math.min(bulletCooldown + 1, 10);
                    }, buffDuration);
                    break;
                case 'score':
                    // 增加分数（10倍）
                    const finalScore = player.doubleScoreActive ? 1000 : 500;
                    score += finalScore;
                    scoreElement.textContent = `分数: ${score}`;
                    break;
                case 'shield':
                    // 获得护盾（可抵挡2次攻击）
                    player.shield = true;
                    player.shieldHealth = 2;
                    // 设置护盾持续时间（6秒）
                    setTimeout(() => {
                        player.shield = false;
                        player.shieldHealth = 0;
                    }, 6000);
                    break;
                case 'doubleBullet':
                    // 获得双子弹效果，叠加次数
                    player.doubleBulletStack = Math.min(player.doubleBulletStack + 1, 6); // 上限6层
                    player.doubleBullet = true;
                    // 清除之前的定时器，刷新持续时间
                    if (player.doubleBulletTimer) {
                        clearTimeout(player.doubleBulletTimer);
                    }
                    // 设置效果持续时间
                    player.doubleBulletTimer = setTimeout(() => {
                        player.doubleBullet = false;
                        player.doubleBulletStack = 0;
                    }, buffDuration);
                    break;
            }
            // 播放buff音效
            audio.buff.currentTime = 0;
            audio.buff.play().catch(e => console.log('Audio play failed:', e));
            // 移除buff
            buffs.splice(index, 1);
        }
    });
}

// 显示胜利画面
function showVictory() {
    gameRunning = false;
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
    }
    
    // 更新累计积分
    totalScore += score;
    
    // 保存数据
    saveScore();
    
    // 播放胜利音效
    audio.buff.currentTime = 0;
    audio.buff.play().catch(e => console.log('Audio play failed:', e));
    
    // 显示胜利画面
    gameContainer.style.display = 'none';
    victoryScreen.style.display = 'block';
    
    // 更新胜利画面信息
    victoryScore.textContent = score;
    victoryTotalScore.textContent = totalScore;
}

// 游戏结束处理
function gameOver() {
    gameRunning = false;
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
    }
    
    // 更新累计积分
    totalScore += score;
    
    // 保存数据
    saveScore();
    
    // 播放游戏结束音效
    audio.gameOver.currentTime = 0;
    audio.gameOver.play().catch(e => console.log('Audio play failed:', e));
    
    // 显示游戏结束信息
    alert(`游戏结束！最终分数: ${score}\n累计积分: ${totalScore}\n最高分: ${highScore}`);
    
    // 返回开始界面
    gameContainer.style.display = 'none';
    startScreen.style.display = 'block';
    
    // 更新分数显示
    updateScoreDisplay();
    
    // 重置游戏状态（但不重置积分和商店数据）
    resetGameState();
}

// 重置游戏状态（不重置积分和商店数据）
function resetGameState() {
    score = 0;
    scoreElement.textContent = `分数: ${score}`;
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 100;
    player.speed = 5;
    player.shield = false;
    player.shieldHealth = 0;
    player.doubleBullet = false;
    player.doubleBulletStack = 0;
    player.speedBuffActive = false;
    // 不重置自动开火状态，保持用户在开始界面设置的值
    // 清除双子弹定时器
    if (player.doubleBulletTimer) {
        clearTimeout(player.doubleBulletTimer);
        player.doubleBulletTimer = null;
    }
    player.bullets = [];
    enemies = [];
    buffs = [];
    enemyBullets = []; // 清除全局敌人子弹
    trackingBullets = []; // 清除追踪子弹
    activeBuffs = [];
    boss = null;
    bossSpawned = false;
    bossHasAppeared = false; // 重置BOSS出现标志
    bossAttackPattern = 0;
    bossAttackTimer = 0;
    bossAttackPhase = 0;
    gameSpeed = 1;
    enemySpeed = 1.6;
    enemySpawnRate = 75;
    bulletCooldown = 10;
    buffDropRate = 0.2;
    buffDuration = 10000; // 重置buff持续时间（10秒）
    frameCount = 0;
    
    // 重置键盘状态
    keys.up = false;
    keys.down = false;
    keys.left = false;
    keys.right = false;
    keys.space = false;
    
    // 重置触摸状态
    isTouching = false;
    touchStartX = 0;
    touchStartY = 0;
    touchMoveX = 0;
    touchMoveY = 0;
    
    // 隐藏胜利画面
    victoryScreen.style.display = 'none';
}

// 游戏主循环
function gameLoop() {
    if (!gameRunning) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 移动玩家 - 键盘控制
    if (keys.up && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys.down && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
    if (keys.left && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.right && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    
    // 移动玩家 - 触摸控制
    if (isTouching) {
        // 计算触摸位置与飞机中心的偏移
        const canvasRect = canvas.getBoundingClientRect();
        const touchX = touchMoveX - canvasRect.left;
        const touchY = touchMoveY - canvasRect.top;
        
        // 平滑移动飞机到触摸位置
        const targetX = touchX - player.width / 2;
        const targetY = touchY - player.height / 2;
        
        // 限制飞机在画布内
        const newX = Math.max(0, Math.min(canvas.width - player.width, targetX));
        const newY = Math.max(0, Math.min(canvas.height - player.height, targetY));
        
        // 平滑移动
        player.x += (newX - player.x) * 0.1;
        player.y += (newY - player.y) * 0.1;
    }
    
    // 发射子弹
    if (keys.space || autoFire) {
        // 限制子弹发射频率
        if (frameCount % bulletCooldown === 0) {
            if (player.doubleBullet) {
                // 根据叠加次数发射子弹，最多6颗
                const bulletCount = player.doubleBulletStack + 1; // 基础1颗，每叠加一次增加1颗
                const spacing = 15; // 子弹间距
                const startX = player.x + player.width / 2 - (spacing * (bulletCount - 1)) / 2;
                
                for (let i = 0; i < bulletCount; i++) {
                    player.bullets.push({
                        x: startX + i * spacing,
                        y: player.y
                    });
                }
            } else {
                // 普通子弹：发射一颗子弹
                player.bullets.push({
                    x: player.x + player.width / 2 - 2.5,
                    y: player.y
                });
            }
            // 播放发射音效
            audio.shoot.currentTime = 0;
            audio.shoot.play().catch(e => console.log('Audio play failed:', e));
        }
    }
    
    // 生成敌人
    if (frameCount % enemySpawnRate === 0) {
        spawnEnemy();
    }
    
    // 绘制元素
    drawPlayer();
    drawBullets();
    drawEnemies();
    drawBuffs();
    drawGlobalEnemyBullets();
    if (bossSpawned) {
        drawBoss();
    }
    
    // 检测碰撞
    checkCollisions();
    
    // 增加帧计数
    frameCount++;
    
    // 递归调用游戏循环
    requestAnimationFrame(gameLoop);
}

// 开始游戏函数
function startGame(isContinue = false) {
    // 隐藏开始界面
    startScreen.style.display = 'none';
    shopScreen.style.display = 'none';
    // 显示游戏界面
    gameContainer.style.display = 'block';
    
    // 如果是继续游戏，恢复保存的状态
    if (isContinue && savedGameState) {
        restoreGameState();
    } else {
        // 新游戏，重置状态
        resetGameState();
        // 自适应canvas大小
        resizeCanvas();
        
        // 应用开局获得的buff
        applyStartBuffs();
        
        // 确保自动开火按钮状态正确
        if (autoFire) {
            autoFireButton.classList.add('active');
        } else {
            autoFireButton.classList.remove('active');
        }
    }
    
    // 初始化游戏
    if (!gameRunning) {
        gameRunning = true;
        gameLoop();
    }
    
    // 播放开始音效
    audio.buff.currentTime = 0;
    audio.buff.play().catch(e => console.log('Audio play failed:', e));
}

// 自适应canvas大小
function resizeCanvas() {
    const containerWidth = gameContainer.clientWidth;
    const containerHeight = window.innerHeight * 0.7; // 占用70%高度
    
    // 锁定9:16比例
    const targetWidth = containerWidth;
    const targetHeight = containerWidth * 16 / 9; // 9:16比例
    
    // 计算实际使用的尺寸（保持9:16比例）
    let canvasWidth, canvasHeight;
    const containerRatio = containerWidth / containerHeight;
    const targetRatio = 9 / 16;
    
    if (containerRatio > targetRatio) {
        // 容器太宽，限制宽度
        canvasHeight = targetHeight;
        canvasWidth = targetHeight * 9 / 16;
    } else {
        // 容器太窄，限制高度
        canvasWidth = targetWidth;
        canvasHeight = targetWidth * 16 / 9;
    }
    
    // 设置canvas大小
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    // 计算缩放因子（基于原始800x600）
    scaleFactor = Math.min(canvasWidth / 800, canvasHeight / 600);
    
    // 调整玩家位置到中心
    player.x = canvas.width / 2 - 25 * scaleFactor;
    player.y = canvas.height - 100 * scaleFactor;
    
    // 调整玩家大小
    player.width = 50 * scaleFactor;
    player.height = 50 * scaleFactor;
}

// 监听窗口大小变化
window.addEventListener('resize', () => {
    if (gameRunning) {
        resizeCanvas();
    }
});

// 应用开局获得的buff
function applyStartBuffs() {
    // 双倍积分buff
    if (shopItems.doubleScore.count > 0) {
        shopItems.doubleScore.count--;
        // 设置双倍积分标志
        player.doubleScoreActive = true;
        // 保存数据
        saveScore();
    }
    
    // 护盾buff
    if (shopItems.shield.count > 0) {
        shopItems.shield.count--;
        player.shield = true;
        player.shieldHealth = 2;
        // 设置护盾持续时间（10秒）
        setTimeout(() => {
            player.shield = false;
            player.shieldHealth = 0;
        }, 10000);
        // 保存数据
        saveScore();
    }
    
    // 双子弹buff
    if (shopItems.doubleBullet.count > 0) {
        shopItems.doubleBullet.count--;
        player.doubleBullet = true;
        player.doubleBulletStack = 3; // 开局获得3层
        // 清除之前的定时器，刷新持续时间
        if (player.doubleBulletTimer) {
            clearTimeout(player.doubleBulletTimer);
        }
        // 设置效果持续时间
        player.doubleBulletTimer = setTimeout(() => {
            player.doubleBullet = false;
            player.doubleBulletStack = 0;
        }, buffDuration);
        // 保存数据
        saveScore();
    }
}

// 保存游戏状态
function saveGameState() {
    savedGameState = {
        score: score,
        player: {
            x: player.x,
            y: player.y,
            speed: player.speed,
            shield: player.shield,
            shieldHealth: player.shieldHealth,
            doubleBullet: player.doubleBullet,
            doubleBulletStack: player.doubleBulletStack,
            speedBuffActive: player.speedBuffActive,
            doubleScoreActive: player.doubleScoreActive
        },
        bullets: player.bullets.map(b => ({...b})),
        enemies: enemies.map(e => ({...e})),
        buffs: buffs.map(b => ({...b})),
        enemyBullets: enemyBullets.map(b => ({...b})),
        trackingBullets: trackingBullets.map(b => ({...b})),
        boss: boss ? {...boss} : null,
        bossSpawned: bossSpawned,
        bossHasAppeared: bossHasAppeared,
        bossAttackPattern: bossAttackPattern,
        bossAttackTimer: bossAttackTimer,
        bossAttackPhase: bossAttackPhase,
        gameSpeed: gameSpeed,
        enemySpeed: enemySpeed,
        enemySpawnRate: enemySpawnRate,
        bulletCooldown: bulletCooldown,
        frameCount: frameCount,
        autoFire: autoFire
    };
    
    // 显示继续按钮
    continueButton.style.display = 'inline-block';
}

// 恢复游戏状态
function restoreGameState() {
    if (!savedGameState) return;
    
    // 恢复分数
    score = savedGameState.score;
    scoreElement.textContent = `分数: ${score}`;
    
    // 恢复玩家状态
    player.x = savedGameState.player.x;
    player.y = savedGameState.player.y;
    player.speed = savedGameState.player.speed;
    player.shield = savedGameState.player.shield;
    player.shieldHealth = savedGameState.player.shieldHealth;
    player.doubleBullet = savedGameState.player.doubleBullet;
    player.doubleBulletStack = savedGameState.player.doubleBulletStack;
    player.speedBuffActive = savedGameState.player.speedBuffActive;
    player.doubleScoreActive = savedGameState.player.doubleScoreActive;
    
    // 恢复子弹
    player.bullets = savedGameState.bullets.map(b => ({...b}));
    
    // 恢复敌人
    enemies = savedGameState.enemies.map(e => ({...e}));
    
    // 恢复buff
    buffs = savedGameState.buffs.map(b => ({...b}));
    
    // 恢复敌人子弹
    enemyBullets = savedGameState.enemyBullets.map(b => ({...b}));
    
    // 恢复追踪子弹
    trackingBullets = savedGameState.trackingBullets.map(b => ({...b}));
    
    // 恢复BOSS
    boss = savedGameState.boss ? {...savedGameState.boss} : null;
    bossSpawned = savedGameState.bossSpawned;
    bossHasAppeared = savedGameState.bossHasAppeared;
    bossAttackPattern = savedGameState.bossAttackPattern;
    bossAttackTimer = savedGameState.bossAttackTimer;
    bossAttackPhase = savedGameState.bossAttackPhase;
    
    // 恢复游戏参数
    gameSpeed = savedGameState.gameSpeed;
    enemySpeed = savedGameState.enemySpeed;
    enemySpawnRate = savedGameState.enemySpawnRate;
    bulletCooldown = savedGameState.bulletCooldown;
    frameCount = savedGameState.frameCount;
    autoFire = savedGameState.autoFire;
    
    // 更新自动开火按钮状态
    if (autoFire) {
        autoFireButton.classList.add('active');
    } else {
        autoFireButton.classList.remove('active');
    }
    
    // 隐藏继续按钮
    continueButton.style.display = 'none';
}

// 更新分数显示
function updateScoreDisplay() {
    highScoreElement.textContent = highScore;
    totalScoreElement.textContent = totalScore;
    shopTotalScoreElement.textContent = totalScore;
    
    // 更新商店物品的兑换次数
    document.getElementById('doubleScoreCount').textContent = shopItems.doubleScore.count;
    document.getElementById('shieldCount').textContent = shopItems.shield.count;
    document.getElementById('doubleBulletCount').textContent = shopItems.doubleBullet.count;
}

// 保存积分到localStorage
function saveScore() {
    localStorage.setItem('highScore', highScore);
    localStorage.setItem('totalScore', totalScore);
    localStorage.setItem('doubleScoreCount', shopItems.doubleScore.count);
    localStorage.setItem('shieldCount', shopItems.shield.count);
    localStorage.setItem('doubleBulletCount', shopItems.doubleBullet.count);
}

// 商店按钮点击事件
shopButton.addEventListener('click', () => {
    startScreen.style.display = 'none';
    shopScreen.style.display = 'block';
    updateScoreDisplay();
});

// 关闭商店按钮点击事件
closeShopButton.addEventListener('click', () => {
    shopScreen.style.display = 'none';
    startScreen.style.display = 'block';
    updateScoreDisplay();
});

// 商店物品兑换事件
document.querySelectorAll('.shop-buy').forEach(button => {
    button.addEventListener('click', (e) => {
        const item = e.target.dataset.item;
        const shopItem = shopItems[item];
        
        if (totalScore >= shopItem.cost && shopItem.count < shopItem.maxCount) {
            // 扣除积分
            totalScore -= shopItem.cost;
            // 增加兑换次数
            shopItem.count++;
            // 保存数据
            saveScore();
            // 更新显示
            updateScoreDisplay();
            
            // 播放音效
            audio.buff.currentTime = 0;
            audio.buff.play().catch(e => console.log('Audio play failed:', e));
        } else if (totalScore < shopItem.cost) {
            alert('积分不足！');
        } else if (shopItem.count >= shopItem.maxCount) {
            alert('已达到最大兑换次数！');
        }
    });
});

// 点击开始按钮开始游戏
startButton.addEventListener('click', () => {
    startGame(false);
});

// 点击继续按钮继续游戏
continueButton.addEventListener('click', () => {
    startGame(true);
});

// 点击画布移动飞机（游戏运行时）或开始游戏（游戏未运行时）
canvas.addEventListener('click', (e) => {
    if (gameRunning) {
        // 游戏运行时，点击移动飞机到点击位置
        const canvasRect = canvas.getBoundingClientRect();
        const clickX = e.clientX - canvasRect.left;
        const clickY = e.clientY - canvasRect.top;
        
        // 设置触摸目标位置
        touchMoveX = e.clientX;
        touchMoveY = e.clientY;
        isTouching = true;
        
        // 1秒后停止触摸
        setTimeout(() => {
            isTouching = false;
        }, 1000);
    } else {
        // 游戏未运行时，开始游戏
        startGame(false);
    }
});

// 胜利画面按钮事件
victoryRestartButton.addEventListener('click', () => {
    victoryScreen.style.display = 'none';
    startScreen.style.display = 'block';
    updateScoreDisplay();
    resetGameState();
});

victoryShopButton.addEventListener('click', () => {
    victoryScreen.style.display = 'none';
    startScreen.style.display = 'block';
    shopScreen.style.display = 'block';
    updateScoreDisplay();
});

// 初始化游戏
updateScoreDisplay();
resetGameState();
