/**
 * 메모 기능 모듈 (Memo Module)
 * 범용 스토리지 어댑터를 활용하여 로컬 스토리지 또는 크롬 스토리지와 투명하게 연동합니다.
 * 메모 생성, 상세 보기, 수정, 삭제 및 검색 필터링 기능을 지원합니다.
 */

import { storage } from '../../core/storage.js';
import { toast } from '../../core/toast.js';
import { formatDate } from '../../utils/date.js';

let contentElement = null;
let currentMemos = [];
let searchQuery = '';

export const memoModule = {
    id: 'memo',
    name: '메모',
    icon: '📝',
    category: 'main',

    init(context) {
        // 모듈 초기화 (필요시 사전 데이터 프리로드)
    },

    render(container, context) {
        contentElement = container;
        showMemoList();
        return () => {
            // 정리 작업
        };
    }
};

/**
 * 메모 목록 화면 렌더링
 */
async function showMemoList() {
    if (!contentElement) return;

    contentElement.className = 'content memo-content-view';
    contentElement.innerHTML = `
        <div class="memo-header">
            <div class="memo-header-left">
                <h3 class="module-title">메모 목록</h3>
                <span id="memoCountBadge" class="memo-count-badge">0</span>
            </div>
            <div class="memo-actions">
                <div class="memo-search-wrapper">
                    <input type="text" id="memoSearchInput" class="memo-search-input" placeholder="메모 검색..." value="${searchQuery}" />
                </div>
                <button id="newMemoBtn" class="btn-button btn-primary">+ 작성하기</button>
            </div>
        </div>
        <ul id="memoList" class="memo-list">
            <li class="loading-state">메모를 불러오는 중...</li>
        </ul>
    `;

    const newMemoBtn = document.getElementById('newMemoBtn');
    if (newMemoBtn) {
        newMemoBtn.addEventListener('click', () => showMemoForm());
    }

    const searchInput = document.getElementById('memoSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderMemoItems();
        });
    }

    await loadMemos();
}

/**
 * 스토리지에서 메모 데이터를 로드합니다.
 */
async function loadMemos() {
    try {
        const data = await storage.get(['memos']);
        currentMemos = Array.isArray(data.memos) ? data.memos : [];
        renderMemoItems();
    } catch (err) {
        console.error('[Memo] Failed to load memos:', err);
        const listEl = document.getElementById('memoList');
        if (listEl) {
            listEl.innerHTML = `<li class="empty error">메모를 불러오는 중 오류가 발생했습니다.</li>`;
        }
    }
}

/**
 * 현재 메모 리스트를 필터링하여 렌더링합니다.
 */
function renderMemoItems() {
    const memoList = document.getElementById('memoList');
    const countBadge = document.getElementById('memoCountBadge');
    if (!memoList) return;

    const filtered = searchQuery
        ? currentMemos.filter(m => 
            (m.title && m.title.toLowerCase().includes(searchQuery)) ||
            (m.body && m.body.toLowerCase().includes(searchQuery))
          )
        : currentMemos;

    if (countBadge) {
        countBadge.textContent = `${filtered.length}`;
    }

    memoList.innerHTML = '';

    if (filtered.length === 0) {
        memoList.innerHTML = `
            <li class="empty">
                ${searchQuery ? '검색 결과와 일치하는 메모가 없습니다.' : '등록된 메모가 없습니다. 새로운 메모를 작성해보세요!'}
            </li>
        `;
        return;
    }

    // 최신 작성/수정 순 정렬
    const sorted = [...filtered].sort((a, b) => (b.modified || b.created) - (a.modified || a.created));

    sorted.forEach(memo => {
        const li = document.createElement('li');
        li.className = 'memo-item';
        li.innerHTML = `
            <div class="memo-item-content">
                <div class="memo-title">${escapeHtml(memo.title)}</div>
                <div class="memo-snippet">${escapeHtml((memo.body || '').slice(0, 60))}</div>
            </div>
            <div class="memo-item-meta">
                <span class="memo-date">${formatDate(memo.modified || memo.created)}</span>
            </div>
        `;
        li.addEventListener('click', () => showMemoDetail(memo));
        memoList.appendChild(li);
    });
}

/**
 * 메모 상세 보기 화면
 */
function showMemoDetail(memo) {
    if (!contentElement) return;
    contentElement.scrollTop = 0;

    const modifiedDateHtml = memo.modified
        ? `<span class="date-item">수정일: ${formatDate(memo.modified)}</span>`
        : '<span class="date-item"></span>';

    contentElement.innerHTML = `
        <div class="memo-detail-wrapper">
            <div class="memo-header">
                <button id="backToList" class="btn-button">← 목록으로</button>
                <div class="detail-actions">
                    <button id="btnDeleteMemo" class="btn-button btn-danger">삭제</button>
                    <button id="btnEditMemo" class="btn-button btn-primary">수정하기</button>
                </div>
            </div>

            <div class="memo-detail-content">
                <h3 class="detail-title">${escapeHtml(memo.title)}</h3>
                <div id="memoBodyDisplay" class="memo-body"></div>
            </div>

            <div class="memo-footer-fixed">
                <div class="memo-date-row">
                    ${modifiedDateHtml}
                    <span class="date-item">작성일: ${formatDate(memo.created)}</span>
                </div>
            </div>
        </div>
    `;

    const bodyDisplay = document.getElementById('memoBodyDisplay');
    if (bodyDisplay) {
        bodyDisplay.textContent = memo.body || '';
    }

    document.getElementById('backToList')?.addEventListener('click', showMemoList);
    document.getElementById('btnEditMemo')?.addEventListener('click', () => showMemoForm(memo));
    document.getElementById('btnDeleteMemo')?.addEventListener('click', () => deleteMemo(memo));
}

/**
 * 메모 작성 및 수정 화면
 */
function showMemoForm(memoToEdit = null) {
    if (!contentElement) return;
    const isEditing = Boolean(memoToEdit);
    const saveButtonText = isEditing ? '수정 완료' : '저장하기';

    contentElement.innerHTML = `
        <div class="memo-form-wrapper">
            <div class="memo-header">
                <button id="backToList" class="btn-button">← 취소</button>
                <button id="btnSaveMemo" class="btn-button btn-primary">${saveButtonText}</button>
            </div>
            
            <div class="memo-form">
                <input type="text" id="memoTitleInput" class="modern-input" placeholder="제목을 입력하세요..." maxlength="100" />
                <textarea id="memoBodyInput" class="modern-textarea" placeholder="메모 내용을 입력하세요..."></textarea>
            </div>
        </div>
    `;

    const titleInput = document.getElementById('memoTitleInput');
    const bodyInput = document.getElementById('memoBodyInput');
    const saveBtn = document.getElementById('btnSaveMemo');
    const backBtn = document.getElementById('backToList');

    if (isEditing) {
        titleInput.value = memoToEdit.title || '';
        bodyInput.value = memoToEdit.body || '';
    }

    titleInput.focus();

    titleInput.addEventListener('input', () => titleInput.classList.remove('input-error'));

    saveBtn?.addEventListener('click', async () => {
        const title = titleInput.value.trim();
        const body = bodyInput.value.trim();

        if (!title) {
            titleInput.classList.add('input-error', 'shake');
            setTimeout(() => titleInput.classList.remove('shake'), 300);
            titleInput.focus();
            return;
        }

        try {
            if (isEditing) {
                const index = currentMemos.findIndex(m => m.created === memoToEdit.created);
                if (index !== -1) {
                    currentMemos[index].title = title;
                    currentMemos[index].body = body;
                    currentMemos[index].modified = Date.now();
                    memoToEdit = currentMemos[index];
                }
            } else {
                currentMemos.push({
                    title,
                    body,
                    created: Date.now()
                });
            }

            await storage.set({ memos: currentMemos });
            toast.show(isEditing ? '메모가 수정되었습니다.' : '새 메모가 저장되었습니다.', { type: 'success' });

            if (isEditing) {
                showMemoDetail(memoToEdit);
            } else {
                showMemoList();
            }
        } catch (err) {
            console.error('[Memo] Failed to save memo:', err);
            toast.show('메모 저장에 실패했습니다.', { type: 'error' });
        }
    });

    backBtn?.addEventListener('click', () => {
        if (isEditing) {
            showMemoDetail(memoToEdit);
        } else {
            showMemoList();
        }
    });
}

/**
 * 메모 삭제 처리
 */
async function deleteMemo(memo) {
    if (!confirm(`"${memo.title}" 메모를 정말 삭제하시겠습니까?`)) {
        return;
    }

    try {
        currentMemos = currentMemos.filter(m => m.created !== memo.created);
        await storage.set({ memos: currentMemos });
        toast.show('메모가 삭제되었습니다.', { type: 'info' });
        showMemoList();
    } catch (err) {
        console.error('[Memo] Failed to delete memo:', err);
        toast.show('메모 삭제 중 오류가 발생했습니다.', { type: 'error' });
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
