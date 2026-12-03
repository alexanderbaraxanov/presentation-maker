import styles from "./SlideSpace.module.css"
import { SlidePreview } from "../slidePreview/SlidePreview";
import type { Slide } from "../../types/slide";
import { isClickSuppressed } from "../../hooks/utils/clickGuard";

type SlideSpaceProps = {
    activeSlide: Slide;
    scaleSlide: number;
    selectedIds?: string[];
    handlerSelecte?: (e: React.MouseEvent, objectId: string) => void;
    onEmptyClick?: () => void;
}

function SlideSpace(props: SlideSpaceProps) {
    return (
        <div 
            className={styles.slideSpace}
            onClick={(e) => {
                if (!props.onEmptyClick || isClickSuppressed()) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest('[data-slide-object="true"], [data-resize-handle="true"]')) return;
                props.onEmptyClick();
            }}
        >
            <SlidePreview 
                slide={props.activeSlide} 
                zoom={props.scaleSlide} 
                selectedIds={props.selectedIds} 
                handlerSelecte={props.handlerSelecte}
                onEmptyClick={props.onEmptyClick}
            />
        </div>
    )
}

export { SlideSpace }