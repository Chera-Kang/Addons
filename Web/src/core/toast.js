/**
 * 통합 토스트 알림 매니저 (Toast Manager)
 * 앱 전체에서 일관된 애니메이션과 스타일로 알림 메시지를 표시합니다.
 */

class ToastService {
    constructor() {
        this.container = null;
        this.currentToast = null;
        this.timer = null;
    }

    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'app-toast-container';
            this.container.className = 'app-toast-container';
            document.body.appendChild(this.container);
        }
    }

    /**
     * 토스트 메시지를 표시합니다.
     * @param {string} message - 표시할 메시지 또는 HTML
     * @param {Object} [options={}]
     * @param {number} [options.duration=2500] - 노출 시간(ms)
     * @param {string} [options.type='info'] - 'info' | 'success' | 'winner' | 'warning' | 'error'
     * @param {boolean} [options.persistent=false] - 자동 닫힘 비활성화 여부
     * @param {Function} [options.onClose] - 닫힐 때 콜백
     */
    show(message, options = {}) {
        this.init();

        const {
            duration = 2200,
            type = 'info',
            persistent = false,
            onClose = null
        } = options;

        // 기존 타이머 클리어
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }

        // 기존 토스트 제거
        if (this.currentToast) {
            this.currentToast.remove();
            this.currentToast = null;
        }

        const toastEl = document.createElement('div');
        toastEl.className = `app-toast toast-${type}`;
        toastEl.innerHTML = `
            <div class="toast-content">${message}</div>
        `;

        this.container.appendChild(toastEl);
        this.currentToast = toastEl;

        // 트리거 애니메이션 (next tick)
        requestAnimationFrame(() => {
            toastEl.classList.add('show');
        });

        if (!persistent) {
            this.timer = setTimeout(() => {
                this.hide(onClose);
            }, duration);
        }
    }

    /**
     * 현재 표시 중인 토스트를 닫습니다.
     * @param {Function} [onClose]
     */
    hide(onClose = null) {
        if (!this.currentToast) {
            if (onClose) onClose();
            return;
        }

        const toastEl = this.currentToast;
        toastEl.classList.remove('show');
        toastEl.classList.add('hide');

        setTimeout(() => {
            toastEl.remove();
            if (this.currentToast === toastEl) {
                this.currentToast = null;
            }
            if (onClose) onClose();
        }, 300);
    }

    /**
     * 당첨/결과 축하 토스트 헬퍼
     * @param {string} title 
     * @param {string} winnerText 
     * @param {Function} [onClose] 
     */
    winner(title, winnerText, onClose = null) {
        const html = `
            <div class="toast-winner-title">🎉 ${title} 🎉</div>
            <div class="toast-winner-name">${winnerText}</div>
        `;
        this.show(html, { type: 'winner', duration: 2500, onClose });
    }
}

export const toast = new ToastService();
