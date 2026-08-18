/**
 * 범용 스토리지 어댑터 (Storage Adapter)
 * Chrome Extension 환경(chrome.storage.local)과 Web 환경(localStorage)을 자동 감지하여
 * 동일한 Promise 기반 비동기 API로 스토리지를 조작합니다.
 */

class StorageService {
    constructor() {
        this.isChromeStorage = typeof chrome !== 'undefined' && 
                               Boolean(chrome?.storage?.local);
    }

    /**
     * 특정 키(문자열 또는 배열)의 데이터를 조회합니다.
     * @param {string|string[]} keys - 가져올 키 또는 키 배열
     * @returns {Promise<Record<string, any>>}
     */
    async get(keys) {
        const keyList = Array.isArray(keys) ? keys : [keys];

        if (this.isChromeStorage) {
            return new Promise((resolve) => {
                chrome.storage.local.get(keyList, (result) => {
                    resolve(result || {});
                });
            });
        }

        // Web localStorage Fallback
        const result = {};
        for (const key of keyList) {
            try {
                const raw = localStorage.getItem(key);
                result[key] = raw !== null ? JSON.parse(raw) : undefined;
            } catch (err) {
                console.warn(`[Storage] Failed to parse JSON for key "${key}":`, err);
                result[key] = localStorage.getItem(key);
            }
        }
        return result;
    }

    /**
     * 특정 키-값 쌍들을 저장합니다.
     * @param {Record<string, any>} items - 저장할 키-값 객체
     * @returns {Promise<void>}
     */
    async set(items) {
        if (this.isChromeStorage) {
            return new Promise((resolve) => {
                chrome.storage.local.set(items, () => {
                    resolve();
                });
            });
        }

        // Web localStorage Fallback
        for (const [key, value] of Object.entries(items)) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (err) {
                console.error(`[Storage] Failed to set item for key "${key}":`, err);
            }
        }
    }

    /**
     * 특정 키들을 스토리지에서 삭제합니다.
     * @param {string|string[]} keys - 삭제할 키 또는 키 배열
     * @returns {Promise<void>}
     */
    async remove(keys) {
        const keyList = Array.isArray(keys) ? keys : [keys];

        if (this.isChromeStorage) {
            return new Promise((resolve) => {
                chrome.storage.local.remove(keyList, () => {
                    resolve();
                });
            });
        }

        for (const key of keyList) {
            localStorage.removeItem(key);
        }
    }

    /**
     * 모든 스토리지를 초기화합니다.
     * @returns {Promise<void>}
     */
    async clear() {
        if (this.isChromeStorage) {
            return new Promise((resolve) => {
                chrome.storage.local.clear(() => {
                    resolve();
                });
            });
        }

        localStorage.clear();
    }
}

export const storage = new StorageService();
