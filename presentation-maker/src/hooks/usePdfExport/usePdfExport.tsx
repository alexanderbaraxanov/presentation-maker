import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import type { Presentation } from "../../types/presentation";
import { SlidePreview } from "../../components/slidePreview/SlidePreview";
import { Provider } from "react-redux";
import { store } from "../../store";

function sanitizeFileName(name: string): string {
    const cleaned = name.trim().replace(/[\\/:*?"<>|]+/g, "_");
    return cleaned || "presentation";
}

async function waitForImages(container: HTMLElement): Promise<void> {
    const images = Array.from(container.querySelectorAll("img"));
    return Promise.all(
        images.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise<void>((resolve) => {
                img.addEventListener("load", () => resolve(), { once: true });
                img.addEventListener("error", () => resolve(), { once: true });
            });
        })
    ).then(() => undefined);
}

function nextFrame(): Promise<void> {
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

function usePdfExport() {
    const [isExporting, setIsExporting] = useState(false);
    const isCancelledRef = useRef(false);

    useEffect(() => {
        isCancelledRef.current = false;
        return () => {
            isCancelledRef.current = true;
        };
    }, []);

    const exportToPdf = useCallback(async (presentation: Presentation) => {
        if (!presentation.slides.length) return;

        setIsExporting(true);
        const host = document.createElement("div");
        host.style.position = "fixed";
        document.body.appendChild(host);

        const root = createRoot(host);

        try {
            let pdf: jsPDF | null = null;

            for (let i = 0; i < presentation.slides.length; i++) {
                if (isCancelledRef.current) return;

                const slide = presentation.slides[i];
                root.render(
                    <Provider store={store} >
                        <SlidePreview slide={slide} zoom={1} selectedIds={[]} />
                    </Provider>    
                );

                await nextFrame();
                if (document.fonts?.ready) {
                    await document.fonts.ready;
                }
                await waitForImages(host);

                const target = (host.firstElementChild as HTMLElement | null) ?? host;
                const canvas = await html2canvas(target, {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: "#ffffff",
                    logging: false,
                });

                const imgData = canvas.toDataURL("image/png");
                const width = canvas.width;
                const height = canvas.height;
                const orientation = width >= height ? "landscape" : "portrait";

                if (!pdf) {
                    pdf = new jsPDF({
                        orientation,
                        unit: "px",
                        format: [width, height],
                        hotfixes: ["px_scaling"],
                    });
                } else {
                    pdf.addPage([width, height], orientation);
                }

                pdf.addImage(imgData, "PNG", 0, 0, width, height);
            }

            if (pdf && !isCancelledRef.current) {
                pdf.save(`${sanitizeFileName(presentation.name)}.pdf`);
            }
        } catch (error) {
            console.error("PDF export failed:", error);
        } finally {
            root.unmount();
            host.remove();
            if (!isCancelledRef.current) {
                setIsExporting(false);
            }
        }
    }, []);

    return { exportToPdf, isExporting };
}

export { usePdfExport };