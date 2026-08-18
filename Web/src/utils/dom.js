/**
 * DOM 관련 헬퍼 유틸리티
 */

/**
 * HTML 문자열로부터 단일 DOM 엘리먼트를 생성합니다.
 * @param {string} html 
 * @returns {HTMLElement}
 */
export function createElementFromHTML(html) {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstElementChild;
}

/**
 * 엘리먼트에 이벤트 리스너를 바인딩하고 해제할 수 있는 함수를 반환합니다.
 * @param {HTMLElement|Window|Document} target 
 * @param {string} event 
 * @param {EventListener} handler 
 * @param {boolean|AddEventListenerOptions} [options] 
 * @returns {Function} unbind 함수
 */
export function on(target, event, handler, options) {
    if (!target) return () => {};
    target.addEventListener(event, handler, options);
    return () => target.removeEventListener(event, handler, options);
}

/**
 * 쿼리 셀렉터 단축 헬퍼
 * @param {string} selector 
 * @param {HTMLElement|Document} [scope=document] 
 * @returns {HTMLElement|null}
 */
export function $(selector, scope = document) {
    return scope.querySelector(selector);
}

/**
 * 쿼리 셀렉터 올 단축 헬퍼
 * @param {string} selector 
 * @param {HTMLElement|Document} [scope=document] 
 * @returns {HTMLElement[]}
 */
export function $$(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
}
