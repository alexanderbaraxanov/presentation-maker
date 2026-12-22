type SpaceUpdatesProps = {
    ref?: HTMLInputElement | null;
    name: string;
    value?: string; 
    type?: 'text' | 'number' | 'color';
    plaseholder?: string;
    className?: string;
    onChange?: () => void;
    onBlur?: () => void;
}

function SpaceUpdates(props: SpaceUpdatesProps) {
    return (
        <input 
            name={props.name}
            type={props.type}
            value={props.value}
            placeholder={props.plaseholder}
            className={props.className}
            onChange={props.onChange} 
            onBlur={props.onBlur}
        />
    )
}

export { SpaceUpdates } 