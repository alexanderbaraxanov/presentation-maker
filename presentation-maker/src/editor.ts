import type { Presentation } from './types/presentation.js';

type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

type DispatchOptions = {
    mergeKey?: string;       
    mergeWindowMs?: number;  
};


let currentPresentation: Presentation | null = null;
let past: Presentation[] = [];
let future: Presentation[] = [];

let lastMergeKey: string | null = null;

const changeHandlers = new Set<() => void>();

function notifyChange(): void {
    [...changeHandlers].forEach((handler) => handler());
}

function addEditorChangeHandler(handler: () => void): () => void {
    changeHandlers.add(handler);
    return () => {
        changeHandlers.delete(handler);
    };
}

function setInitialState(presentation: Presentation): void {
    currentPresentation = presentation;
    past = [];
    future = [];
    lastMergeKey = null;
}

function getState(): Presentation | null {
    return currentPresentation;
}

function undo(): void {
    if (past.length === 0 || !currentPresentation) return;

    future = [currentPresentation, ...future];
    const previous = past[past.length - 1];
    past = past.slice(0, -1);
    currentPresentation = previous;
    lastMergeKey = null;

    notifyChange();
}

function redo(): void {
    if (future.length === 0 || !currentPresentation) return;

    past = [...past, currentPresentation];
    const next = future[0];
    future = future.slice(1);
    currentPresentation = next;
    lastMergeKey = null;

    notifyChange();
}

function getCanUndo(): boolean { return past.length > 0; }

function getCanRedo(): boolean { return future.length > 0; }

function getHistoryState(): { canUndo: boolean; canRedo: boolean } {
    return {
        canUndo: past.length > 0,
        canRedo: future.length > 0,
    };
}

function dispatch(modifier: Modifier, params: any = null, options: DispatchOptions = {}): void {
    if (!currentPresentation) {
        console.error('State is not initialized! Call setInitialState first.');
        return;
    }

    const next = modifier(currentPresentation, params);

    if (next === currentPresentation) return;

    past = [...past, currentPresentation];
    future = [];
    currentPresentation = next;

    notifyChange();
}

export {
    setInitialState,
    getState,

    undo,
    redo,
    getCanUndo,
    getCanRedo,
    getHistoryState,

    dispatch,
    addEditorChangeHandler,
};

export type { DispatchOptions };
