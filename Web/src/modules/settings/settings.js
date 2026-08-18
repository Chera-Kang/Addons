/**
 * 설정 및 정보 모듈 (Settings & About Module)
 * 앱 버전 정보, 개발자 정보, 데이터 백업/복원(Export/Import) 및 향후 테마 설정을 제공합니다.
 */

import { storage } from '../../core/storage.js';
import { toast } from '../../core/toast.js';

export const settingsModule = {
    id: 'settings',
    name: '설정',
    icon: '⚙️',
    category: 'system',

    init(context) {
        // 설정 모듈 초기화
    },

    render(container, context) {
        container.className = 'content settings-view';
        container.innerHTML = `
            <div class="settings-container">
                <div class="settings-card">
                    <div class="settings-header">
                        <div class="app-brand-icon">✨</div>
                        <h2 class="app-brand-title">Addons</h2>
                        <span class="app-badge">Web Edition v1.0.0</span>
                    </div>
                    <p class="app-description">
                        메모, 가중치 돌림판, 동적 사다리 타기, 3D 주사위 등 다양한 유틸리티 도구를 제공하는 멀티툴 웹 애플리케이션입니다.
                    </p>

                    <hr class="settings-divider" />

                    <div class="settings-section">
                        <h4 class="section-title">📦 데이터 백업 및 복원</h4>
                        <p class="section-desc">저장된 메모 및 설정 데이터를 JSON 파일로 내보내거나 불러올 수 있습니다.</p>
                        <div class="backup-actions">
                            <button id="btnExportData" class="btn-button">💾 데이터 백업 (Export)</button>
                            <label class="btn-button btn-outline file-input-label">
                                📂 데이터 복원 (Import)
                                <input type="file" id="importFileInput" accept=".json" style="display: none;" />
                            </label>
                        </div>
                    </div>

                    <hr class="settings-divider" />

                    <div class="settings-section info-section">
                        <h4 class="section-title">ℹ️ 정보</h4>
                        <div class="info-row">
                            <span class="info-label">제작</span>
                            <span class="info-value">강기</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">플랫폼</span>
                            <span class="info-value">Web Standalone / Cross-Platform</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Contact</span>
                            <a href="mailto:chera.workspace@gmail.com" class="info-link">chera.workspace@gmail.com</a>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 데이터 백업 (JSON 파일 다운로드)
        document.getElementById('btnExportData')?.addEventListener('click', async () => {
            try {
                const data = await storage.get(['memos']);
                const exportObj = {
                    version: '1.0.0',
                    exportedAt: new Date().toISOString(),
                    data: data
                };

                const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `addons_backup_${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                toast.show('데이터 백업 파일이 다운로드되었습니다.', { type: 'success' });
            } catch (err) {
                console.error('[Settings] Export failed:', err);
                toast.show('데이터 내보내기에 실패했습니다.', { type: 'error' });
            }
        });

        // 데이터 복원
        document.getElementById('importFileInput')?.addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            try {
                const text = await file.text();
                const json = JSON.parse(text);
                if (json.data && json.data.memos) {
                    await storage.set({ memos: json.data.memos });
                    toast.show('데이터가 성공적으로 복원되었습니다!', { type: 'success' });
                } else if (Array.isArray(json.memos)) {
                    await storage.set({ memos: json.memos });
                    toast.show('데이터가 성공적으로 복원되었습니다!', { type: 'success' });
                } else {
                    toast.show('올바른 백업 파일 형식이 아닙니다.', { type: 'warning' });
                }
            } catch (err) {
                console.error('[Settings] Import failed:', err);
                toast.show('파일 읽기 중 오류가 발생했습니다.', { type: 'error' });
            }
            e.target.value = '';
        });

        return () => {};
    }
};
