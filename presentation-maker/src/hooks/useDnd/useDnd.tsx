import { useRef } from "react";
import type { SlideObject } from "../../types/objects";
import { generateId } from "../../functions/generateId";
import { useMouseDrag } from "../useMouseDrag/useMouseDrag";

type Move = { id: string; x: number; y: number };

type DragData = {
    startX: number;
    startY: number;
    initialPositions: Map<string, { x: number; y: number }>;
    sessionKey: string;
};

function useDnd(
    slideId: string | undefined,
    selectedIds: string[],
    objects: SlideObject[],
    zoom: number,
    onDragMove: (moves: Move[]) => void,
    onDragEnd: (moves: Move[], mergeKey: string) => void
) {
    const slide = useRef<HTMLDivElement | null>(null);
    const lastMovesRef = useRef<Move[]>([]);

    const calcMoves = (clientX: number, clientY: number, data: DragData): Move[] => {
        const currSlide = slide.current;
        if (!currSlide) return [];

        const rect = currSlide.getBoundingClientRect();
        const currentZoom = zoom || 1;
        const dx = (clientX - rect.left) / currentZoom - data.startX;
        const dy = (clientY - rect.top) / currentZoom - data.startY;

        const moves: Move[] = [];
        data.initialPositions.forEach((pos, id) => {
            moves.push({ id, x: pos.x + dx, y: pos.y + dy });
        });
        return moves;
    };

    const drag = useMouseDrag<DragData>(slideId, {
        onMove: (e, data) => {
            const moves = calcMoves(e.clientX, e.clientY, data);
            lastMovesRef.current = moves;
            onDragMove(moves);
        },
        onEnd: (data, moved) => {
            if (moved && lastMovesRef.current.length > 0) {
                onDragEnd(lastMovesRef.current, data.sessionKey);
            }
            lastMovesRef.current = [];
        },
    });

    const handlerMouseDown = (e: React.MouseEvent, objectId: string) => {
        if (e.button !== 0) return;
        if ((e.target as HTMLElement | null)?.closest('[data-resize-handle="true"]')) return;

        const currSlide = slide.current;
        if (!currSlide) return;

        const rect = currSlide.getBoundingClientRect();
        const currentZoom = zoom || 1;
        const startX = (e.clientX - rect.left) / currentZoom;
        const startY = (e.clientY - rect.top) / currentZoom;

        const targetIds = new Set(selectedIds.includes(objectId) ? selectedIds : [objectId]);
        const initialPositions = new Map<string, { x: number; y: number }>();

        objects.forEach((obj) => {
            if (targetIds.has(obj.id)) {
                initialPositions.set(obj.id, {
                    x: obj.parametersObject.locationObject.x,
                    y: obj.parametersObject.locationObject.y,
                });
            }
        });

        if (initialPositions.size === 0) return;

        lastMovesRef.current = [];
        drag.start(e, {
            startX,
            startY,
            initialPositions,
            sessionKey: `drag:${generateId()}`,
        });
    };

    return {
        slide,
        handlerMouseDown,
        isDragging: drag.isActive,
    };
}

export { useDnd };