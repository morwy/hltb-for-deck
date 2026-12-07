import {
    appDetailsClasses,
    basicAppDetailsSectionStylerClasses,
} from '@decky/ui';

export function joinedBlurStyle(height: string, paddingTop: string) {
    const container = `.${appDetailsClasses.InnerContainer}:has(> #hltb-for-deck.hltb-joined-blur)`;
    const playSection = `.${basicAppDetailsSectionStylerClasses.PlaySection}`;

    return (
        <style>
            {`
#hltb-for-deck.hltb-joined-blur {
    z-index: 2;
}

#hltb-for-deck.hltb-joined-blur > .hltb-info-clean-default {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    background: transparent !important;
}

#hltb-for-deck.hltb-joined-blur > .hltb-info-clean-default > ul {
    background: transparent !important;
    height: 100%;
    box-sizing: border-box;
}

${container} :has(> ${playSection}) {
    margin-top: calc(0px - ${height});
    padding-top: ${height};
}

${container} ${playSection} {
    margin-top: calc(0px - ${height});
    padding-top: calc(${paddingTop} + ${height});
}
`}
        </style>
    );
}

const HLTB_BAR_CSS = `

#hltb-for-deck{
    position: relative;
}

#hltb-for-deck.hltb-blur {
    transform-style: preserve-3d;
}

#hltb-for-deck.hltb-blur > .hltb-info {
    backdrop-filter: blur(8px);
}

.hltb-info {
    background: var(--hltb-bar-bg, rgb(var(--hltb-bar-rgb, 14 20 27) / var(--hltb-bar-alpha, 0.25)));
    position: relative;
    border-bottom: var(--hltb-border-width, 2px) solid var(--hltb-border-color, rgba(61,68,80,.54));
    color: var(--hltb-text-color, inherit);
    text-shadow: var(--hltb-text-shadow, none);
    border-radius: var(--hltb-radius, 0);
}

.hltb-info-clean-default {
    --hltb-clean-default-height: max(57px, calc(var(--hltb-bar-height, 57px) * var(--hltb-text-scale, 1)));
    position: absolute;
    border: 0;
    border-bottom: var(--hltb-border-width, 0) solid var(--hltb-border-color, rgba(61,68,80,.54));
    top: calc(0px - var(--hltb-clean-default-height));
    height: var(--hltb-clean-default-height);
    width: 100%;
}

.hltb-info-absolute {
    position: absolute;
    display: none;
}

.hltb-info-clean {
    position: absolute;
    top: var(--hltb-clean-top, -55vh);
    right: var(--hltb-clean-inset, 2.8vw);
    width: fit-content;
    height: fit-content;
    border: 0;
    border-bottom: var(--hltb-border-width, 0) solid var(--hltb-border-color, rgba(61,68,80,.54));
}

.hltb-info-clean-left {
    right: 0px;
    left: var(--hltb-clean-inset, 2.8vw);
}

.hltb-info ul {
    list-style: none;
    padding: var(--hltb-pad-y, 10px) var(--hltb-pad-x, 2.8vw);
    margin: 0px;
    display: flex;
    flex: 0 1 auto;    
}

.hltb-info-clean-default ul,
.hltb-info-clean ul {
    background: rgba(14, 20, 27, .33);
    border-radius: inherit;
}

.hltb-info-clean ul {
    background: rgba(14, 20, 27, var(--hltb-content-alpha, .33));
    display: block;
    flex-direction: column;
    gap: 10px;
}

.hltb-info ul li {
    text-align: center;
}

.hltb-info p {
    margin: 0;
}

.hltb-gametime {
    font-size: calc(var(--hltb-stat-size, 16px) * var(--hltb-text-scale, 1));
    font-weight: bold;
}

.hltb-label {
    text-transform: uppercase;
    font-size: calc(var(--hltb-label-size, 10px) * var(--hltb-text-scale, 1));
}
.hltb-details-item {
    align-self: center;
}

.hltb-info .hltb-details-container {
    background: transparent;
    padding: 0;
    margin: 0;
    gap: 0;
    justify-content: center;
}

.hltb-details-fallback .hltb-details-btn {
    color: #fff;
    background-color: #3d4450;
    border-radius: 2px;
    padding: 6px 14px;
    font-size: 12px;
    text-decoration: none;
}

.hltb-details-fallback.hltb-details-focused .hltb-details-btn,
.hltb-details-fallback:focus-within .hltb-details-btn {
    color: #000;
    background-color: #fff;
}
`;

export default <style>{HLTB_BAR_CSS}</style>;

export const STORE_BAR_CSS = `
:host {
    width: max-content;
}

:host([data-hltb-inline]) {
    display: block !important;
    box-sizing: border-box;
    width: 100% !important;
    margin: 8px 0 !important;
}

:host([data-hltb-inline][hidden]) {
    display: none !important;
}

.hltb-store {
    background: #141e2a;
    color: #acb2b8;
    padding: 10px 12px;
    font: 400 13px / 1.4 "Motiva Sans", Arial, sans-serif;
    text-align: start;
    overflow-wrap: anywhere;
}

.hltb-store h2 {
    margin: 0 0 2px;
    border-bottom: 1px solid #314560;
    color: #f1f2f3;
    font: inherit;
    font-weight: 700;
    text-transform: uppercase;
}

.hltb-store-body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 0;
}

:host([data-hltb-inline]) .hltb-store-body {
    align-items: flex-start;
}

.hltb-store ul {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, max-content);
    list-style: none;
    margin: 0;
    padding: 0;
    gap: 8px;
    min-width: 0;
}

:host([data-hltb-inline]) ul {
    column-gap: 16px;
}

.hltb-store p {
    margin: 0;
}

.hltb-store .hltb-gametime {
    color: #f1f2f3;
    font-size: var(--text-size-4, 15px);
    line-height: var(--heading-line-height-4, 20px);
    font-weight: 700;
}

.hltb-details-btn,
::slotted(.hltb-details-btn) {
    max-width: 100% !important;
    padding: 6px 12px !important;
    border: 0 !important;
    border-radius: 2px !important;
    background: #1a9fff !important;
    color: #f1f2f3 !important;
    box-shadow: 0 3px 6px #00000052 !important;
    font: inherit !important;
    overflow-wrap: anywhere !important;
    cursor: pointer !important;
}

.hltb-details-btn:hover,
::slotted(.hltb-details-btn:hover) {
    background: #00bbff !important;
}

.hltb-details-btn:focus-visible,
.hltb-details-btn.gpfocus,
::slotted(.hltb-details-btn:focus-visible),
::slotted(.hltb-details-btn.gpfocus) {
    background: white !important;
    color: black !important;
    border-radius: 0 !important;
}
`;
