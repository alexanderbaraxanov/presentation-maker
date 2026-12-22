import { useEffect, useRef } from "react";

function useKeydown(handler: (e: KeyboardEvent) => void, isEnabled: boolean = true) {
    const handlerRef = useRef(handler);
    handlerRef.current = handler;

    useEffect(() => {
        if (!isEnabled) return;

        const listener = (e: KeyboardEvent) => handlerRef.current(e);
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [isEnabled]);
}

export { useKeydown }
