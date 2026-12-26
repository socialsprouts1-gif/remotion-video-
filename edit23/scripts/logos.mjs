// Copies real brand logos (full-colour from @iconify-json/logos, mono+brand-colour from simple-icons) into public/logos/*.svg
import fs from 'fs'; import {createRequire} from 'module';
const req = createRequire(process.argv[2] + '/');
const L = req('@iconify-json/logos/icons.json');
const out = new URL('../public/logos/', import.meta.url).pathname;
const color = ['google-gmail','google-calendar','instagram-icon','google-meet','whatsapp-icon','openai-icon','slack-icon','notion-icon','google-drive','youtube-icon','facebook','linkedin-icon','shopify','stripe','paypal','figma','zoom-icon','trello','hubspot','salesforce','dropbox','github-icon','spotify-icon','airbnb-icon','google-icon','telegram','discord-icon','asana-icon','jira','microsoft-icon','microsoft-teams','google-pay-icon','meta-icon','meta-muse','amazon-chime','twitter','tiktok-icon','pinterest','canva','mailchimp-freddie','google-maps','google-analytics','wordpress-icon','airtable','zapier-icon','calendly-icon','intercom-icon','quickbooks','dribbble-icon','medium-icon','reddit-icon','snapchat','gitlab','apple','android-icon','chrome','firefox','safari','google-sheets','google-docs','google-photos','google-play-icon','typeform-icon','webflow','wix','miro-icon','loom-icon','clickup','monday-icon','freshdesk','zendesk-icon','xero','todoist-icon','evernote-icon','box','vimeo-icon','twitch','behance','mailgun-icon','sendgrid-icon','twilio-icon','squarespace','woocommerce-icon','bigcommerce'];
let n = 0;
for (const k of color) {
  const i = L.icons[k]; if (!i) continue;
  const w = i.width || L.width || 256, h = i.height || L.height || 256;
  fs.writeFileSync(out + k + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${i.left||0} ${i.top||0} ${w} ${h}">${i.body}</svg>`); n++;
}
const SI = process.argv[2] + '/node_modules/simple-icons/icons/';
const brand = {zomato: ['E23744'], swiggy: ['FC8019'], razorpay: ['0C2451'], paytm: ['00BAF2'], phonepe: ['5F259F'], googledocs: ['4285F4', 'google-docs'], googlesheets: ['34A853', 'google-sheets'], calendly: ['006BFF', 'calendly-icon'], quickbooks: ['2CA01C']};
for (const [k, [c, name]] of Object.entries(brand)) {
  const s = fs.readFileSync(SI + k + '.svg', 'utf8').replace('<svg ', `<svg fill="#${c}" `);
  fs.writeFileSync(out + (name || k) + '.svg', s); n++;
}
console.log(n, 'logos');
