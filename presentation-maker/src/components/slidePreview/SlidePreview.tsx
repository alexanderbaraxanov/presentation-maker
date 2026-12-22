import { useEffect, useState } from "react";
import styles from "./SlidePreview.module.css";
import type { Slide } from "../../types/slide";
import { SlideObj } from "../slideObject/SlideObject";
import { getBackgroundStyle } from "./getBackgroundStyle";
import { useDnd } from "../../hooks/useDnd/useDnd";
import { useResize } from "../../hooks/useResize/useResize";
import { isClickSuppressed } from "../../hooks/utils/clickGuard";
import { useDispatchWithHistory } from "../../store/useDispatchWithHistory";
import { moveObjects, resizeObject } from "../../store/slices/presentationSlice";

type SlidePreviewProps = {
    slide: Slide;
    zoom: number;
    selectedIds?: string[];
    handlerSelecte?: (e: React.MouseEvent, objectId: string) => void;
    onEmptyClick?: () => void;
};

const NO_SELECTION: string[] = [];

function SlidePreview(props: SlidePreviewProps) {
    const dispatchWithHistory = useDispatchWithHistory();
    const selectedIds = props.selectedIds ?? NO_SELECTION;
    const isInteractive = Boolean(props.handlerSelecte);
    const [draftMoves, setDraftMoves] = useState<Record<string, { x: number; y: number }>>({});
    const [draftResizes, setDraftResizes] = useState<Record<string, { width: number; height: number }>>({});

    useEffect(() => {
        setDraftMoves({});
        setDraftResizes({});
    }, [props.slide.id]);

    const dnd = useDnd(
        props.slide.id,
        selectedIds,
        props.slide.slideObjects,
        props.zoom,
        (moves) => {
            const nextDraft: Record<string, { x: number; y: number }> = {};
            for (const move of moves) {
                nextDraft[move.id] = { x: move.x, y: move.y };
            }
            setDraftMoves(nextDraft);
        },
        (moves) => {
            dispatchWithHistory(moveObjects({ slideId: props.slide.id, moves }));
            setDraftMoves({});
        }
    );

    const resize = useResize(
        props.slide.id,
        props.zoom,
        (objectId, width, height) => {
            setDraftResizes((prev) => ({
                ...prev,
                [objectId]: { width, height },
            }));
        },
        (objectId, width, height) => {
            dispatchWithHistory(resizeObject({ slideId: props.slide.id, objectId, width, height }));
            setDraftResizes((prev) => {
                const next = { ...prev };
                delete next[objectId];
                return next;
            });
        }
    );

    const wrapperStyle = {
        zoom: props.zoom,
    };

    const slideStyle = {
        ...getBackgroundStyle(props.slide.background),
        userSelect: "none" as const,
    };

    return (
        <div className={styles.slideWrapper} style={wrapperStyle}>
            <div
                ref={dnd.slide}
                className={styles.slidePreview}
                style={slideStyle}
                onClick={(e) => {
                if (!props.onEmptyClick || isClickSuppressed()) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest('[data-slide-object="true"], [data-resize-handle="true"]')) return;
                props.onEmptyClick();
                }}
            >
                {props.slide.slideObjects.map((object) => {
                const isSelected = selectedIds.includes(object.id);
                const draftPos = draftMoves[object.id];
                const draftSize = draftResizes[object.id];
                const currentSize = draftSize ?? object.parametersObject.sizeObject;

                const renderedObject =
                    draftPos || draftSize
                    ? {
                        ...object,
                        parametersObject: {
                            ...object.parametersObject,
                            locationObject: draftPos ?? object.parametersObject.locationObject,
                            sizeObject: currentSize,
                        },
                        }
                    : object;

                return (
                    <SlideObj
                        key={object.id}
                        slideObject={renderedObject}
                        isSelected={isSelected}
                        onSelect={
                            isInteractive
                            ? (e, objectId) => {
                                if (isClickSuppressed()) return;
                                props.handlerSelecte?.(e, objectId);
                                }
                            : undefined
                        }
                        onMouseDown={
                            isInteractive
                            ? (e: React.MouseEvent) => {
                                dnd.handlerMouseDown(e, object.id);
                                }
                            : undefined
                        }
                        onResizeStart={
                            isInteractive
                            ? (e: React.MouseEvent) => {
                                resize.handlerResizeStart(
                                    e,
                                    object.id,
                                    currentSize.width,
                                    currentSize.height
                                );
                                }
                            : undefined
                        }
                    />
                );
                })}
            </div>
        </div>
    );
}

export { SlidePreview };