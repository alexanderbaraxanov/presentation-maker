// src/store/hooks.ts
import { useCallback } from "react";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import type { Action } from "@reduxjs/toolkit";
import type { AppDispatch, RootState } from "./index";
import { pushHistory } from "./slices/historySlice";
import { selectPresentation, selectPreviewSlideId } from "./selectors";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export function useDispatchWithHistory() {
    const dispatch = useAppDispatch();
    const presentation = useAppSelector(selectPresentation);
    const previewSlideId = useAppSelector(selectPreviewSlideId);

    return useCallback(
        (action: Action) => {
            if (presentation) {
                dispatch(pushHistory({ presentation, previewSlideId }));
            }
            dispatch(action);
        }, [dispatch, presentation]
    );
}