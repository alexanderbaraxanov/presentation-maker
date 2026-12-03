import styles from "./App.module.css";
import { Menu } from "../menu/Menu";
import { Workspace } from "../workspace/Workspace";
import { PreviewOverlay } from "../PreviewOverlay/PreviewOverlay";

import { useContext } from "react";
import { CurrentPresentation } from "../presentationProvider/presentationProvider.js";

function App() {
    const previewMode = useContext(CurrentPresentation)?.isPreview;

    if (previewMode) {
        return (
            <PreviewOverlay />
        );
    }

    return (
        <div className={styles.siteSpace}>
            <Menu />
            <Workspace />
        </div>
    )
}

export {App};