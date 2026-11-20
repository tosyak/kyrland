# Licence review — 27 September 2026

The individual `commons-*.json` files preserve file-specific source metadata and the relevant licence section of each original file page. `unsplash-*.json` preserve the individual free-photo page metadata and download link. Search/candidate records are discovery evidence only; they are not a permission grant. No licence is inferred from a search result or from the Commons site footer.

## Terms checked

- [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), [2.5](https://creativecommons.org/licenses/by/2.5/), [3.0](https://creativecommons.org/licenses/by/3.0/) and [4.0](https://creativecommons.org/licenses/by/4.0/): commercial reproduction and adaptation permitted; retain supplied author/title/notices, source and licence references, and identify changes. Use the exact version granted by the source.
- [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), [3.0](https://creativecommons.org/licenses/by-sa/3.0/), [3.0 Germany](https://creativecommons.org/licenses/by-sa/3.0/de/deed.en) and [4.0](https://creativecommons.org/licenses/by-sa/4.0/): the above attribution obligations plus the same licence for the modified photograph. Every selected derivative, including responsive formats, is offered under its original licence; the on-page credit states this. Files remain independently accessible without DRM or additional reuse restrictions.
- [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): copyright waiver, with fallback permission; no mandatory author watermark. Other rights are evaluated separately.
- Author public-domain dedication: only files whose own page contains the author's dedication/unrestricted-use statement were selected. The registry links directly to that file's licensing section rather than inventing a generic licence version.
- [Unsplash License](https://unsplash.com/license): free commercial use and modification; attribution optional. Eight selected free photos were downloaded through their individual “Download free” links. No API integration, competing photo service or sale of unmodified images. Paid Unsplash+ items excluded.
- [Free Art License 1.3](https://artlibre.org/licence/lal/en/): sections 2.2, 2.3 and 4 permit commercial copying, distribution and modification with author and modifier identification, the licence, access to the originals and the same licence for modified copies. For the selected Osh river/market view, the credit uses the specified “A.Savin, Wikipedia”; the changes identify Kyrgyzland solely as the web-preparation party. The photograph is independently accessible; no claim is made to ownership of the original.

## Additional rights and selection

Copyright licences do not substitute for model/property permissions. Prominent identifiable people, modern public artworks and strong brands were excluded where commercial-use permissions were not established. Documentary landscapes, historical structures, city panoramas, vernacular buildings and incidental small distant figures were assessed individually. This selection does not certify unrelated images elsewhere on the site.

Specific exclusions: the old Ala-Kul portrait of a recognizable woman; Jyrgalan's identifiable skiing group; Osh's bread-seller close-up; Bishkek sculpture/mural close-ups; village/railway images that do not establish the Kok-Moinok canyon; unknown-location route images; photographs with prominent embedded frames or weak quality. No generative alterations, removal of existing credit marks, or invented location claims.

## Processing

Original downloads are preserved separately in `photos/verified/`. Sharp normalizes EXIF orientation, reduces the complete frame to a maximum long edge of 1600 px and compresses to JPEG. Mandatory attribution is added in a contrasting bottom-right label. No label is added for CC0, author dedications or Unsplash. The website provides visible author, title/source link, exact licence link and localized changes. Original and web checksums are recorded in `src/data/destination-photos.json`.

Wikimedia HTTP 429 responses and Retry-After intervals were respected. No access restrictions were bypassed.
