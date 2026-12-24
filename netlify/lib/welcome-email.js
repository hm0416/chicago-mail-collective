// The welcome email new subscribers get, as styled HTML plus a plain-text copy.
// Kept outside netlify/functions so Netlify doesn't treat it as its own function.
// Email apps ignore most CSS, so styles are inline and the layout is a simple table.

const YELLOW = '#FFD23F'
const INK = '#1E2418'
const CREAM = '#FFF6DB'
const PINK = '#C2185B'
const FONT = "'Courier Prime','Courier New',Courier,monospace"

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// first: subscriber's first name · code: archive code · nextIssue: e.g. "Issue 3, shipping January 2027"
// site: the site's address · portalUrl: Stripe manage/cancel link
export function welcomeEmail({ first, code, nextIssue, site, portalUrl }) {
  const issuesUrl = site ? `${site}/issues` : ''

  const text = [
    `Hi ${first},`,
    '',
    'Welcome to the Chicago Mail Collective, and thank you for supporting Chicago artists!',
    nextIssue ? `Your first printed issue: ${nextIssue}. We'll mail it to the address you gave us.` : 'Your first printed issue will be mailed to the address you gave us.',
    '',
    code ? `Your archive code: ${code}` : '',
    code ? `Use it on the Past Issues page to read every past issue${issuesUrl ? `: ${issuesUrl}` : '.'}` : '',
    '',
    `Change your card or cancel anytime: ${portalUrl}`,
    '',
    'Questions? Just reply to this email.',
    '',
    'With love from Chicago,',
    'The Chicago Mail Collective',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')

  const p = (inner, extra = '') => `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${INK};${extra}">${inner}</p>`
  const button = (href, label) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 4px"><tr><td style="background:${PINK};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none">${label}</a></td></tr></table>`

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Welcome to the Chicago Mail Collective</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Courier+Prime:wght@400;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:${YELLOW}">
<div style="display:none;max-height:0;overflow:hidden">Your archive code${nextIssue ? ` and ${esc(nextIssue)}` : ''} inside.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${YELLOW}">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
    ${site ? `<tr><td align="center" style="padding:0 0 24px"><a href="${esc(site)}"><img src="${esc(site)}/email-logo.png" width="300" alt="Chicago Mail Collective" style="display:block;width:300px;max-width:100%;height:auto;border:0"></a></td></tr>` : `<tr><td align="center" style="padding:0 0 24px;font-family:${FONT};font-size:24px;font-weight:bold;color:${INK}">Chicago Mail Collective</td></tr>`}
    <tr><td style="background:${CREAM};border:2px solid ${INK};border-radius:6px;padding:32px">
      <h1 style="margin:0 0 20px;font-family:'Caveat Brush',${FONT};font-size:34px;line-height:1.1;font-weight:normal;color:${PINK}">Welcome to the mail club!</h1>
      ${p(`Hi ${esc(first)},`)}
      ${p('Thank you for subscribing to the Chicago Mail Collective and supporting Chicago artists.')}
      ${nextIssue
        ? p(`<strong>Your first printed issue:</strong> ${esc(nextIssue)}. We’ll mail it to the address you gave us.`)
        : p('Your first printed issue will be mailed to the address you gave us.')}
      ${code ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px"><tr><td style="background:${INK};border-radius:6px;padding:20px 24px">
        <p style="margin:0 0 6px;font-family:${FONT};font-size:14px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${YELLOW}">Your archive code</p>
        <p style="margin:0 0 8px;font-family:${FONT};font-size:30px;font-weight:bold;letter-spacing:3px;color:${CREAM}">${esc(code)}</p>
        <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${CREAM}">Enter it on the Past Issues page to read every past issue.</p>
      </td></tr></table>
      ${issuesUrl ? button(issuesUrl, 'Read past issues →') : ''}` : ''}
    </td></tr>
    <tr><td style="padding:24px 8px 0;text-align:center">
      ${p(`Need to change your card or cancel? <a href="${esc(portalUrl)}" style="color:${PINK};font-weight:bold">Manage your subscription</a>`, 'font-size:14px')}
      ${p('Questions? Just reply to this email.', 'font-size:14px')}
      ${p('With love from Chicago,<br><strong>The Chicago Mail Collective</strong>', 'font-size:14px;margin:0')}
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`

  return { subject: 'Welcome to the Chicago Mail Collective', text, html }
}
