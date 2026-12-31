# Code Town updates

This repository only holds the page files for automatic updates of the Code Town Mac app.
The app reads latest.json when it opens. If the version number is newer than its own, it downloads the files in web/, checks each one against its SHA-256, and uses them.
