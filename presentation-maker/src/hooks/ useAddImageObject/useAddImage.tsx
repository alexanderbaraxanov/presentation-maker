import { useCallback } from "react";
import { dispatch } from "../../editor";
import { addImageObjectPresentation } from "../../functions/objects";
import { useImageFileInput } from "../useImageFileInput/useImageFileInput";

function useAddImage(currentSlideId: string | undefined) {
    const handleInsertImage = useCallback(
        (imageUrl: string) => {
            if (!currentSlideId) return;
            dispatch(addImageObjectPresentation, {
                slideId: currentSlideId,
                imageUrl,
                parametersObject: {
                    locationObject: { x: 200, y: 150 },
                    sizeObject: { width: 300, height: 200 },
                },
            });
        },
        [currentSlideId]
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