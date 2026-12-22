import { useKeydown } from "../utils/useKeydown/useKeydown";

type PreviewHotkeysHandlers = {
    onClose: () => void;
    onNext: () => void;
    onPrev: () => void;
}

function usePreviewHotkeys(handlers: PreviewHotkeysHandlers) {
    useKeydown((e) => {
        switch (e.code) {
            case 'Escape':
                handlers.onClose();
                break;
            case 'ArrowRight':
            case 'PageDown':
            case 'Space':
                e.preventDefault();
                handlers.onNext();
                break;
            case 'ArrowLeft':
            case 'PageUp':
                e.preventDefault();
                handlers.onPrev();
                break;
        }
    });
}

export { usePreviewHotkeys }
