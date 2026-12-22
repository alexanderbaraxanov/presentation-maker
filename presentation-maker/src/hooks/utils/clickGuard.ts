let suppressed = false;

function suppressNextClick(): void {
    suppressed = true;
    window.setTimeout(() => {
        suppressed = false;
    }, 0);
}

function isClickSuppressed(): boolean {
    return suppressed;
}

export { suppressNextClick, isClickSuppressed }
