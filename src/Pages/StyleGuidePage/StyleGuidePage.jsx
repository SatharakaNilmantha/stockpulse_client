import React, { useState } from 'react';
import HeaderComponent from '../../Components/HeaderComponent/HeaderComponent';
import FooterComponent from '../../Components/FooterComponent/FooterComponent';
import Icon, { ICONS_MAP } from '../../Components/IconComponent/Icon';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

export default function StyleGuidePage() {
  const iconNames = Object.keys(ICONS_MAP);

  const copyToClipboard = (text) => {
    navigator.clipboard?.writeText(text);
    showToast(`Copied ${text}`);
  };

  return (
    <>
      <HeaderComponent />
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow rise">Design system</span>
            <h1 className="rise" style={{ '--d': 1 }}>
              StockPulse style guide
            </h1>
            <p className="rise" style={{ '--d': 2 }}>
              The colours, status badges, buttons and icons used across the landing site and the admin, manager and buyer portals. Click any colour to copy its value. Use the sun / moon button to preview dark mode.
            </p>
          </div>
        </section>

        {/* 01 COLOUR */}
        <section>
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">01 · Colour</span>
              <h2>Intelligent Indigo palette</h2>
              <p>Four core shades drive the whole interface. Everything else is a tint of these, plus three functional colours for status.</p>
            </div>
            <div className="sg-swatches core">
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('#E6E8F0')}
                style={{ '--c': '#E6E8F0', '--t': '#202840' }}
              >
                <b>Mist</b>
                <span>#E6E8F0</span>
                <small>Backgrounds, table headers, tiles</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('#BABDC9')}
                style={{ '--c': '#BABDC9', '--t': '#202840' }}
              >
                <b>Fog</b>
                <span>#BABDC9</span>
                <small>Dividers, sidebar text, disabled</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('#767D9A')}
                style={{ '--c': '#767D9A', '--t': '#fff' }}
              >
                <b>Slate</b>
                <span>#767D9A</span>
                <small>Accents, charts, secondary icons</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('#202840')}
                style={{ '--c': '#202840', '--t': '#fff' }}
              >
                <b>Midnight</b>
                <span>#202840</span>
                <small>Primary buttons, sidebar, headings</small>
              </button>
            </div>

            <h3 className="sg-h">Functional colours</h3>
            <div className="sg-swatches">
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--ok)')}
                style={{ '--c': 'var(--ok)', '--t': '#fff' }}
              >
                <b>Success</b>
                <span>--ok</span>
                <small>In stock · Delivered · Sent · Active</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--warn)')}
                style={{ '--c': 'var(--warn)', '--t': '#fff' }}
              >
                <b>Warning</b>
                <span>--warn</span>
                <small>Low stock · Pending</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--bad)')}
                style={{ '--c': 'var(--bad)', '--t': '#fff' }}
              >
                <b>Danger</b>
                <span>--bad</span>
                <small>Out of stock · Failed · Cancelled · Delete</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--accent-text)')}
                style={{ '--c': 'var(--accent-text)', '--t': '#fff' }}
              >
                <b>Info</b>
                <span>--accent-text</span>
                <small>Confirmed · Shipped · Notes</small>
              </button>
            </div>

            <h3 className="sg-h">Surface &amp; text tokens (follow light / dark theme)</h3>
            <div className="sg-swatches">
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--bg)')}
                style={{ '--c': 'var(--bg)', '--t': 'var(--text)' }}
              >
                <b>Page background</b>
                <span>--bg</span>
                <small>--bg</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--surface)')}
                style={{ '--c': 'var(--surface)', '--t': 'var(--text)' }}
              >
                <b>Card surface</b>
                <span>--surface</span>
                <small>--surface</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--surface-2)')}
                style={{ '--c': 'var(--surface-2)', '--t': 'var(--text)' }}
              >
                <b>Raised surface</b>
                <span>--surface-2</span>
                <small>--surface-2</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--text)')}
                style={{ '--c': 'var(--text)', '--t': 'var(--bg)' }}
              >
                <b>Text</b>
                <span>--text</span>
                <small>--text</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--muted)')}
                style={{ '--c': 'var(--muted)', '--t': '#fff' }}
              >
                <b>Muted text</b>
                <span>--muted</span>
                <small>--muted</small>
              </button>
              <button
                type="button"
                className="sw"
                onClick={() => copyToClipboard('var(--primary)')}
                style={{ '--c': 'var(--primary)', '--t': 'var(--on-primary)' }}
              >
                <b>Primary</b>
                <span>--primary</span>
                <small>--primary</small>
              </button>
            </div>
          </div>
        </section>

        {/* 02 STATUS */}
        <section className="alt">
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">02 · Status</span>
              <h2>Status badges</h2>
              <p>Soft pill with a leading dot. Colour always carries the same meaning, so a manager can scan a table without reading.</p>
            </div>
            <div className="grid g2" style={{ gap: '22px' }}>
              <div className="panel">
                <h3>Stock level</h3>
                <p className="muted">Products table, dashboard low-stock list</p>
                <div className="sg-row">
                  <span className="badge ok">In stock</span>
                  <span className="badge warn">Low stock</span>
                  <span className="badge bad">Critical</span>
                  <span className="badge bad">Out of stock</span>
                </div>
              </div>
              <div className="panel">
                <h3>Order lifecycle</h3>
                <p className="muted">Manager orders, buyer order tracking</p>
                <div className="sg-row">
                  <span className="badge warn">Pending</span>
                  <span className="badge info">Confirmed</span>
                  <span className="badge info">Shipped</span>
                  <span className="badge ok">Delivered</span>
                  <span className="badge bad">Cancelled</span>
                </div>
              </div>
              <div className="panel">
                <h3>Notifications</h3>
                <p className="muted">Admin notification log</p>
                <div className="sg-row">
                  <span className="badge ok">Sent</span>
                  <span className="badge warn">Queued</span>
                  <span className="badge bad">Failed</span>
                </div>
              </div>
              <div className="panel">
                <h3>Accounts &amp; roles</h3>
                <p className="muted">Admin user table, profile header</p>
                <div className="sg-row">
                  <span className="badge ok">Active</span>
                  <span className="badge mute">Inactive</span>
                  <span className="badge info">Admin</span>
                  <span className="badge info">Manager</span>
                  <span className="badge info">Buyer</span>
                </div>
              </div>
            </div>

            <div className="tbl-scroll" style={{ marginTop: '22px' }}>
              <table className="spec">
                <thead>
                  <tr>
                    <th>Badge</th>
                    <th>Colour token</th>
                    <th>Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span className="badge ok">Success</span></td>
                    <td>--ok</td>
                    <td>Healthy, completed or enabled</td>
                  </tr>
                  <tr>
                    <td><span className="badge warn">Warning</span></td>
                    <td>--warn</td>
                    <td>Needs attention soon, waiting for action</td>
                  </tr>
                  <tr>
                    <td><span className="badge bad">Danger</span></td>
                    <td>--bad</td>
                    <td>Failed, blocked or destructive</td>
                  </tr>
                  <tr>
                    <td><span className="badge info">Info</span></td>
                    <td>--accent-text</td>
                    <td>In progress or neutral state</td>
                  </tr>
                  <tr>
                    <td><span className="badge mute">Muted</span></td>
                    <td>--faint</td>
                    <td>Inactive or archived</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 03 ACTIONS */}
        <section>
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">03 · Actions</span>
              <h2>Buttons &amp; icon actions</h2>
              <p>Text buttons for primary tasks; compact icon buttons for View, Edit and Delete on table rows and cards.</p>
            </div>
            <div className="grid g2" style={{ gap: '22px' }}>
              <div className="panel">
                <h3>Buttons</h3>
                <div className="sg-row">
                  <button className="btn primary">Primary</button>
                  <button className="btn ghost">Secondary</button>
                  <button className="btn dark">Subtle</button>
                  <button className="btn danger">Danger</button>
                </div>
                <div className="sg-row">
                  <button className="btn primary sm">Small</button>
                  <button className="btn ghost sm">Small</button>
                  <button className="btn dark sm">Stock</button>
                  <button className="btn danger sm">Cancel</button>
                </div>
              </div>
              <div className="panel">
                <h3>Row action icons</h3>
                <p className="muted">Hover shows the colour for each action.</p>
                <div className="sg-row">
                  <span className="sg-ia">
                    <button className="ia view" aria-label="View"><Icon name="eye" /></button>
                    <small>View</small>
                  </span>
                  <span className="sg-ia">
                    <button className="ia edit" aria-label="Edit"><Icon name="edit" /></button>
                    <small>Edit</small>
                  </span>
                  <span className="sg-ia">
                    <button className="ia del" aria-label="Delete"><Icon name="trash" /></button>
                    <small>Delete</small>
                  </span>
                </div>
                <table className="spec" style={{ marginTop: '14px' }}>
                  <tbody>
                    <tr>
                      <td>View</td>
                      <td className="muted">Opens a read-only details window</td>
                    </tr>
                    <tr>
                      <td>Edit</td>
                      <td className="muted">Opens the form pre-filled with the record</td>
                    </tr>
                    <tr>
                      <td>Delete</td>
                      <td className="muted">Asks for confirmation, then removes the record</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 04 ICONS */}
        <section className="alt">
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">04 · Icons</span>
              <h2>Icon library</h2>
              <p>Single-colour line icons (1.8px stroke, 24px grid) that inherit the text colour. {iconNames.length} icons in total.</p>
            </div>
            <div className="sg-icons">
              {iconNames.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="ic"
                  onClick={() => copyToClipboard(n)}
                  title="Click to copy name"
                >
                  <Icon name={n} />
                  <span>{n}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 05 SHAPE & TYPE */}
        <section>
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">05 · Shape &amp; type</span>
              <h2>Radius, borders and typography</h2>
            </div>
            <div className="grid g3" style={{ gap: '22px' }}>
              <div className="panel">
                <h3>Corner radius</h3>
                <div className="sg-rad">
                  <i style={{ borderRadius: '18px' }}></i>
                  <span>Cards, panels, modals · 18px</span>
                </div>
                <div className="sg-rad">
                  <i style={{ borderRadius: '12px' }}></i>
                  <span>Inputs, tiles · 12px</span>
                </div>
                <div className="sg-rad">
                  <i style={{ borderRadius: '10px' }}></i>
                  <span>Buttons, menu items · 10px</span>
                </div>
                <div className="sg-rad">
                  <i style={{ borderRadius: '99px' }}></i>
                  <span>Status badges · pill</span>
                </div>
              </div>
              <div className="panel">
                <h3>Borders &amp; shadow</h3>
                <p className="muted" style={{ marginBottom: '12px' }}>
                  1px hairline borders at about 8% opacity. Accent lines are 2px. Shadows appear only on hover and modals.
                </p>
                <div className="sg-line">
                  <i style={{ height: '1px' }}></i>1px · card border
                </div>
                <div className="sg-line">
                  <i style={{ height: '2px' }}></i>2px · active tab / nav underline
                </div>
              </div>
              <div className="panel">
                <h3>Typography</h3>
                <p style={{ fontFamily: 'var(--display)', fontSize: '1.6rem', fontWeight: 700, lineHeight: 1.2 }}>
                  Sora Bold<br />
                  <span style={{ fontSize: '.9rem', fontWeight: 500, color: 'var(--muted)', fontFamily: 'var(--font)' }}>
                    Headings, figures
                  </span>
                </p>
                <p style={{ marginTop: '14px', fontSize: '1.05rem' }}>
                  <b>Inter Regular / Medium / Semibold</b><br />
                  <span className="muted" style={{ fontSize: '.9rem' }}>
                    Body text, tables, forms
                  </span>
                </p>
                <p style={{ marginTop: '14px' }} className="mono">
                  SKU-2040 · monospace for codes
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <FooterComponent />
    </>
  );
}
