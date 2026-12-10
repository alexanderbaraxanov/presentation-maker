import { useCallback } from "react";
import { useDispatchWithHistory } from "../../store/useDispatchWithHistory";
import { addImageObject } from "../../store/slices/presentationSlice";
import { useImageFileInput } from "../useImageFileInput/useImageFileInput";

function useAddImage(currentSlideId: string | undefined) {
    const dispatchWithHistory = useDispatchWithHistory();

    const handleInsertImage = useCallback(
        (imageUrl: string) => {
        if (!currentSlideId) return;
        dispatchWithHistory(
            addImageObject({
            slideId: currentSlideId,
            imageUrl,
            parametersObject: {
                locationObject: { x: 200, y: 150 },
                sizeObject: { width: 300, height: 200 },
            },
            })
        );
        },
        [currentSlideId, dispatchWithHistory]
    );

    const { fileInputRef, openFileDialog, handleFileChange } = useImageFileInput({
        enabled: Boolean(currentSlideId),
        onImageLoaded: handleInsertImage,
    });

    return {
        fileInputRef,
        openFileDialog,
        handleFileChange,
    };
}

export { useAddImage };