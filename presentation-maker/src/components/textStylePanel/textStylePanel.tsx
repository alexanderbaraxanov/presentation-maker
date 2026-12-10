import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useDispatchWithHistory } from "../../store/useDispatchWithHistory";
import { updateTextObjectStyle } from "../../store/slices/presentationSlice";
import type { FontStyle, TextObject } from "../../types/objects";

const MIN_FONT_SIZE = 8;
const MAX_FONT_SIZE = 200;
const FONT_FAMILIES = ["Arial", "Georgia", "Times New Roman", "Courier New", "Verdana"];

function clampFontSize(value: number): number {
    if (Number.isNaN(value)) return MIN_FONT_SIZE;
    return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, value));
}

type TextStylePanelProps = {
    slideId: string;
    textObject: TextObject;
    commitRef?: RefObject<(() => void) | null>;
    onPreviewStyleChange?: (objectId: string, nextStyle: FontStyle | null) => void;
};

function TextStylePanel({
    slideId,
    textObject,
    commitRef,
    onPreviewStyleChange,
}: TextStylePanelProps) {
    const dispatchWithHistory = useDispatchWithHistory();
    const style = textObject.contentObject.style;
    const initialSize = clampFontSize(style.fontSize ?? 23);

    const [fontFamily, setFontFamily] = useState<string>(style.fontFamily ?? "Arial");
    const [fontSize, setFontSize] = useState<number>(initialSize);
    const [fontSizeInput, setFontSizeInput] = useState<string>(String(initialSize));
    const [fontColor, setFontColor] = useState<string>(style.fontColor ?? "#000000");

    const draftRef = useRef({
        fontFamily: style.fontFamily ?? "Arial",
        fontSize: initialSize,
        fontColor: style.fontColor ?? "#000000",
        isDirty: false,
    });

    useEffect(() => {
        const nextFont = style.fontFamily ?? "Arial";
        const nextSize = clampFontSize(style.fontSize ?? 23);
        const nextColor = style.fontColor ?? "#000000";

        setFontFamily(nextFont);
        setFontSize(nextSize);
        setFontSizeInput(String(nextSize));
        setFontColor(nextColor);

        draftRef.current = {
            fontFamily: nextFont,
            fontSize: nextSize,
            fontColor: nextColor,
            isDirty: false,
        };
        onPreviewStyleChange?.(textObject.id, null);
    }, [textObject.id, style.fontFamily, style.fontSize, style.fontColor, onPreviewStyleChange]);

    const syncPreview = useCallback(
        (next: { fontFamily: string; fontSize: number; fontColor: string }) => {
            draftRef.current = {
                ...next,
                isDirty: true,
            };
            onPreviewStyleChange?.(textObject.id, {
                fontFamily: next.fontFamily,
                fontSize: next.fontSize,
                fontColor: next.fontColor,
            });
        }, [onPreviewStyleChange, textObject.id]
    );

    const flushChanges = useCallback(() => {
        const current = draftRef.current;
        onPreviewStyleChange?.(textObject.id, null);
        if (!current.isDirty) return;

        current.isDirty = false;
        dispatchWithHistory(
            updateTextObjectStyle({
                slideId,
                objectId: textObject.id,
                style: {
                    fontFamily: current.fontFamily,
                    fontSize: current.fontSize,
                    fontColor: current.fontColor,
                },
            })
        );
    }, [dispatchWithHistory, onPreviewStyleChange, slideId, textObject.id]);

    useEffect(() => {
        if (!commitRef) return;
        commitRef.current = flushChanges;
        return () => {
            if (commitRef.current === flushChanges) {
                commitRef.current = null;
            }
        };
    }, [commitRef, flushChanges]);

    const commitFontSizeInput = (rawValue: string) => {
        if (rawValue.trim() === "") {
            setFontSizeInput(String(fontSize));
            return;
        }
        const nextSize = clampFontSize(Number(rawValue));
        setFontSize(nextSize);
        setFontSizeInput(String(nextSize));
        syncPreview({
            fontFamily: draftRef.current.fontFamily,
            fontSize: nextSize,
            fontColor: draftRef.current.fontColor,
        });
    };

    const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const nextFont = e.target.value;
        setFontFamily(nextFont);
        syncPreview({
            fontFamily: nextFont,
            fontSize: draftRef.current.fontSize,
            fontColor: draftRef.current.fontColor,
        });
    };

    const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        setFontSizeInput(raw);

        if (raw.trim() === "") return;
        const parsed = Number(raw);
        if (!Number.isNaN(parsed) && parsed >= MIN_FONT_SIZE && parsed <= MAX_FONT_SIZE) {
            setFontSize(parsed);
            syncPreview({
                fontFamily: draftRef.current.fontFamily,
                fontSize: parsed,
                fontColor: draftRef.current.fontColor,
            });
        }
    };

    const handleStepFontSize = (delta: number) => {
        const nextSize = clampFontSize(fontSize + delta);
        setFontSize(nextSize);
        setFontSizeInput(String(nextSize));
        syncPreview({
            fontFamily: draftRef.current.fontFamily,
            fontSize: nextSize,
            fontColor: draftRef.current.fontColor,
        });
    };

    const handleFontColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const nextColor = e.target.value;
        setFontColor(nextColor);
        syncPreview({
            fontFamily: draftRef.current.fontFamily,
            fontSize: draftRef.current.fontSize,
            fontColor: nextColor,
        });
    };

    return (
        <div>
            <div>
                <label>
                    Шрифт:{" "}
                    <select value={fontFamily} onChange={handleFontFamilyChange}>
                        {FONT_FAMILIES.map((font) => (
                            <option key={font} value={font}>
                                {font}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            <div>
                <label>
                    Размер шрифта:{" "}
                    <button
                        type="button"
                        onClick={() => handleStepFontSize(-1)}
                        disabled={fontSize <= MIN_FONT_SIZE}
                    >
                        -
                    </button>
                    <input
                        type="number"
                        min={MIN_FONT_SIZE}
                        max={MAX_FONT_SIZE}
                        value={fontSizeInput}
                        onChange={handleFontSizeChange}
                        onBlur={(e) => commitFontSizeInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                commitFontSizeInput(e.currentTarget.value);
                            }
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => handleStepFontSize(1)}
                        disabled={fontSize >= MAX_FONT_SIZE}
                    >
                        +
                    </button>
                </label>
            </div>

            <div>
                <label>
                    Цвет текста:{" "}
                    <input
                        type="color"
                        value={fontColor}
                        onChange={handleFontColorChange}
                    />
                </label>
            </div>
        </div>
    );
}

export { TextStylePanel };