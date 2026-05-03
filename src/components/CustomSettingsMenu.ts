import videojs from "video.js";

export function registerCustomSettingsMenu() {
    if (videojs.getComponent("SettingsMenuButton")) {
        return;
    }

    const MenuButton = videojs.getComponent("MenuButton");
    const MenuItem = videojs.getComponent("MenuItem");

    class SettingsMenuButton extends MenuButton {
        private _mainMenuItems!: any[];
        private _backMenuItem!: any;
        private _speedMenuItems!: any[];
        private _subtitleMenuItems: any[] = [];

        constructor(player: any, options?: any) {
            super(player, options);
            (this as any).controlText("Settings");

            // Keep menu open when interacting with it
            (this as any).menu.on("click", (e: any) => {
                e.stopPropagation();
            });
            (this as any).menu.on("touchstart", (e: any) => {
                e.stopPropagation();
            });
        }

        unpressButton() {
            (MenuButton.prototype as any).unpressButton.call(this);
            // Reset to main menu when closed
            setTimeout(() => {
                this.restoreMainMenu(false);
            }, 300);
        }

        closeMenu() {
            (MenuButton.prototype as any).unpressButton.call(this);
        }

        buildCSSClass() {
            return `vjs-settings-menu-button vjs-menu-button-popup vjs-icon-cog ${super.buildCSSClass()}`;
        }

        createItems() {
            this._mainMenuItems = [
                new SettingsMenuItem(this.player(), {
                    label: "Playback Speed >",
                    menuType: "speed",
                    parentButton: this
                } as any),
                new SettingsMenuItem(this.player(), {
                    label: "Subtitles >",
                    menuType: "subtitles",
                    parentButton: this
                } as any)
            ];

            this._backMenuItem = new SettingsBackMenuItem(this.player(), { parentButton: this });
            this._backMenuItem.hide();

            this._speedMenuItems = [0.5, 1, 1.5, 2].map(rate => {
                const item = new PlaybackRateOptionItem(this.player(), { rate, parentButton: this });
                item.hide();
                return item;
            });

            return [...this._mainMenuItems, this._backMenuItem, ...this._speedMenuItems];
        }

        showSubMenu(menuType: string) {
            this._mainMenuItems.forEach(item => item.hide());
            this._backMenuItem.show();

            if (menuType === "speed") {
                this._speedMenuItems.forEach(item => item.show());
            } else if (menuType === "subtitles") {
                // Clean up old subtitle items safely
                this._subtitleMenuItems.forEach(item => {
                    item.hide();
                    (this as any).menu.removeChild(item);
                    item.dispose();
                });

                this._subtitleMenuItems = [
                    new SubtitleOptionItem(this.player(), { track: null, label: "Off", parentButton: this })
                ];
                const tracks = this.player().textTracks();
                for (let i = 0; i < tracks.length; i++) {
                    const track = (tracks as any)[i];
                    if (track.kind === "captions" || track.kind === "subtitles") {
                        this._subtitleMenuItems.push(
                            new SubtitleOptionItem(this.player(), { track, label: track.label, parentButton: this })
                        );
                    }
                }

                this._subtitleMenuItems.forEach(item => {
                    (this as any).menu.addChild(item);
                    item.show();
                });
            }
        }

        restoreMainMenu(focusBack = false) {
            this._backMenuItem.hide();
            this._speedMenuItems.forEach(item => item.hide());
            this._subtitleMenuItems.forEach(item => item.hide());
            this._mainMenuItems.forEach(item => item.show());

            if (focusBack && this._mainMenuItems.length > 0) {
                this._mainMenuItems[0].el().focus();
            }
        }
    }

    class SettingsMenuItem extends MenuItem {
        handleClick(e: any) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            (this.options_ as any).parentButton.showSubMenu((this.options_ as any).menuType);
        }
    }

    class SettingsBackMenuItem extends MenuItem {
        constructor(player: any, options: any) {
            super(player, { label: "< Back", selectable: false, ...options });
            (this as any).addClass("vjs-settings-back-item");
        }
        handleClick(e: any) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            (this.options_ as any).parentButton.restoreMainMenu(true);
        }
    }

    class PlaybackRateOptionItem extends MenuItem {
        constructor(player: any, options: any) {
            const label = options.rate + "x";
            super(player, { label, selectable: true, ...options });
            this.update = this.update.bind(this);
            this.player().on("ratechange", this.update);
            this.update(); // Initial selection state
        }
        handleClick(e: any) {
            (MenuItem.prototype as any).handleClick.call(this, e);
            this.player().playbackRate((this.options_ as any).rate);
            (this.options_ as any).parentButton.closeMenu();
        }
        update() {
            (this as any).selected(this.player().playbackRate() === (this.options_ as any).rate);
        }
    }

    class SubtitleOptionItem extends MenuItem {
        constructor(player: any, options: any) {
            super(player, { selectable: true, ...options });
            this.update = this.update.bind(this);
            this.player().textTracks().on("change", this.update);
            this.update(); // Initial selection state
        }
        handleClick(e: any) {
            (MenuItem.prototype as any).handleClick.call(this, e);
            const tracks = this.player().textTracks();
            for (let i = 0; i < tracks.length; i++) {
                const track = (tracks as any)[i];
                if (track.kind === "captions" || track.kind === "subtitles") {
                    track.mode = track === (this.options_ as any).track ? "showing" : "disabled";
                }
            }
            (this.options_ as any).parentButton.closeMenu();
        }
        update() {
            const track = (this.options_ as any).track;
            if (track) {
                (this as any).selected(track.mode === "showing");
            } else {
                let anyShowing = false;
                const tracks = this.player().textTracks();
                for (let i = 0; i < tracks.length; i++) {
                    if (
                        ((tracks as any)[i].kind === "captions" || (tracks as any)[i].kind === "subtitles") &&
                        (tracks as any)[i].mode === "showing"
                    ) {
                        anyShowing = true;
                    }
                }
                (this as any).selected(!anyShowing);
            }
        }
    }

    videojs.registerComponent("SettingsMenuButton", SettingsMenuButton);
    videojs.registerComponent("SettingsMenuItem", SettingsMenuItem);
    videojs.registerComponent("SettingsBackMenuItem", SettingsBackMenuItem);
    videojs.registerComponent("PlaybackRateOptionItem", PlaybackRateOptionItem);
    videojs.registerComponent("SubtitleOptionItem", SubtitleOptionItem);
}
