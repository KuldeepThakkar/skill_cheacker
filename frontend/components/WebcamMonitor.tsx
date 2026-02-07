"use client";

import React, { useRef, useEffect, useState } from "react";
import Webcam from "react-webcam";

const WebcamMonitor = ({ onCheatDetected }: { onCheatDetected: (msg: string) => void }) => {
    const webcamRef = useRef<Webcam>(null);
    const [permissionGranted, setPermissionGranted] = useState(false);

    useEffect(() => {
        // Basic visibility check (Anti-tab switching is handled at page level usually, but we can add listeners here)
        const handleVisibilityChange = () => {
            if (document.hidden) {
                onCheatDetected("Tab switch detected!");
            }
        };

        // Fullscreen check loop
        const checkFullscreen = setInterval(() => {
            if (!document.fullscreenElement) {
                // check if we should be in fullscreen. For now just warn.
                // onCheatDetected("Fullscreen exited!");
            }
        }, 2000);

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            clearInterval(checkFullscreen);
        };
    }, [onCheatDetected]);

    return (
        <div className="fixed bottom-4 right-4 w-48 h-36 border-2 border-slate-700 bg-black rounded-lg overflow-hidden shadow-xl z-50">
            <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="object-cover w-full h-full"
                onUserMedia={() => setPermissionGranted(true)}
                onUserMediaError={() => onCheatDetected("Webcam access denied!")}
            />
            {!permissionGranted && (
                <div className="absolute inset-0 flex items-center justify-center text-xs text-red-500 bg-black/80 text-center p-2">
                    Camera Required
                </div>
            )}
            <div className="absolute top-1 left-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        </div>
    );
};

export default WebcamMonitor;
