import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { suppressNextClick } from "../utils/clickGuard";

type DragDelta = { dx: number; dy: number };

type MouseDragOptions<T> = {
    cursor?: string;
    onMove: (e: MouseEvent, data: T, delta: DragDelta) => void;
    onEnd?: (data: T, moved: boolean) => void;
};

function useMouseDrag<T>(resetKey: unknown, options: MouseDragOptions<T>) {
    const [isActive, setIsActive] = useState(false);

    const sessionRef = useRef<{
        data: T;
        startX: number;
        startY: number;
        moved: boolean;
    } | null>(null);

    const optionsRef = useRef(options);
    optionsRef.current = options;

    const start = (e: React.MouseEvent, data: T) => {
        sessionRef.current = {
            data,
            startX: e.clientX,
            startY: e.clientY,
            moved: false,
        };
        setIsActive(true);
    };

    useLayoutEffect(() => {
        if (!isActive) return;

        const prevUserSelect = document.body.style.userSelect;
        const prevCursor = document.body.style.cursor;
        document.body.style.userSelect = 'none';
        if (optionsRef.current.cursor) {
            document.body.style.cursor = optionsRef.current.cursor;
        }

        const handlerMouseMove = (e: MouseEvent) => {
            const session = sessionRef.current;
            if (!session) return;

            const dx = e.clientX - session.startX;
            const dy = e.clientY - session.startY;

            if (!session.moved) {
                session.moved = true;
            }

            optionsRef.current.onMove(e, session.data, { dx, dy });
        };

        const handlerMouseUp = () => {
            const session = sessionRef.current;
            const moved = Boolean(session?.moved);
            if (moved) {
                suppressNextClick();
            }
            if (session) {
                optionsRef.current.onEnd?.(session.data, moved);
            }
            sessionRef.current = null;
            setIsActive(false);
        };

        document.addEventListener("mousemove", handlerMouseMove);
        document.addEventListener("mouseup", handlerMouseUp);

        return () => {
            document.removeEventListener("mousemove", handlerMouseMove);
            document.removeEventListener("mouseup", handlerMouseUp);
            document.body.style.userSelect = prevUserSelect;
            document.body.style.cursor = prevCursor;
        };
    }, [isActive]);

    useEffect(() => {
        setIsActive(false);
        sessionRef.current = null;
    }, [resetKey]);

    return { start, isActive };
}

export { useMouseDrag };