// feature4.js

/* -------------------- 주사위 기능 (Feature 4 - 6 Sided Premium) -------------------- */
let contentElement;
let rotationX = -20;
let rotationY = 30;
let isDragging = false;
let startX, startY;
let isRolling = false;

let diceResizeObserver;

export function initDiceFeature(element) {
    if (element) contentElement = element;

    if (diceResizeObserver) diceResizeObserver.disconnect();
    diceResizeObserver = new ResizeObserver(() => {
        const stage = document.getElementById('dice-stage');
        if (stage) {
            // 최대 제한을 250px로 더욱 상향하여 거대 화면에 대응
            const size = Math.min(stage.clientWidth, stage.clientHeight) * 0.45;
            const clampedSize = Math.max(70, Math.min(size, 250));
            document.documentElement.style.setProperty('--dice-size', `${clampedSize}px`);
        }
    });

    // showDice가 호출된 후 stage가 렌더링되므로 관찰은 showDice 내부에서 수행하거나 
    // 여기서 contentElement를 관찰하되 내부 요소 상태를 체크해야 함.
    // 여기서는 간단히 init 시점에 contentElement를 관찰하도록 설정.
    if (contentElement) diceResizeObserver.observe(contentElement);
}

export function showDice() {
    if (!contentElement) return;

    // UI 렌더링 (D6 단일 모드)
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

    updateRotation();

    // 드래그 로직 (정방향)
    stage.onmousedown = (e) => {
        if (isRolling) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
    };

    window.onmousemove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        rotationY += dx * 0.6;
        rotationX -= dy * 0.6;

        startX = e.clientX;
        startY = e.clientY;
        updateRotation();
    };

    window.onmouseup = () => isDragging = false;

    // 굴리기 로직 (연속 회전 버그 수정)
    rollBtn.onclick = () => {
        if (isRolling) return;
        isRolling = true;
        rollBtn.disabled = true;
        hideToast();

        body.classList.add('rolling');

        const result = Math.floor(Math.random() * 6) + 1;

        // 회전량 계산: 현재 위치에서 최소 6바퀴 이상 무조건 더 회전
        const extraSpinsX = 6 + Math.floor(Math.random() * 3);
        const extraSpinsY = 6 + Math.floor(Math.random() * 3);

        let targetX = 0, targetY = 0;

        // 결과 숫자가 전면을 향하게 하는 각도
        switch (result) {
            case 1: targetX = 0; targetY = 0; break;
            case 2: targetX = 0; targetY = 180; break;
            case 3: targetX = 0; targetY = -90; break;
            case 4: targetX = 0; targetY = 90; break;
            case 5: targetX = -90; targetY = 0; break; // 위쪽
            case 6: targetX = 90; targetY = 0; break;  // 아래쪽
        }

        // 현재의 누적 각도를 기반으로 목표 각도 설정 (연속 회전 시 끊김 방지)
        const currentBaseX = Math.round(rotationX / 360) * 360;
        const currentBaseY = Math.round(rotationY / 360) * 360;

        rotationX = currentBaseX + targetX + (extraSpinsX * 360);
        rotationY = currentBaseY + targetY + (extraSpinsY * 360);

        updateRotation();

        setTimeout(() => {
            body.classList.remove('rolling');
            showToast(`🎉 ${result} 당첨 🎉`, () => {
                isRolling = false;
                rollBtn.disabled = false;
            });
        }, 2500);
    };

    function updateRotation() {
        body.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
    }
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
