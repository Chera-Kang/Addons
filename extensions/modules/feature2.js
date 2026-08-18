// feature2.js

/* -------------------- 돌림판 기능 (Feature 2) -------------------- */
let items = [
    { id: 1, text: '항목 1', weight: 1 },
    { id: 2, text: '항목 2', weight: 1 }
];
let isSpinning = false;
let currentRotation = 0;
let contentElement;
let resizeObserver;

/**
 * 돌림판 기능을 초기화합니다.
 * @param {HTMLElement} element - 콘텐츠를 표시할 부모 요소
 * @param {boolean} shouldRender - 즉시 렌더링할지 여부
 * @returns {Function} - 탭 전환 시 호출될 클린업 함수
 */
export function initFeature2(element, shouldRender = true) {
    if (element) contentElement = element;

    if (shouldRender) {
        renderRouletteUI(contentElement);

        setTimeout(() => {
            setupCanvasSize();
            renderItemList();
            updateWheel();
        }, 0);
    }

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

    // 탭 전환 시 정리 작업
    return () => {
        if (resizeObserver) {
            resizeObserver.disconnect();
        }
        // 회전 중일 경우 중단 로직은 현재 캔버스 애니메이션 기반이라 탭 전환 시 DOM 제거로 자연스럽게 정지됨
    };
}

function setupCanvasSize() {
    const canvas = document.getElementById('roulette-canvas');
    const wrapper = document.querySelector('.roulette-wheel-wrapper');
    const container = document.querySelector('.roulette-left');
    if (!canvas || !wrapper || !container) return;

    const padding = 60;
    const containerWidth = container.clientWidth - padding;
    const containerHeight = container.clientHeight - padding;
    const size = Math.max(150, Math.min(containerWidth, containerHeight));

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
    container.className = 'content';

    container.innerHTML = `
        <div class="roulette-main-wrapper">
            <div class="roulette-container">
                <div class="roulette-left">
                    <div class="roulette-wheel-wrapper">
                        <div id="wheel-pointer">▼</div>
                        <canvas id="roulette-canvas"></canvas>
                    </div>
                </div>
                
                <div class="roulette-right">
                    <div class="input-header">
                        <span>항목 리스트</span>
                        <button id="add-item-btn" class="btn-button" style="padding: 4px 10px; font-size: 12px;">추가</button>
                    </div>
                    <div id="item-list-container"></div>
                </div>
            </div>

            <div class="roulette-footer">
                <button id="spin-button" class="btn-button btn-primary" style="width: 200px;">돌리기!</button>
            </div>
        </div>
    `;

    document.getElementById('add-item-btn').addEventListener('click', addItem);
    document.getElementById('spin-button').addEventListener('click', startSpin);

    checkAddButtonLimit();

    const listContainer = document.getElementById('item-list-container');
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

function checkAddButtonLimit() {
    const addBtn = document.getElementById('add-item-btn');
    if (!addBtn) return;

    if (items.length >= 10) {
        addBtn.disabled = true;
    } else {
        addBtn.disabled = false;
    }
}

function addItem() {
    if (isSpinning || items.length >= 10) return;
    clearWinnerHighlight(); // 조작 시 하이라이트 제거
    const newItem = { id: Date.now(), text: `항목 ${items.length + 1}`, weight: 1 };
    items.push(newItem);
    renderItemList();
    updateWheel();
    checkAddButtonLimit();
}

/**
 * 당첨 하이라이트 제거
 */
function clearWinnerHighlight() {
    const rows = document.querySelectorAll('.item-row');
    rows.forEach(row => row.classList.remove('winner-highlight'));
}

/**
 * 돌림판 가동 중 리스트 조작을 방지하기 위한 비활성화 처리
 */
function setControlsDisabled(disabled) {
    const listContainer = document.getElementById('item-list-container');
    const addBtn = document.getElementById('add-item-btn');

    // 리스트 컨테이너가 없으면 (다른 탭으로 이동 등) 중단
    if (!listContainer) return;

    const inputs = listContainer.querySelectorAll('input');
    const buttons = listContainer.querySelectorAll('button');

    if (addBtn) addBtn.disabled = disabled;
    if (inputs) inputs.forEach(input => input.disabled = disabled);
    if (buttons) buttons.forEach(btn => btn.disabled = disabled);

    // 추가 버튼은 10개 제한 로직이 있으므로 해제 시 다시 확인
    if (!disabled) {
        checkAddButtonLimit();
    }
}

function renderItemList() {
    const container = document.getElementById('item-list-container');
    if (!container) return;

    const isOnlyOneItem = items.length <= 1;

    container.innerHTML = items.map((item) => `
        <div class="item-row">
            <input type="text" class="item-input" data-id="${item.id}" value="${item.text}" maxlength="10">
            <div class="weight-control">
                <button class="weight-btn" data-id="${item.id}" data-delta="-1" ${item.weight <= 1 ? 'disabled' : ''}>-</button>
                <span>${item.weight}</span>
                <button class="weight-btn" data-id="${item.id}" data-delta="1" ${item.weight >= 10 ? 'disabled' : ''}>+</button>
            </div>
            <button class="del-btn" data-id="${item.id}" ${isOnlyOneItem ? 'disabled' : ''}>×</button>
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
    const radius = (Math.min(drawWidth, drawHeight) / 2) - 5;

    ctx.clearRect(0, 0, drawWidth, drawHeight);

    if (items.length === 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#ddd';
        ctx.stroke();
        return;
    }

    let startAngle = 0;
    const colors = ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40"];

    items.forEach((item, i) => {
        const sliceAngle = (item.weight / totalWeight) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        startAngle += sliceAngle;
    });

    startAngle = 0;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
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
        ctx.fillStyle = "#fff";
        ctx.font = "bold 13px Arial";
        if (radius > 50) {
            let displayText = item.text;
            if (displayText.length > 5) {
                displayText = displayText.substring(0, 5) + "..";
            }
            ctx.fillText(displayText, radius - 15, 5);
        }
        ctx.restore();

        startAngle += sliceAngle;
    });

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.stroke();
}

function startSpin() {
    if (isSpinning || items.length === 0) return;
    isSpinning = true;
    clearWinnerHighlight(); // 새로 돌릴 때 이전 하이라이트 제거

    const spinBtn = document.getElementById('spin-button');
    if (spinBtn) spinBtn.disabled = true;

    showToast("🎲 추첨 중... 🎲", true); // 고정 토스트 (회전 중)
    setControlsDisabled(true); // 리스트 조작 비활성화

    const canvas = document.getElementById('roulette-canvas');
    if (!canvas) {
        isSpinning = false;
        return;
    }
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    const randomStop = Math.floor(Math.random() * 360);

    const totalDuration = 5;
    const extraRotations = 10;

    currentRotation += (extraRotations * 360) + randomStop;

    canvas.style.transition = `transform ${totalDuration}s cubic-bezier(0.15, 0, 0.1, 1)`;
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

    showToast(`🎉 당첨 🎉<br><span class="winner-text">${winner.text}</span>`, false, () => {
        setControlsDisabled(false); // 토스트가 사라지면 조작 다시 활성화
        const spinBtn = document.getElementById('spin-button');
        if (spinBtn) spinBtn.disabled = false;
    });

    // 리스트에서 당첨 항목 강조
    const inputs = document.querySelectorAll('.item-input');
    inputs.forEach(input => {
        if (parseInt(input.dataset.id) === winner.id) {
            const row = input.closest('.item-row');
            if (row) row.classList.add('winner-highlight');
        }
    });
}

function showToast(message, isPersistent = false, onComplete = null) {
    let toast = document.getElementById('roulette-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'roulette-toast';
        toast.className = 'roulette-toast';
        document.body.appendChild(toast);
    }

    toast.innerHTML = message;
    toast.classList.add('show');

    if (!isPersistent) {
        setTimeout(() => {
            toast.classList.remove('show');
            if (onComplete) onComplete();
        }, 2000);
    }
}

function updateWeight(id, delta) {
    const item = items.find(i => i.id === id);
    if (item) {
        clearWinnerHighlight(); // 조작 시 하이라이트 제거
        item.weight = Math.max(1, Math.min(10, item.weight + delta));
        renderItemList();
        updateWheel();
    }
}

function removeItem(id) {
    clearWinnerHighlight(); // 조작 시 하이라이트 제거
    items = items.filter(i => i.id !== id);
    renderItemList();
    updateWheel();
    checkAddButtonLimit();
}

function updateItemText(id, val) {
    const item = items.find(i => i.id === id);
    if (item) {
        clearWinnerHighlight(); // 글자 입력 시 하이라이트 제거
        item.text = val;
        updateWheel();
    }
}