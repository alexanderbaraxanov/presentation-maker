import { useCallback, useRef } from "react";

type UseImageFileInputOptions = {
    enabled?: boolean;
    onImageLoaded: (dataUrl: string) => void;
};

function useImageFileInput({ enabled = true, onImageLoaded }: UseImageFileInputOptions) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const openFileDialog = useCallback(() => {
        if (!enabled) return;
        fileInputRef.current?.click();
    }, [enabled]);

    const handleFileChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (!enabled || !file.type.startsWith("image/")) {
                event.target.value = "";
                return;
            }

            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === "string") {
                    onImageLoaded(reader.result);
                }
            };
            reader.readAsDataURL(file);

            event.target.value = "";
        },
        [enabled, onImageLoaded]
    );

    return {
        fileInputRef,
        openFileDialog,
        handleFileChange,
    };
}

export { useImageFileInput };