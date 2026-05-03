import { createElement, ReactElement, useMemo } from "react";
import { DynamicVideoPlayerContainerProps } from "../typings/DynamicVideoPlayerProps";
import VideoPlayer from "./components/VideoPlayer";
import "./ui/DynamicVideoPlayer.css";

export default function DynamicVideoPlayer(props: DynamicVideoPlayerContainerProps): ReactElement {
    // Resolve URL with priority: FileDocument > Expression > Attribute
    const finalVideoUrl = useMemo<string | null>(() => {
        // Priority 1: FileDocument (datasource)
        if (props.videoFile && props.videoFile.items && props.videoFile.items.length > 0) {
            const fileItem = props.videoFile.items[0];
            if (fileItem && fileItem.id) {
                return `/file?guid=${fileItem.id}&download=false`;
            }
        }

        // Priority 2: Expression
        if (props.videoUrlExpr && props.videoUrlExpr.value) {
            const exprVal = props.videoUrlExpr.value.trim();
            if (exprVal.length > 0) {
                return exprVal;
            }
        }

        // Priority 3: Attribute
        if (props.videoUrlAttr && props.videoUrlAttr.value) {
            const attrVal = props.videoUrlAttr.value.trim();
            if (attrVal.length > 0) {
                return attrVal;
            }
        }

        // Priority 4: Base64 Expression
        if (props.videoBase64Expr && props.videoBase64Expr.value) {
            const base64Val = props.videoBase64Expr.value.trim();
            if (base64Val.length > 0) {
                return base64Val.startsWith("data:") ? base64Val : `data:video/mp4;base64,${base64Val}`;
            }
        }

        // Priority 5: Base64 Attribute
        if (props.videoBase64Attr && props.videoBase64Attr.value) {
            const base64Val = props.videoBase64Attr.value.trim();
            if (base64Val.length > 0) {
                return base64Val.startsWith("data:") ? base64Val : `data:video/mp4;base64,${base64Val}`;
            }
        }

        return null;
    }, [props.videoFile, props.videoUrlExpr, props.videoUrlAttr, props.videoBase64Expr, props.videoBase64Attr]);

    // Resolve caption file if provided
    const captionData = useMemo(() => {
        if (props.captionFile && props.captionFile.items && props.captionFile.items.length > 0) {
            const fileItem = props.captionFile.items[0];
            if (fileItem && fileItem.id) {
                return {
                    src: `/file?guid=${fileItem.id}&download=false`,
                    label: props.captionLabel || "English",
                    language: props.captionLanguage || "en"
                };
            }
        }
        return null;
    }, [props.captionFile, props.captionLabel, props.captionLanguage]);

    // Parse playback rates safely
    const parsedPlaybackRates = useMemo(() => {
        try {
            const rates = props.playbackRates
                .split(",")
                .map(rate => parseFloat(rate.trim()))
                .filter(rate => !isNaN(rate) && rate > 0);
            return rates.length > 0 ? rates : [1];
        } catch (_e) {
            return [1];
        }
    }, [props.playbackRates]);

    // Loading state: datasource not yet loaded
    if (props.videoFile && props.videoFile.status === "loading") {
        return (
            <div className="dynamic-video-player-loading">
                <p>Loading video...</p>
            </div>
        );
    }

    // Error state: no valid source resolved
    if (!finalVideoUrl) {
        return (
            <div className="dynamic-video-player-error">
                <div className="dynamic-video-player-error-icon">&#9888;</div>
                <p>No valid video source provided.</p>
                <p className="dynamic-video-player-error-hint">
                    Configure a Video File, URL Expression, URL Attribute, Base64 Expression, or Base64 Attribute.
                </p>
            </div>
        );
    }

    return (
        <VideoPlayer
            className={props.class}
            style={props.style}
            videoUrl={finalVideoUrl}
            autoplay={props.autoplay}
            loop={props.loop}
            muted={props.muted}
            showControls={props.showControls}
            skipInterval={props.skipInterval}
            playbackRates={parsedPlaybackRates}
            posterImageUrl={props.posterImageUrl?.value || ""}
            startTime={props.startTime || 0}
            captionData={captionData}
            onPlay={props.onPlay}
            onPause={props.onPause}
            onEnded={props.onEnded}
            onTimeUpdate={props.onTimeUpdate}
        />
    );
}
