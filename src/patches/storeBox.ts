// These functions don't run in the plugin. StorePatch sends their source to the
// Steam store page with Runtime.evaluate, so each one must be self-contained:
// no imports, no outside variables, no helpers. Data only comes in as JSON and
// is only written with textContent.

import type { StorePosition } from '../hooks/Cache';

export interface StoreBoxRow {
    value: string;
    label: string;
}

export interface StoreBoxPayload {
    id: string;
    detailsBinding: string;
    position: StorePosition;
    css: string;
    vars: Record<string, string>;
    rows: StoreBoxRow[];
    viewDetails: { label: string; gameId: number } | null;
}

export function showStoreBox(payload: StoreBoxPayload) {
    var existing = document.getElementById(payload.id);
    if (existing) {
        existing.remove();
    }
    if (!document.body) {
        // Called mid-load. The load event updates the store box again.
        return;
    }

    var host = document.createElement('div');
    host.id = payload.id;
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
    for (var name in payload.vars) {
        host.style.setProperty(name, payload.vars[name]);
    }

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
            openHltbGamePage(gameId);
        });
        body.appendChild(button);
    }

    if (!body.childElementCount) {
        return;
    }
    wrapper.appendChild(body);
    root.appendChild(wrapper);
    container.appendChild(host);
}

export function removeStoreBox(id: string) {
    var existing = document.getElementById(id);
    if (existing) {
        existing.remove();
    }
}
