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

        if (!e.ctrlKey) return;

        const key = e.key.toLowerCase();
        if (key === "z") {
            e.preventDefault();
            onUndo();
        } else if (key === "y") {
            e.preventDefault();
            onRedo();
        }
    }, enabled);
}

export { useHistoryHotkeys };