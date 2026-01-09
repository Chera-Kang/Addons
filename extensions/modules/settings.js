let contentElement;
let menuButtons;

export function initSettingsFeature(content, buttons) {
    contentElement = content;
    menuButtons = buttons;

    createSettingsMenu();

    addSettingsMenuStyles();
}


/* ------------------------ SETTINGS MENU ------------------------ */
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

    // 헤더에 요소 추가 (기존 body 직접 추가 방식에서 변경)
    const header = document.getElementById('main-header');
    if (header) {
        header.appendChild(settingsBtn);
        header.appendChild(dropdownMenu);
    } else {
        document.body.appendChild(settingsBtn);
        document.body.appendChild(dropdownMenu);
    }

    // 이벤트 리스너 등록
    settingsBtn.addEventListener('click', (event) => {
        event.stopPropagation(); // 이벤트 버블링 방지
        dropdownMenu.classList.toggle('show');
    });

    // 메뉴 외부 클릭 시 메뉴 닫기
    window.addEventListener('click', (event) => {
        if (!event.target.matches('#settings-btn')) {
            if (dropdownMenu.classList.contains('show')) {
                dropdownMenu.classList.remove('show');
            }
        }
    });

    document.getElementById('about').addEventListener('click', (event) => {
        event.preventDefault();
        dropdownMenu.classList.remove('show'); // 메뉴 닫기
        showAboutInfo(); // 정보 표시 함수 호출
    });
}


function addSettingsMenuStyles() {
    const imageUrl = chrome.runtime.getURL('resources/settings.png');

    const style = document.createElement('style');
    style.textContent = `
        #main-header {
            justify-content: space-between;
        }
        #settings-btn { 
            background: none; border: none; cursor: pointer; 
            width: 34px; height: 34px; /* 패딩 포함 햄버거 버튼과 유사한 크기 */
            display: flex; align-items: center; justify-content: center;
            background-image: url('${imageUrl}');
            background-size: 24px; /* 아이콘 본체 크기 */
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


/* ------------------------ SETTINGS FUNCTIONS ------------------------ */

/* ------------------------ About Info ------------------------ */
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

