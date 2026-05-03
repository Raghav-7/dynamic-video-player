import { createElement, useRef, useEffect, useCallback, ReactElement, CSSProperties } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import { ActionValue } from "mendix";

if (typeof window !== "undefined") {
    (window as any).videojs = videojs;
}
require("videojs-youtube");
// Removed custom settings menu import
export interface VideoPlayerProps {
    className?: string;
    style?: CSSProperties;
    videoUrl: string;
    autoplay: boolean;
    loop: boolean;
    muted: boolean;
    showControls: boolean;
    skipInterval: number;
    playbackRates: number[];
    posterImageUrl?: string;
    startTime: number;
    onPlay?: ActionValue;
    onPause?: ActionValue;
    onEnded?: ActionValue;
    onTimeUpdate?: ActionValue;
    captionData?: { src: string; label: string; language: string } | null;
}

/**
 * Determines the MIME type for Video.js based on the URL extension.
 */
function detectMimeType(url: string): string {
    const lower = url.toLowerCase();
    if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
        return "video/youtube";
    }
    if (lower.includes(".m3u8")) {
        return "application/x-mpegURL";
    }
    if (lower.includes(".webm")) {
        return "video/webm";
    }
    if (lower.includes(".ogg") || lower.includes(".ogv")) {
        return "video/ogg";
    }
    if (lower.startsWith("data:video/")) {
        const match = lower.match(/^data:(video\/[a-z0-9-]+);/);
        if (match && match[1]) {
            return match[1];
        }
    }
    // Default to mp4 (works for most cases including /file?guid=...)
    return "video/mp4";
}

/**
 * Safely execute a Mendix ActionValue.
 */
function executeAction(action?: ActionValue): void {
    if (action && action.canExecute && !action.isExecuting) {
        action.execute();
    }
}

export default function VideoPlayer(props: VideoPlayerProps): ReactElement {
    const videoContainerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<ReturnType<typeof videojs> | null>(null);
    const lastTimeUpdateRef = useRef<number>(0);

    // Stable refs for action callbacks to avoid re-registering event listeners
    const onPlayRef = useRef(props.onPlay);
    const onPauseRef = useRef(props.onPause);
    const onEndedRef = useRef(props.onEnded);
    const onTimeUpdateRef = useRef(props.onTimeUpdate);

    // Keep refs up to date
    useEffect(() => {
        onPlayRef.current = props.onPlay;
    }, [props.onPlay]);
    useEffect(() => {
        onPauseRef.current = props.onPause;
    }, [props.onPause]);
    useEffect(() => {
        onEndedRef.current = props.onEnded;
    }, [props.onEnded]);
    useEffect(() => {
        onTimeUpdateRef.current = props.onTimeUpdate;
    }, [props.onTimeUpdate]);

    // Throttled time update handler (fires at most once per second)
    const handleTimeUpdate = useCallback(() => {
        const now = Date.now();
        if (now - lastTimeUpdateRef.current >= 1000) {
            lastTimeUpdateRef.current = now;
            executeAction(onTimeUpdateRef.current);
        }
    }, []);

    // Initialize Video.js player on mount
    useEffect(() => {
        if (!videoContainerRef.current) {
            return;
        }

        // Create video element dynamically so Video.js owns its lifecycle
        const videoElement = document.createElement("video");
        videoElement.classList.add("video-js", "vjs-default-skin", "vjs-big-play-centered");
        videoElement.setAttribute("playsinline", "true");
        videoContainerRef.current.appendChild(videoElement);

        // Custom settings menu removed in favor of native buttons

        const player = videojs(videoElement, {
            autoplay: props.autoplay,
            controls: props.showControls,
            loop: props.loop,
            muted: props.muted,
            playbackRates: props.playbackRates,
            poster: props.posterImageUrl || undefined,
            techOrder: ["html5", "youtube"],
            sources: [
                {
                    src: props.videoUrl,
                    type: detectMimeType(props.videoUrl)
                }
            ],
            controlBar: {
                children: [
                    "playToggle",
                    "skipBackward",
                    "skipForward",
                    "volumePanel",
                    "currentTimeDisplay",
                    "timeDivider",
                    "durationDisplay",
                    "progressControl",
                    "customControlSpacer",
                    "playbackRateMenuButton",
                    "subsCapsButton",
                    "fullscreenToggle"
                ],
                volumePanel: { inline: true },
                skipButtons: {
                    forward: props.skipInterval,
                    backward: props.skipInterval
                }
            }
        });

        playerRef.current = player;

        // Set start time once metadata is loaded
        if (props.startTime > 0) {
            player.one("loadedmetadata", () => {
                player.currentTime(props.startTime);
            });
        }

        // Register event handlers
        player.on("play", () => executeAction(onPlayRef.current));
        player.on("pause", () => executeAction(onPauseRef.current));
        player.on("ended", () => executeAction(onEndedRef.current));
        player.on("timeupdate", handleTimeUpdate);

        // Error handling
        player.on("error", () => {
            const error = player.error();
            if (error) {
                console.error("[DynamicVideoPlayer] Video.js error:", error.message);
            }
        });

        return () => {
            if (playerRef.current && !playerRef.current.isDisposed()) {
                playerRef.current.dispose();
            }
            playerRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Initialize only once

    // Dynamic URL update — change source WITHOUT re-creating the player
    useEffect(() => {
        const player = playerRef.current;
        if (!player || player.isDisposed()) {
            return;
        }

        const currentSrc = player.currentSrc();
        if (currentSrc !== props.videoUrl) {
            player.src({
                src: props.videoUrl,
                type: detectMimeType(props.videoUrl)
            });
            if (props.startTime > 0) {
                player.one("loadedmetadata", () => {
                    player.currentTime(props.startTime);
                });
            }
        }
    }, [props.videoUrl, props.startTime]);

    // Dynamic playback rates update
    useEffect(() => {
        const player = playerRef.current;
        if (!player || player.isDisposed()) {
            return;
        }
        player.playbackRates(props.playbackRates);
    }, [props.playbackRates]);

    // Dynamic captions update
    useEffect(() => {
        const player = playerRef.current;
        if (!player || player.isDisposed()) {
            return;
        }

        const tracks = player.remoteTextTracks();
        let i = tracks.length;
        while (i--) {
            player.removeRemoteTextTrack((tracks as any)[i]);
        }

        if (props.captionData) {
            player.addRemoteTextTrack(
                {
                    kind: "captions",
                    src: props.captionData.src,
                    srclang: props.captionData.language,
                    label: props.captionData.label,
                    default: false
                },
                true
            );
        }
    }, [props.captionData]);

    // Dynamic muted / loop update
    useEffect(() => {
        const player = playerRef.current;
        if (!player || player.isDisposed()) {
            return;
        }
        player.muted(props.muted);
        player.loop(props.loop);
    }, [props.muted, props.loop]);

    return (
        <div
            data-vjs-player
            ref={videoContainerRef}
            className={`dynamic-video-player-container ${props.className || ""}`}
            style={props.style}
        />
    );
}
