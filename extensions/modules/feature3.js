// feature3.js

/* -------------------- 사다리 타기 기능 (Feature 3) -------------------- */
let playerCount = 2;
let contentElement;
let isPlaying = false;
let step = 'setup'; // setup, game
let ladderLines = []; // 가로선 데이터
let winningIndex = 0; // 당첨 위치
let animationFrameId;
let horizontalLinesReady = false; // 가로선 노출 여부
let hasFinished = false; // 게임 종료 여부
let resizeObserver;

/**
 * 사다리 타기 기능을 초기화합니다.
 * @param {HTMLElement} element - 콘텐츠를 표시할 부모 요소
 */
export function initLadderFeature(element) {
    if (element) contentElement = element;

    if (resizeObserver) resizeObserver.disconnect();
    resizeObserver = new ResizeObserver(() => {
        window.requestAnimationFrame(() => {
            if (step === 'game') initLadderCanvas();
        });
    });

    if (contentElement) resizeObserver.observe(contentElement);
}

/**
 * 사다리 타기 메인 화면을 표시하고 클린업 함수를 반환합니다.
 * @returns {Function} - 탭 전환 시 호출될 클린업 함수
 */
export function showLadder() {
    if (!contentElement) return null;

    contentElement.className = 'content';

    if (step === 'setup') {
        renderSetup();
    } else {
        renderGame();
    }

    return () => {
        if (resizeObserver) resizeObserver.disconnect();
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
}

function renderSetup() {
    contentElement.innerHTML = `
        <div class="ladder-main-wrapper setup-page">
            <div class="ladder-setup-box">
                <h3>👥 인원수 설정</h3>
                <div class="player-picker">
                    <button id="minus-player" class="weight-btn" ${playerCount <= 2 ? 'disabled' : ''}>-</button>
                    <span class="player-count">${playerCount}</span>
                    <button id="plus-player" class="weight-btn" ${playerCount >= 10 ? 'disabled' : ''}>+</button>
                </div>
                <button id="start-ladder-setup" class="btn-button btn-primary" style="width: 200px;">시작하기</button>
            </div>
        </div>
    `;

    document.getElementById('minus-player').onclick = () => {
        if (playerCount > 2) {
            playerCount--;
            renderSetup();
        }
    };
    document.getElementById('plus-player').onclick = () => {
        if (playerCount < 10) {
            playerCount++;
            renderSetup();
        }
    };
    document.getElementById('start-ladder-setup').onclick = () => {
        step = 'game';
        renderGame();
    };
}

function renderGame() {
    contentElement.innerHTML = `
        <div class="ladder-main-wrapper">
            <div class="ladder-game-container">
                <div id="ladder-countdown"></div>
                
                <!-- 상단 결과 (가려진 필드) -->
                <div class="ladder-top-labels" id="top-labels">
                    ${Array.from({ length: playerCount }, (_, i) => `<div class="bottom-item" id="top-${i}">?</div>`).join('')}
                </div>
                
                <!-- 사다리 캔버스 -->
                <div class="ladder-canvas-container">
                    <canvas id="ladder-canvas"></canvas>
                </div>
                
                <!-- 하단 번호(사람) -->
                <div class="ladder-bottom-labels" id="bottom-labels">
                    ${Array.from({ length: playerCount }, (_, i) => `<div class="label-item">${i + 1}</div>`).join('')}
                </div>
            </div>

            <div class="ladder-footer">
                <button id="roll-button" class="btn-button btn-primary" style="width: 200px;">시작!</button>
                <button id="reset-ladder" class="btn-button" style="width: 100px; margin-left: 10px;">다시 설정</button>
            </div>
        </div>
    `;

    // 캔버스 초기화 및 사다리 그리기
    setTimeout(initLadderCanvas, 0);

    document.getElementById('roll-button').onclick = startLadderAnimation;
    document.getElementById('reset-ladder').onclick = () => {
        if (isPlaying) return; // 실행 중엔 리셋 방지
        step = 'setup';
        isPlaying = false;
        hasFinished = false; // 리셋 시 상태 초기화
        horizontalLinesReady = false;
        ladderLines = []; // 라인 데이터 완전 초기화 (새로운 인원수 대응)
        cancelAnimationFrame(animationFrameId);
        renderSetup();
    };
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

    // 라인이 없으면 생성, 리사이즈시엔 기존 라인을 현재 크기에 맞춰 다시 그림
    if (ladderLines.length === 0) {
        generateLadderLines();
    }

    drawLadder(ctx, width, height);
}

function generateLadderLines() {
    ladderLines = [];
    const horizontalLineCount = 7; // 무작위 4개 라인으로 축소

    for (let i = 0; i < playerCount - 1; i++) {
        for (let j = 0; j < horizontalLineCount; j++) {
            // Y좌표를 0~1 사이의 상대값으로 저장
            const relY = Math.random() * 0.8 + 0.1; // 10% ~ 90% 구간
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
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    // 1. 세로선 그리기
    for (let i = 0; i < playerCount; i++) {
        const x = margin + i * sectionWidth;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    // 2. 가로선 그리기 (시작 후 혹은 결과 노출 시에만)
    if (horizontalLinesReady) {
        ladderLines.forEach(line => {
            const x1 = margin + line.xStart * sectionWidth;
            const x2 = margin + (line.xStart + 1) * sectionWidth;
            const y = line.relY * height; // 상대 좌표를 현재 높이에 맞춤
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.stroke();
        });
    }

    // 3. 진행 애니메이션 (있을 경우)
    if (progress.active) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 5;

        progress.paths.forEach(path => {
            const getX = (relX) => margin + relX * sectionWidth;
            const getY = (relY) => relY * height;

            ctx.beginPath();
            ctx.moveTo(getX(path.points[0].relX), getY(path.points[0].relY));

            for (let i = 1; i < path.currentIndex; i++) {
                ctx.lineTo(getX(path.points[i].relX), getY(path.points[i].relY));
            }

            // 현재 이동 중인 선분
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
    if (isPlaying || hasFinished) return; // 종료 후엔 다시 시작 불가
    isPlaying = true;

    setLadderControlsDisabled(true);

    // 시작하자마자 당첨 칸과 사다리 라인 공개
    horizontalLinesReady = true;
    revealTopLabels(); // 상단 당첨 결과 즉시 공개

    // 강제 리드로우 (라인 공개용)
    const canvas = document.getElementById('ladder-canvas');
    if (canvas) initLadderCanvas();

    const countdownEl = document.getElementById('ladder-countdown');
    let count = 3;

    const timer = setInterval(() => {
        if (count > 0) {
            countdownEl.innerText = count;
            count--;
        } else {
            clearInterval(timer);
            countdownEl.innerText = '';
            runPaths();
        }
    }, 800);
}

function revealTopLabels() {
    const topLabels = document.getElementById('top-labels');
    if (!topLabels) return;
    const items = topLabels.querySelectorAll('.bottom-item');
    items.forEach((item, i) => {
        item.classList.add('show');
        if (i === winningIndex) {
            item.innerText = '✅'; // 당첨: 초록색 동그라미 느낌
            item.classList.add('winner');
        } else {
            item.innerText = '❌'; // 꽝: 빨간색 가위표
        }
    });
}

function setLadderControlsDisabled(disabled) {
    const rollBtn = document.getElementById('roll-button');
    const resetBtn = document.getElementById('reset-ladder');
    if (rollBtn) {
        rollBtn.disabled = disabled;
    }
    if (resetBtn) {
        resetBtn.disabled = disabled;
    }
}

function runPaths() {
    const canvas = document.getElementById('ladder-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // 각 시작점으로부터의 경로 미리 계산 (상대 좌표 relX, relY 사용)
    const paths = Array.from({ length: playerCount }, (_, startIdx) => {
        let currentIdx = startIdx;
        const points = [{ relX: startIdx, relY: 0 }];

        // 가로선들을 Y축 좌표 순으로 정렬하여 추적
        const sortedLines = [...ladderLines].sort((a, b) => a.relY - b.relY);

        sortedLines.forEach(line => {
            if (line.xStart === currentIdx) {
                // 오른쪽으로 이동
                points.push({ relX: currentIdx, relY: line.relY });
                currentIdx++;
                points.push({ relX: currentIdx, relY: line.relY });
            } else if (line.xStart === currentIdx - 1) {
                // 왼쪽으로 이동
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
            winnerPath.ratio += 0.10; // 속도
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
    // 최종 도착한 사람(하단 번호) 강조
    const bottomLabels = document.getElementById('bottom-labels');
    const playerItems = bottomLabels.querySelectorAll('.label-item');
    const finalPlayerIdx = winnerPath.finalIdx;

    if (playerItems[finalPlayerIdx]) {
        playerItems[finalPlayerIdx].style.backgroundColor = '#48bb78';
        playerItems[finalPlayerIdx].style.color = '#fff';
        playerItems[finalPlayerIdx].style.borderColor = '#2f855a';
    }

    isPlaying = false;
    hasFinished = true; // 게임 완료 상태로 변경

    // 다시 시작 버튼은 계속 비활성화 유지, 다시 설정 버튼은 토스트 종료 후 활성화
    const rollBtn = document.getElementById('roll-button');
    const resetBtn = document.getElementById('reset-ladder');
    if (rollBtn) {
        rollBtn.disabled = true;
    }
    if (resetBtn) {
        resetBtn.disabled = true; // 토스트 표시 동안 비활성화 유지
    }

    // 돌림판 디자인과 동일한 당첨 토스트 표시
    showLadderToast(`<span class="winner-text">🎉 ${finalPlayerIdx + 1}번 당첨! 🎉</span>`, () => {
        if (resetBtn) {
            resetBtn.disabled = false; // 토스트 사라지면 활성화
        }
    });
}

function showLadderToast(message, onComplete = null) {
    let toast = document.getElementById('roulette-toast'); // 기존 CSS 활용을 위해 ID 공유
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'roulette-toast';
        toast.className = 'roulette-toast';
        document.body.appendChild(toast);
    }

    toast.innerHTML = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
        if (onComplete) onComplete(); // 토스트가 사라지면 콜백 실행
    }, 2000);
}
