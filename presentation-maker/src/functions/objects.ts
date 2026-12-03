import type { 
    TextObject,
    ImageObject, 
    DefaultObject, 
    Parameters,
    Point,
    Size,
    Text,
    SlideObject, 
} from "../types/objects.ts"
import type { Presentation } from "../types/presentation.ts"
import type { Slide } from "../types/slide.ts"
import { generateId } from "./generateId.ts";

function createDefaultObject(id: string, parametersObject: Parameters): DefaultObject {
    return {
        id,
        parametersObject: parametersObject,
    }
}

function addTextObject(presentation: Presentation,  param: { slideId: string; id: string; parametersObject: Parameters; contentText: Text }): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map(slide => {
            if (slide.id === param.slideId) {
                const newTextObject: TextObject = {
                    ...createDefaultObject(param.id, param.parametersObject),
                    type: 'text',
                    contentObject: param.contentText, 
                };
                return {
                    ...slide,
                    slideObjects: [...slide.slideObjects, newTextObject]
                };
            }
            return slide;
        })
    };
}

function addImageObject(slide: Slide, id: string, parametersObject: Parameters, imageUrl: string): Slide {
    const newImageObject: ImageObject = {
        ...createDefaultObject(id, parametersObject),
        type: 'image',
        imageUrl: imageUrl
    }
    return {
        ...slide,
        slideObjects: [...slide.slideObjects, newImageObject]
    }
}

function addImageObjectPresentation(
    presentation: Presentation, 
    param: {
        slideId: string,
        imageUrl: string,
        parametersObject: Parameters
    }
): Presentation {
    param.parametersObject = {
        locationObject: { x: 200, y: 150 },
        sizeObject: { width: 300, height: 200 },
    };
    return {
        ...presentation,
        slides: presentation.slides.map((slide) =>
            slide.id === param.slideId
                ? addImageObject(slide, generateId(), param.parametersObject, param.imageUrl)
                : slide
        ),
    };
}

function removeObject(presentation: Presentation,  param: { slideId: string; objectIds: string[]}): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map(slide => {
            if (slide.id === param.slideId){
                return {
                    ...slide,
                    slideObjects: slide.slideObjects.filter(obj => !param.objectIds.includes(obj.id)), 
                }
            }
            return slide
        }) 
    }   
}

function modifyObject(slide: Slide, objectId:string, modifyFunction: (object: SlideObject) => SlideObject): Slide {
    const newSlideObjects = slide.slideObjects.map((slideObject) => {
        if (slideObject.id === objectId) {
            return modifyFunction(slideObject)
        }

        return slideObject;
    })

    return {
        ...slide,
        slideObjects: newSlideObjects,
    }
}

function resizeObject(slide: Slide, objectId: string, newSizeObject: Size): Slide {
    return modifyObject(slide, objectId, (slideObject: SlideObject) => {
        return {
            ...slideObject,
            parametersObject: {
                ...slideObject.parametersObject,
                sizeObject: newSizeObject,
            },
        }})
}

function resizeObjectPresentation(presentation: Presentation, param
    : { slideId: string; objectId: string; width: number; height: number }): Presentation {
    const { slideId, objectId, width, height } = param
    ;
    return {
        ...presentation,
        slides: presentation.slides.map(slide =>
            slide.id === slideId
                ? resizeObject(slide, objectId, { width, height })
                : slide
        ),
    };
}

function moveObject(slide: Slide, objectId: string, newLocationObject: Point): Slide {
    return modifyObject(slide, objectId, (slideObject: SlideObject) => {
        return {
            ...slideObject,
            parametersObject: {
                ...slideObject.parametersObject,
                locationObject: newLocationObject,
            },
        }
    })
}

type ObjectMove = { id: string; x: number; y: number };

function moveObjectPresentation(presentation: Presentation, param
    : { slideId: string; moves: ObjectMove[] }): Presentation {
    const { slideId, moves } = param
    ;
    if (moves.length === 0) return presentation;

    const moveMap = new Map(moves.map((m) => [m.id, m]));
    let changed = false;

    const updatedSlides = presentation.slides.map((slide) => {
        if (slide.id !== slideId) return slide;

        const nextObjects = slide.slideObjects.map((obj) => {
            const target = moveMap.get(obj.id);
            if (!target) return obj;
            changed = true;
            return {
                ...obj,
                parametersObject: {
                    ...obj.parametersObject,
                    locationObject: { x: target.x, y: target.y },
                },
            };
        });

        return { ...slide, slideObjects: nextObjects };
    });

    return changed ? { ...presentation, slides: updatedSlides } : presentation;
}

type UpdatedTextStyle = {
    fontFamily?: string;
    fontSize?: number;
    fontColor?: string;
};

function updateTextObjectStyle(
    presentation: Presentation,
    param: {
        slideId: string;
        objectId: string;
        style: UpdatedTextStyle;
    }
): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map((slide) => {
            if (slide.id !== param.slideId) {
                return slide;
            }

            return {
                ...slide,
                slideObjects: slide.slideObjects.map((obj) => {
                    if (obj.id !== param.objectId || obj.type !== "text") {
                        return obj;
                    }

                    return {
                        ...obj,
                        contentObject: {
                            ...obj.contentObject,
                            style: {
                                ...obj.contentObject.style,
                                ...param.style,
                            },
                        },
                    };
                }),
            };
        }),
    };
}

export { 
    createDefaultObject,
    addTextObject,
    addImageObject,
    removeObject,
    resizeObject,
    moveObject,
    addImageObjectPresentation,
    moveObjectPresentation,
    resizeObjectPresentation, 
    updateTextObjectStyle
}