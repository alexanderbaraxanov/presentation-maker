import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./index";

export const selectPresentation = (state: RootState) => state.presentation.presentation;
export const selectSlides = (state: RootState) => state.presentation.presentation?.slides ?? [];
export const selectIsPreview = (state: RootState) => state.presentation.isPreview;
export const selectPreviewSlideId = (state: RootState) => state.presentation.previewSlideId;

export const selectCanUndo = (state: RootState) => state.history.canUndo;
export const selectCanRedo = (state: RootState) => state.history.canRedo;

export const selectPreviewSlide = createSelector(
    [selectSlides, selectPreviewSlideId],
    (slides, slideIndex) => slides[slideIndex]
);