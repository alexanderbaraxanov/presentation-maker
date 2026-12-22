import { SlideSpace } from '../slideSpace/SlideSpace';
import { Button } from '../button/Button';
import styles from './PreviewOverlay.module.css';
import arrowRight from '../../assets/arrowRight.svg';
import arrowLeft from '../../assets/arrowLeft.svg';
import { useAppDispatch, useAppSelector } from '../../store/useDispatchWithHistory';
import { selectPreviewSlide, selectPreviewSlideId, selectSlides } from '../../store/selectors';
import {
    nextPreviewSlide,
    prevPreviewSlide,
    setPreviewMode,
} from '../../store/slices/presentationSlice';
import { usePreviewHotkeys } from '../../hooks/usePreviewHotkeys/usePreviewHotkeys';

type PreviewOverlayProps = {
    onClose?: () => void;
};

function PreviewOverlay({ onClose }: PreviewOverlayProps) {
    const dispatch = useAppDispatch();
    const currentIndex = useAppSelector(selectPreviewSlideId);
    const slides = useAppSelector(selectSlides);
    const currentSlide = useAppSelector(selectPreviewSlide);

    const handleClose = () => {
        if (onClose) {
            onClose();
        } else {
            dispatch(setPreviewMode(false));
        }
    };

    usePreviewHotkeys({
        onClose: handleClose,
        onNext: () => dispatch(nextPreviewSlide()),
        onPrev: () => dispatch(prevPreviewSlide()),
    });

    return (
        <div className={styles.overlay}>
            <div className={styles.menu}>
                <Button onClick={handleClose} styleButton={styles.buttonClose} text="закрыть" />
                <span className={styles.counter}>
                    {slides.length > 0 ? currentIndex + 1 : 0}/{slides.length}
                </span>
            </div>
            <div className={styles.slideStyle}>
                <Button imageUrl={arrowLeft} styleButton={styles.button} onClick={() => dispatch(prevPreviewSlide())} />
                    {currentSlide ? <SlideSpace activeSlide={currentSlide} scaleSlide={1.6} /> : null}
                <Button imageUrl={arrowRight} styleButton={styles.button} onClick={() => dispatch(nextPreviewSlide())} />
            </div>
        </div>
    );
}

export { PreviewOverlay };