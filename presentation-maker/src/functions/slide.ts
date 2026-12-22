import type { Presentation } from "../types/presentation.ts";
import type { Slide, Background, GradientType } from "../types/slide.ts"; 

function createDefaultSlide(id: string, slideName: string): Slide {
  return {
    id: id,
    name: slideName,
    slideObjects: [],
    background: null,
  };
}

function addSlide(presentation: Presentation, param: {newSlideId: string, slideName?: string}): Presentation  {
    const newSlide = createDefaultSlide(param.newSlideId, param.slideName || `Слайд ${presentation.slides.length + 1}`);
    return {
        ...presentation,
        slides: [...presentation.slides, newSlide],
    }
}

function removeSlide(presentation: Presentation, slideIds: string[]): Presentation {
    const newSlides = presentation.slides.filter((slide) => {
        return !slideIds.includes(slide.id);
    });
    if (newSlides.length === 0) {
        return presentation;
    }
    return {
        ...presentation,
        slides: newSlides,
    };
}

function moveSlide(presentation: Presentation, slideId: string, newIndex: number): Presentation {
    const slideIndex = presentation.slides.findIndex((slide) => slide.id === slideId);

    if (
        slideIndex === -1 ||
        newIndex < 0 ||
        newIndex >= presentation.slides.length ||
        newIndex === slideIndex
    ) {
        return presentation;
    }

    const updatedSlides = presentation.slides
        .toSpliced(slideIndex, 1)
        .toSpliced(newIndex, 0, presentation.slides[slideIndex]);

    return {
        ...presentation,
        slides: updatedSlides,
    };
}

function duplicateSlide(presentation: Presentation, slideId: string, newSlideId: string): Presentation {
    const foundDuplicatedSlides = presentation.slides.find((slide => slide.id === slideId));
    if (!foundDuplicatedSlides) {
        return presentation;
    }

    const newDuplicatedSlides: Slide = {
        ...structuredClone(foundDuplicatedSlides) ,
        id: newSlideId,
    }

    return {
        ...presentation,
        slides: [...presentation.slides, newDuplicatedSlides],
    }
} 

function setSlideBackground(slide: Slide, background: Background): Slide {
    return {
        ...slide, 
        background: background,
    }
}
function updateSlideById(
    presentation: Presentation,
    slideId: string,
    updater: (slide: Slide) => Slide
): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map((slide) =>
            slide.id === slideId ? updater(slide) : slide
        ),
    };
}

function setSlideBackgroundColor(
    presentation: Presentation,
    param: { slideId: string; color: string }
): Presentation {
    return updateSlideById(presentation, param.slideId, (slide) =>
        setSlideBackground(slide, { type: "color", color: param.color })
    );
}

function setSlideBackgroundImage(
    presentation: Presentation,
    param: { slideId: string; src: string }
): Presentation {
    return updateSlideById(presentation, param.slideId, (slide) =>
        setSlideBackground(slide, { type: "image", src: param.src })
    );
}

function setSlideBackgroundGradient(
    presentation: Presentation,
    param: {
        slideId: string;
        gradientType: GradientType;
        colors: [string, string];
        angle: number;
    }
): Presentation {
    const normalizedAngle = ((param.angle % 360) + 360) % 360;
    return updateSlideById(presentation, param.slideId, (slide) =>
        setSlideBackground(slide, {
            type: "gradient",
            gradientType: param.gradientType,
            colors: param.colors,
            angle: normalizedAngle,
        })
    );
}

function clearSlideBackground(
    presentation: Presentation,
    param: { slideId: string }
): Presentation {
    return updateSlideById(presentation, param.slideId, (slide) =>
        setSlideBackground(slide, { type: "none" })
    );
}

export {
    createDefaultSlide,
    addSlide,
    removeSlide,
    moveSlide,
    duplicateSlide,
    setSlideBackground,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
};