// These functions don't run in the plugin. StorePatch sends their source to the
// Steam store page with Runtime.evaluate, so each one must be self-contained:
// no imports or outside variables. The caller passes the URL parser alongside
// the JSON payload so delayed placements can also check the live Steam app ID.

import type { StorePlacement, StorePosition } from '../hooks/Cache';

type StoreBoxHost = HTMLElement & { cancelPlacementWait?: () => void };

export interface StoreBoxRow {
    value: string;
    label: string;
}

export interface StoreBoxPayload {
    id: string;
    appId: number;
    detailsBinding: string;
    placement: StorePlacement;
    position: StorePosition;
    css: string;
    rows: StoreBoxRow[];
    viewDetails: { label: string; gameId: number } | null;
}

export function showStoreBox(
    payload: StoreBoxPayload,
    parseStoreAppId: (url: string) => number | null
) {
    function isCurrentGame() {
        return parseStoreAppId(window.location.href) === payload.appId;
    }

    if (!isCurrentGame()) {
        return;
    }
    var existing = document.getElementById(payload.id) as StoreBoxHost | null;
    existing?.cancelPlacementWait?.();
    existing?.remove();
    if (!document.body) {
        // Called mid-load. The load event updates the store box again.
        return;
    }

    var inline = payload.placement === 'inline';
    var host: StoreBoxHost = document.createElement('div');
    host.id = payload.id;
    var root = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = payload.css;
    root.appendChild(style);

    var wrapper = document.createElement('section');
    wrapper.className = 'hltb-store';
    var heading = document.createElement('h2');
    heading.textContent = 'HowLongToBeat';
    wrapper.appendChild(heading);
    var body = document.createElement('div');
    body.className = 'hltb-store-body';
    var list = document.createElement('ul');

    for (var i = 0; i < payload.rows.length; i++) {
        var item = document.createElement('li');
        var value = document.createElement('p');
        value.className = 'hltb-gametime';
        value.textContent = payload.rows[i].value;
        var label = document.createElement('p');
        label.className = 'hltb-label';
        label.textContent = payload.rows[i].label;
        item.appendChild(value);
        item.appendChild(label);
        list.appendChild(item);
    }
    if (list.childElementCount) {
        body.appendChild(list);
    }

    var details = payload.viewDetails;
    var openHltbGamePage = (window as any)[payload.detailsBinding];
    if (details && typeof openHltbGamePage === 'function') {
        var gameId = String(details.gameId);
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'hltb-details-btn';
        button.textContent = details.label;
        button.addEventListener('click', function () {
            if (isCurrentGame()) {
                openHltbGamePage(gameId);
            }
        });
        if (inline) {
            // Steam can discover the real button through the light DOM.
            var slot = document.createElement('slot');
            slot.name = button.slot = 'details';
            body.appendChild(slot);
            host.appendChild(button);
        } else {
            body.appendChild(button);
        }
    }

    if (!body.childElementCount) {
        return;
    }
    wrapper.appendChild(body);
    root.appendChild(wrapper);
    if (inline) {
        host.setAttribute('data-hltb-inline', '');
        host.setAttribute('role', 'group');
        host.setAttribute('aria-label', 'HowLongToBeat');
        host.setAttribute(
            'data-panel',
            host.querySelector('button')
                ? '{"type":"PanelGroup"}'
                : '{"focusable":true}'
        );

        var summarySelector =
            '#summaryBarTop, [data-featuretarget="summary-bar-top"]';
        var summary = document.querySelector(summarySelector);
        if (summary) {
            summary.before(host);
            return;
        }

        // Game Mode can mount the summary after the Store's load event.
        // Keep the pending host addressable so disabling the plugin cancels the wait.
        host.hidden = true;
        document.body.appendChild(host);
        var finishPlacement = function (target: Element | null) {
            host.cancelPlacementWait?.();
            if (target && isCurrentGame()) {
                target.before(host);
                host.hidden = false;
            } else {
                host.remove();
            }
        };
        var observer = new MutationObserver(function () {
            var target = document.querySelector(summarySelector);
            if (target) {
                finishPlacement(target);
            }
        });
        var timeout = window.setTimeout(function () {
            finishPlacement(
                document.querySelector(
                    '#game_area_purchase, .game_area_purchase'
                )
            );
        }, 5000);
        host.cancelPlacementWait = function () {
            observer.disconnect();
            window.clearTimeout(timeout);
            delete host.cancelPlacementWait;
        };
        observer.observe(document.body, { childList: true, subtree: true });
        return;
    }

    var container = document.body;
    // Inline !important so the store's own stylesheets can't move the box.
    var positioning: Record<string, string> = {
        position: 'fixed',
        'z-index': '999998',
        'max-width': 'calc(100vw - 32px)',
        margin: '0',
        padding: '0',
        display: 'block',
    };
    if (payload.position.startsWith('top')) {
        container =
            document.getElementById('responsive_page_template_content') ??
            container;
        positioning.top =
            'calc(var(--responsive-menu-floating-height, 0px) + max(var(--store-menu-overlap-height, 46px), var(--store-menu-floating-height, 0px)) + 20px)';
    } else {
        positioning.bottom = '20px';
    }
    if (payload.position.endsWith('Middle')) {
        positioning.left = '50%';
        positioning.transform = 'translateX(-50%)';
    } else {
        positioning[payload.position.endsWith('Right') ? 'right' : 'left'] =
            '20px';
    }
    for (var property in positioning) {
        host.style.setProperty(property, positioning[property], 'important');
    }
    container.appendChild(host);
}

export function removeStoreBox(id: string, storeOrigin: string) {
    if (window.location.origin !== storeOrigin) {
        return;
    }
    var existing = document.getElementById(id) as StoreBoxHost | null;
    existing?.cancelPlacementWait?.();
    existing?.remove();
}
