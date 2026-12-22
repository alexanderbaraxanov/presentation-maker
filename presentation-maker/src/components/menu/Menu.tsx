import styles from './Menu.module.css';
import { Button } from '../button/Button';
import urlIcon from '../../assets/icon.svg';
import plus from '../../assets/plus.svg';
import save from '../../assets/save.svg';
import load from '../../assets/load.svg';
import startSlide from '../../assets/startButton.svg';
import { useAppDispatch, useAppSelector, useDispatchWithHistory } from '../../store/useDispatchWithHistory';
import { selectPresentation } from '../../store/selectors';
import { setPreviewMode, updatePresentationName } from '../../store/slices/presentationSlice';
import { usePdfExport } from '../../hooks/usePdfExport/usePdfExport';

function Menu() {
    const dispatch = useAppDispatch();
    const dispatchWithHistory = useDispatchWithHistory();
    const presentation = useAppSelector(selectPresentation);
    const { exportToPdf, isExporting } = usePdfExport();

    return (
        <div className={styles.menu}>
            <img className={styles.icon} src={urlIcon} />
            <div className={styles.menuElement}>
                <Button
                text="Новая презентация"
                styleButton={styles.buttonNewPresentation}
                imageUrl={plus}
                styleImg={styles.menuImg}
                />
                <div className={styles.spaceSaveAndLoad}>
                <Button styleButton={styles.buttonSaveAndLoad} imageUrl={save} styleImg={styles.menuImg} />
                <Button styleButton={styles.buttonSaveAndLoad} imageUrl={load} styleImg={styles.menuImg} />
                </div>
            </div>
            <input
                name="namePresentation"
                className={styles.menuNameSpace}
                type="text"
                placeholder="Название презентации..."
                value={presentation?.name ?? ''}
                onChange={(e) => dispatchWithHistory(updatePresentationName(e.target.value))}
            />
            <div className={styles.menuElement}>
                <Button
                text="Слайд-шоу"
                styleButton={styles.buttonSlideStart}
                imageUrl={startSlide}
                styleImg={styles.startSlideImg}
                onClick={() => dispatch(setPreviewMode(true))}
                />
                <Button
                    text={"Экспорт в PDF"}
                    styleButton={styles.buttonSlideStart}
                    disabled={!presentation || isExporting}
                    onClick={() => {
                        if (!presentation) return;
                        void exportToPdf(presentation);
                    }}
                />
            </div>
        </div>
    );
}

export { Menu };