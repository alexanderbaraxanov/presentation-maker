import styles from "./Workspace.module.css";
import { SlideSpace } from "../slideSpace/SlideSpace";
import { ToolBar } from "../toolBar/ToolBar";
import { SlideList } from "../slideList/SlideList";
import { useCallback, useContext, useMemo, useRef, useState } from "react";
import { CurrentPresentation } from "../presentationProvider/presentationProvider.tsx";
import { useDeleteSelectedObjs } from "../../hooks/useDeleteSelectedObjs/useDeleteSelectedObjs.tsx";
import { useSelection } from "../../hooks/useSelectedObjs/useSelectedObjs.tsx";
import { Properties } from "../SlideProperties/SlidePropeties.tsx";
import type { FontStyle } from "../../types/objects.ts";
import type { Slide } from "../../types/slide.ts";
import { useHistoryUI } from "../../hooks/useHistoryUI/useHistoryUI.tsx";
import { useHistoryHotkeys } from "../../hooks/useHistoryHotkey/useHistoryHotkey.tsx";

function Workspace() {
    const presentationContext = useContext(CurrentPresentation);
    const slides = presentationContext?.presentation?.slides;
    const currentIndex = presentationContext?.previewSlideId;
    const currentSlide = slides && currentIndex !== undefined ? slides[currentIndex] : undefined;

    const { onUndo, onRedo } = useHistoryUI();
    const isPreview = Boolean(presentationContext?.isPreview);

    useHistoryHotkeys({
        onUndo,
        onRedo,
        enabled: !isPreview,
    });

    const { selectedObjs, handlerSelecteObject, clearSelection } = useSelection(currentSlide?.id);

    const selectedIds = useMemo(() => {
        if (!currentSlide) return [];
        return selectedObjs.filter((id) =>
            currentSlide.slideObjects.some((obj) => obj.id === id)
        );
    }, [selectedObjs, currentSlide]);

    useDeleteSelectedObjs(currentSlide?.id, selectedIds, clearSelection);

    const commitTextStyleRef = useRef<(() => void) | null>(null);
    const commitBackgroundRef = useRef<(() => void) | null>(null);

    const [previewTextStyle, setPreviewTextStyle] = useState<{objectId: string, style: FontStyle} | null>(null);
    const [previewBackground, setPreviewBackground] = useState<Slide["background"] | undefined>(undefined);

    const handlePreviewStyleChange = useCallback(
        (objectId: string, nextStyle: FontStyle | null) => {
            setPreviewTextStyle(nextStyle ? { objectId, style: nextStyle } : null);
        }, []
    );

    const workspaceSlide = useMemo(() => {
        if (!currentSlide) return undefined;

        let nextObjects;
        if(previewTextStyle) {
            nextObjects = currentSlide.slideObjects.map((obj) => {
                if (obj.id !== previewTextStyle.objectId || obj.type !== "text") {
                    return obj;
                }
                return {
                    ...obj,
                    contentObject: {
                        ...obj.contentObject,
                        style: {
                            ...obj.contentObject.style,
                            ...previewTextStyle.style,
                        },
                    },
                };
            })
        } else {
            nextObjects = currentSlide.slideObjects;
        }

        return {
            ...currentSlide,
            background: previewBackground ?? currentSlide.background,
            slideObjects: nextObjects,
        };
    }, [currentSlide, previewTextStyle, previewBackground]);

    const handleEmptyClick = useCallback(() => {
        commitTextStyleRef.current?.();
        commitBackgroundRef.current?.();
        clearSelection();
    }, [clearSelection]);

    return (
        <div className={styles.workSpace}>
            <ToolBar />
            <div className={styles.centerArea}>
                {workspaceSlide ? (
                    <SlideSpace
                        activeSlide={workspaceSlide}
                        scaleSlide={1}
                        selectedIds={selectedIds}
                        handlerSelecte={(e, objectId) => {
                            (document.activeElement as HTMLElement | null)?.blur?.();
                            commitTextStyleRef.current?.();
                            handlerSelecteObject(e, objectId);
                        }}
                        onEmptyClick={handleEmptyClick}
                    />
                ) : null}
                <SlideList />
            </div>
            <Properties
                slide={currentSlide}
                selectedIds={selectedIds}
                commitTextStyleRef={commitTextStyleRef}
                commitBackgroundRef={commitBackgroundRef}
                onPreviewStyleChange={handlePreviewStyleChange}
                onPreviewBackgroundChange={setPreviewBackground}
            />
        </div>
    );
}

export { Workspace };