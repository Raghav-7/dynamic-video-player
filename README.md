# 🎬 Dynamic Video Player for Mendix

A powerful, fully dynamic video player widget for Mendix applications built using Video.js.
Supports flexible video sources, subtitles, advanced controls, and Mendix event integration.

---

## ✨ Features

### 🎥 Flexible Video Sources

Supports multiple dynamic input methods (priority-based):

1. **FileDocument (highest priority)**
2. **Video URL Expression (Microflow/Nanoflow supported)**
3. **Video URL Attribute**
4. **Base64 Video (Expression / Attribute)**

---

### ⚙️ Advanced Playback Controls

* Play / Pause
* Seek (progress bar)
* Volume control
* Fullscreen support
* Autoplay / Loop / Muted options
* Start time configuration

---

### ⏩ Skip Controls (Custom Feature)

* Skip forward/backward buttons
* Configurable skip interval (e.g., 5s, 10s, 30s)
* Dynamically adjustable via settings menu

---

### ⚙️ Custom Settings Menu

Accessible via ⚙ icon:

* Playback Speed (0.5x – 2x)
* Subtitles On/Off
* Skip Interval Selection

---

### 📝 Subtitles Support

* WebVTT (.vtt) format
* Dynamic loading via FileDocument
* Configurable:

  * Caption File
  * Caption Label (e.g., English)
  * Caption Language (e.g., en)

---

### 🧠 Mendix Event Integration

Trigger Mendix logic directly from video actions:

* **On Play**
* **On Pause**
* **On Ended**
* **On Time Update** (throttled to 1 second)

Use these to:

* Track user engagement
* Save playback progress
* Trigger business logic

---

### 📐 Responsive Design

* Automatically adapts to container size
* No fixed width or height
* Works with Mendix layouts (columns, containers)

---

## 📦 Supported Versions

### 🔹 Mendix 10+ (Recommended)

* Built using React (Pluggable Widget)
* Fully featured and actively maintained

### 🔹 Mendix 8 (Legacy)

* Compatible version using Dojo
* Limited enhancements compared to modern version

---

## 🚀 Installation

1. Download the `.mpk` from Releases
2. Add it to your Mendix project (`widgets/` folder)
3. Synchronize project (F4)
4. Drag the widget onto a page

---

## ⚙️ Configuration Guide

### 🎬 Video Source (Recommended Setup)

Use **Video URL Expression**:

```mendix
'https://www.w3schools.com/html/mov_bbb.mp4'
```

OR bind dynamically:

```mendix
$Video/Url
```

---

### 📁 FileDocument Source

* Provide a `System.FileDocument` entity
* Widget automatically resolves `/file?guid=...`

---

### 🔤 Base64 Video

* Provide Base64 string via:

  * Expression OR Attribute

---

### 📝 Subtitles Setup

1. Create `.vtt` file:

```
WEBVTT

00:00:00.000 --> 00:00:03.000
Welcome to the video.
```

2. Upload to FileDocument
3. Configure:

   * Caption File
   * Caption Label → English
   * Caption Language → en

---

### ⚙️ Playback Configuration

| Property      | Description               |
| ------------- | ------------------------- |
| Autoplay      | Start video automatically |
| Loop          | Repeat video              |
| Muted         | Mute by default           |
| Show Controls | Toggle default controls   |

---

### ⚡ Advanced Options

| Property         | Description                                |
| ---------------- | ------------------------------------------ |
| Skip Interval    | Seconds to skip                            |
| Playback Rates   | Comma-separated values (e.g., 0.5,1,1.5,2) |
| Poster Image URL | Thumbnail before play                      |
| Start Time       | Initial playback position                  |

---

### 🎯 Events

Bind microflows/nanoflows:

| Event          | Trigger                        |
| -------------- | ------------------------------ |
| On Play        | When video starts              |
| On Pause       | When paused                    |
| On Ended       | When finished                  |
| On Time Update | While playing (1 sec interval) |

---

## 🧪 Supported Formats

* Video: MP4 (recommended)
* Subtitles: WebVTT (.vtt)

---

## ⚠️ Notes

* Video URL priority is strictly followed
* Only one subtitle file supported (current version)
* UI optimized for usability, not exact YouTube clone

---

## 📄 License

MIT License

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

---

## 🚀 Future Enhancements

* Multiple subtitle support
* HLS/DASH streaming support
* Resume playback
* Advanced analytics tracking
