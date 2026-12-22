
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Presentation } from "../../types/presentation";

export type HistorySnapshot = {
    presentation: Presentation;
    previewSlideId: number;
};

export interface HistoryState {
    past: HistorySnapshot[];
    future: HistorySnapshot[];
    previewSlideId: number;
    canUndo: boolean;
    canRedo: boolean;
}

const initialState: HistoryState = {
    past: [],
    future: [],
    previewSlideId: 0,
    canUndo: false,
    canRedo: false,
};

const historySlice = createSlice({
    name: "history",
    initialState,
    reducers: {
        pushHistory: (state, action: PayloadAction<HistorySnapshot>) => {
            state.past.push(action.payload);
            state.future = [];
            state.canUndo = state.past.length > 0;
            state.canRedo = false;
        },
        undo: (state, action: PayloadAction<HistorySnapshot>) => {
            if (state.past.length === 0) return;
            state.past.pop()!;
            state.future.unshift(action.payload);
            state.canUndo = state.past.length > 0;
            state.canRedo = state.future.length > 0;
        },
        redo: (state, action: PayloadAction<HistorySnapshot>) => {
            if (state.future.length === 0) return;
            state.future.shift()!;
            state.past.push(action.payload);
            state.canUndo = state.past.length > 0;
            state.canRedo = state.future.length > 0;
        },
        clearHistory: (state) => {
            state.past = [];
            state.future = [];
            state.canUndo = false;
            state.canRedo = false;
        },
    },
});

export const { pushHistory, undo, redo, clearHistory } = historySlice.actions;
export default historySlice.reducer;