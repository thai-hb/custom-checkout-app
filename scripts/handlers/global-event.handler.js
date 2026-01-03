// pathname-tracker.js
export function initPathnameTracker() {
    let lastPathname = window.location.pathname;
    
    const pathnameChangeEvent = () => {
        const current = window.location.pathname;
        if (current !== lastPathname) {
            window.dispatchEvent(new CustomEvent('pathnamechange', {
                detail: { old: lastPathname, new: current }
            }));
            lastPathname = current;
        }
    };
    
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;
    
    history.pushState = function(...args) {
        originalPushState.apply(history, args);
        pathnameChangeEvent();
    };
    
    history.replaceState = function(...args) {
        originalReplaceState.apply(history, args);
        pathnameChangeEvent();
    };
    
    window.addEventListener('popstate', pathnameChangeEvent);
    
    return { pathname: window.location.pathname };
}

// Sử dụng ở nhiều nơi
export function onPathnameChange(callback) {
    window.addEventListener('pathnamechange', callback);
}
