import styles from "./SlideList.module.css";
import arrowRight from "../../assets/arrowRight.svg";
import arrowLeft from "../../assets/arrowLeft.svg";
import plus from "../../assets/plus.svg";
import { Button } from "../button/Button";
import { SlidePreview } from "../slidePreview/SlidePreview";
import { useAppDispatch } from "../../store/useDispatchWithHistory";
import { nextPreviewSlide, prevPreviewSlide } from "../../store/slices/presentationSlice";
import { useSlideActions } from "../../hooks/useSlideActions/useSlideActions";
import { useSlideReorder } from "../../hooks/useSlideReorder/useSlideReorder";
import { isClickSuppressed } from "../../hooks/utils/clickGuard";

function SlideList() {
    const dispatch = useAppDispatch();
    const {
        slides,
        activeIndex,
        canRemoveSlide,
        handleSelectSlide,
        handleAddSlide,
        handleRemoveSlide,
        handleMoveSlide,
    } = useSlideActions();

    const {
        listRef,
        registerItemRef,
        handleSlideMouseDown,
        draggingId,
        targetIndex,
    } = useSlideReorder(slides, handleMoveSlide);

    const listItems = slides.map((slide, index) => {
        const isActive = index === activeIndex;
        const isDragging = draggingId === slide.id;
        const isDropTarget = targetIndex === index && draggingId !== null && draggingId !== slide.id;

        return (
            <div
                key={slide.id}
                ref={(node) => registerItemRef(slide.id, node)}
                className={[
                    styles.slideItem,
                    isActive ? styles.slideItemActive : "",
                    isDragging ? styles.slideItemDragging : "",
                    isDropTarget ? styles.slideItemDropTarget : "",
                ]
                    .filter(Boolean)
                    .join(" ")}
                onMouseDown={(e) => handleSlideMouseDown(e, slide.id, index)}
                onClick={() => {
                    if (isClickSuppressed()) return;
                    handleSelectSlide(index);
                }}
            >
                <div className={styles.slideThumb}>
                    <SlidePreview slide={slide} zoom={0.1} />
                </div>

                <div className={styles.slideControls} data-slide-action="true">
                    <button
                        type="button"
                        className={styles.miniBtnDelete}
                        disabled={!canRemoveSlide}
                        title={canRemoveSlide ? "Удалить слайд" : "Нельзя удалить последний слайд"}
                        onClick={() => {
                            handleRemoveSlide(slide.id);
                        }}
                    >
                        x
                    </button>
                </div>
            </div>
        );
    });

    return (
        <div className={styles.slideListSpace}>
            <Button
                imageUrl={arrowLeft}
                styleButton={styles.button}
                onClick={() => dispatch(prevPreviewSlide())}
            />
            <div ref={listRef} className={styles.slideList}>
                {listItems}
            </div>
            <Button
                imageUrl={plus}
                styleButton={styles.button}
                onClick={handleAddSlide}
            />
            <Button
                imageUrl={arrowRight}
                styleButton={styles.button}
                onClick={() => dispatch(nextPreviewSlide())}
            />
        </div>
    );
}

export { SlideList };