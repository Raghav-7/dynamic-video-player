import { createElement, ReactElement } from "react";
import { DynamicVideoPlayerPreviewProps } from "../typings/DynamicVideoPlayerProps";

export function preview(_props: DynamicVideoPlayerPreviewProps): ReactElement {
    return (
        <div
            style={{
                width: "100%",
                minHeight: "200px",
                backgroundColor: "#1a1a2e",
                color: "#e0e0e0",
                display: "flex",
                flexDirection: "column" as const,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "8px",
                border: "1px solid #333",
                fontFamily: "sans-serif"
            }}
        >
            <div style={{ fontSize: "36px", marginBottom: "8px" }}>&#9654;</div>
            <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>Dynamic Video Player</h3>
            <p style={{ margin: "4px 0 0", fontSize: "11px", opacity: 0.6 }}>Video.js powered</p>
        </div>
    );
}

export function getPreviewCss(): string {
    return "";
}
