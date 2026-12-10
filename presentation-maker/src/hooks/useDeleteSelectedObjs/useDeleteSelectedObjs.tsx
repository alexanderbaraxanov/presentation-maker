import { useEffect } from "react";
import { useDispatchWithHistory } from "../../store/useDispatchWithHistory";
import { removeObject } from "../../store/slices/presentationSlice";

function useDeleteSelectedObjs(
    slideId: string | undefined,
    selectedIds: string[],
    clearSelection: () => void
) {
    const dispatchWithHistory = useDispatchWithHistory();

    useEffect(() => {
        const handlerKey = (e: KeyboardEvent) => {
        if (e.key === "Delete" && selectedIds.length > 0) {
            if (slideId) {
                dispatchWithHistory(removeObject({ slideId, objectIds: selectedIds }));
                clearSelection();
            }
        }
        };
        document.addEventListener("keydown", handlerKey);
        return () => {
            document.removeEventListener("keydown", handlerKey);
        };
    }, [slideId, selectedIds, clearSelection, dispatchWithHistory]);}

export { useDeleteSelectedObjs };