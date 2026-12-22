import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Presentation } from "../../types/presentation";
import type { GradientType } from "../../types/slide";
import type { Parameters, Text } from "../../types/objects";
import { updatePresentationName as updatePresentationNameFn } from "../../functions/presentation";
import {
    addSlide as addSlideFn,
    removeSlide as removeSlideFn,
    moveSlide as moveSlideFn,
    duplicateSlide as duplicateSlideFn,
    setSlideBackgroundColor as setSlideBackgroundColorFn,
    setSlideBackgroundImage as setSlideBackgroundImageFn,
    setSlideBackgroundGradient as setSlideBackgroundGradientFn,
    clearSlideBackground as clearSlideBackgroundFn,
} from "../../functions/slide";
import {
    addTextObject as addTextObjectFn,
    addImageObjectPresentation as addImageObjectPresentationFn,
    removeObject as removeObjectFn,
    moveObjectPresentation as moveObjectPresentationFn,
    resizeObjectPresentation as resizeObjectPresentationFn,
    updateTextObjectStyle as updateTextObjectStyleFn,
} from "../../functions/objects";

export interface PresentationState {
    presentation: Presentation | null;
    isPreview: boolean;
    previewSlideId: number;
}

const initialState: PresentationState = {
    presentation: null,
    isPreview: false,
    previewSlideId: 0,
};

const presentationSlice = createSlice({
  name: "presentation",
  initialState,
  reducers: {
    setPresentation: (state, action: PayloadAction<Presentation>) => {
        state.presentation = action.payload;
        state.previewSlideId = 0;
    },
    setPreviewMode: (state, action: PayloadAction<boolean>) => {
        state.isPreview = action.payload;
        if (!action.payload) {
            state.previewSlideId = 0;
        }
    },
    restorePresentation: (
        state,
        action: PayloadAction<{ presentation: Presentation; previewSlideId: number }>
    ) => {
        state.presentation = action.payload.presentation;
        const maxIndex = Math.max(0, action.payload.presentation.slides.length - 1);
        state.previewSlideId = Math.min(Math.max(0, action.payload.previewSlideId), maxIndex);
    },
    togglePreviewMode: (state) => {
        state.isPreview = !state.isPreview;
        if (!state.isPreview) {
            state.previewSlideId = 0;
        }
    },
    setPreviewSlideIndex: (state, action: PayloadAction<number>) => {
        if (!state.presentation) return;
        const maxIndex = state.presentation.slides.length - 1;
        if (action.payload >= 0 && action.payload <= maxIndex) {
            state.previewSlideId = action.payload;
        }
    },
    nextPreviewSlide: (state) => {
        if (!state.presentation) return;
        const nextIndex = state.previewSlideId + 1;
        if (nextIndex < state.presentation.slides.length) {
            state.previewSlideId = nextIndex;
        }
    },
    prevPreviewSlide: (state) => {
        const prevIndex = state.previewSlideId - 1;
        if (prevIndex >= 0) {
            state.previewSlideId = prevIndex;
        }
    },
    updatePresentationName: (state, action: PayloadAction<string>) => {
        if (!state.presentation) return;
        state.presentation = updatePresentationNameFn(state.presentation, action.payload);
    },
    addSlide: (state, action: PayloadAction<{ newSlideId: string; slideName?: string }>) => {
        if (!state.presentation) return;
        state.presentation = addSlideFn(state.presentation, action.payload);
    },
    removeSlide: (state, action: PayloadAction<string[]>) => {
        if (!state.presentation) return;
        state.presentation = removeSlideFn(state.presentation, action.payload);
        if (state.previewSlideId >= state.presentation.slides.length) {
            state.previewSlideId = Math.max(0, state.presentation.slides.length - 1);
        }
    },
    moveSlide: (state, action: PayloadAction<{ slideId: string; newIndex: number }>) => {
        if (!state.presentation) return;
        state.presentation = moveSlideFn(
            state.presentation,
            action.payload.slideId,
            action.payload.newIndex
        );
    },
    duplicateSlide: (
        state,
        action: PayloadAction<{ slideId: string; newSlideId: string }>
        ) => {
        if (!state.presentation) return;
        state.presentation = duplicateSlideFn(
            state.presentation,
            action.payload.slideId,
            action.payload.newSlideId
        );
    },
    addTextObject: (
        state,
        action: PayloadAction<{
            slideId: string;
            id: string;
            parametersObject: Parameters;
            contentText: Text;
        }>
    ) => {
        if (!state.presentation) return;
        state.presentation = addTextObjectFn(state.presentation, action.payload);
    },
    addImageObject: (
        state,
        action: PayloadAction<{
            slideId: string;
            imageUrl: string;
            parametersObject?: Parameters;
        }>
    ) => {
        if (!state.presentation) return;
        state.presentation = addImageObjectPresentationFn(state.presentation, {
            slideId: action.payload.slideId,
            imageUrl: action.payload.imageUrl,
            parametersObject: action.payload.parametersObject ?? {
                locationObject: { x: 200, y: 150 },
                sizeObject: { width: 300, height: 200 },
            },
        });
    },
    removeObject: (
        state,
        action: PayloadAction<{ slideId: string; objectIds: string[] }>
    ) => {
        if (!state.presentation) return;
        state.presentation = removeObjectFn(state.presentation, action.payload);
    },
    moveObjects: (
        state,
        action: PayloadAction<{ slideId: string; moves: { id: string; x: number; y: number }[] }>
    ) => {
        if (!state.presentation) return;
        state.presentation = moveObjectPresentationFn(state.presentation, action.payload);
    },
        resizeObject: (
        state,
        action: PayloadAction<{
            slideId: string;
            objectId: string;
            width: number;
            height: number;
        }>
    ) => {
        if (!state.presentation) return;
        state.presentation = resizeObjectPresentationFn(state.presentation, action.payload);
    },
    updateTextObjectStyle: (
        state,
        action: PayloadAction<{
            slideId: string;
            objectId: string;
            style: {
            fontFamily?: string;
            fontSize?: number;
            fontColor?: string;
            };
        }>
    ) => {
        if (!state.presentation) return;
        state.presentation = updateTextObjectStyleFn(state.presentation, action.payload);
    },
    setSlideBackgroundColor: (
        state,
        action: PayloadAction<{ slideId: string; color: string }>
    ) => {
        if (!state.presentation) return;
        state.presentation = setSlideBackgroundColorFn(state.presentation, action.payload);
    },
    setSlideBackgroundImage: (
        state,
        action: PayloadAction<{ slideId: string; src: string }>
    ) => {
        if (!state.presentation) return;
        state.presentation = setSlideBackgroundImageFn(state.presentation, action.payload);
    },
    setSlideBackgroundGradient: (
        state,
        action: PayloadAction<{
            slideId: string;
            gradientType: GradientType;
            colors: [string, string];
            angle: number;
        }>
    ) => {
        if (!state.presentation) return;
        state.presentation = setSlideBackgroundGradientFn(state.presentation, action.payload);
    },
    clearSlideBackground: (state, action: PayloadAction<{ slideId: string }>) => {
        if (!state.presentation) return;
        state.presentation = clearSlideBackgroundFn(state.presentation, action.payload);
    },
},
});

export const {
    setPresentation,
    setPreviewMode,
    restorePresentation,
    setPreviewSlideIndex,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    setSlideBackgroundImage,
    clearSlideBackground,
    togglePreviewMode,
    nextPreviewSlide,
    prevPreviewSlide,
    updatePresentationName,
    updateTextObjectStyle,
    addImageObject,
    addSlide,
    addTextObject,
    removeObject,
    removeSlide,
    moveObjects,
    moveSlide,
    resizeObject,
    duplicateSlide
} = presentationSlice.actions
export default presentationSlice.reducer

//проверить критерии приёмки, 
//подумать насчёт создания диспатча без разделения 