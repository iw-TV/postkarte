[Wiki](README.md) · [Make](make-a-card.md) · [Send](send-a-card.md) · [Privacy](link-and-privacy.md) · [Open](open-a-card.md) · [Print](print-a-card.md) · [Help](help.md) · [For makers](for-makers.md)

# Link and privacy

The builder has no server of its own and no account. Your card travels inside the link.

```mermaid
flowchart LR
  A[You write a card] --> B[Builder packs it into the link]
  B --> C[You send the link]
  C --> D[Their browser unpacks it]
  D --> E[Envelope opens]
```

A link looks like this: `https://iw-tv.github.io/postkarte/p/#1RY8xT8...`

The part after the `#` is your card. Browsers keep that part to themselves and do not send it to the website.

**Inside the link:** scene, texts, names, address, date and signature.

**Not inside:** the photo on your stamp. It stays on your device, the stamp shows a drawing instead.

## Valid for 24 hours

The link contains the time it ends. When someone opens it, the page compares that time with the clock of their device and refuses expired cards.

This is a check, not a lock. The text is packed, not encrypted, and no server can delete it. Someone with technical skill can still read the text from an old link, or change the time. Do not put secrets on a card.

## Good to know

- Anyone who has the link can read the card. Treat it like a real postcard.
- The link is very long, because the card is inside it.
- A link cannot be taken back or changed once it is sent. Make a new one instead.
- The app you send it with can see the link, as with any message.
- GitHub hosts the page and processes technical access data such as the IP address.

See also: [Send a card](send-a-card.md), [Open a card](open-a-card.md)
