import { useEffect } from "react";
import type { RefObject } from "react";
import styles from "./SlidePropeties.module.css";
import type { Slide } from "../../types/slide";
import type { FontStyle } from "../../types/objects";
import { useSlideBackground } from "../../hooks/useSlideBackground/useSlideBackGround";
import { TextStylePanel } from "../textStylePanel/textStylePanel";
import { Button } from "../button/Button";

type PropertiesProps = {
    slide?: Slide;
    selectedIds: string[];
    commitTextStyleRef?: RefObject<(() => void) | null>;
    commitBackgroundRef?: RefObject<(() => void) | null>;
    onPreviewStyleChange?: (objectId: string, nextStyle: FontStyle | null) => void;
    onPreviewBackgroundChange?: (background: Slide["background"] | undefined) => void;
};

function Properties({
    slide,
    selectedIds,
    commitTextStyleRef,
    commitBackgroundRef,
    onPreviewStyleChange,
    onPreviewBackgroundChange,
}: PropertiesProps) {
    const selectedObjects = slide ? slide.slideObjects.filter((obj) => selectedIds.includes(obj.id)) : [];

    const hasSelectedObjects = selectedObjects.length > 0;
    const selectedTextObject = selectedObjects.length === 1 && selectedObjects[0].type === "text" ? selectedObjects[0] : undefined;

    const {
        isPanelOpen,
        togglePanel,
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
    } = useSlideBackground(slide, hasSelectedObjects);

    useEffect(() => {
        onPreviewBackgroundChange?.(previewBackground);
    }, [onPreviewBackgroundChange, previewBackground]);

    useEffect(() => {
        if (!commitBackgroundRef) return;
        commitBackgroundRef.current = commitBackground;
        return () => {
            if (commitBackgroundRef.current === commitBackground) {
                commitBackgroundRef.current = null;
            }
        };
    }, [commitBackgroundRef, commitBackground]);

    if (!slide) {
        return null;
    }

    if (selectedTextObject) {
        return (
            <div className={styles.propertiesSpace}>
                <div className={styles.propeties}>
                    <TextStylePanel
                        slideId={slide.id}
                        textObject={selectedTextObject}
                        commitRef={commitTextStyleRef}
                        onPreviewStyleChange={onPreviewStyleChange}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className={styles.propertiesSpace}>
            <div className={styles.propeties}>
                {isPanelOpen 
                    ? <Button type="button" text="Скрыть фон слайда" onClick={togglePanel}/> 
                    : <Button type="button" text="Фон слайда"onClick={togglePanel}/> }

                {isPanelOpen && (
                    <div>
                        <div>
                            <label>
                                Цвет:{" "}
                                <input
                                    type="color"
                                    value={color}
                                    onChange={(e) => changeColor(e.target.value)}
                                    onBlur={commitColor}
                                />
                            </label>
                        </div>

                        <div>
                            <Button text="Добавить фоновое изображение" type="button" onClick={imageInput.openFileDialog}/>
                            <input
                                ref={imageInput.fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={imageInput.handleFileChange}
                                style={{ display: "none" }}
                            />
                        </div>

                        <div>
                            <div>
                                <label>
                                    Градиент:{" "}
                                    <select
                                        value={gradient.type}
                                        onChange={(e) => {
                                            changeGradient({
                                                type: e.target.value as "linear" | "radial",
                                            });
                                            commitGradient();
                                        }}
                                    >
                                        <option value="linear">linear</option>
                                        <option value="radial">radial</option>
                                    </select>
                                </label>
                            </div>

                            <div>
                                <input
                                    type="color"
                                    value={gradient.colors[0]}
                                    onChange={(e) =>
                                        changeGradient({
                                            colors: [e.target.value, gradient.colors[1]],
                                        })
                                    }
                                    onBlur={commitGradient}
                                />
                                <input
                                    type="color"
                                    value={gradient.colors[1]}
                                    onChange={(e) =>
                                        changeGradient({
                                            colors: [gradient.colors[0], e.target.value],
                                        })
                                    }
                                    onBlur={commitGradient}
                                />
                            </div>

                            {gradient.type === "linear" && (
                                <div>
                                    <label>
                                        Угол:{" "}
                                        <input
                                            type="range"
                                            min={0}
                                            max={360}
                                            value={gradient.angle}
                                            onChange={(e) =>
                                                changeGradient({ angle: Number(e.target.value) })
                                            }
                                            onMouseUp={commitGradient}
                                            onBlur={commitGradient}
                                        />
                                    </label>
                                </div>
                            )}
                        </div>

                        <div>
                            <button type="button" onClick={clearBackground}>
                                Убрать фон
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export { Properties };