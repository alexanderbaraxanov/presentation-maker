import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../store/useDispatchWithHistory";
import { selectCanRedo, selectCanUndo, selectPresentation } from "../../store/selectors";
import { redo, undo } from "../../store/slices/historySlice";
import { setPresentation } from "../../store/slices/presentationSlice";

type HistoryUI = {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
};

function useHistoryUI(): HistoryUI {
    const dispatch = useAppDispatch();
    const canUndo = useAppSelector(selectCanUndo);
    const canRedo = useAppSelector(selectCanRedo);
    const presentation = useAppSelector(selectPresentation);
    const past = useAppSelector((state) => state.history.past);
    const future = useAppSelector((state) => state.history.future);

    const onUndo = useCallback(() => {
        if (!canUndo || !presentation) return;
        const previous = past[past.length - 1];
        dispatch(undo(presentation));
        if (previous) {
            dispatch(setPresentation(previous));
        }
    }, [canUndo, presentation, past, dispatch]);

    const onRedo = useCallback(() => {
        if (!canRedo || !presentation) return;
        const next = future[0];
        dispatch(redo(presentation));
        if (next) {
            dispatch(setPresentation(next));
        }
    }, [canRedo, presentation, future, dispatch]);

    return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };