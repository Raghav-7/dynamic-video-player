/**
 * This file was generated from DynamicVideoPlayer.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { CSSProperties } from "react";
import { ActionValue, DynamicValue, EditableValue, ListValue } from "mendix";

export interface DynamicVideoPlayerContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    videoFile?: ListValue;
    videoUrlExpr?: DynamicValue<string>;
    videoUrlAttr?: EditableValue<string>;
    videoBase64Expr?: DynamicValue<string>;
    videoBase64Attr?: EditableValue<string>;
    captionFile?: ListValue;
    captionLabel: string;
    captionLanguage: string;
    autoplay: boolean;
    loop: boolean;
    muted: boolean;
    showControls: boolean;
    skipInterval: number;
    playbackRates: string;
    posterImageUrl?: DynamicValue<string>;
    startTime: number;
    onPlay?: ActionValue;
    onPause?: ActionValue;
    onEnded?: ActionValue;
    onTimeUpdate?: ActionValue;
}

export interface DynamicVideoPlayerPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    videoFile: {} | { caption: string } | { type: string } | null;
    videoUrlExpr: string;
    videoUrlAttr: string;
    videoBase64Expr: string;
    videoBase64Attr: string;
    captionFile: {} | { caption: string } | { type: string } | null;
    captionLabel: string;
    captionLanguage: string;
    autoplay: boolean;
    loop: boolean;
    muted: boolean;
    showControls: boolean;
    skipInterval: number | null;
    playbackRates: string;
    posterImageUrl: string;
    startTime: number | null;
    onPlay: {} | null;
    onPause: {} | null;
    onEnded: {} | null;
    onTimeUpdate: {} | null;
}
