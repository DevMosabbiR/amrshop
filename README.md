# AmrShop

> **Copyright (c) 2027 Dev MosabbiR. All rights reserved.**
> This code is shown for portfolio viewing only. Copying, cloning for use,
> forking for use, downloading for use, modifying, distributing or selling
> any part of this project without written permission is prohibited.
> See `LICENSE`.

AmrShop is a custom print product shop. Customers choose a product, design it in a Canva-like editor, preview the design on the product in full 3D, download a PNG or JPEG preview, and place an order. The admin downloads print-ready SVG files, prepares the product, sends it by courier, and the customer follows the whole journey from their account.

## Products

- Pen
- Mug
- Bottle
- Plate

More products can be added later, each in its own clearly named folder.

## Code organization rule

The code is organized so anyone can understand the project at a glance:

- Every feature lives in its own named folder.
- Every product lives in its own folder with its config, print area, 3D model notes and images.
- Customer code and admin code are strictly separated. Customer order tracking contains no admin files, and admin production contains no customer files.
- Only truly shared things (order status names, types, small utilities) live in shared folders.
- Opening any folder shows exactly what that folder is responsible for, with a short README where it helps.

See `docs/FILE_STRUCTURE.md` for the full map.

## License

Copyright (c) 2027 Dev MosabbiR. All rights reserved. See `LICENSE`.
No copying, use or sale without permission.
