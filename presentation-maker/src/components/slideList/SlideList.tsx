import styles from './SlideList.module.css';
import arrowRight from '../../assets/arrowRight.svg';
import arrowLeft from '../../assets/arrowLeft.svg';
import plus from '../../assets/plus.svg';
import { Button } from '../button/Button';
import { SlidePreview } from '../slidePreview/SlidePreview';
import { generateId } from '../../functions/generateId';
import { useAppDispatch, useAppSelector, useDispatchWithHistory } from '../../store/useDispatchWithHistory';
import { selectSlides } from '../../store/selectors';
import {
  addSlide,
  nextPreviewSlide,
  prevPreviewSlide,
} from '../../store/slices/presentationSlice';

function SlideList() {
    const dispatch = useAppDispatch();
    const dispatchWithHistory = useDispatchWithHistory();
    const slides = useAppSelector(selectSlides);

    const listItems = slides.map((slide) => (
        <SlidePreview key={slide.id} slide={slide} zoom={0.1} />
    ));

    return (
        <div className={styles.slideListSpace}>
        <Button
            imageUrl={arrowLeft}
            styleButton={styles.button}
            onClick={() => dispatch(prevPreviewSlide())}
        />
        <div className={styles.slideList}>{listItems}</div>
        <Button
            imageUrl={plus}
            styleButton={styles.button}
            onClick={() => dispatchWithHistory(addSlide({ newSlideId: generateId(), slideName: 'slide' }))}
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