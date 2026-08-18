// feature4.js

/* -------------------- 주사위 기능 (Feature 4 - 6 Sided Premium) -------------------- */
let contentElement;
let rotationX = -20;
let rotationY = 30;
let isDragging = false;
let startX, startY;
let isRolling = false;

let diceResizeObserver;

/**
 * 주사위 기능의 초기 설정을 수행합니다.
 * @param {HTMLElement} element - 콘텐츠를 표시할 부모 요소
 */
export function initDiceFeature(element) {
    if (element) contentElement = element;

    if (diceResizeObserver) diceResizeObserver.disconnect();
    diceResizeObserver = new ResizeObserver(() => {
        const stage = document.getElementById('dice-stage');
        if (stage) {
            const size = Math.min(stage.clientWidth, stage.clientHeight) * 0.45;
            const clampedSize = Math.max(70, Math.min(size, 250));
            document.documentElement.style.setProperty('--dice-size', `${clampedSize}px`);
        }
    });

    if (contentElement) diceResizeObserver.observe(contentElement);
}

/**
 * 주사위 메인 화면을 표시하고 이벤트 리스너 리얼 클린업 함수를 반환합니다.
 * @returns {Function} - 탭 전환 시 호출될 클린업 함수
 */
export function showDice() {
    if (!contentElement) return null;

    contentElement.innerHTML = `
        <div class="dice-main-wrapper">
            <div class="dice-stage" id="dice-stage">
                <div class="polyhedron" id="dice-body">
                    <div class="face face-1"><div class="dot"></div></div>
                    <div class="face face-2"><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-3"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-4"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-5"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-6"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                </div>
                <div id="dice-toast" class="dice-result-toast"></div>
            </div>

            <div class="dice-footer">
                <button id="roll-dice-btn" class="btn-button btn-primary" style="width: 200px;">굴리기!</button>
            </div>
        </div>
    `;

    const stage = document.getElementById('dice-stage');
    const body = document.getElementById('dice-body');
    const rollBtn = document.getElementById('roll-dice-btn');

    const updateRotation = () => {
        if (body) body.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
    };

    updateRotation();

    // 마우스 이벤트 핸들러 정의 (제거를 위해 필요)
    const onMouseDown = (e) => {
        if (isRolling) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
    };

    const onMouseMove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        rotationY += dx * 0.6;
        rotationX -= dy * 0.6;

        startX = e.clientX;
        startY = e.clientY;
        updateRotation();
    };

    const onMouseUp = () => isDragging = false;

    // 리스너 등록
    stage.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    rollBtn.onclick = () => {
        if (isRolling) return;
        isRolling = true;
        rollBtn.disabled = true;
        hideToast();

        body.classList.add('rolling');

        const result = Math.floor(Math.random() * 6) + 1;
        const extraSpinsX = 6 + Math.floor(Math.random() * 3);
        const extraSpinsY = 6 + Math.floor(Math.random() * 3);

        let targetX = 0, targetY = 0;
        switch (result) {
            case 1: targetX = 0; targetY = 0; break;
            case 2: targetX = 0; targetY = 180; break;
            case 3: targetX = 0; targetY = -90; break;
            case 4: targetX = 0; targetY = 90; break;
            case 5: targetX = -90; targetY = 0; break; 
            case 6: targetX = 90; targetY = 0; break;  
        }

        const currentBaseX = Math.round(rotationX / 360) * 360;
        const currentBaseY = Math.round(rotationY / 360) * 360;

        rotationX = currentBaseX + targetX + (extraSpinsX * 360);
        rotationY = currentBaseY + targetY + (extraSpinsY * 360);

        updateRotation();

        setTimeout(() => {
            if (!body) return; // 탭 이동 시 body가 null일 수 있음
            body.classList.remove('rolling');
            showToast(`🎉 ${result} 당첨 🎉`, () => {
                isRolling = false;
                if (rollBtn) rollBtn.disabled = false;
            });
        }, 2500);
    };

    // 탭 전환 시 정리 작업 반환
    return () => {
        if (diceResizeObserver) diceResizeObserver.disconnect();
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        if (stage) stage.removeEventListener('mousedown', onMouseDown);
        isDragging = false;
    };
}

let toastTimer = null;

function showToast(msg, onComplete = null) {
    const toast = document.getElementById('dice-toast');
    if (!toast) return;

    if (toastTimer) clearTimeout(toastTimer);

    toast.innerText = msg;
    toast.classList.add('show');

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
        if (onComplete) onComplete(); // 토스트가 사라지면 콜백 실행 (버튼 활성화 등)
    }, 2000);
}

function hideToast() {
    const toast = document.getElementById('dice-toast');
    if (toast) {
        toast.classList.remove('show');
        if (toastTimer) clearTimeout(toastTimer);
    }
}
