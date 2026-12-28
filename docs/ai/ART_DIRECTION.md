# Men’s Identity fashion art direction

## Evidence and direction

Use the retrieved Figma homepage frame `1176:525` as the available visual reference: an editorial, image-led desktop storefront with an asymmetric hero, a restrained neutral interface, clear garment/product images, and quiet supporting sections. The frame uses sample apparel imagery and sample “Ecommerce”/“DevCut” branding; neither the photography nor marks are approved Men’s Identity production assets. The accessible evidence is desktop-only. No mobile storefront screenshot, approved campaign asset, or production photography set was verified.

The direction is composed and product-first. Clothing should read clearly before decoration or copy. Keep backgrounds and surrounding UI quiet enough to preserve garment color and silhouette. Use only real catalog imagery for live products and preserve the exact image/variant relationship supplied by the application.

## Photography guidance

These are implementation recommendations for future phases where the Figma does not specify an asset or state; they are not exact Figma measurements or approved asset instructions.

### Campaign and male model imagery

- Favor an intentional single-subject composition with natural posture and visible clothing shape. Show the garment clearly; avoid styling or props that imply unsupported product attributes.
- For the desktop hero, follow the verified asymmetric composition: copy and existing call to action on the left, portrait image on the right. Keep the subject's face and garment focal area clear of text and controls.
- Use authentic location or studio backgrounds with restrained detail. Avoid artificial decorative backdrops, collages, and text baked into photography.
- Light garments evenly enough to retain their true color and visible detail. Avoid strong color casts, crushed dark fabric, clipped highlights, or heavy filters.
- On narrow screens, recrop responsively so the model and garment remain recognizable and readable controls stay outside the focal area. No specific mobile crop has been verified in Figma.

### Product imagery

- Use the existing product and variant image fields. Do not substitute an image of another color or option.
- Keep the garment silhouette, color, and construction details visible. Use consistent framing for comparable products so buyers can scan them fairly.
- Use existing gallery images for available views, including front/back or fabric close-ups only when those actual images exist. Do not imply missing views.
- Keep product cards image-led and align names, actual prices, discounts, and availability consistently. Hover treatment may only expose an existing image or supported action; do not add unsupported quick-view behavior.
- Preserve original image colors and use `object-fit`/positioning that does not distort the garment. Use the app's missing-image state when source imagery is absent.

## Aspect ratios and crops

The retrieved homepage context identifies a hero portrait image of approximately `255 × 382 px` (about 2:3) inside a separate circular backdrop. This is verified geometry for that desktop composition, not a required ratio for every asset. The overall hero image treatment should not be generalized from the backdrop circle.

The Figma evidence available here does not establish a universal product-card ratio, all gallery ratios, focal coordinates, or responsive crop values. Preserve ratios from actual image assets and existing gallery data; establish any new component crop only after reviewing the relevant Figma frame and rendered source image. Do not stretch images to fill a frame.

## Surface-specific guidance

| Surface               | Direction                                                                                                               | Evidence boundary                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Homepage hero         | Asymmetric campaign image and concise copy/action; protect garment and text legibility                                  | Desktop composition verified in `1176:577`; mobile treatment missing     |
| Category presentation | Use a real category label and consistent clothing imagery; vary composition only when source imagery supports it        | No production category asset set verified                                |
| Product listing       | Comparable garment framing, accurate colors, readable names and PKR prices; avoid ornamental card chrome                | Listing frame is listed as `127:330`, but full context was not retrieved |
| Product detail        | Give the existing gallery enough room to show detail; keep selected supported variant and purchase information adjacent | Product frame `123:313` is listed but not inspected in full              |
| Admin                 | Use product imagery only where it helps staff identify a record; prioritize data and status legibility                  | Dashboard metadata exists; other operational frames are not verified     |

## Asset handling

CB-2 does not generate, download, edit, or replace images. Do not store temporary signed Figma asset URLs. In future implementation, use approved brand assets and the application's existing Cloudinary/catalog image fields. Figma sample payment marks, social marks, logos, and clothing photography require independent approval before production use.
