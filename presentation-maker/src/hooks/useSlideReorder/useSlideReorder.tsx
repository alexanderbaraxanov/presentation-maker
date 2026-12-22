import { useCallback, useRef, useState } from "react";
import type { Slide } from "../../types/slide";
import { useMouseDrag } from "../useMouseDrag/useMouseDrag";

type ReorderDragData = {
    slideId: string;
    fromIndex: number;
    targetIndex: number;
};

function useSlideReorder(
    slides: Slide[],
    onReorder: (slideId: string, newIndex: number) => void
) {
    const listRef = useRef<HTMLDivElement | null>(null);
    const itemRefs = useRef(new Map());
    const [dragState, setDragState] = useState<{
        draggingId: string;
        targetIndex: number;
    } | null>(null);

    const registerItemRef = useCallback((slideId: string, node: HTMLDivElement | null) => {
        if (node) {
            itemRefs.current.set(slideId, node);
        } else {
            itemRefs.current.delete(slideId);
        }
    }, []);

    const calcTargetIndex = useCallback(
        (clientX: number): number => {
            if (slides.length === 0) return 0;

            for (let i = 0; i < slides.length; i++) {
                const node = itemRefs.current.get(slides[i].id);
                if (!node) continue;
                const rect = node.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                if (clientX < centerX) {
                    return i;
                }
            }
            return Math.max(0, slides.length - 1);
        },
        [slides]
    );

    const drag = useMouseDrag<ReorderDragData>(slides.length, {
        cursor: "grabbing",
        onMove: (e, data) => {
            const nextIndex = calcTargetIndex(e.clientX);
            data.targetIndex = nextIndex;
            setDragState({
                draggingId: data.slideId,
                targetIndex: nextIndex,
            });
        },
        onEnd: (data, moved) => {
            if (moved && data.targetIndex !== data.fromIndex) {
                onReorder(data.slideId, data.targetIndex);
            }
            setDragState(null);
        },
    });

    const handleSlideMouseDown = useCallback(
        (e: React.MouseEvent, slideId: string, index: number) => {
            if (e.button !== 0) return;
            if ((e.target as HTMLElement | null)?.closest('[data-slide-action="true"]')) {
                return;
            }

            setDragState({
                draggingId: slideId,
                targetIndex: index,
            });

            drag.start(e, {
                slideId,
                fromIndex: index,
                targetIndex: index,
            });
        },
        [drag]
    );

    return {
        listRef,
        registerItemRef,
        handleSlideMouseDown,
        draggingId: dragState?.draggingId ?? null,
        targetIndex: dragState?.targetIndex ?? null,
        isReordering: drag.isActive,
    };
}

export { useSlideReorder };