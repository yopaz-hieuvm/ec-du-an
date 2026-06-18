import { useCallback, useEffect, useRef, useState } from "react";
import { sendQrDataToApp } from "@/services/webViewBridgeService";

const parseSize = (value) => {
    if (!value) return null;
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
};

const getExportSize = (svgNode) => {
    const widthAttr = parseSize(svgNode.getAttribute("width"));
    const heightAttr = parseSize(svgNode.getAttribute("height"));
    let exportWidth = widthAttr;
    let exportHeight = heightAttr;

    if (!exportWidth || !exportHeight) {
        const viewBox = svgNode.getAttribute("viewBox");
        if (viewBox) {
            const parts = viewBox.split(/\s+/).map((part) => parseSize(part));
            if (parts.length === 4 && parts.every((part) => Number.isFinite(part))) {
                exportWidth = exportWidth ?? parts[2];
                exportHeight = exportHeight ?? parts[3];
            }
        }
    }

    if (!exportWidth || !exportHeight) {
        const { width: rectWidth, height: rectHeight } = svgNode.getBoundingClientRect();
        exportWidth = exportWidth ?? rectWidth;
        exportHeight = exportHeight ?? rectHeight;
    }

    return {
        width: Math.max(1, Math.round(exportWidth || 256)),
        height: Math.max(1, Math.round(exportHeight || 256)),
    };
};

const buildQrSvgBlob = (svgNode, exportWidth, exportHeight) => {
    const serializer = new XMLSerializer();
    const svgClone = svgNode.cloneNode(true);
    const svgNS = "http://www.w3.org/2000/svg";
    const bgRect = document.createElementNS(svgNS, "rect");
    bgRect.setAttribute("width", "100%");
    bgRect.setAttribute("height", "100%");
    bgRect.setAttribute("fill", "#ffffff");
    svgClone.insertBefore(bgRect, svgClone.firstChild);
    svgClone.setAttribute("xmlns", svgNS);
    svgClone.setAttribute("width", String(exportWidth));
    svgClone.setAttribute("height", String(exportHeight));
    if (!svgClone.getAttribute("viewBox")) {
        svgClone.setAttribute("viewBox", `0 0 ${exportWidth} ${exportHeight}`);
    }

    const svgString = serializer.serializeToString(svgClone);
    return new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
};

const exportQrToPng = (image, exportWidth, exportHeight) => {
    const quietZone = Math.max(10, Math.round(Math.min(exportWidth, exportHeight) * 0.08));
    const qrScale = 0.92;
    const drawWidth = Math.max(1, Math.round(exportWidth * qrScale));
    const drawHeight = Math.max(1, Math.round(exportHeight * qrScale));
    const canvas = document.createElement("canvas");
    canvas.width = drawWidth + quietZone * 2;
    canvas.height = drawHeight + quietZone * 2;
    const ctx = canvas.getContext("2d");
    // Ensure a solid white background for reliable QR scanning.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, quietZone, quietZone, drawWidth, drawHeight);
    return canvas.toDataURL("image/png");
};

export default function useQrPaymentState(qrPayment) {
    const qrSvgRef = useRef(null);
    const [qrCountdown, setQrCountdown] = useState(null);

    const qrValue = qrPayment?.qrData;

    useEffect(() => {
        if (!qrPayment?.expireAt) {
            setQrCountdown(null);
            return;
        }

        const expiry = new Date(qrPayment.expireAt).getTime();
        const tick = () => {
            const diff = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
            const minutes = String(Math.floor(diff / 60)).padStart(2, "0");
            const seconds = String(diff % 60).padStart(2, "0");
            setQrCountdown(`${minutes}:${seconds}`);
        };

        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [qrPayment?.expireAt]);

    const handleDownloadQr = useCallback(() => {
        if (!qrSvgRef.current || !qrPayment?.qrData || !qrValue) return;

        sendQrDataToApp({ qrData: qrValue });

        const svgNode = qrSvgRef.current;
        const { width: exportWidth, height: exportHeight } = getExportSize(svgNode);
        const svgBlob = buildQrSvgBlob(svgNode, exportWidth, exportHeight);
        const url = URL.createObjectURL(svgBlob);
        const image = new Image();

        image.onload = () => {
            const pngUrl = exportQrToPng(image, exportWidth, exportHeight);
            URL.revokeObjectURL(url);
            const link = document.createElement("a");
            link.href = pngUrl;
            link.download = "khqr.png";
            link.click();
        };

        image.src = url;
    }, [qrPayment?.qrData, qrValue]);

    return { qrValue, qrCountdown, qrSvgRef, handleDownloadQr };
}
