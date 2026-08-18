/**
 * 기능 레지스트리 (Feature Registry & Plugin System)
 * 새로운 모듈/기능을 유연하게 등록하고 라이프사이클(초기화, 렌더링, 클린업)을 중앙에서 관리합니다.
 */

export class FeatureRegistry {
    constructor() {
        this.features = new Map();
        this.activeFeatureId = null;
        this.currentCleanup = null;
        this.listeners = new Set();
    }

    /**
     * 신규 기능을 레지스트리에 등록합니다.
     * @param {Object} feature
     * @param {string} feature.id - 고유 식별자 (예: 'memo', 'roulette')
     * @param {string} feature.name - 표시 이름 (예: '메모')
     * @param {string} [feature.icon] - 아이콘 (이모지 또는 SVG HTML)
     * @param {string} [feature.category='main'] - 소속 메뉴 카테고리 ('main' | 'tools' | 'custom' 등)
     * @param {Function} [feature.init] - 초기 1회 실행되는 초기화 함수 (context 전달)
     * @param {Function} feature.render - 화면 렌더링 함수 (container, context 전달) -> 클린업 함수 반환 가능
     * @param {Function} [feature.cleanup] - 탭 전환 시 정리 함수
     * @param {Function} [feature.onResize] - 윈도우 리사이즈 핸들러
     * @param {Object} [feature.meta] - 기타 추가 정보
     */
    register(feature) {
        if (!feature.id || typeof feature.render !== 'function') {
            throw new Error(`[FeatureRegistry] Invalid feature definition: id and render() are required.`);
        }
        if (this.features.has(feature.id)) {
            console.warn(`[FeatureRegistry] Overwriting feature with id: "${feature.id}"`);
        }
        this.features.set(feature.id, feature);
        this.notifyChange();
    }

    /**
     * 등록된 모든 기능 목록을 반환합니다.
     * @param {string} [category] - 특정 카테고리로 필터링
     * @returns {Object[]}
     */
    getAll(category = null) {
        const list = Array.from(this.features.values());
        if (category) {
            return list.filter(f => f.category === category);
        }
        return list;
    }

    /**
     * 특정 기능 정의를 조회합니다.
     * @param {string} id 
     * @returns {Object|undefined}
     */
    get(id) {
        return this.features.get(id);
    }

    /**
     * 모든 등록된 모듈의 1회성 초기화(init)를 일괄 실행합니다.
     * @param {Object} context - 전역 컨텍스트 (스토리지, 토스트, 이벤트 버스 등)
     */
    initAll(context) {
        for (const feature of this.features.values()) {
            if (typeof feature.init === 'function') {
                try {
                    feature.init(context);
                } catch (err) {
                    console.error(`[FeatureRegistry] Error initializing feature "${feature.id}":`, err);
                }
            }
        }
    }

    /**
     * 특정 기능을 화면에 활성화(렌더링)합니다.
     * @param {string} id - 활성화할 기능 ID
     * @param {HTMLElement} container - 렌더링할 부모 DOM 요소
     * @param {Object} context - 전역 컨텍스트
     * @returns {boolean}
     */
    activate(id, container, context = {}) {
        const feature = this.features.get(id);
        if (!feature) {
            console.error(`[FeatureRegistry] Feature not found: "${id}"`);
            return false;
        }

        // 1. 이전 기능의 클린업 수행
        this.cleanupCurrent();

        // 2. 새로운 기능 렌더링
        try {
            const cleanupResult = feature.render(container, context);
            if (typeof cleanupResult === 'function') {
                this.currentCleanup = cleanupResult;
            } else if (typeof feature.cleanup === 'function') {
                this.currentCleanup = () => feature.cleanup();
            }
            this.activeFeatureId = id;
            this.notifyChange();
            return true;
        } catch (err) {
            console.error(`[FeatureRegistry] Error rendering feature "${id}":`, err);
            container.innerHTML = `
                <div class="feature-error-state">
                    <p>기능을 불러오는 중 오류가 발생했습니다.</p>
                    <small>${err.message}</small>
                </div>
            `;
            return false;
        }
    }

    /**
     * 현재 활성화된 기능의 정리를 수행합니다.
     */
    cleanupCurrent() {
        if (typeof this.currentCleanup === 'function') {
            try {
                this.currentCleanup();
            } catch (err) {
                console.error('[FeatureRegistry] Error in cleanup:', err);
            }
            this.currentCleanup = null;
        }
    }

    /**
     * 현재 활성화된 기능 ID를 반환합니다.
     * @returns {string|null}
     */
    getActiveId() {
        return this.activeFeatureId;
    }

    /**
     * 리사이즈 이벤트를 현재 활성화된 기능에 전파합니다.
     */
    handleResize() {
        const active = this.features.get(this.activeFeatureId);
        if (active && typeof active.onResize === 'function') {
            active.onResize();
        }
    }

    /**
     * 상태 변경 리스너 구독
     */
    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    notifyChange() {
        for (const listener of this.listeners) {
            listener(this);
        }
    }
}

export const featureRegistry = new FeatureRegistry();
