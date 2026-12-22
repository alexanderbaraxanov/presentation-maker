import { useCallback } from "react";
import { generateId } from "../../functions/generateId";
import { selectPreviewSlideId, selectSlides } from "../../store/selectors";
import {
    addSlide,
    moveSlide,
    removeSlide,
    setPreviewSlideIndex,
} from "../../store/slices/presentationSlice";
import { useAppDispatch, useAppSelector, useDispatchWithHistory } from "../../store/useDispatchWithHistory";

function useSlideActions() {
    const dispatch = useAppDispatch();
    const dispatchWithHistory = useDispatchWithHistory();
    const slides = useAppSelector(selectSlides);
    const activeIndex = useAppSelector(selectPreviewSlideId);

    const canRemoveSlide = slides.length > 1;

    const handleSelectSlide = useCallback(
        (index: number) => {
            if (index < 0 || index >= slides.length) return;
            dispatch(setPreviewSlideIndex(index));
        },
        [dispatch, slides.length]
    );

    const handleAddSlide = useCallback(() => {
        const nextNumber = slides.length + 1;
        dispatchWithHistory(
            addSlide({
                newSlideId: generateId(),
                slideName: `Слайд ${nextNumber}`,
            })
        );
        dispatch(setPreviewSlideIndex(slides.length));
    }, [dispatch, dispatchWithHistory, slides.length]);

    const handleRemoveSlide = useCallback(
        (slideId: string) => {
            if (!canRemoveSlide) return;
            dispatchWithHistory(removeSlide([slideId]));
        },
        [canRemoveSlide, dispatchWithHistory]
    );

    const handleMoveSlide = useCallback(
        (slideId: string, newIndex: number) => {
            const currentIndex = slides.findIndex((slide) => slide.id === slideId);
            if (
                currentIndex === -1 ||
                newIndex < 0 ||
                newIndex >= slides.length ||
                currentIndex === newIndex
            ) {
                return;
            }

            dispatchWithHistory(moveSlide({ slideId, newIndex }));
            if (activeIndex === currentIndex) {
                dispatch(setPreviewSlideIndex(newIndex));
            }
        },
        [activeIndex, dispatch, dispatchWithHistory, slides]
    );

    return {
        slides,
        activeIndex,
        canRemoveSlide,
        handleSelectSlide,
        handleAddSlide,
        handleRemoveSlide,
        handleMoveSlide,
    };
}

export { useSlideActions };