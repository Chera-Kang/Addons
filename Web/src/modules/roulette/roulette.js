/**
 * 돌림판 기능 모듈 (Roulette Module)
 * 가중치 기반 확률 돌림판 및 캔버스 렌더링, 부드러운 회전 물리 효과를 제공합니다.
 */

import { toast } from '../../core/toast.js';

let items = [
    { id: 1, text: '항목 1', weight: 1 },
    { id: 2, text: '항목 2', weight: 1 }
];
let isSpinning = false;
let currentRotation = 0;
let contentElement = null;
let resizeObserver = null;

const COLORS = [
    "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF",
    "#FF9F40", "#00C9A7", "#845EC2", "#D65DB1", "#FF6F91"
];

export const rouletteModule = {
    id: 'roulette',
    name: '돌림판',
    icon: '🎯',
    category: 'main',

    init(context) {
        // 초기화
    },

    render(container, context) {
        contentElement = container;
        renderRouletteUI(contentElement);

        setTimeout(() => {
            setupCanvasSize();
            renderItemList();
            updateWheel();
        }, 0);

        if (resizeObserver) resizeObserver.disconnect();
        resizeObserver = new ResizeObserver(() => {
            window.requestAnimationFrame(() => {
                if (!document.getElementById('roulette-canvas')) return;
                setupCanvasSize();
                updateWheel();
            });
        });

        const leftArea = contentElement.querySelector('.roulette-left');
        if (leftArea) resizeObserver.observe(leftArea);

        return () => {
            if (resizeObserver) {
                resizeObserver.disconnect();
                resizeObserver = null;
            }
        };
    },

    onResize() {
        setupCanvasSize();
        updateWheel();
    }
};

function setupCanvasSize() {
    const canvas = document.getElementById('roulette-canvas');
    const wrapper = document.querySelector('.roulette-wheel-wrapper');
    const container = document.querySelector('.roulette-left');
    if (!canvas || !wrapper || !container) return;

    const padding = 50;
    const containerWidth = container.clientWidth - padding;
    const containerHeight = container.clientHeight - padding;
    const size = Math.max(160, Math.min(containerWidth, containerHeight, 480));

    wrapper.style.width = `${size}px`;
    wrapper.style.height = `${size}px`;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
}

function renderRouletteUI(container) {
    container.className = 'content roulette-view';
    container.innerHTML = `
        <div class="roulette-main-wrapper">
            <div class="roulette-container">
                <div class="roulette-left">
                    <div class="roulette-wheel-wrapper">
                        <div id="wheel-pointer" class="wheel-pointer">▼</div>
                        <canvas id="roulette-canvas"></canvas>
                    </div>
                </div>
                
                <div class="roulette-right">
                    <div class="input-header">
                        <div class="header-title-wrap">
                            <span class="header-title">항목 리스트</span>
                            <span class="badge-count" id="itemCountBadge">${items.length}/10</span>
                        </div>
                        <button id="add-item-btn" class="btn-button btn-primary btn-sm">+ 추가</button>
                    </div>
                    <div id="item-list-container" class="item-list-container"></div>
                </div>
            </div>

            <div class="roulette-footer">
                <button id="spin-button" class="btn-button btn-primary btn-spin">돌리기!</button>
            </div>
        </div>
    `;

    document.getElementById('add-item-btn')?.addEventListener('click', addItem);
    document.getElementById('spin-button')?.addEventListener('click', startSpin);

    checkAddButtonLimit();

    const listContainer = document.getElementById('item-list-container');
    if (listContainer) {
        listContainer.addEventListener('input', (e) => {
            if (e.target.classList.contains('item-input')) {
                const id = parseInt(e.target.dataset.id);
                updateItemText(id, e.target.value);
            }
        });

        listContainer.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            const id = parseInt(target.dataset.id);
            if (target.classList.contains('weight-btn')) {
                const delta = parseInt(target.dataset.delta);
                updateWeight(id, delta);
            } else if (target.classList.contains('del-btn')) {
                removeItem(id);
            }
        });
    }
}

function checkAddButtonLimit() {
    const addBtn = document.getElementById('add-item-btn');
    const badge = document.getElementById('itemCountBadge');
    if (badge) badge.textContent = `${items.length}/10`;
    if (!addBtn) return;
    addBtn.disabled = items.length >= 10;
}

function addItem() {
    if (isSpinning || items.length >= 10) return;
    clearWinnerHighlight();
    const newItem = { id: Date.now(), text: `항목 ${items.length + 1}`, weight: 1 };
    items.push(newItem);
    renderItemList();
    updateWheel();
    checkAddButtonLimit();
}

function clearWinnerHighlight() {
    const rows = document.querySelectorAll('.item-row');
    rows.forEach(row => row.classList.remove('winner-highlight'));
}

function setControlsDisabled(disabled) {
    const listContainer = document.getElementById('item-list-container');
    const addBtn = document.getElementById('add-item-btn');
    const spinBtn = document.getElementById('spin-button');

    if (spinBtn) spinBtn.disabled = disabled;
    if (addBtn) addBtn.disabled = disabled || items.length >= 10;

    if (listContainer) {
        const inputs = listContainer.querySelectorAll('input');
        const buttons = listContainer.querySelectorAll('button');
        inputs.forEach(input => input.disabled = disabled);
        buttons.forEach(btn => btn.disabled = disabled);
    }
}

function renderItemList() {
    const container = document.getElementById('item-list-container');
    if (!container) return;

    const isOnlyOneItem = items.length <= 1;

    container.innerHTML = items.map((item, idx) => `
        <div class="item-row" style="--item-color: ${COLORS[idx % COLORS.length]}">
            <span class="color-dot"></span>
            <input type="text" class="item-input" data-id="${item.id}" value="${escapeHtml(item.text)}" maxlength="15" placeholder="항목 이름" />
            <div class="weight-control">
                <button class="weight-btn" data-id="${item.id}" data-delta="-1" ${item.weight <= 1 ? 'disabled' : ''}>-</button>
                <span class="weight-num">${item.weight}</span>
                <button class="weight-btn" data-id="${item.id}" data-delta="1" ${item.weight >= 10 ? 'disabled' : ''}>+</button>
            </div>
            <button class="del-btn" data-id="${item.id}" ${isOnlyOneItem ? 'disabled' : ''} title="삭제">×</button>
        </div>
    `).join('');
}

function updateWheel() {
    const canvas = document.getElementById('roulette-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);

    const dpr = window.devicePixelRatio || 1;
    const drawWidth = canvas.width / dpr;
    const drawHeight = canvas.height / dpr;
    const centerX = drawWidth / 2;
    const centerY = drawHeight / 2;
    const radius = (Math.min(drawWidth, drawHeight) / 2) - 6;

    ctx.clearRect(0, 0, drawWidth, drawHeight);

    if (items.length === 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 4;
        ctx.stroke();
        return;
    }

    let startAngle = 0;

    // 슬라이스 배경 그리기
    items.forEach((item, i) => {
        const sliceAngle = (item.weight / totalWeight) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.fill();
        startAngle += sliceAngle;
    });

    // 구분선 및 텍스트 렌더링
    startAngle = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';

    items.forEach((item, i) => {
        const sliceAngle = (item.weight / totalWeight) * 2 * Math.PI;

        if (items.length > 1) {
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(
                centerX + Math.cos(startAngle) * radius,
                centerY + Math.sin(startAngle) * radius
            );
            ctx.stroke();
        }

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
        ctx.shadowBlur = 4;
        ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

        if (radius > 50) {
            let displayText = item.text || '';
            if (displayText.length > 7) {
                displayText = displayText.substring(0, 7) + "..";
            }
            ctx.fillText(displayText, radius - 15, 5);
        }
        ctx.restore();

        startAngle += sliceAngle;
    });

    // 테두리 및 중앙 핀
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 12, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();
}

function startSpin() {
    if (isSpinning || items.length === 0) return;
    isSpinning = true;
    clearWinnerHighlight();

    setControlsDisabled(true);
    toast.show("🎲 추첨 중...", { type: 'info', persistent: true });

    const canvas = document.getElementById('roulette-canvas');
    if (!canvas) {
        isSpinning = false;
        return;
    }

    const randomStop = Math.floor(Math.random() * 360);
    const totalDuration = 4.5;
    const extraRotations = 8;

    currentRotation += (extraRotations * 360) + randomStop;

    canvas.style.transition = `transform ${totalDuration}s cubic-bezier(0.12, 0.8, 0.15, 1)`;
    canvas.style.transform = `rotate(${currentRotation}deg)`;

    setTimeout(() => {
        isSpinning = false;
        determineResult();
    }, totalDuration * 1000);
}

function determineResult() {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let pointerAngle = (360 - (currentRotation % 360) + 270) % 360;
    let accumulatedAngle = 0;
    let winner = items[0];

    for (let item of items) {
        let sliceAngle = (item.weight / totalWeight) * 360;
        if (pointerAngle >= accumulatedAngle && pointerAngle < accumulatedAngle + sliceAngle) {
            winner = item;
            break;
        }
        accumulatedAngle += sliceAngle;
    }

    toast.winner('당첨', winner.text, () => {
        setControlsDisabled(false);
    });

    const inputs = document.querySelectorAll('.item-input');
    inputs.forEach(input => {
        if (parseInt(input.dataset.id) === winner.id) {
            const row = input.closest('.item-row');
            if (row) row.classList.add('winner-highlight');
        }
    });
}

function updateWeight(id, delta) {
    const item = items.find(i => i.id === id);
    if (item) {
        clearWinnerHighlight();
        item.weight = Math.max(1, Math.min(10, item.weight + delta));
        renderItemList();
        updateWheel();
    }
}

function removeItem(id) {
    clearWinnerHighlight();
    items = items.filter(i => i.id !== id);
    renderItemList();
    updateWheel();
    checkAddButtonLimit();
}

function updateItemText(id, val) {
    const item = items.find(i => i.id === id);
    if (item) {
        clearWinnerHighlight();
        item.text = val;
        updateWheel();
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
