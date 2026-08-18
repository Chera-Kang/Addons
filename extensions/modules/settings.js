/* -------------------- 모듈 상태 관리 -------------------- */
let contentElement;
let menuButtons;

/* -------------------- 설정 기능 초기화 -------------------- */
/**
 * 설정 기능을 초기화하고 필요한 UI 요소를 생성합니다.
 * @param {HTMLElement} content - 콘텐츠가 표시될 부모 요소
 * @param {HTMLElement[]} buttons - 메뉴 버튼 배열 (About 섹션에서 사용)
 */
export function initSettingsFeature(content, buttons) {
    contentElement = content;
    menuButtons = buttons;

    // 이미 생성되어 있다면 중복 방지
    if (!document.getElementById('settings-btn')) {
        createSettingsMenu();
        addSettingsMenuStyles();
    }
}

/* -------------------- 설정 메뉴 생성 -------------------- */
// 우상단 설정 아이콘과 드롭다운 메뉴를 관리합니다.
/**
 * 헤더에 설정 버튼과 드롭다운 메뉴를 생성합니다.
 */
function createSettingsMenu() {
    // 설정 아이콘 
    const settingsBtn = document.createElement('button');
    settingsBtn.id = 'settings-btn';
    settingsBtn.classList.add('settings-icon');
    settingsBtn.innerHTML = ''; // 이미지를 사용하기 위해 비움

    // 드롭다운 메뉴
    const dropdownMenu = document.createElement('div');
    dropdownMenu.id = 'settings-dropdown';
    dropdownMenu.classList.add('settings-dropdown-content');
    dropdownMenu.innerHTML = `
      <a href="#" id="about">About</a>
    `;

    // 헤더에 요소 추가
    const header = document.getElementById('main-header');
    if (header) {
        header.appendChild(settingsBtn);
        header.appendChild(dropdownMenu);
    } else {
        document.body.appendChild(settingsBtn);
        document.body.appendChild(dropdownMenu);
    }

    // 설정 클릭 시 드롭다운 토글
    settingsBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        dropdownMenu.classList.toggle('show');
    });

    // 전역 클릭 이벤트를 단 한 번만 등록하도록 관리
    if (!window._hasSettingsClickInitialized) {
        window.addEventListener('click', (event) => {
            const dropdown = document.getElementById('settings-dropdown');
            const btn = document.getElementById('settings-btn');
            if (dropdown && btn && !event.target.closest('#settings-btn')) {
                dropdown.classList.remove('show');
            }
        });
        window._hasSettingsClickInitialized = true;
    }

    // About 항목 클릭 시
    const aboutBtn = document.getElementById('about');
    if (aboutBtn) {
        aboutBtn.addEventListener('click', (event) => {
            event.preventDefault();
            dropdownMenu.classList.remove('show');
            showAboutInfo();
        });
    }
}

/* -------------------- 설정 메뉴 스타일 정의 -------------------- */
// 설정 메뉴 전용 CSS를 동적으로 등록합니다.
function addSettingsMenuStyles() {
    const imageUrl = chrome.runtime.getURL('resources/settings.png');

    const style = document.createElement('style');
    style.textContent = `
        #main-header {
            justify-content: space-between;
        }
        #settings-btn { 
            background: none; border: none; cursor: pointer; 
            width: 34px; height: 34px;
            display: flex; align-items: center; justify-content: center;
            background-image: url('${imageUrl}');
            background-size: 24px;
            background-repeat: no-repeat;
            background-position: center;
            opacity: 0.8;
            transition: opacity 0.2s;
        }
        #settings-btn:hover {
            opacity: 1;
        }
        .settings-dropdown-content { 
            display: none; position: fixed; top: 50px; right: 10px; 
            background-color: #fff; min-width: 120px; 
            box-shadow: 0px 4px 12px rgba(0,0,0,0.1); 
            z-index: 1000; border-radius: 8px; border: 1px solid #eee;
        }
        .settings-dropdown-content a { color: black; padding: 12px 16px; text-decoration: none; display: block; }
        .settings-dropdown-content a:hover { background-color: #ddd; }
        .show { display: block; }

        .center-content {
            display: flex; flex-direction: column; justify-content: center;
            align-items: center; height: 100%; width: 100%; text-align: center;
        }
    `;
    document.head.appendChild(style);
}

/* -------------------- 정보 표시 기능 (About) -------------------- */
// 앱의 버전 정보와 제작자 정보를 화면에 표시합니다.
function showAboutInfo() {
    menuButtons.forEach(b => b.classList.remove('active'));
    contentElement.classList.add('center-content');

    let currentVersion = '버전정보 로드 실패';
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) {
        const manifest = chrome.runtime.getManifest();
        currentVersion = manifest.version || '버전 정보 없음';
    }

    contentElement.innerHTML = `
        <div id="about-info-box" style="line-height: 1.6;">
            <h2 style="margin-bottom: 10px;">About Addons</h2>
            <p style="color: #555; margin: 15px 0;">이 프로그램은 메모, 돌림판, 사다리 기능을 제공합니다.</p>
            <p><strong>버전:</strong> ${currentVersion}</p>
            <p><strong>제작:</strong> 강기</p>
            
            <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #ddd; font-size: 0.9em;">
                <p>💡 <b>Contact to</b></p>
                <a href="mailto:chera.workspace@gmail.com" style="color: #007bff; text-decoration: none;">chera.workspace@gmail.com</a>
            </div>
        </div>
    `;
}

