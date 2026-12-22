import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../store/useDispatchWithHistory";
import { selectCanRedo, selectCanUndo, selectPresentation, selectPreviewSlideId } from "../../store/selectors";
import { redo, undo } from "../../store/slices/historySlice";
import { restorePresentation } from "../../store/slices/presentationSlice";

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
    const previewSlideId = useAppSelector(selectPreviewSlideId);

    const onUndo = useCallback(() => {
        if (!canUndo || !presentation) return;
        const previous = past[past.length - 1];
        dispatch(undo({ presentation, previewSlideId }));
        if (previous) {
            dispatch(restorePresentation(previous));
        }
    }, [canUndo, presentation, previewSlideId, past, dispatch]);

    const onRedo = useCallback(() => {
        if (!canRedo || !presentation) return;
        const next = future[0];
        dispatch(redo({ presentation, previewSlideId }));
        if (next) {
            dispatch(restorePresentation(next));
        }
    }, [canRedo, presentation, previewSlideId, future, dispatch]);

    return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };