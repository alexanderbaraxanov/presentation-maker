import type { CSSProperties } from "react"
import type { SlideObject } from "../../types/objects"

type SlideObjectProps = {
    slideObject: SlideObject,
    onSelect?: (e: React.MouseEvent, objectId: string) => void,
    isSelected?: boolean,
    onMouseDown?: (e: React.MouseEvent) => void,
    onResizeStart?: (e: React.MouseEvent) => void,
}

const HANDLE_SIZE = 10;

function SlideObj(props: SlideObjectProps) {
    const { slideObject, isSelected } = props;
    const { locationObject, sizeObject } = slideObject.parametersObject;

    const wrapperStyle: CSSProperties = {
        position: 'absolute',
        boxSizing: 'border-box',
        left: locationObject.x,
        top: locationObject.y,
        width: sizeObject.width,
        height: sizeObject.height,
        outline: isSelected ? '2px solid #007bff' : '1px solid transparent',
        userSelect: 'none',
        cursor: isSelected ? 'move' : (props.onSelect ? 'pointer' : 'default'),
    }

    let content: React.ReactNode = null;
    if (slideObject.type === 'text') {
        const textStyle: CSSProperties = {
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: slideObject.contentObject.style.fontFamily,
            fontSize: slideObject.contentObject.style.fontSize,
            color: slideObject.contentObject.style.fontColor,
        }
        content = <div style={textStyle}>{slideObject.contentObject.content}</div>
    } else if (slideObject.type === 'image') {
        content = (
            <img
                src={slideObject.imageUrl}
                alt=""
                draggable={false}
                style={{ display: 'block', width: '100%', height: '100%', objectFit: 'fill', pointerEvents: 'none' }}
            />
        )
    }

    const handleClick = (e: React.MouseEvent) => {
        if (!props.onSelect) return;
        props.onSelect(e, slideObject.id);
    }

    return (
        <div
            style={wrapperStyle}
            data-slide-object="true"
            onClick={handleClick}
            onMouseDown={props.onMouseDown}
        >
            {content}
            {isSelected && props.onResizeStart ? (
                <div
                    data-resize-handle="true"
                    onMouseDown={props.onResizeStart}
                    style={{
                        position: 'absolute',
                        right: -HANDLE_SIZE / 2,
                        bottom: -HANDLE_SIZE / 2,
                        width: HANDLE_SIZE,
                        height: HANDLE_SIZE,
                        boxSizing: 'border-box',
                        background: '#007bff',
                        border: '1px solid #ffffff',
                        cursor: 'nwse-resize',
                    }}
                />
            ) : null}
        </div>
    )
}

export { SlideObj }
