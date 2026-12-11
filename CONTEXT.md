# Toolbox

A personal set of developer tools that run on the user's own machine, in a browser or as an installed app. Nothing the user types is sent anywhere.

## Language

**Tool**:
One screen that does one job, such as Hash or JSON. Listed once, searchable, can be pinned.
_Avoid_: utility, page, feature

**Group**:
The heading a **Tool** is listed under, such as Crypto or Format.
_Avoid_: category, section

**Web app**:
The **Toolbox** opened as a website in a browser.
_Avoid_: site, online version

**Desktop app**:
The **Toolbox** installed on Windows. Has the same **Tools** as the **Web app**, plus a global shortcut, a tray icon and **Notes** kept as files on disk.
_Avoid_: native app, client

**Core**:
The shared code that does the heavy work (hashing, encryption, key derivation) the same way in the **Web app** and the **Desktop app**.
_Avoid_: backend, engine

**Note**:
A piece of text the user keeps in the Notes **Tool**: plain text, Markdown or code. Saved as it is typed.
_Avoid_: snippet, memo

**Trash**:
Where a deleted **Note** waits 7 days before it is gone for good. A **Note** in the **Trash** can be restored.
_Avoid_: bin, archive

## Relationships

- Every **Tool** belongs to exactly one **Group**
- The **Web app** and the **Desktop app** show the same **Tools**; only the **Desktop app** adds the shortcut, the tray and file-backed **Notes**
- A **Note** is either live or in the **Trash**, never both

## Flagged ambiguities

- The README calls the product "Workbench" and the repository is "toolbox"; which name the user sees is still open.
