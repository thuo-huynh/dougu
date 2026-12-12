# Dougu

A set of developer tools that run on the user's own machine, in a browser or as an installed app. Nothing the user types is sent anywhere. (Formerly Workbench. *Dōgu*, 道具, is Japanese for the tools of a trade.)

## Language

**Tool**:
One screen that does one job, such as Hash or JSON. Listed once, searchable, can be pinned.
_Avoid_: utility, page, feature

**Group**:
The heading a **Tool** is listed under, such as Crypto or Format.
_Avoid_: category, section

**Web app**:
**Dougu** opened as a website in a browser.
_Avoid_: site, online version

**Desktop app**:
**Dougu** installed on a computer (Windows, macOS or Linux). Has the same **Tools** as the **Web app**, plus a global shortcut, a tray icon and **Notes** kept as files on disk.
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

**Global shortcut**:
A key combination, `Ctrl+Alt+Space` unless the user changes it, that brings up the **Desktop app** with the **Tool** search open from anywhere on the computer.
_Avoid_: hotkey, launcher

**Platform**:
Where **Dougu** runs: the browser, Windows, macOS or Linux. Phones and tablets are not a **Platform** yet.
_Avoid_: target, OS build

## Relationships

- Every **Tool** belongs to exactly one **Group**
- The **Web app** and the **Desktop app** show the same **Tools**; only the **Desktop app** adds the **Global shortcut**, the tray and file-backed **Notes**
- A **Note** is either live or in the **Trash**, never both
- **Groups** are Workspace, Crypto, Encoding, Format, Text, Web, System and Generators
- The **Web app** and the **Desktop app** keep their **Notes** separately; nothing syncs between them
