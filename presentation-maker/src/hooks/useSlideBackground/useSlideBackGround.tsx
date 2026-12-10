import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatchWithHistory } from "../../store/useDispatchWithHistory";
import {
    clearSlideBackground,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    setSlideBackgroundImage,
} from "../../store/slices/presentationSlice";
import type { Slide } from "../../types/slide";
import { useImageFileInput } from "../useImageFileInput/useImageFileInput";

type GradientParams = {
    type: "linear" | "radial";
    colors: [string, string];
    angle: number;
};

type BackgroundDraft = {
    color: string;
    gradient: GradientParams;
    dirtyColor: boolean;
    dirtyGradient: boolean;
};

const DEFAULT_GRADIENT: GradientParams = {
    type: "linear",
    colors: ["#ff7e5f", "#feb47b"],
    angle: 90,
};

function useSlideBackground(slide?: Slide, hasSelectedObjects = false) {
    const dispatchWithHistory = useDispatchWithHistory();
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [color, setColor] = useState("#ffffff");
    const [gradient, setGradient] = useState<GradientParams>(DEFAULT_GRADIENT);
    const [draftMode, setDraftMode] = useState<"none" | "color" | "gradient">("none");

    const slideId = slide?.id;

    const draftRef = useRef<BackgroundDraft>({
        color: "#ffffff",
        gradient: DEFAULT_GRADIENT,
        dirtyColor: false,
        dirtyGradient: false,
    });

    useEffect(() => {
        setDraftMode("none");
        draftRef.current.dirtyColor = false;
        draftRef.current.dirtyGradient = false;

        if (!slide?.background) return;
        if (slide.background.type === "color") {
        setColor(slide.background.color);
        draftRef.current.color = slide.background.color;
        } else if (slide.background.type === "gradient") {
        const nextGradient: GradientParams = {
            type: slide.background.gradientType ?? "linear",
            colors: [
            slide.background.colors[0] ?? "#ff7e5f",
            slide.background.colors[1] ?? "#feb47b",
            ],
            angle: slide.background.angle ?? 90,
        };
        setGradient(nextGradient);
        draftRef.current.gradient = nextGradient;
        }
    }, [slide]);

    useEffect(() => {
        if (hasSelectedObjects) {
        setIsPanelOpen(false);
        }
    }, [hasSelectedObjects]);

    const commitColor = useCallback(() => {
        if (!slideId || !draftRef.current.dirtyColor) return;
        draftRef.current.dirtyColor = false;
        setDraftMode("none");
        dispatchWithHistory(
        setSlideBackgroundColor({
            slideId,
            color: draftRef.current.color,
        })
        );
    }, [slideId, dispatchWithHistory]);

    const commitGradient = useCallback(() => {
        if (!slideId || !draftRef.current.dirtyGradient) return;
        draftRef.current.dirtyGradient = false;
        setDraftMode("none");
        const current = draftRef.current.gradient;
        dispatchWithHistory(
        setSlideBackgroundGradient({
            slideId,
            gradientType: current.type,
            colors: current.colors,
            angle: current.angle,
        })
        );
    }, [slideId, dispatchWithHistory]);

    const commitBackground = useCallback(() => {
        commitColor();
        commitGradient();
    }, [commitColor, commitGradient]);

    const onImageLoaded = useCallback(
        (src: string) => {
        if (!slideId) return;
        setDraftMode("none");
        dispatchWithHistory(setSlideBackgroundImage({ slideId, src }));
        },
        [slideId, dispatchWithHistory]
    );

    const imageInput = useImageFileInput({
        enabled: Boolean(slideId && !hasSelectedObjects),
        onImageLoaded,
    });

    const changeColor = (nextColor: string) => {
        setColor(nextColor);
        draftRef.current.color = nextColor;
        draftRef.current.dirtyColor = true;
        setDraftMode("color");
    };

    const changeGradient = (patch: Partial<GradientParams>) => {
        const next: GradientParams = {
        ...draftRef.current.gradient,
        ...patch,
        colors: patch.colors ? ([...patch.colors] as [string, string]) : draftRef.current.gradient.colors,
        };
        draftRef.current.gradient = next;
        draftRef.current.dirtyGradient = true;
        setGradient(next);
        setDraftMode("gradient");
    };

    const clearBackground = () => {
        if (!slideId) return;
        draftRef.current.dirtyColor = false;
        draftRef.current.dirtyGradient = false;
        setDraftMode("none");
        setColor("#ffffff");
        draftRef.current.color = "#ffffff";
        dispatchWithHistory(clearSlideBackground({ slideId }));
    };

    const previewBackground =
        draftMode === "color"
        ? ({ type: "color", color } as Slide["background"])
        : draftMode === "gradient"
            ? ({
                type: "gradient",
                gradientType: gradient.type,
                colors: gradient.colors,
                angle: gradient.angle,
            } as Slide["background"])
            : undefined;

    return {
        isPanelOpen,
        togglePanel: () => setIsPanelOpen((prev) => !prev),
        color,
        gradient,
        previewBackground,
        imageInput,
        changeColor,
        commitColor,
        changeGradient,
        commitGradient,
        commitBackground,
        clearBackground,
    };
}

export { useSlideBackground };