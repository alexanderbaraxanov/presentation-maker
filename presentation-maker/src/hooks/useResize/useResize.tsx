import { useRef } from "react";
import { generateId } from "../../functions/generateId";
import { useMouseDrag } from "../useMouseDrag/useMouseDrag";

const MIN_SIZE = 30;

type ResizeValue = { width: number; height: number };

type ResizeData = {
    objectId: string;
    startWidth: number;
    startHeight: number;
    lastWidth: number;
    lastHeight: number;
    sessionKey: string;
};

function useResize(
    slideId: string | undefined,
    zoom: number,
    onResizeMove: (id: string, width: number, height: number) => void,
    onResizeEnd: (id: string, width: number, height: number, mergeKey: string) => void
) {
    const lastResizeRef = useRef<{ objectId: string; width: number; height: number } | null>(null);

    const drag = useMouseDrag<ResizeData>(slideId, {
        cursor: 'nwse-resize',
        onMove: (_e, data, delta) => {
            const currentZoom = zoom || 1;
            const dx = delta.dx / currentZoom;
            const dy = delta.dy / currentZoom;

            const width = Math.max(MIN_SIZE, data.startWidth + dx);
            const height = Math.max(MIN_SIZE, data.startHeight + dy);

            if (width === data.lastWidth && height === data.lastHeight) return;
            data.lastWidth = width;
            data.lastHeight = height;

            const nextResize = { objectId: data.objectId, width, height };
            lastResizeRef.current = nextResize;
            onResizeMove(data.objectId, width, height);
        },
        onEnd: (data, moved) => {
            const latest = lastResizeRef.current;
            if (moved && latest && latest.objectId === data.objectId) {
                onResizeEnd(latest.objectId, latest.width, latest.height, data.sessionKey);
            }
            lastResizeRef.current = null;
        },
    });

    const handlerResizeStart = (
        e: React.MouseEvent,
        objectId: string,
        width: number,
        height: number
    ) => {
        if (e.button !== 0) return;
        e.preventDefault();

        lastResizeRef.current = null;
        drag.start(e, {
            objectId,
            startWidth: width,
            startHeight: height,
            lastWidth: width,
            lastHeight: height,
            sessionKey: `resize:${objectId}:${generateId()}`,
        });
    };

    return { handlerResizeStart, isResizing: drag.isActive };
}

export { useResize };