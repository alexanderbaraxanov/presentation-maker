import { SlideSpace } from "../slideSpace/SlideSpace";
import { Button } from "../button/Button";

import styles from "./PreviewOverlay.module.css"
import arrowRight from "../../assets/arrowRight.svg"
import arrowLeft from "../../assets/arrowLeft.svg"
import { useContext } from "react";
import { CurrentPresentation } from '../presentationProvider/presentationProvider.tsx';
import { usePreviewHotkeys } from "../../hooks/usePreviewHotkeys/usePreviewHotkeys";


function PreviewOverlay() {
    const presentationContext = useContext(CurrentPresentation)
    const currentIndex = presentationContext?.previewSlideId ?? 0;
    const slides = presentationContext?.presentation?.slides ?? [];
    const next = presentationContext?.nextSlide;
    const prev = presentationContext?.prevSlide;
    const switchMode = presentationContext?.switchIsPreview
    const currentSlide = slides[currentIndex];

    usePreviewHotkeys({
        onClose: () => switchMode?.(),
        onNext: () => next?.(),
        onPrev: () => prev?.(),
    });

    return (
        <div className={styles.overlay}>
            <div className={styles.menu}>
                <Button onClick={switchMode}  styleButton={styles.buttonClose} text="закрыть"/>
                <span className={styles.counter}>
                    {slides.length > 0 ? currentIndex + 1 : 0}/{slides.length}
                </span>
            </div>
            <div className={styles.slideStyle}>
                <Button imageUrl={arrowLeft} styleButton={styles.button} onClick={prev}/>
                {currentSlide ? <SlideSpace activeSlide={currentSlide} scaleSlide={1.6}/> : null}
                <Button imageUrl={arrowRight} styleButton={styles.button} onClick={next} />
            </div>
        </div>
    )
}

export { PreviewOverlay }
