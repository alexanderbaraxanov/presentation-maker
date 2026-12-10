// src/store/hooks.ts
import { useCallback } from "react";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import type { Action } from "@reduxjs/toolkit";
import type { AppDispatch, RootState } from "./index";
import { pushHistory } from "./slices/historySlice";
import { selectPresentation } from "./selectors";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export function useDispatchWithHistory() {
    const dispatch = useAppDispatch();
    const presentation = useAppSelector(selectPresentation);

    return useCallback(
        (action: Action) => {
            if (presentation) {
                dispatch(pushHistory(presentation));
            }
            dispatch(action);
        }, [dispatch, presentation]
    );
}