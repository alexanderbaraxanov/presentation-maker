import { useEffect, useState, useCallback } from "react";

function useSelection(activeSlideId: string | undefined) { //не делать опциональным 
    const [selectedObjs, setSelectedObjs] = useState<string[]>([]);
    useEffect(() => {
        setSelectedObjs([])
    }, [activeSlideId])

    const handlerSelecteObject = (e: React.MouseEvent, objectId: string) => {
        if (e.shiftKey){
            if (selectedObjs.includes(objectId)) {
                setSelectedObjs(selectedObjs.filter((id) => id !== objectId));
            } else {
                setSelectedObjs([...selectedObjs, objectId])
            }
        } else {
            setSelectedObjs([objectId]);
        }
    }

    const clearSelection = useCallback(() => {
        setSelectedObjs([]);
    }, []);

    return {
        selectedObjs,
        handlerSelecteObject,
        clearSelection,
    }
}

export {
    useSelection
}