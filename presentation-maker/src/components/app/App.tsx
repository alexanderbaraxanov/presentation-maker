import styles from './App.module.css';
import { Menu } from '../menu/Menu';
import { Workspace } from '../workspace/Workspace';
import { PreviewOverlay } from '../PreviewOverlay/PreviewOverlay';
import { useAppDispatch, useAppSelector } from '../../store/useDispatchWithHistory';
import { selectIsPreview, selectPresentation } from '../../store/selectors';
import { setPreviewMode } from '../../store/slices/presentationSlice';

function App() {
    const dispatch = useAppDispatch();
    const presentation = useAppSelector(selectPresentation);
    const isPreview = useAppSelector(selectIsPreview);

    if (!presentation) {
        return null;
    }

    if (isPreview) {
        return (
        <PreviewOverlay
            onClose={() => dispatch(setPreviewMode(false))}
        />
        );
    }

    return (
        <div className={styles.siteSpace}>
            <Menu />
            <Workspace />
        </div>
    );
    }

export { App };