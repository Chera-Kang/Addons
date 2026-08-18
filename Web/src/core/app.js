/**
 * 메인 애플리케이션 컨트롤러 (App Controller)
 * 모듈 로드, 상단 네비게이션 탭 동적 생성, 사이드 드로어 및 설정 메뉴 연동을 총괄합니다.
 */

import { featureRegistry } from './featureRegistry.js';
import { registerAllModules } from '../modules/index.js';
import { storage } from './storage.js';
import { toast } from './toast.js';

class App {
    constructor() {
        this.contentEl = null;
        this.navEl = null;
        this.sideDrawerEl = null;
        this.drawerOverlayEl = null;
        this.context = {
            storage,
            toast,
            navigate: (id) => this.navigateTo(id)
        };
    }

    init() {
        // DOM 요소 바인딩
        this.contentEl = document.getElementById('content');
        this.navEl = document.getElementById('mainNav');
        this.sideDrawerEl = document.getElementById('side-drawer');
        this.drawerOverlayEl = document.getElementById('drawer-overlay');

        // 1. 모든 모듈 등록 및 초기화
        registerAllModules();
        featureRegistry.initAll(this.context);

        // 2. 상단 탭 네비게이션 생성
        this.renderNavTabs();

        // 3. 드로어 및 헤더 컨트롤 초기화
        this.initDrawer();
        this.initSettingsDropdown();

        // 4. 리사이즈 핸들러
        window.addEventListener('resize', () => {
            featureRegistry.handleResize();
        });

        // 5. 키보드 단축키 (ESC로 드로어/드롭다운 닫기)
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeDrawer();
                this.closeSettingsDropdown();
            }
        });

        // 6. 기본 모듈(메모) 활성화
        this.navigateTo('memo');
    }

    /**
     * 메인 탭 네비게이션을 등록된 'main' 카테고리 모듈들로 자동 생성합니다.
     */
    renderNavTabs() {
        if (!this.navEl) return;
        this.navEl.innerHTML = '';

        const mainFeatures = featureRegistry.getAll('main');

        mainFeatures.forEach(feature => {
            const btn = document.createElement('button');
            btn.className = 'menu-btn';
            btn.id = `nav-btn-${feature.id}`;
            btn.dataset.featureId = feature.id;
            btn.innerHTML = `
                <span class="tab-icon">${feature.icon || ''}</span>
                <span class="tab-text">${feature.name}</span>
            `;

            btn.addEventListener('click', () => {
                this.navigateTo(feature.id);
            });

            this.navEl.appendChild(btn);
        });
    }

    /**
     * 특정 기능 모듈로 화면을 전환합니다.
     * @param {string} featureId 
     */
    navigateTo(featureId) {
        // 상단 네비게이션 표시/숨김 처리 (설정 등 시스템 뷰일 경우 네비게이션 유지 또는 조절)
        const feature = featureRegistry.get(featureId);
        if (!feature) return;

        // 탭 active 클래스 동기화
        const buttons = this.navEl?.querySelectorAll('.menu-btn') || [];
        buttons.forEach(btn => {
            if (btn.dataset.featureId === featureId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 드로어 닫기
        this.closeDrawer();
        this.closeSettingsDropdown();

        // 화면 렌더링
        featureRegistry.activate(featureId, this.contentEl, this.context);
    }

    /**
     * 사이드 드로어 초기화
     */
    initDrawer() {
        const hamburgerBtn = document.getElementById('hamburger-btn');
        if (hamburgerBtn) {
            hamburgerBtn.addEventListener('click', () => this.toggleDrawer());
        }

        if (this.drawerOverlayEl) {
            this.drawerOverlayEl.addEventListener('click', () => this.closeDrawer());
        }

        // 드로어 메뉴 아이템 클릭
        const menuItem1 = document.getElementById('menu-item-1');
        const menuItem2 = document.getElementById('menu-item-2');

        menuItem1?.addEventListener('click', () => {
            menuItem1.classList.add('active');
            menuItem2?.classList.remove('active');
            if (this.navEl) this.navEl.style.display = 'flex';
            this.navigateTo('memo');
        });

        menuItem2?.addEventListener('click', () => {
            menuItem2.classList.add('active');
            menuItem1?.classList.remove('active');
            this.closeDrawer();
            if (this.navEl) this.navEl.style.display = 'none';
            if (this.contentEl) {
                this.contentEl.className = 'content center-content-view';
                this.contentEl.innerHTML = `
                    <div class="coming-soon-card">
                        <div class="coming-soon-icon">🚀</div>
                        <h3>Menu 2 (신규 기능 개발 영역)</h3>
                        <p>새로운 생산성 도구 및 확장 기능이 이곳에 추가될 예정입니다.</p>
                        <button id="btnBackToMain" class="btn-button btn-primary" style="margin-top: 15px;">메인 툴로 돌아가기</button>
                    </div>
                `;
                document.getElementById('btnBackToMain')?.addEventListener('click', () => {
                    menuItem1?.click();
                });
            }
        });
    }

    toggleDrawer() {
        if (!this.sideDrawerEl || !this.drawerOverlayEl) return;
        const isOpen = this.sideDrawerEl.classList.contains('open');
        if (isOpen) {
            this.closeDrawer();
        } else {
            this.openDrawer();
        }
    }

    openDrawer() {
        this.sideDrawerEl?.classList.add('open');
        this.drawerOverlayEl?.classList.add('show');
    }

    closeDrawer() {
        this.sideDrawerEl?.classList.remove('open');
        this.drawerOverlayEl?.classList.remove('show');
    }

    /**
     * 설정(About) 드롭다운 관리
     */
    initSettingsDropdown() {
        const settingsBtn = document.getElementById('settings-btn');
        const dropdownMenu = document.getElementById('settings-dropdown');
        const aboutBtn = document.getElementById('about-menu-item');

        settingsBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu?.classList.toggle('show');
        });

        window.addEventListener('click', (e) => {
            if (!e.target.closest('#settings-btn') && !e.target.closest('#settings-dropdown')) {
                this.closeSettingsDropdown();
            }
        });

        aboutBtn?.addEventListener('click', (e) => {
            e.preventDefault();
            this.closeSettingsDropdown();
            // 네비게이션 탭 active 해제 후 설정 화면으로 이동
            const buttons = this.navEl?.querySelectorAll('.menu-btn') || [];
            buttons.forEach(b => b.classList.remove('active'));
            this.navigateTo('settings');
        });
    }

    closeSettingsDropdown() {
        const dropdownMenu = document.getElementById('settings-dropdown');
        dropdownMenu?.classList.remove('show');
    }
}

// DOM 로드 완료 시 앱 시작
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});
