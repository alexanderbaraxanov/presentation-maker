import { useKeydown } from "../utils/useKeydown/useKeydown";
import { isTypingTarget } from "../utils/isTypingTarget";

type HistoryHotkeysParams = {
    onUndo: () => void;
    onRedo: () => void;
    enabled?: boolean;
};

function useHistoryHotkeys({ onUndo, onRedo, enabled = true }: HistoryHotkeysParams) {
    useKeydown((e) => {
        if (isTypingTarget(e.target)) return;
        if (!(e.ctrlKey || e.metaKey)) return;

        if (e.code === "KeyZ") {
            e.preventDefault();
            if (e.shiftKey) {
                onRedo();
            } else {
                onUndo();
            }
        } else if (e.code === "KeyY") {
            e.preventDefault();
            onRedo();
        }
    }, enabled);
}

export { useHistoryHotkeys };