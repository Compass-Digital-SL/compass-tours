# Ceylon Trails

Sample landing page for a private tour company, by Compass Digital. The business and all content are fictional.

Static HTML, CSS and JavaScript with no build step.

- `index.html`: the page
- `legal.html`: privacy policy and terms
- `script.js`: behaviour. Contact details are in `CONTACT` at the top
- `style.css`: styles

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Form

The page sends nothing itself. It checks the answers, prepares a message, and the visitor sends it to Compass Digital by WhatsApp or email.

## Before using it for a real client

- Change `CONTACT` in `script.js`, and the phone numbers, emails and addresses in `index.html`
- Replace the sample prices, promises, reviews and photos
- Rewrite `legal.html` and the sample-site notes in the form
- Remove the `noindex` tag from `index.html`
