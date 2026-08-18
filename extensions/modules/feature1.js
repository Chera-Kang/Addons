/* -------------------- 모듈 상태 관리 -------------------- */
// content DOM 요소를 저장할 변수 (이 모듈 내에서만 사용)
let contentElement;

/* -------------------- Feature 1 초기화 -------------------- */
/**
 * feature1의 초기화 함수로, popup.js(또는 main.js)에서 호출되어 content DOM 요소를 전달받습니다.
 * @param {HTMLElement} contentDiv - 콘텐츠를 표시할 div 요소입니다.
 */
export function initMemoFeature(contentDiv) {
    contentElement = contentDiv;
    // 이외 메모 기능에 필요한 초기 설정
}

/* -------------------- 유틸리티 함수 -------------------- */
// 날짜 포맷팅 및 입력값 유효성 검사 등 보조 기능을 수행합니다.

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString([], {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * 메모 저장 전 제목 입력 필드의 유효성을 검사합니다.
 * 제목이 비어있으면 오류 스타일을 적용하고 false를 반환합니다.
 * @param {HTMLInputElement} titleInput - 제목 입력 필드 DOM 요소입니다.
 * @returns {boolean} - 제목이 유효하면 true, 그렇지 않으면 false를 반환합니다.
 */
function validateBeforeSave(titleInput) {
    const title = titleInput.value.trim();

    if (!title) {
        titleInput.classList.add("input-error", "shake");
        setTimeout(() => {
            titleInput.classList.remove("shake");
        }, 300);
        return false;
    }
    titleInput.classList.remove("input-error");
    return true;
}


/* -------------------- 메모 목록 보기 -------------------- */
// 저장된 메모들의 목록을 화면에 렌더링합니다.
/**
 * 메모 목록을 로드하고 화면에 표시합니다.
 * @returns {Function} - 탭 전환 시 호출될 클린업 함수
 */
export function showMemo() {
    if (!contentElement) {
        console.error("Content element not initialized for Memo feature.");
        return null;
    }

    contentElement.innerHTML = `
        <div class="memo-header">
            <h3 id="memoTitle">메모 목록</h3>
            <div id="memoActions">
                <button id="newMemoBtn" class="btn-button btn-primary">+ 작성하기</button>
            </div>
        </div>
        <ul id="memoList" class="memo-list"></ul>
    `;

    const newMemoBtn = document.getElementById('newMemoBtn');
    if (newMemoBtn) {
        newMemoBtn.addEventListener('click', () => showMemoForm());
    }

    loadMemos();

    // 현재는 특별한 정리 작업이 필요하지 않으나 확장성을 위해 빈 클린업 반환
    return () => {
        // 타이머나 외부 이벤트 리스너가 추가될 경우 여기에서 정리
    };
}

/**
 * 로컬 스토리지에서 모든 메모를 가져와 목록 UI를 갱신합니다.
 */
function loadMemos() {
    const memoList = contentElement.querySelector('#memoList');
    if (!memoList) return;

    chrome.storage.local.get(['memos'], data => {
        const memos = data.memos || [];
        memoList.innerHTML = '';

        if (memos.length === 0) {
            memoList.innerHTML = `<li class="empty">메모가 없습니다.</li>`;
            return;
        }

        memos.slice().reverse().forEach(memo => {
            const li = document.createElement('li');
            li.className = 'memo-item';
            li.innerHTML = `
                <div class="memo-title">${memo.title}</div>
                <div class="memo-date">${formatDate(memo.created)}</div>
            `;
            li.addEventListener('click', () => showMemoDetail(memo));
            memoList.appendChild(li);
        });
    });
}

/* -------------------- 메모 상세 보기 -------------------- */
// 선택한 메모의 전체 내용과 작성일/수정일을 보여줍니다.
/**
 * 특정 메모의 상세 내용을 화면에 표시합니다.
 * @param {Object} memo - 표시할 메모 객체
 */
function showMemoDetail(memo) {
    if (contentElement) contentElement.scrollTop = 0;

    const modifiedDateHtml = memo.modified
        ? `<span class="date-item">수정일: ${formatDate(memo.modified)}</span>`
        : '<span class="date-item"></span>'; // 수정일 없을 때 균형을 위해 빈 공간 유지

    contentElement.innerHTML = `
        <div class="memo-detail-wrapper">
            <div class="memo-header">
                <button id="backToList" class="btn-button">이전으로</button>
                <button id="btnEditMemo" class="btn-button btn-primary">수정하기</button>
            </div>

            <div class="memo-detail-content">
                <h3>${memo.title}</h3>
                <div id="memoBodyDisplay" class="memo-body"></div>
            </div>

            <div class="memo-footer-fixed">
                <div class="memo-date-row">
                    ${modifiedDateHtml} <span class="date-item">작성일: ${formatDate(memo.created)}</span> </div>
            </div>
        </div>
    `;

    const backBtn = document.getElementById('backToList');
    if (backBtn) backBtn.addEventListener('click', showMemo);

    const bodyDisplay = document.getElementById('memoBodyDisplay');
    if (bodyDisplay) bodyDisplay.textContent = memo.body || '';

    const editBtn = document.getElementById('btnEditMemo');
    if (editBtn) editBtn.addEventListener('click', () => showMemoForm(memo));
}


/* -------------------- 메모 작성 및 수정 -------------------- */
// 새 메모를 작성하거나 기존 메모를 편집하는 폼을 제공하고 저장 로직을 처리합니다.
/**
 * 메모 작성 및 수정을 위한 폼 화면을 표시합니다.
 * @param {Object|null} memoToEdit - 수정할 메모 객체 (새 메모인 경우 null)
 */
function showMemoForm(memoToEdit = null) {
    const isEditing = !!memoToEdit;
    const saveButtonText = isEditing ? '수정 완료' : '저장하기';

    // UI 렌더링
    contentElement.innerHTML = `
        <div class="memo-header">
            <button id="backToList" class="btn-button">이전으로</button>
            <button id="btnSaveMemo" class="btn-button btn-primary">${saveButtonText}</button>
        </div>
        
        <div class="memo-form">
            <input type="text" id="memoTitleInput" class="modern-input" placeholder="제목을 입력하세요" />
            <textarea id="memoBodyInput" class="modern-textarea" placeholder="내용을 입력하세요"></textarea>
        </div>
    `;

    const titleInput = document.getElementById('memoTitleInput');
    const bodyInput = document.getElementById('memoBodyInput');
    const saveBtn = document.getElementById('btnSaveMemo');
    const backBtn = document.getElementById('backToList');

    // 수정 모드인 경우 기존 필드 채우기
    if (isEditing) {
        titleInput.value = memoToEdit.title;
        bodyInput.value = memoToEdit.body;
    }

    // 유효성 검사 리스너
    titleInput.addEventListener('focus', () => titleInput.classList.remove('input-error'));
    titleInput.addEventListener('input', () => titleInput.classList.remove('input-error'));

    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const title = titleInput.value.trim();
            const body = bodyInput.value.trim();

            if (!validateBeforeSave(titleInput)) { return; }

            chrome.storage.local.get(['memos'], data => {
                let memos = data.memos || [];

                if (isEditing) {
                    // 수정 모드: created 시간을 키로 사용하여 해당 메모 업데이트
                    const index = memos.findIndex(m => m.created === memoToEdit.created);
                    if (index !== -1) {
                        memos[index].title = title;
                        memos[index].body = body;
                        memos[index].modified = Date.now();
                        memoToEdit = memos[index];
                    }
                } else {
                    // 새 메모 추가
                    memos.push({
                        title,
                        body,
                        created: Date.now()
                    });
                }

                chrome.storage.local.set({ memos }, () => {
                    if (isEditing) {
                        showMemoDetail(memoToEdit);
                    } else {
                        showMemo();
                    }
                });
            });
        });
    }

    if (backBtn) {
        backBtn.addEventListener('click', isEditing ? () => showMemoDetail(memoToEdit) : showMemo);
    }
}
