/**
 * 주사위 기능 모듈 (Dice Module - 3D Polyhedron)
 * 3차원 CSS 트랜스폼 기반의 6면체 주사위 및 마우스 인터랙션, 회전 물리 애니메이션을 제공합니다.
 */

import { toast } from '../../core/toast.js';

let contentElement = null;
let rotationX = -20;
let rotationY = 30;
let isDragging = false;
let startX = 0;
let startY = 0;
let isRolling = false;
let diceResizeObserver = null;

export const diceModule = {
    id: 'dice',
    name: '주사위',
    icon: '🎲',
    category: 'main',

    init(context) {
        // 초기화
    },

    render(container, context) {
        contentElement = container;
        renderDiceUI(contentElement);

        const stage = document.getElementById('dice-stage');
        const body = document.getElementById('dice-body');
        const rollBtn = document.getElementById('roll-dice-btn');

        const updateRotation = () => {
            if (body) body.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
        };

        updateRotation();

        // 마우스 / 터치 드래그 인터랙션
        const onPointerDown = (e) => {
            if (isRolling) return;
            isDragging = true;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            startX = clientX;
            startY = clientY;
        };

        const onPointerMove = (e) => {
            if (!isDragging) return;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const dx = clientX - startX;
            const dy = clientY - startY;

            rotationY += dx * 0.6;
            rotationX -= dy * 0.6;

            startX = clientX;
            startY = clientY;
            updateRotation();
        };

        const onPointerUp = () => {
            isDragging = false;
        };

        stage?.addEventListener('mousedown', onPointerDown);
        stage?.addEventListener('touchstart', onPointerDown, { passive: true });
        window.addEventListener('mousemove', onPointerMove);
        window.addEventListener('touchmove', onPointerMove, { passive: true });
        window.addEventListener('mouseup', onPointerUp);
        window.addEventListener('touchend', onPointerUp);

        // 굴리기 버튼
        rollBtn?.addEventListener('click', () => {
            if (isRolling) return;
            isRolling = true;
            rollBtn.disabled = true;

            body?.classList.add('rolling');

            const result = Math.floor(Math.random() * 6) + 1;
            const extraSpinsX = 5 + Math.floor(Math.random() * 3);
            const extraSpinsY = 5 + Math.floor(Math.random() * 3);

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
                if (!body) return;
                body.classList.remove('rolling');
                toast.winner('주사위 결과', `${result}번`, () => {
                    isRolling = false;
                    if (rollBtn) rollBtn.disabled = false;
                });
            }, 2300);
        });

        // 반응형 주사위 크기 조절
        if (diceResizeObserver) diceResizeObserver.disconnect();
        diceResizeObserver = new ResizeObserver(() => {
            if (stage) {
                const size = Math.min(stage.clientWidth, stage.clientHeight) * 0.4;
                const clampedSize = Math.max(80, Math.min(size, 220));
                document.documentElement.style.setProperty('--dice-size', `${clampedSize}px`);
            }
        });

        if (stage) diceResizeObserver.observe(stage);

        return () => {
            if (diceResizeObserver) {
                diceResizeObserver.disconnect();
                diceResizeObserver = null;
            }
            stage?.removeEventListener('mousedown', onPointerDown);
            stage?.removeEventListener('touchstart', onPointerDown);
            window.removeEventListener('mousemove', onPointerMove);
            window.removeEventListener('touchmove', onPointerMove);
            window.removeEventListener('mouseup', onPointerUp);
            window.removeEventListener('touchend', onPointerUp);
            isDragging = false;
        };
    }
};

function renderDiceUI(container) {
    container.className = 'content dice-view';
    container.innerHTML = `
        <div class="dice-main-wrapper">
            <div class="dice-stage" id="dice-stage" title="마우스로 주사위를 드래그하여 회전할 수 있습니다">
                <div class="polyhedron" id="dice-body">
                    <div class="face face-1"><div class="dot"></div></div>
                    <div class="face face-2"><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-3"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-4"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-5"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-6"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                </div>
                <div class="drag-hint">💡 드래그하여 3D 회전</div>
            </div>

            <div class="dice-footer">
                <button id="roll-dice-btn" class="btn-button btn-primary btn-spin">주사위 굴리기!</button>
            </div>
        </div>
    `;
}
