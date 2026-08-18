/* -------------------- 모듈 임포트 -------------------- */
// 각 기능별 초기화 및 실행 함수를 가져옵니다.
import { initSettingsFeature } from './modules/settings.js';
import { initMemoFeature, showMemo } from './modules/feature1.js';
import { initFeature2 } from './modules/feature2.js';
import { initLadderFeature, showLadder } from './modules/feature3.js';
import { initDiceFeature, showDice } from './modules/feature4.js';

/* -------------------- 메인 초기화 및 이벤트 설정 -------------------- */
// DOM 로드 완료 후 실행되는 메인 로직입니다.
document.addEventListener('DOMContentLoaded', () => {
    const content = document.getElementById('content');
    const btnMemo = document.getElementById('btnMemo');
    const btnWheel = document.getElementById('btnWheel');
    const btnLadder = document.getElementById('btnLadder');
    const btnDice = document.getElementById('btnDice');
    const menuButtons = [btnMemo, btnWheel, btnLadder, btnDice];

    // 햄버거 메뉴 및 드로어 요소
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const sideDrawer = document.getElementById('side-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const menuItem1 = document.getElementById('menu-item-1');
    const menuItem2 = document.getElementById('menu-item-2');

    /* -------------------- 드로어(메뉴) 기능 -------------------- */
    // 사이드 드로어를 열고 닫는 기능을 담당합니다.
    function toggleDrawer() {
        sideDrawer.classList.toggle('open');
        drawerOverlay.classList.toggle('show');
    }

    hamburgerBtn.addEventListener('click', toggleDrawer);
    drawerOverlay.addEventListener('click', toggleDrawer);

    // 드로어 메뉴 아이템 클릭 이벤트
    menuItem1.addEventListener('click', () => {
        menuItem1.classList.add('active');
        menuItem2.classList.remove('active');
        toggleDrawer();
        document.querySelector('.menu').style.display = 'flex';
        activate(btnMemo, showMemo);
    });

    menuItem2.addEventListener('click', () => {
        menuItem2.classList.add('active');
        menuItem1.classList.remove('active');
        toggleDrawer();
        document.querySelector('.menu').style.display = 'none';
        content.classList.add('center-content');
        content.innerHTML = `<h3 style="padding: 20px;">Menu 2 구현 예정</h3>`;
    });

    /* -------------------- 각 기능 초기화 -------------------- */
    let currentCleanup = null;

    // 1. 초기화 (데이터 및 상태 초기화 위주)
    initSettingsFeature(content, menuButtons);
    initMemoFeature(content);
    initFeature2(content, false);
    initLadderFeature(content);
    initDiceFeature(content);

    // 2. 이벤트 리스너
    btnMemo.addEventListener('click', () => activate(btnMemo, showMemo));
    btnWheel.addEventListener('click', () => activate(btnWheel, () => initFeature2(content, true)));
    btnLadder.addEventListener('click', () => activate(btnLadder, showLadder));
    btnDice.addEventListener('click', () => activate(btnDice, showDice));

    // 3. 초기 화면 설정
    activate(btnMemo, showMemo);

    /**
     * 특정 메뉴를 활성화하고 해당 기능을 렌더링합니다.
     * @param {HTMLElement} btn - 클릭된 메뉴 버튼 요소
     * @param {Function} renderFn - 해당 기능을 화면에 그리는 함수
     */
    function activate(btn, renderFn) {
        // 이전 기능 정리 (이벤트 리스너, 애니메이션 프레임 등 제거)
        if (typeof currentCleanup === 'function') {
            currentCleanup();
            currentCleanup = null;
        }

        menuButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        content.classList.remove('center-content');
        
        // 새로운 기능 렌더링 및 클린업 함수 저장
        const cleanup = renderFn();
        if (typeof cleanup === 'function') {
            currentCleanup = cleanup;
        }
    }

    // 윈도우 크기 변경 감지 
    window.addEventListener('resize', () => {
        // 필요한 경우 리사이즈 로직 추가
    });
});
