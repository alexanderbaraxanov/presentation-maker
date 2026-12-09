import { useContext} from "react";
import styles from "./ToolBar.module.css";
import { Button } from "../button/Button";
import addImage from "../../assets/addImage.svg";
import addText from "../../assets/addText.svg";
import redo from "../../assets/arrowRedo.svg";
import undo from "../../assets/arrowUndo.svg";
import { generateId } from "../../functions/generateId";
import { addTextObject } from "../../functions/objects";
import { dispatch } from "../../editor";
import { CurrentPresentation } from "../presentationProvider/presentationProvider";
import { useAddImage } from "../../hooks/ useAddImageObject/useAddImage";
import { useHistoryUI } from "../../hooks/useHistoryUI/useHistoryUI";

function ToolBar() {
    const presentationContext = useContext(CurrentPresentation);
    const presentation = presentationContext?.presentation;
    const currentSlideIndex = presentationContext?.previewSlideId;
    const currentSlideId = currentSlideIndex !== undefined ? presentation?.slides[currentSlideIndex]?.id : undefined;

    const { fileInputRef, openFileDialog, handleFileChange } = useAddImage(currentSlideId);
    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();

    return (
        <div className={styles.toolBarSpace}>
            <div className={styles.toolBar}>
                <Button
                    imageUrl={addText}
                    styleImg={styles.buttonImg}
                    styleButton={styles.toolBarButton}
                    onClick={() => {
                        if (!currentSlideId) return;
                        dispatch(addTextObject, {
                            slideId: currentSlideId,
                            id: generateId(),
                            parametersObject: {
                                locationObject: {
                                    x: 10,
                                    y: 10,
                                },
                                sizeObject: {
                                    height: 100,
                                    width: 100,
                                },
                            },
                            contentText: {
                                content: "text",
                                style: {
                                    fontFamily: "Arial",
                                    fontSize: 23,
                                    fontColor: "#343412",
                                },
                            },
                        });
                    }}
                />
                <Button
                    imageUrl={addImage}
                    styleImg={styles.buttonImg}
                    styleButton={styles.toolBarButton}
                    onClick={openFileDialog}
                />
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                />
                <div className={styles.buttonConteiner}>
                    <Button 
                        imageUrl={undo} 
                        styleImg={styles.buttonImgHistory} 
                        styleButton={styles.toolBarButtonHistory}
                        onClick={onUndo}
                        disabled={!canUndo}
                    />
                    <Button 
                        imageUrl={redo} 
                        styleImg={styles.buttonImgHistory} 
                        styleButton={styles.toolBarButtonHistory} 
                        onClick={onRedo}
                        disabled={!canRedo}
                    />
                </div>
            </div>
        </div>
    );
}

export { ToolBar };