import type { CSSProperties } from "react";
import type { Background } from "../../types/slide";

function getBackgroundStyle(background: Background): CSSProperties {
    if (!background || background.type === "none") {
        return {
            backgroundColor: "#ffffff",
        };
    }

    switch (background.type) {
        case "color":
            return {
                backgroundColor: background.color,
            };

        case "image":
            return {
                backgroundImage: `url(${background.src})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            };

        case "gradient": {
            const angle = background.angle ?? 0;
            const colors = background.colors.join(", ");
            if (background.gradientType === "radial") {
                return {
                    background: `radial-gradient(circle, ${colors})`,
                };
            }
            return {
                background: `linear-gradient(${angle}deg, ${colors})`,
            };
        }
    }
}

export { getBackgroundStyle };