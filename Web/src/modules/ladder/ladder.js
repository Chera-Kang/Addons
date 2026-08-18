/**
 * 사다리 타기 기능 모듈 (Ladder Module)
 * 참가자 수 설정, 동적 사다리 라인 생성, 3D/2D 추적 애니메이션 및 당첨 연출을 제공합니다.
 */

import { toast } from '../../core/toast.js';

let playerCount = 2;
let contentElement = null;
let isPlaying = false;
let step = 'setup'; // 'setup' | 'game'
let ladderLines = [];
let winningIndex = 0;
let animationFrameId = null;
let horizontalLinesReady = false;
let hasFinished = false;
let resizeObserver = null;
let countdownTimer = null;

export const ladderModule = {
    id: 'ladder',
    name: '사다리',
    icon: '🪜',
    category: 'main',

    init(context) {
        // 초기화
    },

    render(container, context) {
        contentElement = container;

        if (step === 'setup') {
            renderSetup();
        } else {
            renderGame();
        }

        if (resizeObserver) resizeObserver.disconnect();
        resizeObserver = new ResizeObserver(() => {
            window.requestAnimationFrame(() => {
                if (step === 'game') initLadderCanvas();
            });
        });

        if (contentElement) resizeObserver.observe(contentElement);

        return () => {
            if (resizeObserver) {
                resizeObserver.disconnect();
                resizeObserver = null;
            }
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
            if (countdownTimer) {
                clearInterval(countdownTimer);
                countdownTimer = null;
            }
        };
    },

    onResize() {
        if (step === 'game') initLadderCanvas();
    }
};

function renderSetup() {
    if (!contentElement) return;
    contentElement.className = 'content ladder-view setup-page';
    contentElement.innerHTML = `
        <div class="ladder-main-wrapper">
            <div class="ladder-setup-box">
                <div class="setup-icon">👥</div>
                <h3 class="setup-title">참가 인원수 설정</h3>
                <p class="setup-desc">2명에서 10명까지 사다리 타기에 참여할 수 있습니다.</p>
                <div class="player-picker">
                    <button id="minus-player" class="picker-btn" ${playerCount <= 2 ? 'disabled' : ''}>-</button>
                    <span class="player-count" id="playerCountDisplay">${playerCount}</span>
                    <button id="plus-player" class="picker-btn" ${playerCount >= 10 ? 'disabled' : ''}>+</button>
                </div>
                <button id="start-ladder-setup" class="btn-button btn-primary btn-start-game">시작하기</button>
            </div>
        </div>
    `;

    document.getElementById('minus-player')?.addEventListener('click', () => {
        if (playerCount > 2) {
            playerCount--;
            renderSetup();
        }
    });

    document.getElementById('plus-player')?.addEventListener('click', () => {
        if (playerCount < 10) {
            playerCount++;
            renderSetup();
        }
    });

    document.getElementById('start-ladder-setup')?.addEventListener('click', () => {
        step = 'game';
        renderGame();
    });
}

function renderGame() {
    if (!contentElement) return;
    contentElement.className = 'content ladder-view';
    contentElement.innerHTML = `
        <div class="ladder-main-wrapper">
            <div class="ladder-game-container">
                <div id="ladder-countdown" class="ladder-countdown"></div>
                
                <!-- 상단 결과 (가려진 필드) -->
                <div class="ladder-top-labels" id="top-labels">
                    ${Array.from({ length: playerCount }, (_, i) => `<div class="top-result-item" id="top-${i}">?</div>`).join('')}
                </div>
                
                <!-- 사다리 캔버스 -->
                <div class="ladder-canvas-container">
                    <canvas id="ladder-canvas"></canvas>
                </div>
                
                <!-- 하단 번호(사람) -->
                <div class="ladder-bottom-labels" id="bottom-labels">
                    ${Array.from({ length: playerCount }, (_, i) => `<div class="bottom-label-item" data-idx="${i}">${i + 1}</div>`).join('')}
                </div>
            </div>

            <div class="ladder-footer">
                <button id="roll-button" class="btn-button btn-primary btn-game-action">시작!</button>
                <button id="reset-ladder" class="btn-button btn-secondary btn-game-action">다시 설정</button>
            </div>
        </div>
    `;

    setTimeout(initLadderCanvas, 0);

    document.getElementById('roll-button')?.addEventListener('click', startLadderAnimation);
    document.getElementById('reset-ladder')?.addEventListener('click', () => {
        if (isPlaying) return;
        step = 'setup';
        isPlaying = false;
        hasFinished = false;
        horizontalLinesReady = false;
        ladderLines = [];
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        if (countdownTimer) clearInterval(countdownTimer);
        renderSetup();
    });
}

function initLadderCanvas() {
    const canvas = document.getElementById('ladder-canvas');
    if (!canvas) return;
    const container = canvas.parentElement;

    const dpr = window.devicePixelRatio || 1;
    const width = container.clientWidth;
    const height = container.clientHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    if (ladderLines.length === 0) {
        generateLadderLines();
    }

    drawLadder(ctx, width, height);
}

function generateLadderLines() {
    ladderLines = [];
    const horizontalLineCount = 6;

    for (let i = 0; i < playerCount - 1; i++) {
        for (let j = 0; j < horizontalLineCount; j++) {
            const relY = Math.random() * 0.8 + 0.1;
            ladderLines.push({
                xStart: i,
                relY: relY
            });
        }
    }
    winningIndex = Math.floor(Math.random() * playerCount);
}

function drawLadder(ctx, width, height, progress = {}) {
    ctx.clearRect(0, 0, width, height);

    const sectionWidth = width / playerCount;
    const margin = sectionWidth / 2;

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    // 1. 세로선
    for (let i = 0; i < playerCount; i++) {
        const x = margin + i * sectionWidth;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    // 2. 가로선
    if (horizontalLinesReady) {
        ctx.strokeStyle = '#94a3b8';
        ladderLines.forEach(line => {
            const x1 = margin + line.xStart * sectionWidth;
            const x2 = margin + (line.xStart + 1) * sectionWidth;
            const y = line.relY * height;
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.stroke();
        });
    }

    // 3. 진행 경로 애니메이션
    if (progress.active) {
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 5.5;

        progress.paths.forEach(path => {
            const getX = (relX) => margin + relX * sectionWidth;
            const getY = (relY) => relY * height;

            ctx.beginPath();
            ctx.moveTo(getX(path.points[0].relX), getY(path.points[0].relY));

            for (let i = 1; i < path.currentIndex; i++) {
                ctx.lineTo(getX(path.points[i].relX), getY(path.points[i].relY));
            }

            const p1 = path.points[path.currentIndex - 1];
            const p2 = path.points[path.currentIndex];
            if (p2) {
                const dx = p2.relX - p1.relX;
                const dy = p2.relY - p1.relY;
                ctx.lineTo(getX(p1.relX + dx * path.ratio), getY(p1.relY + dy * path.ratio));
            }
            ctx.stroke();
        });
    }
}

function startLadderAnimation() {
    if (isPlaying || hasFinished) return;
    isPlaying = true;

    setLadderControlsDisabled(true);
    horizontalLinesReady = true;
    revealTopLabels();

    const canvas = document.getElementById('ladder-canvas');
    if (canvas) initLadderCanvas();

    const countdownEl = document.getElementById('ladder-countdown');
    let count = 3;

    if (countdownTimer) clearInterval(countdownTimer);

    if (countdownEl) countdownEl.innerText = `${count}`;

    countdownTimer = setInterval(() => {
        count--;
        if (count > 0) {
            if (countdownEl) countdownEl.innerText = `${count}`;
        } else {
            clearInterval(countdownTimer);
            countdownTimer = null;
            if (countdownEl) countdownEl.innerText = '';
            runPaths();
        }
    }, 750);
}

function revealTopLabels() {
    const topLabels = document.getElementById('top-labels');
    if (!topLabels) return;
    const items = topLabels.querySelectorAll('.top-result-item');
    items.forEach((item, i) => {
        item.classList.add('show');
        if (i === winningIndex) {
            item.innerText = '🎯';
            item.classList.add('winner');
        } else {
            item.innerText = '❌';
        }
    });
}

function setLadderControlsDisabled(disabled) {
    const rollBtn = document.getElementById('roll-button');
    const resetBtn = document.getElementById('reset-ladder');
    if (rollBtn) rollBtn.disabled = disabled;
    if (resetBtn) resetBtn.disabled = disabled;
}

function runPaths() {
    const canvas = document.getElementById('ladder-canvas');
    if (!canvas) return;

    const paths = Array.from({ length: playerCount }, (_, startIdx) => {
        let currentIdx = startIdx;
        const points = [{ relX: startIdx, relY: 0 }];
        const sortedLines = [...ladderLines].sort((a, b) => a.relY - b.relY);

        sortedLines.forEach(line => {
            if (line.xStart === currentIdx) {
                points.push({ relX: currentIdx, relY: line.relY });
                currentIdx++;
                points.push({ relX: currentIdx, relY: line.relY });
            } else if (line.xStart === currentIdx - 1) {
                points.push({ relX: currentIdx, relY: line.relY });
                currentIdx--;
                points.push({ relX: currentIdx, relY: line.relY });
            }
        });

        points.push({ relX: currentIdx, relY: 1 });
        return {
            points,
            currentIndex: 1,
            ratio: 0,
            finalIdx: currentIdx
        };
    });

    function animate() {
        const canvasNow = document.getElementById('ladder-canvas');
        if (!canvasNow) return;
        const width = canvasNow.width / (window.devicePixelRatio || 1);
        const height = canvasNow.height / (window.devicePixelRatio || 1);

        let finished = false;
        const winnerPath = paths[winningIndex];

        if (winnerPath.currentIndex < winnerPath.points.length) {
            winnerPath.ratio += 0.12;
            if (winnerPath.ratio >= 1) {
                winnerPath.ratio = 0;
                winnerPath.currentIndex++;
            }
        } else {
            finished = true;
        }

        drawLadder(canvasNow.getContext('2d'), width, height, { active: true, paths: [winnerPath] });

        if (!finished) {
            animationFrameId = requestAnimationFrame(animate);
        } else {
            showResults(winnerPath);
        }
    }

    animate();
}

function showResults(winnerPath) {
    const bottomLabels = document.getElementById('bottom-labels');
    const playerItems = bottomLabels?.querySelectorAll('.bottom-label-item');
    const finalPlayerIdx = winnerPath.finalIdx;

    if (playerItems && playerItems[finalPlayerIdx]) {
        playerItems[finalPlayerIdx].classList.add('winner-person');
    }

    isPlaying = false;
    hasFinished = true;

    const rollBtn = document.getElementById('roll-button');
    const resetBtn = document.getElementById('reset-ladder');
    if (rollBtn) rollBtn.disabled = true;
    if (resetBtn) resetBtn.disabled = true;

    toast.winner('당첨', `${finalPlayerIdx + 1}번 당첨!`, () => {
        if (resetBtn) resetBtn.disabled = false;
    });
}
