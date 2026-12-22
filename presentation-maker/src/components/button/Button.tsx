type ButtonProps = {
    text?: string;
    type?: string;
    imageUrl?: string;
    styleImg?: string;
    styleButton?: string;
    title?: string;
    disabled?: boolean;
    onClick?: () => void;
}

function Button(props: ButtonProps) {
    return (
        <button onClick={props.onClick} className={props.styleButton} itemType={props.type} title={props.title} disabled={props.disabled}>
            {props.text ? <span>{props.text}</span> : null}
            {props.imageUrl ? <img src={props.imageUrl} className={props.styleImg} alt="" /> : null}
        </button>
    )
}

export { Button }